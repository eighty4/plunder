import type { Location2 } from 'lightningcss'

export type CssCodeExcerpt = {
    // logical column number
    column: number
    // logical line number
    line: number
    // source file index of excerpt end
    endIndex: number
    // source file index of excerpt start
    startIndex: number
    excerpt: string
}

const LINE_BREAK = 10
const AMPERSAND = 64
const PAREN_LEFT = 40
const PAREN_RIGHT = 41
const TEXT_DECODER = new TextDecoder()

export function extractCssCodeExcerpt(
    code: Uint8Array,
    loc: Location2,
): CssCodeExcerpt {
    let index = 0
    let lineBreaks = loc.line
    while (lineBreaks > 0) {
        if (code.at(index) === LINE_BREAK) {
            lineBreaks--
        }
        index++
        if (index >= code.length) {
            throw Error(
                `location line ${loc.line} is out-of-bounds for extracting excerpt from ${loc.line - lineBreaks} line css`,
            )
        }
    }
    index += loc.column
    let excerptStart: number = -1
    let excerptEnd: number = -1
    let logicalParens: number = 0

    // large minified css loc for media query is offset by a couple chars
    let limitLocOffset = 3
    if (!isMediaRuleIndex(code, index)) {
        while (limitLocOffset && code.at(index) !== AMPERSAND) {
            limitLocOffset--
            index++
        }
        index++
        if (!isMediaRuleIndex(code, index)) {
            throw Error(
                `location line ${loc.line} column ${loc.column} is not the start of @media and instead points to \`${decodeN(code, index, 20)}\``,
            )
        }
    }

    while (index < code.length && excerptEnd === -1) {
        if (code.at(index) === PAREN_LEFT) {
            if (excerptStart === -1) {
                excerptStart = index + 1
            }
            logicalParens++
        }
        if (code.at(index) === PAREN_RIGHT) {
            logicalParens--
            if (logicalParens === 0) {
                excerptEnd = index
            }
        }
        index++
    }
    const excerpt = decode(code, excerptStart, excerptEnd)
    return {
        column: loc.column,
        line: loc.line,
        startIndex: excerptStart,
        endIndex: excerptEnd,
        excerpt,
    }
}

function decode(
    code: Uint8Array,
    startIndex: number,
    endIndex: number,
): string {
    return TEXT_DECODER.decode(code.subarray(startIndex, endIndex))
}

function decodeN(code: Uint8Array, startIndex: number, length: number): string {
    return decode(code, startIndex, startIndex + length)
}

function isMediaRuleIndex(code: Uint8Array, index: number): boolean {
    return decodeN(code, index, 5) === 'media'
}
