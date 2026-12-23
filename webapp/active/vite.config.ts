import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, type PluginOption, type UserConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { launchCaptureWebSocket } from '@eighty4/plunder-core'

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
            await launchCaptureWebSocket({
                port: portOfWS,
                serveUI: false,
            })
            const seed = `globalThis['plunder']={mode:'active',port:${portOfWS}}`
            return {
                plugins: [
                    react(),
                    babel({ presets: [reactCompilerPreset()] }),
                    plunderGlobalHtml(Promise.resolve(seed)),
                ],
                server: {
                    port: portOfWeb,
                    proxy: {
                        '/plundering': {
                            target: `ws://localhost:${portOfWS}/plundering`,
                            ws: true,
                        },
                    },
                    strictPort: !!process.env.VITE_PORT,
                },
            }
    }
})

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
