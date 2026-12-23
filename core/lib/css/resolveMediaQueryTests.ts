import type {
    MediaQueryFeature,
    MediaQueryFeatureComparison,
    MediaQueryFeatureValue,
} from './MediaQueryRule.ts'
import type { CssMediaQuery, ParsedCss } from './cssParse.ts'
import type {
    MapOfMediaQueryTests,
    MediaQueryTest,
    MediaQueryTestParameter,
    MediaQueryTestScenario,
} from './MediaQueryTest.ts'

export function resolveMediaQueryTests(
    parsedCss: Array<ParsedCss>,
): MapOfMediaQueryTests {
    const tests: MapOfMediaQueryTests = {}
    for (const css of parsedCss) {
        for (const mediaQuery of css.mediaQueries) {
            for (const scenario of scenariosFromRootMediaQuery(mediaQuery)) {
                const rootMediaQueryId = mediaQuery.id
                const leafMediaQueryId =
                    scenario.parameters.at(-1)!.mediaQueryId
                tests[leafMediaQueryId] = {
                    rootMediaQueryId,
                    leafMediaQueryId,
                    scenario,
                } satisfies MediaQueryTest
            }
        }
    }
    return tests
}

function scenariosFromRootMediaQuery(
    mediaQuery: CssMediaQuery,
): Array<MediaQueryTestScenario> {
    const scenarios: Array<MediaQueryTestScenario> = []
    collectScenariosForMediaQuery(scenarios, mediaQuery, [])
    return scenarios
}

function collectScenariosForMediaQuery(
    collector: Array<MediaQueryTestScenario>,
    mediaQuery: CssMediaQuery,
    chain: Array<MediaQueryTestParameter>,
) {
    const parameter = testParameterFromMediaQuery(mediaQuery)
    if (parameter) {
        collector.push({
            parameters: [...chain, parameter],
        })
    }
    for (const nestedMediaQuery of mediaQuery.mediaQueries) {
        collectScenariosForMediaQuery(collector, nestedMediaQuery, [...chain])
    }
}

export function testParameterFromMediaQuery(
    mediaQuery: CssMediaQuery,
): MediaQueryTestParameter | null {
    let parameter: Omit<MediaQueryTestParameter, 'mediaQueryId'> | null = null
    if (mediaQuery.rule.condition?.type === 'feature') {
        const feature = mediaQuery.rule.condition.value
        if (feature.type === 'range') {
            parameter = rangeFeature(feature)
        } else if (feature.type === 'interval') {
            parameter = intervalFeature(feature)
        }
    }
    if (parameter) {
        const result = parameter as MediaQueryTestParameter
        result.mediaQueryId = mediaQuery.id
        return result
    } else {
        return null
    }
}

function rangeFeature(
    f: MediaQueryFeature & { type: 'range' },
): Omit<
    MediaQueryTestParameter & { kind: 'bound-range' },
    'mediaQueryId'
> | null {
    switch (f.name) {
        case 'height':
        case 'width':
            const px = pxLength(f.value)
            if (!px) {
                return null
            }
            let pxIn, pxOut
            switch (f.operator) {
                case 'equal':
                    throw TypeError()
                case 'greater-than':
                    pxIn = px + 1
                    pxOut = px
                    break
                case 'less-than':
                    pxIn = px - 1
                    pxOut = px
                    break
                case 'greater-than-equal':
                    pxIn = px
                    pxOut = px - 1
                    break
                case 'less-than-equal':
                    pxIn = px
                    pxOut = px + 1
                    break
            }
            return {
                kind: 'bound-range',
                property: f.name,
                pxIn: pxIn,
                pxOut: pxOut,
            }
    }
    return null
}

function intervalFeature(
    f: MediaQueryFeature & { type: 'interval' },
): Omit<
    MediaQueryTestParameter & { kind: 'within-range' },
    'mediaQueryId'
> | null {
    switch (f.name) {
        case 'height':
        case 'width':
            const pxStart = pxLength(f.start)
            const pxEnd = pxLength(f.end)
            if (pxStart && pxEnd) {
                const ts: Partial<
                    NonNullable<ReturnType<typeof intervalFeature>>
                > = {
                    kind: 'within-range',
                    property: f.name,
                }
                setRangeBreakpoint(
                    ts,
                    invertOperator(f.startOperator),
                    pxStart,
                    'pxInLow',
                    'pxOutLow',
                )
                setRangeBreakpoint(
                    ts,
                    f.endOperator,
                    pxEnd,
                    'pxInHigh',
                    'pxOutHigh',
                )
                return ts as MediaQueryTestParameter & { kind: 'within-range' }
            }
    }
    return null
}

function invertOperator(
    comparison: MediaQueryFeatureComparison,
): MediaQueryFeatureComparison {
    switch (comparison) {
        case 'greater-than':
            return 'less-than'
        case 'less-than':
            return 'greater-than'
        case 'greater-than-equal':
            return 'less-than-equal'
        case 'less-than-equal':
            return 'greater-than-equal'
        default:
            return comparison
    }
}

function setRangeBreakpoint(
    result: Partial<NonNullable<ReturnType<typeof intervalFeature>>>,
    comparison: MediaQueryFeatureComparison,
    px: number,
    pxIn: 'pxInHigh' | 'pxInLow',
    pxOut: 'pxOutHigh' | 'pxOutLow',
) {
    switch (comparison) {
        case 'equal':
            throw TypeError()
        case 'greater-than':
            result[pxIn] = px + 1
            result[pxOut] = px
            break
        case 'less-than':
            result[pxIn] = px - 1
            result[pxOut] = px
            break
        case 'greater-than-equal':
            result[pxIn] = px
            result[pxOut] = px - 1
            break
        case 'less-than-equal':
            result[pxIn] = px
            result[pxOut] = px + 1
            break
    }
}

// converts to px, returns null if MediaQueryFeatureValue is unsupported
function pxLength(value: MediaQueryFeatureValue): number | null {
    if (value.type === 'length') {
        const length = value.value
        if (length.type === 'value') {
            const value = length.value
            if (value.unit === 'px') {
                return value.value
            }
        }
    }
    return null
}
