// Takes the manual screenshots. Run: node docs/manual-book/generator/capture.mjs [filter]
import { mkdirSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';

import { demoToken, mockApi } from './mock-api.mjs';
import { SHOTS } from './shots.mjs';

const BASE = 'http://127.0.0.1:5173';
const OUT = new URL('../screenshots/', import.meta.url).pathname;
const MODES = {
  desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, maxHeight: 1150 },
  mobile: { ...devices['Pixel 5'], viewport: { width: 393, height: 851 }, deviceScaleFactor: 2, maxHeight: 1300 },
};
const filter = process.argv[2] ?? '';
const problems = new Set();
const browser = await chromium.launch({ args: ['--font-render-hinting=none'] });

for (const [mode, { maxHeight, ...options }] of Object.entries(MODES)) {
  mkdirSync(`${OUT}${mode}`, { recursive: true });

  for (const shot of SHOTS.filter(({ id, modes = [mode] }) => modes.includes(mode) && id.includes(filter))) {
    const context = await browser.newContext({ ...options, viewport: { ...options.viewport, ...(mode === 'desktop' && shot.wide ? { width: 1640, height: 900 } : {}) }, baseURL: BASE, locale: 'id-ID', timezoneId: 'Asia/Jakarta', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -6.2, longitude: 106.8 } });

    await mockApi(context, (text) => problems.add(text));
    if (!shot.guest) {
      await context.addInitScript((token) => { localStorage.setItem('access_token', token); }, demoToken());
      await context.addCookies([{ name: 'quoteflow_username', value: 'demo.admin', url: BASE }]);
    }

    const page = await context.newPage();

    page.setDefaultTimeout(8000);
    page.on('pageerror', (error) => /WebSocket|sandboxed/.test(error.message) || problems.add(`${mode}/${shot.id}: ${error.message}`));
    try {
      await page.goto(shot.path);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);
      if (shot.run) {
        await shot.run(page, mode);
        await page.waitForTimeout(600);
      }
      if (shot.to && !page.url().endsWith(shot.to)) problems.add(`${mode}/${shot.id}: at ${page.url()}`);
      if (!shot.run && new URL(page.url()).pathname !== shot.path) problems.add(`${mode}/${shot.id}: redirected to ${page.url()}`);
      // Pages scroll inside the layout: grow the window so the content fits.
      if (!shot.fixed) {
        const hidden = await page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('*')].filter((el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.clientHeight > 300 && el.clientWidth > innerWidth * 0.5).map((el) => el.scrollHeight - el.clientHeight)));
        const height = Math.min(maxHeight, page.viewportSize().height + hidden);

        await page.setViewportSize({ width: page.viewportSize().width, height });
      }
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}${mode}/${shot.id}.jpg`, type: 'jpeg', quality: 82 });
    } catch (error) {
      problems.add(`${mode}/${shot.id}: ${error.message.split('\n').slice(0, 3).join(' | ')}`);
      await page.screenshot({ path: `${OUT}${mode}/${shot.id}.jpg`, type: 'jpeg', quality: 60 });
    }
    await context.close();
  }
}
await browser.close();
console.log(problems.size ? [...problems].join('\n') : 'OK');
