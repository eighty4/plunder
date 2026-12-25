import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, type PluginOption, type UserConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { CaptureWebSocketBuilder } from '@eighty4/plunder-core'

function parsePort(env: string): number | undefined {
    if (process.env[env]) {
        const port = parseInt(process.env[env], 10)
        if (isNaN(port)) {
            throw Error(`${env}=${process.env[env]} is not a valid port`)
        }
        return port
    }
}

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
            const portOfWeb = parsePort('VITE_PORT')
            const portOfWS = parsePort('PLUNDER_WS_PORT') || 8123
            await startWebSocket(portOfWS)
            return {
                plugins: [
                    react(),
                    babel({ presets: [reactCompilerPreset()] }),
                    plunderGlobalHtml(
                        Promise.resolve(
                            `globalThis['plunder']={mode:'active',port:${portOfWS}}`,
                        ),
                    ),
                ],
                server: {
                    port: portOfWeb,
                    proxy: {
                        '/plundering': {
                            target: `ws://localhost:${portOfWS}`,
                            ws: true,
                        },
                    },
                    strictPort: !!process.env.VITE_PORT,
                },
            }
    }
})

async function startWebSocket(portOfWS: number) {
    const startedFlag = Symbol.for('plunder-webapp-active.websocket-port')
    if (globalThis[startedFlag] === portOfWS) {
        console.debug('Plunder WebSocket API already running on', portOfWS)
        return
    } else if (globalThis[startedFlag]) {
        console.error('Plunder WebSocket API running on unexpected port')
        throw TypeError('config change requires killing and restarting `vite`')
    } else {
        console.debug('Plunder WebSocket API starting on', portOfWS)
        new CaptureWebSocketBuilder().port(portOfWS).build()
        globalThis[startedFlag] = portOfWS
    }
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
