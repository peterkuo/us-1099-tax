import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="US"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msSetAsideVal"/);
  assert.match(html, /id="msQuarterlyVal"/);
  assert.match(html, /id="msSeTaxVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual en + es + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const esKeys = Object.keys(messages.es).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(esKeys, enKeys);
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages.es[field], `Missing es.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages.es[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM #36 statutory regression guards: w2WagesUsd $184,500 SS-cap coordination & seBase >= $400 threshold', () => {
  const case4 = calc.computeUs1099Tax({
    ...BASE_DEFAULTS,
    netScheduleCProfitUsd: '50000.00',
    w2WagesUsd: '184500.00'
  }, { evaluationDate: '2026-06-01' });
  assert.equal(case4.ok, true);
  assert.equal(case4.ssRoomUsd, 0);
  assert.equal(case4.ssTaxUsd, 0, 'W-2 $184,500 must exhaust 2026 OASDI wage base -> $0 SS tax');
  assert.equal(case4.medicareTaxUsd, 133908, 'Medicare 2.9% on $46,175 = $1,339.08');
  assert.equal(case4.totalSeTaxUsd, 133908, 'Case 4 total SE tax must be $1,339.08 (not $7,064.78)');
  assert.equal(case4.ssCapExhausted, true);

  const belowSe = calc.computeUs1099Tax({ ...BASE_DEFAULTS, netScheduleCProfitUsd: '433.12' }, { evaluationDate: '2026-06-01' });
  assert.equal(belowSe.ok, true);
  assert.equal(belowSe.seBaseUsd, 39999);
  assert.equal(belowSe.totalSeTaxUsd, 0, 'seBase $399.99 < $400 must yield $0 SE tax');
  assert.equal(belowSe.belowSeThreshold, true);

  const atSe = calc.computeUs1099Tax({ ...BASE_DEFAULTS, netScheduleCProfitUsd: '433.13' }, { evaluationDate: '2026-06-01' });
  assert.equal(atSe.ok, true);
  assert.equal(atSe.seBaseUsd, 40000);
  assert.equal(atSe.totalSeTaxUsd, 6120, 'seBase $400.00 >= $400 must yield $61.20 SE tax');
  assert.equal(atSe.belowSeThreshold, false);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeUs1099Tax AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeUs1099Tax(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3-decimal USD, invalid stateRatePct, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, netScheduleCProfitUsd: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netScheduleCProfitUsd: '100000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netScheduleCProfitUsd: '100,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, netScheduleCProfitUsd: '100000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, w2WagesUsd: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, w2WagesUsd: '184,500.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, stateRatePct: '-0.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, stateRatePct: '20.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, paymentAmountUsd: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, filingStatus: 'mfs' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, useQbi: 'maybe' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeUs1099Tax(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('us-1099-tax', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/us-1099-tax/');
  assert.equal(shell.getCleanShareUrl('us-1099-tax', { protocol: 'https:', origin: 'https://example.test', pathname: '/us-1099-tax/' }), 'https://example.test/us-1099-tax/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, filingStatus: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeUs1099Tax(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
