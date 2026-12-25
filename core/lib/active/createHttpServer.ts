import { createReadStream } from 'node:fs'
import {
    createServer,
    type IncomingMessage,
    type Server,
    type ServerResponse,
} from 'node:http'
import { Transform } from 'node:stream'

export function createHttpServer(
    port: number,
    serveUI: false | string,
): Server {
    return createServer(
        serveUI ? createRequestListener(port, serveUI) : notFound,
    )
}

function notFound(_: IncomingMessage, res: ServerResponse) {
    res.statusCode = 404
    res.end()
}

function createRequestListener(
    port: number,
    webappPath: string,
): (req: IncomingMessage, res: ServerResponse) => void {
    return (req, res) => {
        if (req.url !== '/') {
            notFound(req, res)
            return
        }
        const reading = createReadStream(webappPath)
        res.setHeader('Content-Type', 'text/html')
        const appendBootstrap = new Transform({
            transform(chunk, _encoding, cb) {
                cb(null, chunk)
            },
            flush(cb) {
                const bootstrap = `<script>globalThis['plunder']={mode:'active',port:${port}}</script>`
                this.push(Buffer.from(bootstrap))
                cb()
            },
        })
        reading.pipe(appendBootstrap).pipe(res)
        reading.on('error', err => {
            console.error(
                `GET ${req.url} file read ${webappPath} error ${err.message}`,
            )
            res.statusCode = 500
            res.end()
        })
    }
}
