import { createReadStream, existsSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import http from 'node:http'
import { join } from 'node:path'
import path from 'node:path/posix'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig, type PluginOption, type UserConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Organization order
//  Env / config / debug output
//  Vite defineConfig export
//  FS parsing .plunder out dir

function parsePort(env: string): number | undefined {
    if (process.env[env]) {
        const port = parseInt(process.env[env], 10)
        if (isNaN(port)) {
            throw Error(`${env}=${process.env[env]} is not a valid port`)
        }
        return port
    }
}

const bold = (s: string) => `\u001b[1m${s}\u001b[0m`

const grey = (s: string) => `\u001b[90m${s}\u001b[0m`

const red = (s: string) => `\u001b[31m${s}\u001b[0m`

// https://vite.dev/config/
// https://www.npmjs.com/package/@vitejs/plugin-react
// https://www.npmjs.com/package/vite-plugin-singlefile
export default defineConfig(async ({ command }): Promise<UserConfig> => {
    switch (command) {
        case 'build':
            return {
                plugins: [
                    react(),
                    babel({ presets: [reactCompilerPreset()] }),
                    viteSingleFile(),
                ],
            }
        case 'serve':
            const outDir = resolveOutDir()
            const port = await startPlunderOutDirHttpServer(outDir)
            return {
                plugins: [
                    react(),
                    babel({ presets: [reactCompilerPreset()] }),
                    plunderGlobalHtml(readCaptureManifests(outDir)),
                ],
                server: {
                    port: parsePort('VITE_PORT'),
                    proxy: {
                        '^.*\\.png': {
                            target: `http://localhost:${port}`,
                        },
                    },
                    strictPort: !!process.env.VITE_PORT,
                },
            }
    }
})

function resolveOutDir(): string | never {
    const outDir = process.env.PLUNDER_OUT_DIR ?? '.plunder'
    const outDirPrint = ['Plunder out dir:', bold(outDir!)]
    if (!process.env.PLUNDER_OUT_DIR?.length) {
        outDirPrint.push(grey('(default, configure with env PLUNDER_OUT_DIR)'))
    }
    console.debug(...outDirPrint)
    if (!existsSync(outDir)) {
        errorExit(
            `out dir not found, write plunder output to ${bold(outDir!)} and re-run Vite`,
        )
    }
    return outDir
}

function errorExit(msg: string): never {
    console.error(red('error:'), msg)
    process.exit(1)
}

// plugin that writes globalThis.plunder to HTML document
function plunderGlobalHtml(seed: Promise<string>): PluginOption {
    return {
        apply: 'serve',
        name: 'html-transform',
        async transformIndexHtml(html) {
            return `<script>${await seed}</script>${html}`
        },
    }
}

async function startPlunderOutDirHttpServer(outDir: string): Promise<number> {
    const server = http.createServer((req, res) => {
        if (req.method !== 'GET') {
            res.writeHead(405)
            res.end()
        } else {
            const p = path.join(outDir, req.url!)
            const reading = createReadStream(p)
            res.setHeader('Content-Type', 'image/png')
            reading.pipe(res)
            reading.on('error', err => {
                console.error(
                    `GET ${req.url} file read ${p} error ${err.message}`,
                )
                res.statusCode = 500
                res.end()
            })
        }
    })
    return new Promise((res, rej) => {
        server.listen(() => {
            const address = server.address()
            if (
                typeof address !== 'string' &&
                typeof address?.port === 'number'
            ) {
                res(address.port)
            } else {
                rej('http server address info is garbagio')
            }
        })
    })
}

async function readCaptureManifests(outDir: string): Promise<string> {
    const dirs = await collectPlunderOutDirs(outDir)
    const manifests = await Promise.all(
        dirs.map(async dir => {
            const manifest = await readFile(join(dir, 'plunder.json'))
            return `globalThis['plunder']['webpages'].push(${manifest.toString()})`
        }),
    )
    return `globalThis['plunder']={mode:'result'};globalThis['plunder']['webpages']=[];${manifests.join(';')}`
}

async function collectPlunderOutDirs(p: string): Promise<Array<string>> {
    const result: Array<string> = []
    const children = await readdir(p, { withFileTypes: true })
    for (const child of children) {
        if (child.isDirectory()) {
            result.push(...(await collectPlunderOutDirs(join(p, child.name))))
        } else if (child.name === 'plunder.json') {
            result.push(p)
        }
    }
    return result
}
