import type {
    ScreenshotConfiguration,
    ScreenshotFilename,
} from '../CaptureScreenshotManifest.ts'

export function cssMediaQueryFilename(
    screenshot: ScreenshotConfiguration,
): ScreenshotFilename {
    const b = screenshot.browser ?? 'null'
    const w = screenshot.pageSpec.viewport?.width ?? 'null'
    const h = screenshot.pageSpec.viewport?.height ?? 'null'
    return `${b}_${w}_${h}.png`
}

export function deviceFilenamePrefix(device: string): string {
    return device
        .replace(/\)$/, '')
        .replaceAll(/\s+\(|\s+/g, '_')
        .replace(/\+/, '_plus')
        .toLowerCase()
}

export function deviceFilename(
    devicePrefix: string,
    mobile: 'portrait' | 'landscape',
): ScreenshotFilename {
    switch (mobile) {
        case 'portrait':
        case 'landscape':
            return `${devicePrefix}_${mobile}.png`
        default:
            throw TypeError()
    }
}
