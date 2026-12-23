import { resolveDevices } from '../../devices.ts'
import type { CaptureScreenshotsOptions } from '../../screenshots/captureScreenshots.ts'
import type {
    DeviceScreenshots,
    ScreenshotConfiguration,
    ScreenshotFilename,
} from '../CaptureScreenshotManifest.ts'
import { deviceFilenamePrefix, deviceFilename } from './screenshotFilenames.ts'

export type ResolvedDeviceScreenshots = {
    devices: Array<DeviceScreenshots>
    screenshots: Record<ScreenshotFilename, ScreenshotConfiguration>
}

export function resolveDeviceScreenshots(
    opts: CaptureScreenshotsOptions,
): ResolvedDeviceScreenshots {
    const devices: Array<DeviceScreenshots> = []
    const screenshots: Record<ScreenshotFilename, ScreenshotConfiguration> = {}
    for (const definition of resolveDevices(opts)) {
        const filenamePrefix = deviceFilenamePrefix(definition.label)
        let landscape: ScreenshotFilename
        let portrait: ScreenshotFilename | undefined = undefined
        if (definition.type === 'desktop') {
            landscape = `${filenamePrefix}.png`
            screenshots[landscape] = {
                browser: definition.browser,
                pageSpec: definition.landscape,
            }
        } else if (definition.type === 'mobile') {
            landscape = deviceFilename(filenamePrefix, 'landscape')
            screenshots[landscape] = {
                browser: definition.browser,
                pageSpec: definition.landscape,
            }
            portrait = deviceFilename(filenamePrefix, 'portrait')
            screenshots[portrait] = {
                browser: definition.browser,
                pageSpec: definition.portrait,
            }
        } else {
            throw TypeError()
        }
        devices.push({
            definition,
            landscape,
            portrait,
        })
    }
    devices.sort((d1, d2) => {
        if (d1.definition.label < d2.definition.label) {
            return -1
        } else if (d1.definition.label > d2.definition.label) {
            return 1
        } else {
            return 0
        }
    })
    return { devices, screenshots }
}
