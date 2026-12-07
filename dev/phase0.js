'use strict';
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const {performance} = require('node:perf_hooks');

const args = process.argv.slice(2);
const allGroups = ['01', '02', '03', '04', '05', '06', '07', '08', '09'];
const selected = new Set();
const cases = new Set();
const phase3BrowserCases = {
  'P3-MOBILE': 'phase3-mobile',
  'P3-DESKTOP': 'phase3-desktop',
  'P3-ART': 'phase3-art',
  'P3-QUALITY': 'phase3-quality'
};
for (const arg of args) {
  if (arg.startsWith('--group=')) {
    for (const id of arg.slice(8).split(',')) {
      const normalized = id.trim().padStart(2, '0');
      if (!allGroups.includes(normalized)) throw new Error('Nhóm QA không hợp lệ: ' + id);
      selected.add(normalized);
    }
  } else if (arg.startsWith('--case=')) {
    for (const id of arg.slice(7).split(',')) {
      if (!['QA-07-01', 'QA-08-01', 'P3-UI', 'RETREAT-UI', 'CULTIVATION-UI', 'P3-RE-DESIGN', 'P3-ALIGNMENT', 'P3-CHARACTER', 'P3-NARRATIVE'].includes(id) && !Object.hasOwn(phase3BrowserCases, id)) {
        throw new Error('Ca QA không hợp lệ: ' + id);
      }
      cases.add(id);
    }
  } else if (arg !== '--no-browser') {
    throw new Error('Tham số không hợp lệ: ' + arg);
  }
}
if (cases.size && selected.size) throw new Error('Chọn --case hoặc --group.');
for (const id of cases) selected.add(id === 'QA-07-01' ? '07' : '08');

const root = path.resolve(__dirname, '..');
const dev = fs.realpathSync(__dirname);
const output = process.env.PHASE0_OUTPUT ? path.resolve(process.env.PHASE0_OUTPUT) : path.join(dev, 'results', 'phase0-rebuild');
const noBrowser = args.includes('--no-browser');
const runName = cases.size ? [...cases].sort().join('_') : selected.size ? 'group-' + [...selected].sort().join('-') : 'summary';
const resultName = runName + (noBrowser ? '-no-browser' : '');
const logPrefix = resultName === 'summary' ? '' : resultName + '-';
fs.mkdirSync(output, {recursive: true});
const node = (file, ...params) => ({label: file, program: process.execPath, args: [path.join(dev, file), ...params]});
const browser = (label, params, count) => ({label, browser: true, args: params, count});
const groups = {
  '01': ['Nền tảng và kiến trúc', node('test-harness.js'), node('test-static.js')],
  '02': ['Gameplay chính', node('phase0-game.js', '02')],
  '03': ['Event Engine', node('phase0-game.js', '03'), node('test-legacy-events.js')],
  '04': ['Tu luyện và vòng đời', node('test-legacy-mechanics.js'), node('phase0-game.js', '04')],
  '05': ['Túi đồ, tài nguyên và hiệu ứng', node('phase0-game.js', '05')],
  '06': ['Chuỗi sự kiện', node('phase0-game.js', '06')],
  '07': ['Lưu, tải và LocalStorage', node('test-fixtures.js'), node('phase0-game.js', '07')],
  '08': ['UI/UX và hình ảnh', browser('browser-ui', [], 7)],
  '09': ['Hồi quy, mô phỏng và hiệu năng', node('test-integration.js'), node('test-mutations.js'),
    node('phase0-simulation.js'), browser('browser-performance', ['--performance'], 1)]
};
if (cases.has('QA-07-01')) {
  groups['07'] = [groups['07'][0], node('phase0-game.js', '07', 'save-name', 'empty-save', 'replace-save'),
    browser('browser-save', ['--case=save-visibility', '--case=save-reopen'], 2)];
}
if (cases.size && selected.has('08')) {
  const requestedPhase3 = Object.entries(phase3BrowserCases)
    .filter(([id]) => cases.has('P3-UI') || cases.has(id)).map(([, selector]) => selector);
  groups['08'] = [groups['08'][0]];
  if (cases.has('QA-08-01')) groups['08'].push(browser('browser-result', ['--case=result-crop'], 1));
  if (cases.has('RETREAT-UI')) groups['08'].push(browser('browser-retreat', ['--case=retreat-controls'], 1));
  if (cases.has('CULTIVATION-UI')) groups['08'].push(browser('browser-cultivation', ['--case=cultivation-readability'], 1));
  if (cases.has('P3-RE-DESIGN')) groups['08'].push(browser('browser-field-guide', ['--case=redesign-ui'], 1));
  if (cases.has('P3-ALIGNMENT')) groups['08'].push(browser('browser-alignment', ['--case=panel-alignment'], 1));
  if (cases.has('P3-CHARACTER')) groups['08'].push(browser('browser-character', ['--case=character-portrait'], 1));
  if (cases.has('P3-NARRATIVE')) groups['08'].push(browser('browser-narrative', ['--case=narrative-art'], 1));
  if (requestedPhase3.length) groups['08'].push(browser('browser-phase3',
    requestedPhase3.map(selector => '--case=' + selector), requestedPhase3.length));
}
const empty = () => ({PASS: 0, FAIL: 0, BLOCKED: 0, 'NOT RUN': 0});
const add = (sum, counts) => {
  for (const result of Object.keys(sum)) sum[result] += counts[result];
};
const statusOf = counts => counts.FAIL ? 'FAIL' : counts.BLOCKED ? 'BLOCKED' : counts['NOT RUN'] ? 'NOT RUN' : 'PASS';
const totals = empty();
const results = [];
const opts = {cwd: root, encoding: 'utf8', timeout: 300000, maxBuffer: 2 * 1024 * 1024};
// The isolated eight-mutation run measured 262 s on this machine and twice hit
// the aggregate runner's 300 s child limit under load. Keep other gates at 300 s.
const mutationOpts = {...opts, timeout: 480000};

function findPython() {
  const windowsRoot = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Python');
  const local = windowsRoot && fs.existsSync(windowsRoot)
    ? fs.readdirSync(windowsRoot).filter(name => name.startsWith('pythoncore-')).sort().reverse()
      .map(name => path.join(windowsRoot, name, 'python.exe'))
    : [];
  const candidates = process.env.PHASE0_PYTHON ? [process.env.PHASE0_PYTHON] : ['python3', 'python', 'py', ...local];
  return candidates.find(exe => spawnSync(exe, ['-c', 'import playwright.sync_api'], {...opts, timeout: 5000}).status === 0);
}

function browserRun(task, python) {
  const scratch = fs.mkdtempSync(path.join(dev, 'phase0-browser-tmp-'));
  try {
    return spawnSync(python, ['-X', 'utf8', path.join(dev, 'phase0-browser.py'), ...task.args], {
      ...opts, env: {...process.env, TMP: scratch, TEMP: scratch, TMPDIR: scratch}
    });
  } finally {
    const resolved = fs.realpathSync(scratch);
    if (path.dirname(resolved) !== dev || !path.basename(resolved).startsWith('phase0-browser-tmp-')) {
      throw new Error('Thư mục tạm nằm ngoài phạm vi QA: ' + resolved);
    }
    fs.rmSync(resolved, {recursive: true, maxRetries: 3, retryDelay: 100});
  }
}

function run(task, python, nodeBrowser) {
  if (task.browser && !python && !nodeBrowser) {
    const counts = empty();
    counts[noBrowser ? 'NOT RUN' : 'BLOCKED'] = task.count;
    return {counts, out: noBrowser ? 'Đã chọn --no-browser.' : 'Không tìm thấy Python hoặc Node Playwright có sẵn.'};
  }
  const child = task.browser ? python ? browserRun(task, python)
    : spawnSync(process.execPath, [path.join(dev, 'phase0-browser-node.cjs'), ...task.args], opts)
    : spawnSync(task.program, task.args, task.label === 'test-mutations.js' ? mutationOpts : opts);
  const out = (child.stdout || '') + (child.stderr || '') + (child.error ? '\n' + child.error.stack : '');
  const structured = /^PHASE0_COUNTS (.+)$/m.exec(out);
  const legacy = /(\d+) passed, (\d+) failed/.exec(out);
  const counts = structured ? JSON.parse(structured[1]) : empty();
  if (child.error?.code === 'ETIMEDOUT') {
    counts.BLOCKED = Math.max(1, (task.count || 1) - counts.PASS - counts.FAIL);
    return {counts, out: '[BLOCKED] Hết thời gian chạy tiến trình kiểm thử.\n' + out, exitCode: child.status};
  }
  if (!structured && legacy) {
    counts.PASS = Number(legacy[1]);
    counts.FAIL = Number(legacy[2]);
  }
  if ((!structured && !legacy) || (child.status !== 0 && !counts.FAIL && !counts.BLOCKED)) {
    counts.FAIL++;
  }
  return {counts, out, exitCode: child.status};
}

const wantsBrowser = (!selected.size || selected.has('07') || selected.has('08') || selected.has('09')) && !noBrowser;
const python = wantsBrowser ? findPython() : null;
const nodeBrowser = wantsBrowser && !python &&
  fs.existsSync(path.join(dev, 'phase0-browser-node.cjs')) &&
  fs.existsSync('C:/Program Files/nodejs/node_modules/playwright') &&
  fs.existsSync('C:/Users/ADMIN/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe');
const started = performance.now();
const report = {
  node: process.version, python: python || null, nodeBrowser: !!nodeBrowser, args, groups: results, totals
};
for (const id of allGroups) {
  if (selected.size && !selected.has(id)) continue;
  const [title, ...tasks] = groups[id];
  const group = {id, title, counts: empty(), tasks: []};
  console.log('\nQA ' + id + ' ' + title);
  for (const task of tasks) {
    const start = performance.now();
    const result = run(task, python, nodeBrowser);
    const status = statusOf(result.counts);
    const seconds = Number(((performance.now() - start) / 1000).toFixed(2));
    const evidence = result.out.split(/\r?\n/).filter(line => /\[INFO\]|\[PASS\]|\[BLOCKED\]/.test(line));
    const row = {name: task.label, args: task.args, status, counts: result.counts, seconds, exitCode: result.exitCode, evidence};
    group.tasks.push(row);
    add(group.counts, result.counts);
    console.log('  ' + status + ' ' + task.label + ' ' + JSON.stringify(result.counts) + ' (' + seconds + ' s)');
    const log = logPrefix + id + '-' + task.label + '.txt';
    if (status !== 'PASS') {
      fs.writeFileSync(path.join(output, log), result.out);
      row.log = log;
      for (const line of result.out.split(/\r?\n/).filter(line => /\[FAIL\]|\[BLOCKED\]/.test(line)).slice(0, 8)) {
        console.log('    ' + line.trim());
      }
      console.log('    ' + path.join(output, log));
    } else {
      fs.rmSync(path.join(output, log), {force: true});
    }
  }
  group.status = statusOf(group.counts);
  add(totals, group.counts);
  results.push(group);
}
report.seconds = Number(((performance.now() - started) / 1000).toFixed(2));
report.status = statusOf(totals);
fs.writeFileSync(path.join(output, resultName + '.json'),
  JSON.stringify(report, null, 2) + '\n');
console.log('\n' + report.status + ' ' + JSON.stringify(totals) + ' (' + report.seconds + ' s)');
process.exitCode = report.status === 'PASS' ? 0 : report.status === 'FAIL' ? 1 : 2;
