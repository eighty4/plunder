import { defineConfig, devices } from '@playwright/test'

const TEST_PLUNDER_ROOT = '.test-plunder'

type PlunderReportTest = 'single-page' | 'multiple-pages'

type PlunderWebServer = {
    testPlunderDir: PlunderReportTest
    port: number
}

const servers: Record<PlunderReportTest, PlunderWebServer> = {
    'single-page': {
        testPlunderDir: 'single-page',
        port: 7900,
    },
    'multiple-pages': {
        testPlunderDir: 'multiple-pages',
        port: 7979,
    },
}

export type PlunderTestParams = { baseURL: string }

export function singlePageConfig(): PlunderTestParams {
    return getPlunderTestParams('single-page')
}

export function multiPageConfig(): PlunderTestParams {
    return getPlunderTestParams('multiple-pages')
}

function getPlunderTestParams(test: PlunderReportTest): PlunderTestParams {
    return {
        baseURL: 'http://localhost:' + servers[test].port,
    }
}

export default defineConfig({
    outputDir: '.playwright/results',
    testDir: 'e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: [['html', { outputFolder: '.playwright/report' }]],
    use: {
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: Object.values(servers).map(server => ({
        command: 'pnpm dev',
        env: {
            PLUNDER_OUT_DIR: `${TEST_PLUNDER_ROOT}/${server.testPlunderDir}`,
            VITE_PORT: `${server.port}`,
        },
        url: `http://localhost:${server.port}`,
        reuseExistingServer: false,
        stdout: 'pipe',
        stderr: 'pipe',
    })),
})
