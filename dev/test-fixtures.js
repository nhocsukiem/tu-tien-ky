'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {loadGame} = require('./harness');

const dir = path.join(__dirname, 'fixtures');
const catalog = JSON.parse(fs.readFileSync(path.join(dir, 'index.json')));
const key = 'tutien_save_v2';
let passed = 0;
let failed = 0;
function check(name, verify) {
  try {
    verify();
    console.log('[OK] ' + name);
    passed++;
  } catch (error) {
    console.log('[FAIL] ' + name + ' | ' + error.message);
    failed++;
  }
}

for (const entry of catalog) {
  const {file, expect: expected, id} = entry;
  const raw = fs.readFileSync(path.join(dir, file), 'utf8');
  const boot = () => loadGame({seed: 7, storage: {[entry.key]: raw}});
  check(id + ' / checksum', () => {
    assert.equal(crypto.createHash('md5').update(raw).digest('hex'), entry.md5);
  });
  check(id + ' / menu và kiểm tra dữ liệu', () => {
    const g = boot();
    const loaded = g.val('load()');
    assert.equal(g.el('continueGame').hidden, !expected.saved || !!expected.reborn, 'visibility');
    assert.equal(g.storage.get(entry.key), raw, 'startup updated stored fixture');
    if (expected.newGame) {
      assert.equal(loaded, null);
      assert.equal(g.el('emptySlot').hidden, false);
      return;
    }
    assert.ok(loaded, 'valid fixture rejected');
    for (const [field, value] of Object.entries(expected.fields)) {
      assert.deepEqual(field === 'ev' && value === null ? loaded[field] ?? null : loaded[field], value, field);
    }
    if (expected.bdp3 !== undefined) assert.equal(loaded.bdp[3], expected.bdp3);
    if (expected.failsIsZero) assert.equal(loaded.fails || 0, 0);
    assert.equal(g.stats.nullLookups, 0);
    assert.deepEqual(g.logs.filter(([level]) => level === 'warn' || level === 'error'), []);
  });
  if (expected.saved && !expected.reborn) {
    check(id + ' / Tiếp tục và vòng lưu-tải-lưu', () => {
      const g = boot();
      g.click('continueGame');
      assert.equal(g.el('roll').hidden, true);
      const original = JSON.parse(raw);
      const first = g.val('S');
      for (const [field, value] of Object.entries(original)) {
        // Pending indexes outside the catalogue or encoded as strings are discarded by the current loader.
        const invalidPending = field === 'ev' && (expected.pendingEvent === false || expected.pendingEvent === 'string-index');
        if (field === 'log') {
          assert.deepEqual(first.log.map(({t,c})=>({t,c})), value, field);
          assert.ok(first.log.every(entry=>typeof entry.kind==='string'));
        } else {
          assert.deepEqual(first[field], invalidPending ? null : value, field);
        }
      }
      g.fire('pagehide');
      const saved=JSON.parse(g.storage.get(key));
      assert.equal(saved._saveRevision,(first._saveRevision||0)+1,'first save revision');
      assert.deepEqual(Object.fromEntries(Object.entries(saved).filter(([field])=>field!=='_saveRevision')),
        Object.fromEntries(Object.entries(first).filter(([field])=>field!=='_saveRevision')));
      const second = loadGame({seed: 8, storage: Object.fromEntries(g.storage)});
      second.click('continueGame');
      assert.deepEqual(second.val('S'), saved);
      second.ctx.document.hidden = true;
      second.fire('visibilitychange');
      const savedAgain=JSON.parse(second.storage.get(key));
      assert.equal(savedAgain._saveRevision,saved._saveRevision+1,'second save revision');
      assert.deepEqual(Object.fromEntries(Object.entries(savedAgain).filter(([field])=>field!=='_saveRevision')),
        Object.fromEntries(Object.entries(saved).filter(([field])=>field!=='_saveRevision')));
    });
  }
  if (expected.pendingEvent === true) {
    check(id + ' / tiêu đề và tất cả lựa chọn khả dụng của sự kiện legacy', () => {
      const g = boot();
      g.click('continueGame');
      assert.equal(g.el('ev').hidden, false);
      assert.equal(g.el('evT').textContent, g.run('EV[S.ev].title'));
      const choices = g.el('evO').children;
      assert.equal(choices.length, g.run('EV[S.ev].o.length'));
      const enabled = choices.flatMap((option, index) => option.disabled ? [] : [index]);
      assert.ok(enabled.length > 0);
      for (const index of enabled) {
        const instance = boot();
        instance.click('continueGame');
        instance.el('evO').children[index].click();
        assert.equal(instance.run('S.ev'), null);
        assert.equal(instance.el('ev').hidden, true);
        assert.equal(instance.run('sane(S)'), true);
      }
    });
  }
  if (expected.reborn) {
    check(id + ' / chuyển kiếp từ thẻ tử vong', () => {
      const g = boot();
      assert.equal(g.el('fxres').hidden, false);
      const generation = g.run('S.gen');
      g.click('fxok');
      assert.equal(g.run('S.gen=== ' + (generation + 1) + ' && S.rolling && !S.dead'), true);
      assert.equal(JSON.parse(g.storage.get(key)).gen, generation + 1);
    });
  }
}
console.log('fixture tests: ' + passed + ' passed, ' + failed + ' failed');
process.exitCode = failed ? 1 : 0;
