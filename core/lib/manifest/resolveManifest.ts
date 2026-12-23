import type { CaptureScreenshotsOptions, ParsedCss } from '../api.ts'
import { resolveDeviceScreenshots } from './internal/deviceScreenshots.ts'
import type { CaptureScreenshotManifest } from './CaptureScreenshotManifest.ts'

export function resolveCaptureManifest(
    dir: string,
    url: string,
    css: Array<ParsedCss> | null,
    opts: CaptureScreenshotsOptions,
): CaptureScreenshotManifest {
    const resolvedDevices = resolveDeviceScreenshots(opts)
    if (css === null || !css.length) {
        return {
            css: null,
            dir,
            devices: resolvedDevices.devices,
            screenshots: resolvedDevices.screenshots,
            url,
        }
    } else {
        return {
            css: {
                sources: css,
                // tests: resolveMediaQueryTests(css),
            },
            dir,
            devices: resolvedDevices.devices,
            screenshots: resolvedDevices.screenshots,
            url,
        }
    }
}
