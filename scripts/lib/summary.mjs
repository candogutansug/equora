// Equora - Claude API ile kısa araştırma özeti yazdırma.
// Kural: Özette hiç rakam olmaz. Rakamları site kendisi gösterir; böylece yapay zekâ sayı uyduramaz.

import { ratios, last } from './metrics.mjs';

const API = 'https://api.anthropic.com/v1/messages';

export function buildPrompt(c) {
  const r = ratios(c);
  const rows = c.y.map((y, i) => `${y}: gelir ${c.rev[i]} milyar ${c.cur}, net kâr ${c.ni[i]} milyar ${c.cur}`).join('\n');
  return `Bir şirket araştırma sitesi için kısa, tarafsız bir özet yaz.

Şirket: ${c.n} (${c.t}), sektör: ${c.sec.tr}
Yıllık veriler:
${rows}
Son dönem net kâr marjı: %${r.netMargin}, gelir büyümesi: %${r.revGrowth}

Kurallar:
- Özette HİÇ rakam, yüzde, yıl ya da tarih yazma. Rakamlar sitede ayrıca gösteriliyor.
- Sadece verilen verilerden ve şirketin genel olarak bilinen iş modelinden yola çık; emin olmadığın bir olay uydurma.
- Yatırım tavsiyesi verme, "al" ya da "sat" deme.
- Türkçe ve İngilizce, anlamca aynı içerik.

Sadece şu JSON'u döndür, başka hiçbir şey yazma:
{"tr":["cümle 1","cümle 2"],"en":["sentence 1","sentence 2"],"watch":{"tr":["madde","madde","madde"],"en":["item","item","item"]}}`;
}

/** Modelin cevabını doğrular. Geçersizse hata fırlatır. */
export function validateSummary(obj) {
  const arr = (a, n) => Array.isArray(a) && a.length >= 1 && a.length <= n && a.every(s => typeof s === 'string' && s.trim().length > 3 && s.length < 400);
  if (!obj || !arr(obj.tr, 3) || !arr(obj.en, 3) || !arr(obj.watch?.tr, 4) || !arr(obj.watch?.en, 4)) {
    throw new Error('Özet beklenen biçimde değil');
  }
  const all = [...obj.tr, ...obj.en, ...obj.watch.tr, ...obj.watch.en].join(' ');
  if (/\d/.test(all)) throw new Error('Özette rakam var; yapay zekâ sayı üretmemeli');
  return { s: { tr: obj.tr, en: obj.en }, w: { tr: obj.watch.tr, en: obj.watch.en } };
}

export function parseJson(text) {
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  if (start < 0 || end < start) throw new Error('Cevapta JSON bulunamadı');
  return JSON.parse(text.slice(start, end + 1));
}

export async function writeSummary(c, { apiKey, model = 'claude-haiku-5-5', fetchImpl = fetch } = {}) {
  const res = await fetchImpl(API, {
    method: 'POST',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: 800, messages: [{ role: 'user', content: buildPrompt(c) }] })
  });
  if (!res.ok) throw new Error(`Claude API HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const out = validateSummary(parseJson(text));
  return { ...out, sy: last(c.y) };
}
