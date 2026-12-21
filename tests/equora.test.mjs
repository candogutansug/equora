// Çalıştırmak için: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { extractCompany, periodLabel, annualSeries } from '../scripts/lib/sec.mjs';
import { ratios, checkCompany } from '../scripts/lib/metrics.mjs';
import { validateSummary, parseJson } from '../scripts/lib/summary.mjs';
import { run } from '../scripts/update.mjs';

const B = 1e9;
const fact = (start, end, val, form = '10-K', filed = end) => ({ start, end, val, form, filed });
const FACTS = {
  facts: {
    'us-gaap': {
      Revenues: { units: { USD: [
        fact('2022-10-01', '2023-09-30', 383.3 * B, '10-K', '2023-11-01'),
        fact('2023-10-01', '2024-09-28', 391.0 * B, '10-K', '2024-11-01'),
        fact('2024-09-29', '2025-09-27', 416.2 * B, '10-K', '2025-10-31'),
        fact('2025-09-28', '2026-09-26', 478.8 * B, '10-K', '2026-10-30'),
        fact('2026-06-28', '2026-09-26', 114.5 * B, '10-K', '2026-10-30'), // çeyrek: atlanmalı
        fact('2025-12-28', '2026-03-28', 100 * B, '10-Q', '2026-05-01')     // 10-Q: atlanmalı
      ] } },
      NetIncomeLoss: { units: { USD: [
        fact('2023-10-01', '2024-09-28', 90.0 * B, '10-K', '2024-11-01'),
        fact('2023-10-01', '2024-09-28', 93.7 * B, '10-K', '2025-10-31'), // düzeltilmiş: bu alınmalı
        fact('2024-09-29', '2025-09-27', 112.0 * B, '10-K', '2025-10-31'),
        fact('2025-09-28', '2026-09-26', 132.2 * B, '10-K', '2026-10-30')
      ] } },
      OperatingIncomeLoss: { units: { USD: [fact('2025-09-28', '2026-09-26', 150 * B, '10-K', '2026-10-30')] } },
      NetCashProvidedByUsedInOperatingActivities: { units: { USD: [fact('2025-09-28', '2026-09-26', 120 * B, '10-K', '2026-10-30')] } },
      PaymentsToAcquirePropertyPlantAndEquipment: { units: { USD: [fact('2025-09-28', '2026-09-26', 12 * B, '10-K', '2026-10-30')] } }
    }
  }
};

test('yıllık seri çeyrekleri ve 10-Q raporlarını atlar', () => {
  const s = annualSeries(FACTS, 'Revenues');
  assert.equal(Object.keys(s).length, 4);
  assert.equal(s['2026-09-26'], 478.8 * B);
});

test('şirket verisi son 3 yılı, düzeltilmiş değerleri ve serbest nakit akışını doğru çıkarır', () => {
  const c = extractCompany(FACTS);
  assert.deepEqual(c.y, ['FY2024', 'FY2025', 'FY2026']);
  assert.deepEqual(c.rev, [391, 416.2, 478.8]);
  assert.deepEqual(c.ni, [93.7, 112, 132.2]);
  assert.equal(c.op, 150);
  assert.equal(c.fcf, 108);
});

test('dönem etiketleri', () => {
  assert.equal(periodLabel('2025-12-31'), '2025');
  assert.equal(periodLabel('2026-01-25'), 'FY2026');
  assert.equal(periodLabel('2026-01-03'), '2025');
  assert.equal(periodLabel('2026-06-30'), 'FY2026');
});

test('oranlar', () => {
  const r = ratios({ rev: [100, 120], ni: [10, 18], op: 30 });
  assert.equal(r.netMargin, 15);
  assert.equal(r.revGrowth, 20);
  assert.equal(r.niGrowth, 80);
  assert.equal(r.opMargin, 25);
});

test('kontroller olağandışı değerleri yakalar', () => {
  assert.deepEqual(checkCompany({ y: ['2024', '2025'], rev: [100, 110], ni: [10, 12], op: 20 }), []);
  const f = checkCompany({ y: ['2024', '2025'], rev: [100, 400], ni: [10, 700], op: 20 });
  assert.equal(f.length, 2);
});

test('özet doğrulama rakam içeren metni reddeder', () => {
  const ok = { tr: ['Şirket büyüyor.'], en: ['The company is growing.'], watch: { tr: ['Marjlar'], en: ['Margins'] } };
  assert.ok(validateSummary(ok));
  assert.throws(() => validateSummary({ ...ok, tr: ['Gelir yüzde 20 arttı.'] }));
  assert.deepEqual(parseJson('Tabii: {"a":1} '), { a: 1 });
});

test('uçtan uca: SEC + manuel veri birleşir, önceki özet korunur, yeni uyarı raporlanır', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'equora-'));
  const paths = Object.fromEntries(['config', 'manual', 'out', 'flags', 'review', 'run'].map(k => [k, path.join(dir, k + (k === 'review' ? '.md' : '.json'))]));
  await writeFile(paths.config, JSON.stringify([
    { t: 'AAPL', n: 'Apple', c: 'US', cur: 'USD', x: 'NASDAQ', sec: { tr: 'Teknoloji', en: 'Tech' }, src: 'sec' },
    { t: 'XYZ', n: 'Xyz', c: 'TR', cur: 'TRY', x: 'BIST', sec: { tr: 'Sanayi', en: 'Industry' }, src: 'manual' }
  ]));
  await writeFile(paths.manual, JSON.stringify({ XYZ: { y: ['2024', '2025'], rev: [10, 5], ni: [1, 20], op: 2, opL: 'ebitda' } }));
  await writeFile(paths.out, JSON.stringify({ companies: [{ t: 'AAPL', s: { tr: ['eski'], en: ['old'] }, sy: 'FY2026' }] }));
  const fakeFetch = async url => ({
    ok: true, status: 200,
    json: async () => url.includes('company_tickers') ? { 0: { ticker: 'AAPL', cik_str: 320193 } } : FACTS
  });
  const { out, fresh } = await run({ env: { SEC_USER_AGENT: 'Test test@example.com' }, args: [], fetchImpl: fakeFetch, log: () => {}, paths });
  const a = out.find(c => c.t === 'AAPL');
  assert.equal(a.rev.at(-1), 478.8);
  assert.deepEqual(a.s.tr, ['eski']);
  assert.ok(fresh.some(f => f.startsWith('XYZ:')));
  const written = JSON.parse(await readFile(paths.out, 'utf8'));
  assert.equal(written.companies.length, 2);
});

test('özet yazdırma: Claude API cevabı doğrulanıp döner', async () => {
  const { writeSummary } = await import('../scripts/lib/summary.mjs');
  const body = { content: [{ type: 'text', text: '{"tr":["Şirket büyüyor."],"en":["The company is growing."],"watch":{"tr":["Marjlar"],"en":["Margins"]}}' }] };
  let sent;
  const fakeFetch = async (url, opts) => { sent = JSON.parse(opts.body); return { ok: true, json: async () => body }; };
  const c = { t: 'T', n: 'Test', cur: 'USD', sec: { tr: 'X', en: 'X' }, y: ['2024', '2025'], rev: [10, 12], ni: [1, 2], op: null };
  const r = await writeSummary(c, { apiKey: 'k', fetchImpl: fakeFetch });
  assert.equal(r.sy, '2025');
  assert.equal(sent.model, 'claude-haiku-5-5');
  assert.deepEqual(r.w.en, ['Margins']);
});
