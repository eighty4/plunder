import type {
    ScreenshotConfiguration,
    ScreenshotFilename,
} from '../manifestExports.ts'
import type { MediaQueryTest } from '../../css/MediaQueryTest.ts'

export type ResolvedMediaQueryScreenshots = {
    mediaQueryIds: Record<string, Array<ScreenshotFilename>>
    screenshots: Record<ScreenshotFilename, MediaQueryScreenshot>
}

export type MediaQueryScreenshot = {
    mediaQueryIds: Array<string>
    screenshot: ScreenshotConfiguration
}

export function screenshotsForMediaQueryTests(
    _tests: Array<MediaQueryTest>,
): ResolvedMediaQueryScreenshots {
    const result: ResolvedMediaQueryScreenshots = {
        mediaQueryIds: {},
        screenshots: {},
    }
    // for (const test of tests) {
    //     collectScenarioScreenshots(result, test)
    // }
    return result
}

// function collectTestScreenshots(
//     _result: ResolvedMediaQueryScreenshots,
//     test: MediaQueryTest,
// ) {
//     for (const parameter of test.scenario.parameters) {
//         let _screenshots: Array<ScreenshotConfiguration>
//         switch (parameter.kind) {
//             case 'bound-range':
//                 boundRange(parameter.pxIn, parameter.pxOut)
//         }
//     }
// }
//
// function boundRange(
//     pxIn: number,
//     pxOut: number,
// ): Array<ScreenshotConfiguration> {}
