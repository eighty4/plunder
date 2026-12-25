import type { CaptureWebSocketRecvOpenPage } from '@eighty4/plunder-core'

export const E_SITE_NEW = 'site:new'
export const E_PAGE_NEW = 'page:new'
export const E_PAGE_ACTIVE = 'page:active'

export type NewSiteEventDetail = {
    host: string
}

export type NewSitePageEventDetail = {
    page: OpenPage
}

export type PageActiveEventDetail = {
    page: OpenPage
}

type CurrentOpenPage = {
    host: string
    path: string
}

export class PlunderSites extends EventTarget {
    #currentPage: CurrentOpenPage | null = null
    #pagesByUrl: Record<string, OpenPage> = {}
    #sitesByHost: Record<string, OpenSite> = {}
    #socket: PlunderSocket

    constructor(socket: PlunderSocket) {
        super()
        this.#socket = socket
    }

    getSite(host: string): OpenSite {
        return this.#sitesByHost[host]
    }

    openPage(url: URL) {
        const openSite = this.#sitesByHost[url.host]
        if (openSite) {
            openSite.addPage(
                (this.#pagesByUrl[url.toString()] = new OpenPage(
                    this.#socket,
                    url,
                )),
            )
        } else {
            this.#sitesByHost[url.host] = new OpenSite(
                this.#socket,
                new OpenPage(this.#socket, url),
            )
            this.dispatchEvent(
                new CustomEvent<NewSiteEventDetail>(E_SITE_NEW, {
                    detail: {
                        host: url.host,
                    },
                }),
            )
        }
    }
}

export class OpenSite extends EventTarget {
    #host: string

    get host() {
        return this.#host
    }

    #pages: Record<string, OpenPage>

    get pages(): Array<OpenPage> {
        return Object.values(this.#pages)
    }

    #socket: PlunderSocket

    constructor(socket: PlunderSocket, page: OpenPage) {
        super()
        this.#socket = socket
        this.#host = page.host
        this.#pages = { [page.path]: page }
    }

    // todo package scope leak
    addPage(page: OpenPage) {
        if (page.host !== this.host) throw TypeError()
        if (this.#pages[page.path]) {
            return
        }
        this.#pages[page.path] = page
        this.dispatchEvent(
            new CustomEvent<NewSitePageEventDetail>(E_PAGE_NEW, {
                detail: {
                    page,
                },
            }),
        )
    }
}

export class OpenPage extends EventTarget {
    #url: URL

    get host(): string {
        return this.#url.host
    }

    get path(): string {
        return this.#url.pathname
    }

    #socket: PlunderSocket

    constructor(socket: PlunderSocket, url: URL) {
        super()
        this.#socket = socket
        this.#url = url
        this.#sendMessage({
            type: 'open-page',
            url: url.toString(),
        })
    }

    #sendMessage(msg: CaptureWebSocketRecvOpenPage) {
        this.#socket.sendJSON(msg)
    }
}

export type WebSocketEventHandler = (e: 'open' | 'close' | 'error') => void

export class PlunderSocket {
    static create(): PlunderSocket {
        const port = 5173
        return new PlunderSocket(`ws://localhost:${port}/plundering`)
    }

    #apiUrl: URL

    // todo binaryType?
    #ws: WebSocket

    // #wsEvents: WebSocketEventHandler

    constructor(apiUrl: `ws://${string}`) {
        this.#apiUrl = new URL(apiUrl)
        this.#ws = new WebSocket(this.#apiUrl)
        // this.#wsEvents = null
        this.#ws.onclose = this.#wsClose
        this.#ws.onopen = this.#wsOpen
        this.#ws.onerror = this.#wsError
        this.#ws.onmessage = this.#wsMessage
    }

    sendJSON(obj: any) {
        this.#ws.send(JSON.stringify(obj))
    }

    get open(): boolean {
        return this.#ws.readyState === WebSocket.OPEN
    }

    #wsOpen = (_e: Event) => {
        console.debug('WebSocket open')
        // this.#wsEvents(e.type as 'open')
    }

    #wsMessage = (e: MessageEvent) => {
        console.debug('WebSocket message', e.lastEventId, typeof e.data)
    }

    #wsClose = (e: CloseEvent) => {
        console.debug('WebSocket closed', e.code, e.reason, e.wasClean)
        // this.#wsEvents(e.type as 'close')
    }

    #wsError = (_e: Event) => {
        console.debug('WebSocket error')
        // this.#wsEvents(e.type as 'error')
    }
}
