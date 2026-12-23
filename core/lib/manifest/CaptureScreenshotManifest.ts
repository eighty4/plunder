import type { CssMediaQuery, CssSourceLocation } from '../api.ts'
import type { DeviceDefinition } from '../devices.ts'
import type { BrowserEngine, BrowserOptions } from '../plunderBrowsers.ts'

export type ScreenshotFilename = `${string}.png`

// representation of json written to capture out dir for each
// captured webpage types are exported from lib and used by webapp
export type CaptureScreenshotManifest = {
    dir: string
    css: {
        sources: Array<CssSource>
        // tests: Record<string, MediaQueryTest> | null
    } | null
    devices: Array<DeviceScreenshots>
    screenshots: Record<ScreenshotFilename, ScreenshotConfiguration>
    url: string
}

export type CssSource = {
    location: CssSourceLocation
    mediaQueries: Array<CssMediaQuery>
}

export type ScreenshotConfiguration = {
    browser: BrowserEngine | null
    pageSpec: BrowserOptions
}

export type DeviceScreenshots = {
    definition: DeviceDefinition
    landscape: ScreenshotFilename
    portrait?: ScreenshotFilename
}
