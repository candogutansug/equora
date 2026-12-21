# Equora kurulum rehberi

Bu rehberi baştan sona bir kez uyguladığında Equora internette yayında olur ve her gün kendini günceller. Toplam süre yaklaşık 30-45 dakika. Mansur'la birlikte yapmanız iyi olur.

## Başlamadan önce

**Gerekenler:**
- Bir e-posta adresi
- Bilgisayar (telefondan yapmak zor)
- Projenin zip dosyası (`equora-proje.zip`)

**Maliyet:**
- GitHub hesabı, depo ve GitHub Pages (site yayını): ücretsiz. Deponun **Public** (herkese açık) olması gerekiyor.
- Claude API (özetleri yazdırmak için, isteğe bağlı): kullandıkça ödeme. Kart gerektirir, bu yüzden bir ebeveynin yardımı gerekebilir. Bu adımı atlarsan site yine çalışır, sadece yeni özetler otomatik yazılmaz.

**Güvenlik kuralı:** Şifreni ya da API anahtarını hiçbir sohbete, mesaja veya dosyaya yazma. Sadece aşağıda gösterilen GitHub "Secrets" kutusuna yapıştır.

---

## Adım 1: GitHub hesabı aç

1. https://github.com/signup adresine git.
2. E-postanı, bir şifre ve bir kullanıcı adı gir. Kullanıcı adı site adresinde görünecek (örnek: `candogu` → `candogu.github.io/equora`).
3. E-postana gelen kodu girip hesabı doğrula.

## Adım 2: Yeni depo (repository) oluştur

1. Sağ üstteki **+** işaretine tıkla → **New repository**.
2. **Repository name:** `equora`
3. **Public** seçili olsun.
4. "Add a README file" kutusunu **işaretleme**.
5. **Create repository** düğmesine bas.

## Adım 3: Dosyaları yükle

1. Zip dosyasını bilgisayarında aç (çift tıkla). `equora-proje` adında bir klasör çıkacak.
2. GitHub'daki boş depo sayfasında **uploading an existing file** bağlantısına tıkla.
3. `equora-proje` klasörünü aç ve **içindeki her şeyi** seç: `config`, `data`, `docs`, `scripts`, `site`, `tests`, `README.md`, `package.json`. Hepsini tarayıcıdaki yükleme alanına sürükle.
4. Yükleme bitince en alttaki **Commit changes** düğmesine bas.

## Adım 4: Otomatik çalışma dosyasını ekle

Mac ve bazı Windows ayarlarında `.github` klasörü gizli olduğu için yüklemeye girmeyebilir. Bu yüzden bu dosyayı elle oluşturuyoruz:

1. Depo sayfasında `.github` adında bir klasör görüyorsan bu adımı atla.
2. Görmüyorsan: **Add file** → **Create new file**.
3. Dosya adı kutusuna tam olarak şunu yaz: `.github/workflows/update.yml` (eğik çizgileri yazınca klasörler kendiliğinden oluşur).
4. Depoda `docs/workflow-kopya.yml` dosyasını aç, sağ üstteki **kopyala** simgesine bas ve yeni dosyanın içine yapıştır.
5. **Commit changes** → tekrar **Commit changes**.

## Adım 5: SEC için iletişim bilgisini gir

SEC, veri çeken herkesin bir iletişim e-postası vermesini istiyor.

1. Depoda **Settings** sekmesi → soldaki menüde **Secrets and variables** → **Actions**.
2. **New repository secret** düğmesine bas.
3. **Name:** `SEC_USER_AGENT`
4. **Secret:** `Equora senin@epostan.com` (kendi gerçek e-postanı yaz).
5. **Add secret**.

## Adım 6: Site yayınını aç

1. **Settings** → soldaki menüde **Pages**.
2. **Build and deployment** altında **Source** kutusunu **GitHub Actions** yap.

## Adım 7: İlk çalıştırma

1. Depoda **Actions** sekmesine geç.
2. "Workflows aren't being run on this repository" gibi bir uyarı çıkarsa **I understand my workflows, go ahead and enable them** düğmesine bas.
3. Soldan **Verileri guncelle ve yayinla** iş akışını seç.
4. Sağdaki **Run workflow** → **Run workflow** düğmesine bas.
5. 2-4 dakika bekle. Sayfayı yenile.
   - **Yeşil tik:** her şey yolunda.
   - **Kırmızı çarpı:** çalışmaya tıkla, kırmızı adımı aç, hata mesajını kopyala ve bana gönder. Birlikte düzeltiriz.

## Adım 8: Siteyi aç

1. **Settings** → **Pages** sayfasının üstünde site adresin yazıyor: `https://KULLANICIADIN.github.io/equora/`
2. Aç. Equora artık yayında.
3. "Genel bakış" sayfasının altındaki tarih, verilerin en son ne zaman güncellendiğini gösterir.

## Adım 9 (isteğe bağlı): Claude ile otomatik özetler

Bir şirketin yeni yıllık sonucu geldiğinde özeti otomatik yazdırmak için:

1. https://console.anthropic.com adresinde hesap aç.
2. **Billing** bölümünden kredi yükle (en düşük tutar yeterli; her özet çok küçük bir maliyet).
3. **API Keys** → **Create Key** → bir isim ver (örnek: `equora`) → çıkan anahtarı kopyala. Anahtar bir daha gösterilmez.
4. GitHub'da **Settings** → **Secrets and variables** → **Actions** → **New repository secret**.
5. **Name:** `ANTHROPIC_API_KEY`, **Secret:** kopyaladığın anahtar → **Add secret**.

Bundan sonra yeni dönemi gelen şirketlerin özetleri kendiliğinden yazılır. Özette rakam varsa sistem onu reddeder ve eski özeti korur. Rakamlar her zaman koddan gelir.

## Adım 10: Mansur'u ekle

1. **Settings** → **Collaborators** → **Add people**.
2. Mansur'un GitHub kullanıcı adını yaz ve davet et. O da kendi hesabından daveti kabul eder.

---

## Bundan sonra ne olacak?

| Ne | Ne zaman | Senin işin |
|---|---|---|
| ABD şirketlerinin verisi | Her gün kontrol edilir; yeni yıllık rapor gelince kendiliğinden güncellenir | Yok |
| Site yayını | Her gün ve her değişiklikte | Yok |
| Kontrol uyarıları | Olağandışı bir değer çıkarsa | **Issues** sekmesinde açılan kaydı oku. Sorun yoksa kapat, yanlışsa bana sor. GitHub sana e-posta da gönderir. |
| Türk şirketlerinin verisi | Yılda bir (Şubat-Mart, KAP'ta yıllık sonuçlar açıklanınca) | `data/manual.json` dosyasını güncelle (aşağıda nasıl yapılacağı yazıyor) |

### Türk şirketlerini güncellemek

1. Depoda `data/manual.json` dosyasını aç → sağ üstteki **kalem** simgesi.
2. İlgili şirketin `y`, `rev`, `ni`, `op` değerlerini yeni yılla güncelle. Değerler milyar TL.
3. **Commit changes**. Birkaç dakika içinde site güncellenir.

Kurduğum zamanlanmış görev her bilanço döneminden sonra sana bu dosyaya yapıştırabileceğin hazır değerleri de gönderecek.

### Yeni ABD şirketi eklemek

`config/companies.json` dosyasına bir satır ekle (`README.md` içinde örneği var). Bir sonraki çalışmada verisi SEC'ten gelir.

---

## Sorun giderme

| Hata mesajı | Çözüm |
|---|---|
| `SEC_USER_AGENT eksik` | Adım 5'i yap. Değerde mutlaka bir e-posta (`@`) olmalı. |
| `HTTP 403` (sec.gov) | SEC_USER_AGENT değerini kontrol et; ad ve e-posta olmalı. |
| Site adresi 404 veriyor | Adım 6'yı kontrol et ve Adım 7'deki çalışmanın yeşil bittiğinden emin ol. İlk yayın birkaç dakika sürebilir. |
| `Get Pages site failed` | Adım 6'da Source'un **GitHub Actions** olduğundan emin ol. |
| Testler kırmızı | Bir dosya eksik yüklenmiş olabilir. `tests`, `scripts` ve `data` klasörlerinin depoda olduğunu kontrol et. |
| Başka bir şey | Hata mesajını kopyala, bana gönder. |

## Sonra yapılabilecekler

- **Kendi alan adı:** Bir alan adı satın alıp (yıllık ücretli) **Settings → Pages → Custom domain** kısmına yazabilirsin.
- **Daha fazla şirket:** ABD şirketleri tek satırla eklenir.
- **Çeyreklik veri, hisse fiyatı, değerleme oranları:** Sonraki sürümde eklenebilir.
