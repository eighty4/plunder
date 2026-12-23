import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
    outputDir: '.playwright/results',
    testDir: 'e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: [['html', { outputFolder: '.playwright/report' }]],
    use: {
        baseURL: 'http://localhost:7009',
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: {
        command: 'pnpm dev',
        env: {
            PLUNDER_WS_PORT: '7090',
            VITE_PORT: '7009',
        },
        url: `http://localhost:7009`,
        reuseExistingServer: false,
        stdout: 'pipe',
        stderr: 'pipe',
    },
})
