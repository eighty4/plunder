import assert from 'node:assert/strict'
import { suite, test } from 'node:test'
import { extractCssCodeExcerpt } from './cssExcerpt.ts'

suite('extractCssCodeExcerpt', () => {
    test('extracts media', () => {
        const css = `\
#cowchips {
    &.active {
        background: red;
    }
}
@media (min-width: 1250px) {* {background: cyan;}}
`
        const result = extractCssCodeExcerpt(Buffer.from(css), {
            column: 0,
            line: 5,
            source_index: 0,
        })
        assert.deepEqual(result, {
            column: 0,
            line: 5,
            endIndex: 85,
            startIndex: 68,
            excerpt: 'min-width: 1250px',
        })
    })

    test('location not a media query throws error', () => {
        const css = `\
#cowchips {
    &.active {
        background: red;
    }
}
@media (min-width: 1250px) {* {background: cyan;}}
`

        assert.throws(
            () =>
                extractCssCodeExcerpt(Buffer.from(css), {
                    column: 4,
                    line: 2,
                    source_index: 0,
                }),
            (err: any) => {
                assert.equal(err.constructor.name, 'Error')
                assert.equal(
                    err.message,
                    'location line 2 column 4 is not the start of @media and instead points to `background: red;\n   `',
                )
                return true
            },
        )
    })

    test('location line greater than code line count throws error instead of infinite loop', () => {
        const css = `\
#cowchips {
    &.active {
        background: red;
    }
}
@media (min-width: 1250px) {* {background: cyan;}}
`

        assert.throws(
            () =>
                extractCssCodeExcerpt(Buffer.from(css), {
                    column: 0,
                    line: 8,
                    source_index: 0,
                }),
            (err: any) => {
                assert.equal(err.constructor.name, 'Error')
                assert.equal(
                    err.message,
                    'location line 8 is out-of-bounds for extracting excerpt from 6 line css',
                )
                return true
            },
        )
    })
})
