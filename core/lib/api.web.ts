// package exports for browser bundlers

export {
    type DeviceDefinition,
    getDefaultDeviceLabels,
    getDeviceLabelSearchMatches,
    getSupportedDeviceLabels,
} from './devices.ts'
export { type BrowserEngine, BrowserEngineValues } from './plunderBrowsers.ts'

export type {
    CaptureWebSocketRecv,
    CaptureWebSocketRecvOpenPage,
    CaptureWebSocketSend,
    CaptureWebSocketSendDefaultDevices,
    CaptureWebSocketSendDeviceCapture,
    CaptureWebSocketSendMediaQueries,
    CaptureWebSocketSendQueriedDevices,
} from './active/activeExports.ts'

export type * from './css/cssExports.ts'

export type {
    DeviceScreenshots,
    CaptureScreenshotManifest,
    ScreenshotConfiguration,
    ScreenshotFilename,
} from './manifest/manifestExports.ts'
