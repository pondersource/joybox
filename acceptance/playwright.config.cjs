const { defineConfig } = require('@playwright/test');

// The tests use the static site in dist/, see APP_NOTES.md for how to build it.
module.exports = defineConfig({
  testDir: '.',
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://127.0.0.1:8210',
    locale: 'en-US',
    // The app has test shortcuts that it turns on when it sees "HeadlessChrome".
    launchOptions: { args: ['--user-agent=Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'] },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'stub', testMatch: 'stub.spec.cjs', use: { serviceWorkers: 'block' } },
    { name: 'real rs.js', testMatch: 'remotestorage.spec.cjs' },
  ],
  webServer: [
    { command: 'node site-server.cjs', url: 'http://127.0.0.1:8210/play' },
    { command: 'node storage-server.cjs', url: 'http://127.0.0.1:8112', gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 } },
  ],
});
