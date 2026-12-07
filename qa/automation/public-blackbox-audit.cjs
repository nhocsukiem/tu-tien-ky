'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const url = 'https://nhocsukiem.github.io/tu-tien-ky/';
const root = process.env.QA_ROOT;
if (!root) throw Error('QA_ROOT required');
const dir = path.join(root, 'qa/evidence/public');
const results = [];
const telemetry = { pageErrors: [], consoleErrors: [], failedRequests: [], httpErrors: [], requests: [] };
let pass = 0, fail = 0;
function item(name, status, detail) {
  results.push({ name, status, detail });
  if (status === 'PASS') pass++; else fail++;
  console.log(`${status} ${name} ${JSON.stringify(detail)}`);
}
async function check(name, fn) {
  try { item(name, 'PASS', await fn()); }
  catch (e) { item(name, 'FAIL', { error: String(e.stack || e) }); }
}
async function snap(page, relative) {
  const file = path.join(dir, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file });
  return relative;
}
async function measure(page) {
  return page.evaluate(() => ({
    width: innerWidth,
    height: innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    buttons: [...document.querySelectorAll('button')].filter(x => !x.hidden && getComputedStyle(x).display !== 'none').length,
    brokenImages: [...document.images].filter(i => i.currentSrc && i.complete && i.naturalWidth === 0).map(i => i.currentSrc)
  }));
}
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.on('pageerror', e => telemetry.pageErrors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') telemetry.consoleErrors.push(m.text()); });
  page.on('requestfailed', r => telemetry.failedRequests.push({ url: r.url(), error: r.failure()?.errorText }));
  page.on('request', r => telemetry.requests.push({ url: r.url(), type: r.resourceType() }));
  page.on('response', r => { if (r.status() >= 400) telemetry.httpErrors.push({ url: r.url(), status: r.status() }); });
  const started = Date.now();
  try {
    await check('public clean entry and first action', async () => {
      const response = await page.goto(url, { waitUntil: 'load' });
      assert.equal(response.status(), 200);
      assert.equal(await page.locator('#continueGame').isHidden(), true);
      const initial = await measure(page);
      await snap(page, 'desktop/blackbox-entry-1440x900.png');
      await page.locator('#nameIn').fill('Black Box QA');
      await page.getByRole('button', { name: 'Thức tỉnh linh căn' }).click();
      await page.getByRole('button', { name: 'Bắt đầu tu tiên' }).click();
      assert.equal(await page.locator('#roll').isHidden(), true);
      await page.locator('#bAuto').click();
      const before = JSON.parse(await page.evaluate(() => localStorage.getItem('tutien_save_v2')));
      await page.getByRole('button', { name: 'Tu luyện 1 tháng' }).click();
      const after = JSON.parse(await page.evaluate(() => localStorage.getItem('tutien_save_v2')));
      assert.ok(after.m > before.m && after.qi > before.qi);
      await snap(page, 'desktop/blackbox-cultivation-1440x900.png');
      return { initial, firstActionMs: Date.now() - started, clicksToFirstMeaningfulAction: 3, before: { m: before.m, qi: before.qi }, after: { m: after.m, qi: after.qi }, observedVersion: await page.locator('#verBadge').textContent() };
    });
    await check('public responsive viewport matrix', async () => {
      const viewports = [
        [1920, 1080], [1440, 900], [1366, 768], [1280, 800],
        [1024, 768], [768, 1024], [430, 932], [390, 844],
        [375, 812], [360, 640], [320, 568]
      ];
      const rows = [];
      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => scrollTo(0, 0));
        const m = await measure(page);
        rows.push(m);
        assert.ok(m.scrollWidth <= m.width, `horizontal overflow ${width}x${height}`);
        if ([1920, 768, 390, 320].includes(width)) await snap(page, `${width <= 768 ? 'mobile' : 'desktop'}/blackbox-cultivation-${width}x${height}.png`);
      }
      return rows;
    });
    await check('public world selection, navigation and save reload', async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      const before = JSON.parse(await page.evaluate(() => localStorage.getItem('tutien_save_v2')));
      await page.getByRole('button', { name: 'Thiên Địa' }).click();
      await page.getByRole('button', { name: 'Chọn vị trí Cốc Tụ Linh trên bản đồ' }).click();
      await snap(page, 'mobile/blackbox-world-selected-390x844.png');
      const selected = JSON.parse(await page.evaluate(() => localStorage.getItem('tutien_save_v2')));
      assert.equal(selected.world.currentLocationId, 'location:coctu');
      assert.equal(selected.m, before.m);
      await page.getByRole('button', { name: 'Về Tu hành' }).click();
      await page.getByRole('button', { name: 'Lưu', exact: true }).click();
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.locator('#continueGame').isVisible(), true);
      await page.locator('#continueGame').click();
      const restored = JSON.parse(await page.evaluate(() => localStorage.getItem('tutien_save_v2')));
      assert.equal(restored.world.currentLocationId, 'location:coctu');
      assert.equal(restored.m, selected.m);
      return { beforeMonth: before.m, selectedMonth: selected.m, restoredMonth: restored.m, location: restored.world.currentLocationId, viewport: '390x844' };
    });
    await check('public mobile bag garden alchemy and settings screens', async () => {
      const screens = [];
      await page.getByRole('button', { name: 'Túi trữ vật' }).click();
      assert.equal(await page.getByRole('dialog', { name: 'Túi trữ vật' }).isVisible(), true);
      screens.push(await snap(page, 'mobile/blackbox-bag-390x844.png'));
      await page.getByRole('button', { name: 'Đóng túi' }).last().click();
      await page.getByRole('button', { name: 'Vào Linh Điền' }).click();
      assert.equal(await page.getByRole('tab', { name: 'Linh Điền' }).isVisible(), true);
      screens.push(await snap(page, 'mobile/blackbox-garden-390x844.png'));
      await page.getByRole('button', { name: 'Đóng Linh Dược' }).click();
      await page.getByRole('button', { name: 'Đan Đạo' }).click();
      assert.equal(await page.getByRole('heading', { name: 'Đan Đạo' }).isVisible(), true);
      screens.push(await snap(page, 'mobile/blackbox-alchemy-390x844.png'));
      const panel = page.locator('#ddPanel');
      await panel.getByRole('button', { name: 'Đóng', exact: true }).click();
      const m = await measure(page);
      assert.ok(m.scrollWidth <= m.width);
      return { screens, viewport: '390x844', layout: m };
    });
    await check('public corrupt save recovery in isolated profile', async () => {
      const isolated = await browser.newContext({ viewport: { width: 390, height: 844 } });
      await isolated.addInitScript(() => localStorage.setItem('tutien_save_v2', '{invalid-json'));
      const p = await isolated.newPage();
      try {
        await p.goto(url, { waitUntil: 'load' });
        const raw = await p.evaluate(() => localStorage.getItem('tutien_save_v2'));
        const hidden = await p.locator('#continueGame').isHidden();
        const notice = await p.locator('#emptySlotText').textContent();
        await snap(p, 'mobile/blackbox-corrupt-save-390x844.png');
        assert.equal(raw, '{invalid-json');
        assert.equal(hidden, true);
        assert.match(notice, /chưa thể đọc/i);
        return { rawPreserved: true, continueHidden: hidden, notice };
      } finally { await isolated.close(); }
    });
    await check('public load, request and image telemetry', async () => {
      const metrics = await page.evaluate(() => {
        const n = performance.getEntriesByType('navigation')[0];
        return {
          domContentLoadedMs: n?.domContentLoadedEventEnd,
          loadMs: n?.loadEventEnd,
          transferSize: n?.transferSize,
          domNodes: document.querySelectorAll('*').length,
          brokenImages: [...document.images].filter(i => i.currentSrc && i.complete && i.naturalWidth === 0).map(i => i.currentSrc)
        };
      });
      assert.deepEqual(metrics.brokenImages, []);
      assert.deepEqual(telemetry.pageErrors, []);
      assert.deepEqual(telemetry.httpErrors, []);
      return { ...metrics, requestCount: telemetry.requests.length, failedRequests: telemetry.failedRequests, consoleErrors: telemetry.consoleErrors };
    });
  } finally { await context.close(); await browser.close(); }
  const output = { url, browser: 'Chromium headless', pass, fail, results, telemetry };
  fs.mkdirSync(path.join(dir, 'logs'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'logs/public-blackbox-audit.json'), JSON.stringify(output, null, 2));
  process.exitCode = fail ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
