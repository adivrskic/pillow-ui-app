import { chromium } from 'playwright-core';
import { server } from '../../scripts/preview.mjs';

/** Serves the built site and opens a browser, then closes both. */
export async function withSite(run) {
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}), args: ['--no-sandbox', '--disable-gpu'] });
  try {
    return await run(browser, `http://localhost:${server.address().port}`);
  } finally {
    await browser.close();
    server.close();
  }
}
