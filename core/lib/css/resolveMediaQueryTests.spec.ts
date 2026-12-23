// import assert from 'node:assert/strict'
// import { suite, test } from 'node:test'
// import { testsForMediaQuery } from './resolveMediaQueryTests.ts'
// import { parseCssForMediaQueries, type ParsedCss } from './cssParse.ts'
// import type { MediaQueryTestScenario } from './MediaQueryTest.ts'
//
// const parseForTest: (input: string) => ParsedCss['mediaQueries'] = input =>
//     parseCssForMediaQueries({
//         url: 'https://eighty4.tech',
//         css: [
//             {
//                 code: Buffer.from(input),
//                 location: { external: true, url: 'noagua' },
//             },
//         ],
//     }).css[0].mediaQueries
//
// suite('testsForMediaQuery', () => {
//     test('bound-range', () => {
//         const fixtures: Array<
//             [string, MediaQueryTestScenario & { kind: 'bound-range' }]
//         > = [
//             [
//                 'min-width: 1250px',
//                 {
//                     kind: 'bound-range',
//                     property: 'width',
//                     pxIn: 1250,
//                     pxOut: 1249,
//                 },
//             ],
//             [
//                 'width >= 1250px',
//                 {
//                     kind: 'bound-range',
//                     property: 'width',
//                     pxIn: 1250,
//                     pxOut: 1249,
//                 },
//             ],
//             [
//                 'max-width: 1250px',
//                 {
//                     kind: 'bound-range',
//                     property: 'width',
//                     pxIn: 1250,
//                     pxOut: 1251,
//                 },
//             ],
//             [
//                 'width <= 1250px',
//                 {
//                     kind: 'bound-range',
//                     property: 'width',
//                     pxIn: 1250,
//                     pxOut: 1251,
//                 },
//             ],
//         ]
//
//         function testFixture(
//             mq: string,
//             expected: MediaQueryTestScenario & { kind: 'bound-range' },
//         ) {
//             const [mediaQuery] = parseForTest(
//                 `@media (${mq}) {* {background: cyan;}}`,
//             )
//             const test = testsForMediaQuery(mediaQuery)
//             assert.ok(test)
//             assert.equal(mediaQuery.id, test.id)
//             assert.deepEqual(test.scenario, expected)
//         }
//
//         for (const [mq, expected] of fixtures) {
//             testFixture(mq, expected)
//             expected.property = 'height'
//             testFixture(mq.replace('width', 'height'), expected)
//         }
//     })
//
//     test('within-range', () => {
//         const fixtures: Array<
//             [string, MediaQueryTestScenario & { kind: 'within-range' }]
//         > = [
//             [
//                 '600px < width < 1250px',
//                 {
//                     kind: 'within-range',
//                     property: 'width',
//                     pxInLow: 601,
//                     pxOutLow: 600,
//                     pxInHigh: 1249,
//                     pxOutHigh: 1250,
//                 },
//             ],
//             [
//                 '600px <= width <= 1250px',
//                 {
//                     kind: 'within-range',
//                     property: 'width',
//                     pxInLow: 600,
//                     pxOutLow: 599,
//                     pxInHigh: 1250,
//                     pxOutHigh: 1251,
//                 },
//             ],
//             [
//                 '600px > width > 1250px',
//                 {
//                     kind: 'within-range',
//                     property: 'width',
//                     pxInLow: 599,
//                     pxOutLow: 600,
//                     pxInHigh: 1251,
//                     pxOutHigh: 1250,
//                 },
//             ],
//             [
//                 '600px >= width >= 1250px',
//                 {
//                     kind: 'within-range',
//                     property: 'width',
//                     pxInLow: 600,
//                     pxOutLow: 601,
//                     pxInHigh: 1250,
//                     pxOutHigh: 1249,
//                 },
//             ],
//         ]
//
//         function testFixture(
//             mq: string,
//             expected: MediaQueryTestScenario & { kind: 'within-range' },
//         ) {
//             const [mediaQuery] = parseForTest(
//                 `@media (${mq}) {* {background: cyan;}}`,
//             )
//             const test = testsForMediaQuery(mediaQuery)
//             assert.ok(test)
//             assert.equal(mediaQuery.id, test.id)
//             assert.deepEqual(test.scenario, expected, () => `testing \`${mq}\``)
//         }
//
//         for (const [mq, expected] of fixtures) {
//             testFixture(mq, expected)
//             expected.property = 'height'
//             testFixture(mq.replace('width', 'height'), expected)
//         }
//     })
// })
