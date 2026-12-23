import { type MediaQuery, type Rule, transform } from 'lightningcss'
import { nanoid } from 'nanoid'
import type { FindCssResult, FoundCss, CssSourceLocation } from './cssFind.ts'
import {
    extractCssCodeExcerpt,
    type CssCodeExcerpt,
} from './internal/cssExcerpt.ts'
import type { MediaQueryRule } from './MediaQueryRule.ts'

export type { CssSourceLocation } from './cssFind.ts'
export type { CssCodeExcerpt } from './internal/cssExcerpt.ts'

export type ParseCssResult = {
    css: Array<ParsedCss>
    url: string
}

export type ParsedCss = {
    location: CssSourceLocation
    mediaQueries: Array<CssMediaQuery>
}

export type CssMediaQuery = {
    excerpt: CssCodeExcerpt
    // unique id for each node of nesting media queries
    id: string
    mediaQueries: Array<CssMediaQuery>
    // parsed media rule ast
    rule: MediaQueryRule
}

export function parseCssForMediaQueries(
    foundCss: FindCssResult,
): ParseCssResult {
    return {
        url: foundCss.url,
        css: foundCss.css.map(parseCss),
    }
}

function parseCss({ code, location }: FoundCss): ParsedCss {
    let excerpt: CssCodeExcerpt
    const mediaQueries: Array<CssMediaQuery> = []
    const parentMediaQueries: Array<CssMediaQuery> = []
    transform({
        code,
        filename: location.external ? location.url : location.selector,
        errorRecovery: true,
        minify: false,
        visitor: {
            Rule(rule: Rule): void {
                if (rule.type === 'media') {
                    excerpt = extractCssCodeExcerpt(code, rule.value.loc)
                }
            },
            RuleExit(rule: Rule) {
                if (rule.type === 'media') {
                    parentMediaQueries.pop()
                }
            },
            MediaQuery(rule: MediaQuery): void {
                const mediaQuery: CssMediaQuery = {
                    excerpt,
                    id: nanoid(),
                    rule: rule as MediaQueryRule,
                    mediaQueries: [],
                }
                const addTo =
                    parentMediaQueries.at(-1)?.mediaQueries || mediaQueries
                addTo.push(mediaQuery)
                parentMediaQueries.push(mediaQuery)
            },
        },
    })
    return {
        location,
        mediaQueries,
    }
}
