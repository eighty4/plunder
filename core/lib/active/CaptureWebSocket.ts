import type { Server as HttpServer } from 'node:http'
import WebSocket, {
    WebSocketServer,
    type Server as CustomWebSocketServer,
} from 'ws'
import { ActiveCapture } from './ActiveCapture.ts'
import { WebSocketClient } from './WebSocketClient.ts'
import { createHttpServer } from './createHttpServer.ts'

export type CaptureWebSocket = {
    get port(): number
    shutdown(): Promise<void>
}

export class CaptureWebSocketBuilder {
    #port: number = 7944
    #serveUI: false | string = false

    // WS port defaults to 7944
    port(port: number): this {
        this.#port = port
        return this
    }

    // absolute path to webapp index.html or false to disable
    serveUI(serveUI: string): this {
        this.#serveUI = serveUI
        return this
    }

    build(): CaptureWebSocket {
        return new CaptureWebSocketImpl({
            apiPath: '/plundering',
            port: this.#port,
            serveUI: this.#serveUI,
        })
    }
}

type CaptureWebSocketOpts = {
    apiPath: `/${string}`
    port: number
    serveUI: false | string
}

class CaptureWebSocketImpl implements CaptureWebSocket {
    #apiPath: `/${string}`
    #capture: ActiveCapture
    #port: number
    #server: HttpServer
    #wss: CustomWebSocketServer<typeof WebSocketClient>

    constructor(opts: CaptureWebSocketOpts) {
        this.#apiPath = opts.apiPath
        this.#port = opts.port
        this.#server = createHttpServer(this.#port, opts.serveUI)
        this.#wss = new WebSocketServer({
            noServer: true,
            WebSocket: WebSocketClient,
        })
        this.#server.on('upgrade', (req, socket, head) => {
            if (req.url === this.#apiPath) {
                this.#wss.handleUpgrade(req, socket, head, (ws: WebSocket) => {
                    this.#wss.emit('connection', ws, req)
                })
            } else {
                console.warn(`upgrade ${req.url}`)
                socket.destroy()
            }
        })
        this.#server.listen(this.#port)
        this.#wss.on('connection', this.#onConnection)
        this.#capture = new ActiveCapture(() => Array.from(this.#wss.clients))
    }

    get port(): number {
        return this.#port
    }

    #onConnection = (ws: WebSocketClient) => {
        this.#capture.onConnection(ws)
        ws.on('message', (data: WebSocket.RawData, isBinary: boolean) => {
            this.#onMessage(ws, data, isBinary)
        })
        ws.on('close', () => {
            console.log('ws close')
        })
    }

    #onMessage = (
        ws: WebSocketClient,
        data: WebSocket.RawData,
        isBinary: boolean,
    ) => {
        if (data instanceof Buffer) {
            this.#capture.onMessage(ws, JSON.parse(data.toString('utf8')))
        } else if (typeof data === 'string') {
            console.warn('unexpected data type from WebSocket.RawData')
            this.#capture.onMessage(ws, JSON.parse(data))
        } else {
            console.log(typeof data, isBinary)
        }
    }

    async shutdown(): Promise<void> {
        await new Promise(res => this.#server.close(res))
        await new Promise<void>((res, rej) =>
            this.#wss.close(err => {
                if (err) {
                    rej(err)
                } else {
                    res()
                }
            }),
        )
        await this.#capture.shutdown()
    }
}
