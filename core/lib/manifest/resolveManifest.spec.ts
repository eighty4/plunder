import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { parseCssForMediaQueries } from '../css/cssParse.ts'
import type { CaptureScreenshotsOptions } from '../screenshots/captureScreenshots.ts'
import { resolveCaptureManifest } from './resolveManifest.ts'

function makeCaptureScreenshotsOpts(
    partial: Partial<CaptureScreenshotsOptions>,
): CaptureScreenshotsOptions {
    return {
        browser: 'firefox',
        deviceQueries: false,
        headless: true,
        modernDevices: false,
        mediaQueries: false,
        outDir: 'outdir',
        progress: () => {},
        urls: ['https://eighty4.tech'],
        ...partial,
    }
}

describe('resolveCaptureManifest', () => {
    it('resolves media query screenshots', () => {
        const css = '@media (min-width: 1250px) {* {background: cyan;}}'
        const parseResult = parseCssForMediaQueries({
            url: 'https://eighty4.tech',
            css: [
                {
                    code: Buffer.from(css),
                    location: {
                        external: true,
                        url: 'https://eighty4.tech/styles.css',
                    },
                },
            ],
        })
        const result = resolveCaptureManifest(
            'dir/path',
            'url',
            parseResult.css,
            makeCaptureScreenshotsOpts({ mediaQueries: true }),
        )
        assert.deepEqual(result, {
            dir: 'dir/path',
            devices: [],
            screenshots: {
                'w_599.png': {
                    browser: 'firefox',
                    pageSpec: {
                        viewport: {
                            height: 600,
                            width: 599,
                        },
                    },
                },
                'w_600.png': {
                    browser: 'firefox',
                    pageSpec: {
                        viewport: {
                            height: 600,
                            width: 600,
                        },
                    },
                },
                'w_800.png': {
                    browser: 'firefox',
                    pageSpec: {
                        viewport: {
                            height: 600,
                            width: 800,
                        },
                    },
                },
                'w_801.png': {
                    browser: 'firefox',
                    pageSpec: {
                        viewport: {
                            height: 600,
                            width: 801,
                        },
                    },
                },
            },
            url: 'url',
        })
    })

    it('resolves landscape/portrait device screenshots', () => {
        const result = resolveCaptureManifest('dir/path', 'url', [], {
            browser: 'firefox',
            deviceQueries: ['iPhone 15 Pro Max'],
        } as CaptureScreenshotsOptions)
        assert.deepEqual(result, {
            dir: 'dir/path',
            devices: [
                {
                    definition: {
                        browser: 'webkit',
                        label: 'iPhone 15 Pro Max',
                        type: 'mobile',
                        landscape: {
                            deviceScaleFactor: 3,
                            viewport: {
                                width: 814,
                                height: 380,
                            },
                        },
                        portrait: {
                            deviceScaleFactor: 3,
                            viewport: {
                                width: 430,
                                height: 739,
                            },
                        },
                    },
                    landscape: 'iphone-15-pro-max_landscape.png',
                    portrait: 'iphone-15-pro-max_portrait.png',
                },
            ],
            mediaQueryBreakpoints: [],
            screenshots: {
                'iphone-15-pro-max_landscape.png': {
                    browser: 'webkit',
                    pageSpec: {
                        deviceScaleFactor: 3,
                        viewport: {
                            width: 814,
                            height: 380,
                        },
                    },
                },
                'iphone-15-pro-max_portrait.png': {
                    browser: 'webkit',
                    pageSpec: {
                        deviceScaleFactor: 3,
                        viewport: {
                            width: 430,
                            height: 739,
                        },
                    },
                },
            },
            url: 'url',
        })
    })

    it('resolves desktop device screenshots', () => {
        const opts = {
            browser: 'firefox',
            deviceQueries: ['Desktop Chrome', 'Desktop Chrome HiDPI'],
        } as CaptureScreenshotsOptions
        const result = resolveCaptureManifest('dir/path', 'url', [], opts)
        assert.deepEqual(result, {
            dir: 'dir/path',
            devices: [
                {
                    definition: {
                        browser: 'chromium',
                        label: 'Desktop Chrome',
                        type: 'desktop',
                        landscape: {
                            deviceScaleFactor: 1,
                            viewport: {
                                width: 1280,
                                height: 720,
                            },
                        },
                    },
                    landscape: 'desktop-chrome.png',
                    portrait: undefined,
                },
                {
                    definition: {
                        browser: 'chromium',
                        label: 'Desktop Chrome HiDPI',
                        type: 'desktop',
                        landscape: {
                            deviceScaleFactor: 2,
                            viewport: {
                                width: 1280,
                                height: 720,
                            },
                        },
                    },
                    landscape: 'desktop-chrome-hidpi.png',
                    portrait: undefined,
                },
            ],
            mediaQueryBreakpoints: [],
            screenshots: {
                'desktop-chrome.png': {
                    browser: 'chromium',
                    pageSpec: {
                        deviceScaleFactor: 1,
                        viewport: {
                            width: 1280,
                            height: 720,
                        },
                    },
                },
                'desktop-chrome-hidpi.png': {
                    browser: 'chromium',
                    pageSpec: {
                        deviceScaleFactor: 2,
                        viewport: {
                            width: 1280,
                            height: 720,
                        },
                    },
                },
            },
            url: 'url',
        })
    })
})
