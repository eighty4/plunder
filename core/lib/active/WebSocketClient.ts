import WebSocket from 'ws'
import type { CaptureWebSocketSend } from './messageTypes.ts'

export class WebSocketClient extends WebSocket {
    sendJSON(o: CaptureWebSocketSend) {
        this.send(JSON.stringify(o))
    }
}
