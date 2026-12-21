# Equora by Cadem

ABD ve Türk şirketlerinin yıllık finansal verilerini, marjlarını ve büyümesini gösteren şirket araştırma sitesi.

## Nasıl çalışır?

```
Her gün 07:17 (İstanbul)  ->  GitHub Actions çalışır
   1. ABD şirketleri: SEC EDGAR'dan son 3 yılın yıllık verisi çekilir
   2. Türk şirketleri: data/manual.json dosyasından alınır
   3. Oranlar kodla hesaplanır, olağandışı değerler işaretlenir
   4. (İsteğe bağlı) Yeni dönemi gelen şirketlere Claude kısa bir özet yazar
   5. site/data/companies.json güncellenir ve site yeniden yayınlanır
   6. Kontrol gereken bir şey varsa GitHub sana bir "issue" açar (e-posta gelir)
```

Hiçbir dış kütüphane kullanılmaz; sadece Node.js 20+ gerekir.

## Klasörler

| Yol | Ne işe yarar |
|---|---|
| `config/companies.json` | Sitedeki şirketlerin listesi. Yeni şirket buraya eklenir. |
| `data/manual.json` | Türk şirketlerinin verisi. KAP'ta yeni yıllık sonuç çıkınca güncellenir. |
| `scripts/update.mjs` | Ana güncelleme scripti. |
| `scripts/lib/` | SEC veri çekme, oran hesapları, Claude özetleri. |
| `site/` | Yayınlanan site (index.html, style.css, app.js, data/companies.json). |
| `tests/` | Testler: `npm test` |
| `docs/KURULUM.md` | Adım adım kurulum rehberi. |

## Yeni ABD şirketi eklemek

`config/companies.json` dosyasına bir satır ekle, `src` değeri `"sec"` olsun:

```json
{"t":"COST","n":"Costco","c":"US","cur":"USD","x":"NASDAQ","src":"sec","sec":{"tr":"Perakende","en":"Retail"}}
```

Bir sonraki çalışmada verisi SEC'ten otomatik gelir.

## Türk şirketinin verisini güncellemek

`data/manual.json` içinde şirketin `y` (yıllar), `rev` (hasılat, milyar TL), `ni` (net kâr, milyar TL) ve `op` (FAVÖK, milyar TL) değerlerini güncelle. Özeti (`s`, `w`) ve özetin yılını (`sy`) da güncelle ya da `sy` değerini eski bırak; API anahtarı varsa özet otomatik yeniden yazılır.

## Bilgisayarında denemek

```bash
SEC_USER_AGENT="Equora senin@epostan.com" node scripts/update.mjs --no-ai
npm run serve   # sonra tarayıcıda http://localhost:8000
```

## Kurallar

- Rakamları her zaman kod hesaplar. Yapay zekâ özetlerinde rakam olması yasaktır; varsa özet reddedilir.
- Bir şirketin verisi alınamazsa önceki veri korunur, site bozulmaz.
- Bu site yatırım tavsiyesi değildir.
