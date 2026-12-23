import assert from 'node:assert/strict'
import { suite, test } from 'node:test'
import { devices } from 'playwright-core'
import {
    cssMediaQueryFilename,
    deviceFilenamePrefix,
} from './screenshotFilenames.ts'
import type {
    ScreenshotConfiguration,
    ScreenshotFilename,
} from '../CaptureScreenshotManifest.ts'

suite('cssMediaQueryFilename', () => {
    test('all nulls', () => {
        const configs: Array<ScreenshotConfiguration> = [
            { browser: null, pageSpec: {} },
            { browser: null, pageSpec: { viewport: {} } },
        ]
        for (const config of configs) {
            assert.equal(cssMediaQueryFilename(config), 'null_null_null.png')
        }
    })
    test('width and/or height', () => {
        const configs: Array<[ScreenshotConfiguration, ScreenshotFilename]> = [
            [
                { browser: null, pageSpec: { viewport: { width: 100 } } },
                'null_100_null.png',
            ],
            [
                { browser: null, pageSpec: { viewport: { height: 100 } } },
                'null_null_100.png',
            ],
            [
                {
                    browser: null,
                    pageSpec: { viewport: { width: 100, height: 100 } },
                },
                'null_100_100.png',
            ],
        ]
        for (const [config, expected] of configs) {
            assert.equal(cssMediaQueryFilename(config), expected)
        }
    })
    test('specific browser', () => {
        const configs: Array<[ScreenshotConfiguration, ScreenshotFilename]> = [
            [{ browser: 'chromium', pageSpec: {} }, 'chromium_null_null.png'],
            [{ browser: 'firefox', pageSpec: {} }, 'firefox_null_null.png'],
            [{ browser: 'webkit', pageSpec: {} }, 'webkit_null_null.png'],
        ]
        for (const [config, expected] of configs) {
            assert.equal(cssMediaQueryFilename(config), expected)
        }
    })
})

suite('deviceFilenamePrefix', () => {
    suite('on playwright devices', () => {
        const deviceLabels = () =>
            Object.keys(devices).filter(label => !label.endsWith('landscape'))

        test('strips special characters', () => {
            deviceLabels().forEach(label => {
                const prefix = deviceFilenamePrefix(label)
                const message = `device \`${label}\` resulted in \`${prefix}\``
                assert.ok(/[a-z_\d]+/.test(prefix), message)
                assert.ok(!/__/.test(prefix), message)
            })
        })
    })
})
