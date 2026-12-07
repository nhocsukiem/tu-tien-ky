'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.env.QA_ROOT;
if (!root) throw Error('QA_ROOT is required');
const { chromium, executablePath } = require(path.join(root, 'dev/browser-playwright.cjs'));
const base = 'http://127.0.0.1:8765/index.html';
const key = 'tutien_save_v2';
const outDir = path.join(root, 'qa/evidence');
const results = [];
let passed = 0, failed = 0;
function record(name, ok, detail) {
  results.push({ name, status: ok ? 'PASS' : 'FAIL', detail });
  if (ok) passed++; else failed++;
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'} ${name} ${JSON.stringify(detail)}\n`);
}
async function checked(name, fn) {
  if (process.env.QA_CASE && !name.includes(process.env.QA_CASE)) return;
  try { record(name, true, await fn()); }
  catch (e) { record(name, false, { error: String(e.stack || e) }); }
}
async function pageFor(browser, viewport, stored) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  const errors = [], badResponses = [], brokenRequests = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) badResponses.push({ status: r.status(), url: r.url() }); });
  page.on('requestfailed', r => brokenRequests.push({ url: r.url(), reason: r.failure()?.errorText }));
  await page.route('https://fonts.googleapis.com/**', route => route.fulfill({ body: '', contentType: 'text/css' }));
  await page.addInitScript(({ key, stored }) => {
    Math.random = () => .48;
    if (stored !== undefined) localStorage.setItem(key, stored);
  }, { key, stored });
  await page.goto(base, { waitUntil: 'load' });
  return { ctx, page, errors, badResponses, brokenRequests };
}
async function start(page, name = 'Release QA') {
  await page.locator('#rAuto').click();
  await page.locator('#nameIn').fill(name);
  await page.locator('#rGo').click();
  assert.equal(await page.locator('#roll').isHidden(), true);
  await page.locator('#bAuto').click();
  assert.equal(await page.evaluate(() => S.paused), true);
}
function noErrors(session) {
  if (session.errors.length || session.badResponses.length || session.brokenRequests.length)
    console.log('TELEMETRY ' + JSON.stringify({ errors: session.errors, badResponses: session.badResponses, brokenRequests: session.brokenRequests }));
  assert.deepEqual(session.errors, []);
  assert.deepEqual(session.badResponses, []);
  assert.deepEqual(session.brokenRequests, []);
}
(async () => {
  const browser = await chromium.launch({ executablePath, args: ['--disable-background-networking'] });
  try {
    await checked('corrupt save is preserved and Continue blocked', async () => {
      const bad = '{invalid-json';
      const s = await pageFor(browser, { width: 1280, height: 800 }, bad);
      try {
        const state = await s.page.evaluate(key => ({
          raw: localStorage.getItem(key),
          continueHidden: document.querySelector('#continueGame').hidden,
          notice: document.querySelector('#emptySlotText').textContent
        }), key);
        await s.page.screenshot({ path: path.join(outDir, 'desktop/corrupt-save-isolated-1280x800.png') });
        assert.equal(state.raw, bad);
        assert.equal(state.continueHidden, true);
        assert.match(state.notice, /chưa thể đọc/i);
        noErrors(s);
        return state;
      } finally { await s.ctx.close(); }
    });
    await checked('future world schema is preserved and Continue blocked', async () => {
      const fixture = JSON.parse(fs.readFileSync(path.join(root, 'dev/fixtures/f02-early-life.json'), 'utf8'));
      fixture.world = { v: 99, lifeGen: 1, currentLocationId: null, discoveredLocationIds: [], visitedLocationIds: [], progress: {} };
      const raw = JSON.stringify(fixture);
      const s = await pageFor(browser, { width: 1280, height: 800 }, raw);
      try {
        const state = await s.page.evaluate(key => ({ raw: localStorage.getItem(key), continueHidden: document.querySelector('#continueGame').hidden }), key);
        assert.equal(state.raw, raw);
        assert.equal(state.continueHidden, true);
        noErrors(s);
        return { preservedBytes: state.raw.length, continueHidden: state.continueHidden };
      } finally { await s.ctx.close(); }
    });
    await checked('storage write error is shown to player', async () => {
      const s = await pageFor(browser, { width: 1280, height: 800 });
      try {
        await start(s.page, 'Storage QA');
        await s.page.evaluate(key => {
          const original = Storage.prototype.setItem;
          Storage.prototype.setItem = function (k, value) {
            if (k === key) throw new DOMException('Quota exceeded', 'QuotaExceededError');
            return original.call(this, k, value);
          };
        }, key);
        await s.page.locator('#saveNow').click();
        const message = await s.page.locator('#saveStatus').innerText();
        assert.match(message, /Chưa thể lưu/i);
        noErrors(s);
        return { message };
      } finally { await s.ctx.close(); }
    });
    await checked('two tabs retain both manual actions', async () => {
      const s = await pageFor(browser, { width: 1280, height: 800 });
      try {
        await start(s.page, 'Two Tabs QA');
        const a = s.page;
        const b = await s.ctx.newPage();
        await b.goto(base, { waitUntil: 'load' });
        await b.locator('#continueGame').click();
        if (!(await b.evaluate(() => S.paused))) await b.locator('#bAuto').click();
        const before = await a.evaluate(() => ({ m: S.m, qi: S.qi, herb: S.herb }));
        await a.locator('#bCult').click();
        const afterA = await a.evaluate(() => ({ m: S.m, qi: S.qi, herb: S.herb }));
        await a.screenshot({ path: path.join(outDir, 'persistence/two-tabs-after-a-1280x800.png') });
        await b.locator('#saveConflict').waitFor({ state: 'visible' });
        const staleStored = await b.evaluate(key => localStorage.getItem(key), key);
        await b.locator('#reloadLatestSave').click();
        await b.locator('#continueGame').click();
        await b.locator('#bPlant').click();
        const afterB = await b.evaluate(() => ({ m: S.m, qi: S.qi, herb: S.herb }));
        await b.screenshot({ path: path.join(outDir, 'persistence/two-tabs-after-b-1280x800.png') });
        const stored = await b.evaluate(key => { const x = JSON.parse(localStorage.getItem(key)); return { m: x.m, qi: x.qi, herb: x.herb }; }, key);
        const c = await s.ctx.newPage();
        await c.goto(base, { waitUntil: 'load' });
        await c.locator('#continueGame').click();
        const restored = await c.evaluate(() => ({ m: S.m, qi: S.qi, herb: S.herb }));
        const both = stored.qi >= afterA.qi && stored.herb >= afterB.herb;
        if (!both || JSON.parse(staleStored).qi < afterA.qi) throw Error('Conflict recovery lost an action: ' + JSON.stringify({ before, afterA, afterB, stored, restored }));
        return { before, afterA, afterB, stored, restored, staleTabBlocked: true };
      } finally { await s.ctx.close(); }
    });
    await checked('100 manual cultivation actions keep finite persisted state', async () => {
      const s = await pageFor(browser, { width: 1280, height: 800 });
      try {
        await start(s.page, 'Stress QA');
        await s.page.evaluate(() => { S.evT = 1e9; S.pT = 1e9; }); // deterministic fixture: suppress random events
        const before = await s.page.evaluate(() => ({ m: S.m, qi: S.qi }));
        const t0 = Date.now();
        for (let i = 0; i < 100; i++) await s.page.locator('#bCult').click();
        const after = await s.page.evaluate(key => ({
          m: S.m, qi: S.qi, storedM: JSON.parse(localStorage.getItem(key)).m,
          storedQi: JSON.parse(localStorage.getItem(key)).qi,
          pending: S.ee.pending
        }), key);
        assert.equal(after.m, before.m + 100);
        assert.ok(Number.isFinite(after.qi) && after.qi > before.qi);
        assert.equal(after.storedM, after.m);
        assert.equal(after.storedQi, after.qi);
        assert.equal(after.pending, null);
        noErrors(s);
        return { before, after, durationMs: Date.now() - t0, fixture: 'suppressed random event timers' };
      } finally { await s.ctx.close(); }
    });
    for (const viewport of [{ width: 320, height: 568 }, { width: 768, height: 1024 }, { width: 1920, height: 1080 }]) {
      await checked(`responsive world and dialogs ${viewport.width}x${viewport.height}`, async () => {
        const s = await pageFor(browser, viewport);
        try {
          await start(s.page, `Viewport ${viewport.width}`);
          await s.page.locator('#openWorld').click();
          await s.page.getByRole('button', { name: 'Chọn vị trí Cốc Tụ Linh', exact: true }).click();
          const world = await s.page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, hero: document.querySelector('#worldPlaceView').getBoundingClientRect().toJSON() }));
          await s.page.screenshot({ path: path.join(outDir, `${viewport.width <= 768 ? 'mobile' : 'desktop'}/world-location-${viewport.width}x${viewport.height}.png`) });
          assert.ok(world.scrollWidth <= world.width, 'world horizontal overflow');
          await s.page.locator('#worldBack').click();
          await s.page.locator('#openGarden').click();
          const garden = await s.page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth }));
          assert.ok(garden.scrollWidth <= garden.width, 'garden horizontal overflow');
          await s.page.locator('#closeGarden').click();
          noErrors(s);
          return { world, garden };
        } finally { await s.ctx.close(); }
      });
    }
  } finally { await browser.close(); }
  const summary = { browser: 'Chromium headless', url: base, passed, failed, results };
  fs.mkdirSync(path.join(outDir, 'automation-results'), { recursive: true });
  fs.writeFileSync(path.join(outDir, 'automation-results/release-audit-browser.json'), JSON.stringify(summary, null, 2));
  process.exitCode = failed ? 1 : 0;
})().catch(e => { process.stderr.write(String(e.stack || e)); process.exitCode = 1; });
