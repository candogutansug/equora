// Equora - oran hesapları ve veri kontrolleri.
// Tüm sayılar burada kodla hesaplanır; yapay zekâ hiçbir sayı üretmez.

export const last = a => a[a.length - 1];
export const prev = a => a[a.length - 2];

/** Son dönemin temel oranlarını hesaplar (yüzde olarak). */
export function ratios(c) {
  const rev = last(c.rev), ni = last(c.ni);
  const out = {
    netMargin: rev ? (ni / rev) * 100 : null,
    revGrowth: c.rev.length > 1 && prev(c.rev) ? (rev / prev(c.rev) - 1) * 100 : null,
    niGrowth: c.ni.length > 1 && prev(c.ni) > 0 ? (ni / prev(c.ni) - 1) * 100 : null,
    opMargin: c.op != null && rev ? (c.op / rev) * 100 : null
  };
  for (const k in out) if (out[k] != null) out[k] = Math.round(out[k] * 10) / 10;
  return out;
}

/**
 * Bir şirketin verisinde olağandışı durumları bulur.
 * Dönen her uyarı, sitede yayınlanmadan önce bir insanın bakması gereken bir durumu anlatır.
 */
export function checkCompany(c) {
  const flags = [];
  const n = c.y?.length || 0;
  if (!n) return ['Hiç yıllık veri yok'];
  if (c.rev.length !== n || c.ni.length !== n) flags.push('Yıl, gelir ve net kâr dizilerinin uzunlukları farklı');
  c.rev.forEach((v, i) => { if (!(v > 0)) flags.push(`${c.y[i]} geliri sıfır ya da negatif (${v})`); });
  c.ni.forEach((v, i) => {
    if (Math.abs(v) > Math.abs(c.rev[i]) * 1.5) flags.push(`${c.y[i]} net kârı gelirin 1,5 katından büyük (${v} / ${c.rev[i]})`);
  });
  for (let i = 1; i < n; i++) {
    const g = (c.rev[i] / c.rev[i - 1] - 1) * 100;
    if (Math.abs(g) > 120) flags.push(`${c.y[i]} gelir değişimi çok büyük (%${g.toFixed(0)})`);
  }
  if (c.op != null && Math.abs(c.op) > last(c.rev)) flags.push(`Faaliyet kârı / FAVÖK gelirden büyük (${c.op})`);
  return flags;
}

/** Milyon/birim değeri milyara çevirip 2 ondalığa yuvarlar. */
export const toBn = v => (v == null ? null : Math.round((v / 1e9) * 100) / 100);
