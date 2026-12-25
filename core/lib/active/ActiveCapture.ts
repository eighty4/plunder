import EventEmitter from 'node:events'
import { BrowserManager } from '../playwright/playwrightProcess.ts'
import { parsePageForMediaQueries } from '../screenshots/pageParse.ts'
import type { CaptureWebSocketRecv } from './messageTypes.ts'
import type { WebSocketClient } from './WebSocketClient.ts'

type _State = {
    activity: Array<CaptureActivity>
}

abstract class CaptureActivity extends EventEmitter {
    #browsers: BrowserManager

    protected get browsers(): BrowserManager {
        return this.#browsers
    }

    #started: Date

    #ws: WebSocketClient

    protected get ws(): WebSocketClient {
        return this.#ws
    }

    constructor(browsers: BrowserManager, ws: WebSocketClient) {
        super()
        this.#browsers = browsers
        this.#started = new Date()
        this.#ws = ws
    }

    abstract init(): void

    abstract label(): string

    protected completed() {
        this.emit('done')
    }

    durationMS(): number {
        return Date.now() - this.#started.getTime()
    }
}

class OpenPageActivity extends CaptureActivity {
    #url: string

    constructor(browsers: BrowserManager, ws: WebSocketClient, url: string) {
        super(browsers, ws)
        this.#url = url
    }

    async init() {
        const page = await this.browsers.newPage('chromium', true)
        const { css } = await parsePageForMediaQueries(page, this.#url)
        this.ws.sendJSON({
            type: 'css',
            url: this.#url,
            css,
        })
        this.completed()
    }

    label(): string {
        throw new Error(`opening page: \`${this.#url}\``)
    }
}

export type GetConnectedClients = () => Array<WebSocketClient>

export class ActiveCapture {
    #browsers: BrowserManager = new BrowserManager()

    // @ts-ignore
    #clients: GetConnectedClients

    #state: _State = { activity: [] }

    constructor(clients: GetConnectedClients) {
        this.#clients = clients
    }

    onConnection(_ws: WebSocketClient) {
        console.log('ws open')
    }

    onMessage(ws: WebSocketClient, msg: CaptureWebSocketRecv) {
        let activity: CaptureActivity
        try {
            activity = this.#validateAndMap(ws, msg)
        } catch (e) {
            console.warn('invalid websocket msg:', e)
            ws.close()
            return
        }
        this.#addActivity(activity)
    }

    #addActivity(activity: CaptureActivity) {
        this.#state.activity.push(activity)
        activity.once('done', () => {
            const index = this.#state.activity.indexOf(activity)
            if (index !== -1) {
                this.#state.activity.splice(index, 1)
            }
        })
    }

    #validateAndMap(
        ws: WebSocketClient,
        msg: CaptureWebSocketRecv,
    ): CaptureActivity {
        switch (msg.type) {
            case 'open-page':
                if (typeof msg.url !== 'string') {
                    throw TypeError(msg.type + ' url must be a string')
                } else if (!URL.canParse(msg.url)) {
                    throw TypeError(msg.type + ' url is not valid')
                }
                return new OpenPageActivity(this.#browsers, ws, msg.url)
            default:
                throw TypeError('bunk websocket msg type')
        }
    }

    async shutdown() {
        await this.#browsers.shutdown()
    }
}
