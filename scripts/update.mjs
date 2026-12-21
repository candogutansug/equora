#!/usr/bin/env node
// Equora veri güncelleyici.
// 1) ABD şirketlerinin yıllık verisini SEC EDGAR'dan çeker.
// 2) Türk şirketlerinin verisini data/manual.json dosyasından alır.
// 3) Oranları kodla hesaplar, olağandışı değerleri işaretler.
// 4) ANTHROPIC_API_KEY varsa, yeni dönemi gelen şirketlere Claude ile özet yazdırır.
// 5) Sonucu site/data/companies.json dosyasına yazar.
//
// Kullanım:  SEC_USER_AGENT="Equora sen@ornek.com" node scripts/update.mjs
// Seçenekler: --only=AAPL,MSFT   sadece bu şirketleri güncelle
//             --no-ai            özet yazdırma

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { makeFetcher, tickerMap, fetchCompany } from './lib/sec.mjs';
import { checkCompany, last } from './lib/metrics.mjs';
import { writeSummary } from './lib/summary.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = {
  config: path.join(ROOT, 'config/companies.json'),
  manual: path.join(ROOT, 'data/manual.json'),
  out: path.join(ROOT, 'site/data/companies.json'),
  flags: path.join(ROOT, 'data/flags.json'),
  review: path.join(ROOT, 'data/new-review.md'),
  run: path.join(ROOT, 'data/last-run.json')
};
const readJson = async (f, fallback) => { try { return JSON.parse(await readFile(f, 'utf8')); } catch { return fallback; } };
const writeJson = (f, v) => writeFile(f, JSON.stringify(v, null, 1) + '\n');

export async function run({ env = process.env, args = process.argv.slice(2), fetchImpl = fetch, log = console.log, paths = P } = {}) {
  const only = (args.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean).map(s => s.toUpperCase());
  const useAi = !args.includes('--no-ai') && !!env.ANTHROPIC_API_KEY;

  const config = await readJson(paths.config, []);
  const manual = await readJson(paths.manual, {});
  const prevOut = await readJson(paths.out, { companies: [] });
  const prevMap = Object.fromEntries(prevOut.companies.map(c => [c.t, c]));
  const report = { date: new Date().toISOString().slice(0, 10), updated: [], unchanged: [], failed: [], summaries: [], summaryErrors: [] };

  const needsSec = config.some(m => m.src === 'sec' && (!only.length || only.includes(m.t)));
  let getJson, ciks = {};
  if (needsSec) {
    getJson = makeFetcher(env.SEC_USER_AGENT, { fetchImpl });
    ciks = await tickerMap(getJson);
  }

  const out = [];
  for (const meta of config) {
    const { src, cik, ...base } = meta;
    const prev = prevMap[meta.t] || {};
    let c = { ...prev, ...base, src };

    if (src === 'manual') {
      if (manual[meta.t]) c = { ...c, ...manual[meta.t] };
    } else if (!only.length || only.includes(meta.t)) {
      try {
        const id = cik ? String(cik).padStart(10, '0') : ciks[meta.t];
        if (!id) throw new Error('CIK bulunamadı');
        const data = await fetchCompany(getJson, id);
        if (!data) throw new Error('Yıllık gelir ve net kâr bulunamadı');
        const changed = data.periodEnd !== prev.periodEnd;
        c = { ...c, ...data };
        (changed ? report.updated : report.unchanged).push(meta.t);
        log(`${meta.t}: ${changed ? 'YENİ DÖNEM ' : ''}${last(data.y)} gelir ${last(data.rev)} mlr, net kâr ${last(data.ni)} mlr`);
      } catch (e) {
        report.failed.push(`${meta.t}: ${e.message}`);
        log(`${meta.t}: HATA ${e.message} (önceki veri korunuyor)`);
      }
    }

    // Bölüm (segment) dağılımı eski yıla aitse gösterme.
    if (c.seg && c.segY && c.segY !== last(c.y || [])) c.seg = null;

    // Özet: dönem değiştiyse yeniden yazdır.
    if (useAi && c.y?.length && c.sy !== last(c.y)) {
      try {
        const sum = await writeSummary(c, { apiKey: env.ANTHROPIC_API_KEY, model: env.EQUORA_MODEL || undefined, fetchImpl });
        Object.assign(c, sum);
        report.summaries.push(meta.t);
      } catch (e) {
        report.summaryErrors.push(`${meta.t}: ${e.message}`);
      }
    }

    c.flags = checkCompany(c);
    out.push(c);
  }

  await writeJson(paths.out, { updated: report.date, companies: out });

  // Yeni uyarılar -> data/new-review.md (GitHub bunu bir "issue" olarak açar ve sana e-posta gelir).
  const oldFlags = new Set(await readJson(paths.flags, []));
  const allFlags = [
    ...out.flatMap(c => c.flags.map(f => `${c.t}: ${f}`)),
    ...report.failed.map(f => `Veri alınamadı - ${f}`),
    ...report.summaryErrors.map(f => `Özet yazılamadı - ${f}`)
  ];
  const fresh = allFlags.filter(f => !oldFlags.has(f));
  await writeJson(paths.flags, allFlags);
  await writeFile(paths.review, fresh.length
    ? `Equora güncellemesinde kontrol edilmesi gereken yeni durumlar (${report.date}):\n\n${fresh.map(f => `- ${f}`).join('\n')}\n\nBu değerler sitede yayında. Yanlışsa düzelt ya da Claude'a sor.\n`
    : '');
  await writeJson(paths.run, report);
  log(`Bitti. Yeni dönem: ${report.updated.length}, değişmeyen: ${report.unchanged.length}, hata: ${report.failed.length}, yeni özet: ${report.summaries.length}, yeni uyarı: ${fresh.length}`);
  return { report, out, fresh };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  run().catch(e => { console.error('Güncelleme başarısız:', e.message); process.exit(1); });
}
