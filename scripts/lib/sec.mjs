// Equora - SEC EDGAR'dan yıllık finansal veri çekme.
// Kaynak: https://data.sec.gov (ücretsiz, anahtar gerekmez, ama User-Agent zorunlu).

import { toBn } from './metrics.mjs';

const REVENUE_TAGS = [
  'Revenues',
  'RevenueFromContractWithCustomerExcludingAssessedTax',
  'RevenueFromContractWithCustomerIncludingAssessedTax',
  'SalesRevenueNet',
  'RevenuesNetOfInterestExpense'
];
const TAGS = {
  ni: ['NetIncomeLoss'],
  op: ['OperatingIncomeLoss'],
  ocf: ['NetCashProvidedByUsedInOperatingActivities'],
  capex: ['PaymentsToAcquirePropertyPlantAndEquipment']
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

export function makeFetcher(userAgent, { delayMs = 150, fetchImpl = fetch } = {}) {
  if (!userAgent || !/@/.test(userAgent)) {
    throw new Error('SEC_USER_AGENT eksik. Örnek: "Equora iletisim@ornek.com"');
  }
  return async function getJson(url) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      const res = await fetchImpl(url, { headers: { 'User-Agent': userAgent, 'Accept': 'application/json' } });
      if (res.ok) { await sleep(delayMs); return res.json(); }
      if (res.status === 429 || res.status >= 500) { await sleep(1000 * attempt); continue; }
      throw new Error(`${url} -> HTTP ${res.status}`);
    }
    throw new Error(`${url} -> 3 denemede de alınamadı`);
  };
}

/** Hisse kodu -> CIK (10 haneli, başında sıfırlarla). */
export async function tickerMap(getJson) {
  const data = await getJson('https://www.sec.gov/files/company_tickers.json');
  const map = {};
  for (const row of Object.values(data)) map[row.ticker.toUpperCase()] = String(row.cik_str).padStart(10, '0');
  return map;
}

const days = (a, b) => (new Date(b) - new Date(a)) / 86400000;

/**
 * Bir etiketin yıllık (yaklaşık 12 aylık, 10-K ile raporlanmış) değerlerini döner.
 * Aynı dönem birden çok raporda geçiyorsa en son yayımlanan (düzeltilmiş) değer alınır.
 * Dönüş: { 'YYYY-MM-DD' (dönem sonu): değer }
 */
export function annualSeries(facts, tag) {
  const units = facts?.facts?.['us-gaap']?.[tag]?.units?.USD;
  if (!units) return {};
  const best = {};
  for (const f of units) {
    if (!/^10-K/.test(f.form || '')) continue;
    if (f.start) {
      const d = days(f.start, f.end);
      if (d < 350 || d > 380) continue;
    }
    const cur = best[f.end];
    if (!cur || f.filed > cur.filed) best[f.end] = f;
  }
  const out = {};
  for (const [end, f] of Object.entries(best)) out[end] = f.val;
  return out;
}

/** Birden çok etiketten, her dönem için en büyük değeri seçer (gelir etiketleri şirkete göre değişir). */
function mergeMax(facts, tags) {
  const out = {};
  for (const tag of tags) {
    for (const [end, v] of Object.entries(annualSeries(facts, tag))) {
      if (out[end] == null || v > out[end]) out[end] = v;
    }
  }
  return out;
}
function mergeFirst(facts, tags) {
  const out = {};
  for (const tag of tags) {
    for (const [end, v] of Object.entries(annualSeries(facts, tag))) if (out[end] == null) out[end] = v;
  }
  return out;
}

/** Dönem sonu tarihinden etiket üretir: Aralık sonu -> "2025", diğerleri -> "FY2026". */
export function periodLabel(end) {
  const [y, m, d] = end.split('-').map(Number);
  if (m === 12) return String(y);
  if (m === 1 && d <= 7) return String(y - 1); // 52-53 haftalık yıllar
  return `FY${y}`;
}

/**
 * companyfacts JSON'undan son `years` yılın verisini Equora formatında çıkarır.
 * Gelir ve net kâr olan dönemler esas alınır.
 */
export function extractCompany(facts, years = 3) {
  const rev = mergeMax(facts, REVENUE_TAGS);
  const ni = mergeFirst(facts, TAGS.ni);
  const op = mergeFirst(facts, TAGS.op);
  const ocf = mergeFirst(facts, TAGS.ocf);
  const capex = mergeFirst(facts, TAGS.capex);
  const ends = Object.keys(rev).filter(e => ni[e] != null).sort().slice(-years);
  if (!ends.length) return null;
  const lastEnd = ends[ends.length - 1];
  const fcf = ocf[lastEnd] != null && capex[lastEnd] != null ? ocf[lastEnd] - capex[lastEnd] : null;
  return {
    y: ends.map(periodLabel),
    periodEnd: lastEnd,
    rev: ends.map(e => toBn(rev[e])),
    ni: ends.map(e => toBn(ni[e])),
    op: toBn(op[lastEnd] ?? null),
    opL: 'op',
    ocf: toBn(ocf[lastEnd] ?? null),
    fcf: toBn(fcf)
  };
}

export async function fetchCompany(getJson, cik) {
  const facts = await getJson(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`);
  return extractCompany(facts);
}
