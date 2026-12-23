export type NewSiteEventDetail = {
    host: string
}

export type NewSitePageEventDetail = {
    page: OpenPage
}

export class PlunderSites extends EventTarget {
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
                new CustomEvent<NewSiteEventDetail>('site:new', {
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
        this.dispatchEvent(
            new CustomEvent<NewSitePageEventDetail>('page:new', {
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
