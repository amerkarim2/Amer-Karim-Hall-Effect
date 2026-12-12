import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import h from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

test('a copper strip gives a third of a microvolt', () => {
  const r = h.hall(1, 0.5, 0.1, 8.5e28);
  assert.ok(Math.abs(r.hallVoltageV - 3.671476e-7) < 1e-12);
  assert.ok(Math.abs(r.hallVoltageUv - 0.367148) < 1e-5);
});

test('twice the field means twice the Hall voltage', () => {
  const one = h.hall(1, 0.5, 0.1, 8.5e28);
  const two = h.hall(1, 1, 0.1, 8.5e28);
  assert.ok(Math.abs(two.hallVoltageV / one.hallVoltageV - 2) < 1e-12);
});

test('a strip twice as thick gives half the Hall voltage', () => {
  const thin = h.hall(1, 0.5, 0.1, 8.5e28);
  const thick = h.hall(1, 0.5, 0.2, 8.5e28);
  assert.ok(Math.abs(thick.hallVoltageV / thin.hallVoltageV - 0.5) < 1e-12);
});

test('the carrier density comes back out of a measured Hall voltage', () => {
  const r = h.hall(2, 0.8, 0.05, 8.5e28);
  const back = h.densityFromVoltage(2, 0.8, 0.05, r.hallVoltageV);
  assert.ok(Math.abs(back.numberDensity / 8.5e28 - 1) < 1e-9);
  assert.ok(Math.abs(back.carriersPerCm3 - 8.5e22) < 1e18);
});

test('a metal with fewer carriers gives a bigger Hall voltage', () => {
  const copper = h.hall(1, 0.5, 0.1, 8.5e28);
  const silver = h.hall(1, 0.5, 0.1, 5.9e28);
  assert.ok(silver.hallVoltageV > copper.hallVoltageV);
  assert.ok(Math.abs(silver.hallVoltageV / copper.hallVoltageV - 8.5 / 5.9) < 1e-9);
});

test('nonsense is refused rather than turned into a number', () => {
  assert.throws(() => h.hall(0, 0.5, 0.1, 8.5e28), /التيار لازم يكون أكبر من صفر/);
  assert.throws(() => h.hall(-1, 0.5, 0.1, 8.5e28), /التيار لازم يكون أكبر من صفر/);
  assert.throws(() => h.hall(1, 0, 0.1, 8.5e28), /كثافة الفيض لازم يكون أكبر من صفر/);
  assert.throws(() => h.hall(1, 0.5, 0, 8.5e28), /السمك لازم يكون أكبر من صفر/);
  assert.throws(() => h.hall(1, 0.5, 0.1, 0), /عدد حاملات الشحنة لازم يكون أكبر من صفر/);
  assert.throws(() => h.hall('abc', 0.5, 0.1, 8.5e28), /لازم يكون رقم/);
  assert.throws(() => h.densityFromVoltage(1, 0.5, 0.1, 0), /فولت هول لازم يكون أكبر من صفر/);
});

test('the material table lists the three metals at the same setting', () => {
  const rows = h.materials();
  assert.equal(rows.length, 3);
  assert.equal(rows[0].key, 'copper');
  rows.forEach((row) => assert.ok(row.hallVoltageUv > 0.3 && row.hallVoltageUv < 0.6));
});

test('the library defines its global in a bare context with no module object', () => {
  const source = readFileSync(path.join(root, 'lib.js'), 'utf8');
  const sandbox = { globalThis: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  assert.equal(typeof sandbox.globalThis.HallEffect.hall, 'function');
  assert.ok(Math.abs(sandbox.globalThis.HallEffect.hall(1, 0.5, 0.1, 8.5e28).hallVoltageUv - 0.367148) < 1e-5);
});

test('the page loads the same library the tests run and holds no second copy of the constants', () => {
  const page = readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d{8}"><\/script>/);
  assert.match(page, /HallEffect\.hall/);
  assert.match(page, /HallEffect\.densityFromVoltage/);
  assert.doesNotMatch(page, /1\.602176634e-19/);
});
