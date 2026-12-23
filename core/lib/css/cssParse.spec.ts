import assert from 'node:assert/strict'
import { suite, test } from 'node:test'
import { parseCssForMediaQueries, type ParsedCss } from './cssParse.ts'

const parseTest = (input: string, expected: ParsedCss['mediaQueries']) => {
    assert.deepEqual(parseForTest(input), removeIds(expected))
}

const parseForTest: (input: string) => ParsedCss['mediaQueries'] = input => {
    const result = parseCssForMediaQueries({
        url: 'https://eighty4.tech',
        css: [
            {
                code: Buffer.from(input),
                location: { external: true, url: 'noagua' },
            },
        ],
    })
    return removeIds(result.css[0].mediaQueries)
}

const removeIds: (
    mqs: ParsedCss['mediaQueries'],
) => ParsedCss['mediaQueries'] = mqs => {
    mqs.forEach(mq => {
        mq.id = ''
        removeIds(mq.mediaQueries)
    })
    return mqs
}

suite('parseCssForMediaQueries', () => {
    test('min-width: 1250px', () => {
        parseTest('@media (min-width: 1250px) {* {background: cyan;}}', [
            {
                id: 'abc',
                excerpt: {
                    line: 0,
                    column: 1,
                    startIndex: 8,
                    endIndex: 25,
                    excerpt: 'min-width: 1250px',
                },
                mediaQueries: [],
                rule: {
                    mediaType: 'all',
                    qualifier: null,
                    condition: {
                        type: 'feature',
                        value: {
                            name: 'width',
                            operator: 'greater-than-equal',
                            type: 'range',
                            value: {
                                type: 'length',
                                value: {
                                    type: 'value',
                                    value: {
                                        unit: 'px',
                                        value: 1250,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        ])
    })
    test('assymetric prop of inequalities', () => {
        const one = parseForTest('@media (width > 250px) {}')
        const two = parseForTest('@media (250px < width) {}')
        one[0].excerpt.excerpt = ''
        two[0].excerpt.excerpt = ''
        assert.deepEqual(one, two)
    })
    test('nested media queries', () => {
        const css = `\
@media (min-width: 1250px) {
  * {background: cyan;}
  @media (max-width: 1350px) {
    * {background: magenta;}
  }
}
* {background: purple;}
@media (width > 100px) {
    * {background: antiqueyellow;}
}
`
        parseTest(css, [
            {
                id: 'abc',
                excerpt: {
                    line: 0,
                    column: 1,
                    startIndex: 8,
                    endIndex: 25,
                    excerpt: 'min-width: 1250px',
                },
                mediaQueries: [
                    {
                        id: 'abc',
                        excerpt: {
                            line: 2,
                            column: 3,
                            startIndex: 63,
                            endIndex: 80,
                            excerpt: 'max-width: 1350px',
                        },
                        mediaQueries: [],
                        rule: {
                            mediaType: 'all',
                            qualifier: null,
                            condition: {
                                type: 'feature',
                                value: {
                                    name: 'width',
                                    operator: 'less-than-equal',
                                    type: 'range',
                                    value: {
                                        type: 'length',
                                        value: {
                                            type: 'value',
                                            value: {
                                                unit: 'px',
                                                value: 1350,
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                ],
                rule: {
                    mediaType: 'all',
                    qualifier: null,
                    condition: {
                        type: 'feature',
                        value: {
                            name: 'width',
                            operator: 'greater-than-equal',
                            type: 'range',
                            value: {
                                type: 'length',
                                value: {
                                    type: 'value',
                                    value: {
                                        unit: 'px',
                                        value: 1250,
                                    },
                                },
                            },
                        },
                    },
                },
            },
            {
                id: 'abc',
                excerpt: {
                    line: 7,
                    column: 1,
                    startIndex: 151,
                    endIndex: 164,
                    excerpt: 'width > 100px',
                },
                mediaQueries: [],
                rule: {
                    mediaType: 'all',
                    qualifier: null,
                    condition: {
                        type: 'feature',
                        value: {
                            name: 'width',
                            operator: 'greater-than',
                            type: 'range',
                            value: {
                                type: 'length',
                                value: {
                                    type: 'value',
                                    value: {
                                        unit: 'px',
                                        value: 100,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        ])
    })
})
