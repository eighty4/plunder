import type { ParsedCss } from '../css/cssParse.ts'
import type { DeviceDefinition } from '../devices.ts'

export type CaptureWebSocketRecv = CaptureWebSocketRecvOpenPage

export type CaptureWebSocketRecvOpenPage = {
    type: 'open-page'
    url: string
}

export type CaptureWebSocketSend =
    | CaptureWebSocketSendDefaultDevices
    | CaptureWebSocketSendQueriedDevices
    | CaptureWebSocketSendMediaQueries
    | CaptureWebSocketSendDeviceCapture

export type CaptureWebSocketSendDefaultDevices = {
    type: 'default-devices'
    devices: Array<DeviceDefinition>
}

export type CaptureWebSocketSendQueriedDevices = {
    type: 'queried-devices'
    query: string
    devices: Array<DeviceDefinition>
}

export type CaptureWebSocketSendMediaQueries = {
    type: 'css'
    url: string
    css: Array<ParsedCss>
}

// todo send as binary
export type CaptureWebSocketSendDeviceCapture = {
    type: 'device-capture'
    url: string
    device: string
    screenshot: string
}
