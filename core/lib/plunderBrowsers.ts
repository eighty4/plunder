export const BrowserEngineValues = ['chromium', 'firefox', 'webkit'] as const

export type BrowserEngine = (typeof BrowserEngineValues)[number]

export type BrowserOptions = {
    deviceScaleFactor?: number
    viewport?: {
        height?: number
        width?: number
    }
}
