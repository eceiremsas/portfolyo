# Ece İrem Şaş — Kişisel Portfolyo

- **Canlı site:** https://eceiremsas.github.io/portfolyo/
- **GitHub deposu:** https://github.com/eceiremsas/portfolyo

CEN303 Web Mobil Programlama dersi final projesi. Herhangi bir çerçeve ya da kütüphane kullanılmadan, yalnızca HTML, CSS ve JavaScript ile yazılmıştır.

## Sitenin amacı

Kendimi, çalışma alanlarımı, yeteneklerimi, projelerimi, deneyimimi ve sertifikalarımı tanıtan; Türkçe ve İngilizce okunabilen, gündüz ve gece temalı, çok pencereli bir masaüstü arayüzü olarak tasarlanmış kişisel portfolyo sitesi.

## Sayfalar

Site, üç ayrı HTML sayfasını koruyarak masaüstü benzeri bir arayüze dönüştürülmüştür. Her sayfa aynı masaüstü kabuğunu (simgeler, görev çubuğu, başlat menüsü) ve kendi pencere(ler)ini taşır. Başka sayfanın simgesine çift tıklanınca o sayfanın penceresi `fetch` ile çekilip bulunulan masaüstünde açılır; adres çubuğu da pencereye göre güncellenir.

| Sayfa | Dosya | Pencereler |
|---|---|---|
| Ana Sayfa | `index.html` | Hakkımda (tanıtım, fotoğraf, imlece tepki veren sinyal çizimi, hakkımda, yetenekler, bağlantılar); Projeler klasörü ve dört proje penceresi: NASA Space Apps Challenge 2026 — Nominal, PharmaMind AI — DELTA BİGG, Kids Activity Planner — Java, Recipe and Nutrition Tracker — C/C++ |
| Özgeçmiş | `ozgecmis.html` | Özgeçmiş penceresi: deneyim, eğitim ve sertifikalar. Veriler `data/data.json` dosyasından çekilir; sertifikalar aranabilir ve kuruma göre filtrelenebilir |
| İletişim | `iletisim.html` | İletişim penceresi: bağlantılar ve JavaScript ile doğrulanan iletişim formu |

Pencereler sürüklenebilir, simge durumuna küçültülebilir, büyütülebilir ve kapatılabilir; açık pencereler görev çubuğunda listelenir. Pencere durumu `localStorage`'a kaydedilir. Telefonda pencereler tam ekran açılır. Tüm sayfalarda ortak gezinme menüsü başlat menüsünde, dil (TR/EN) ve tema (gündüz/gece) düğmeleri ile saat görev çubuğunda bulunur.

## Klasör yapısı

```
├── index.html
├── ozgecmis.html
├── iletisim.html
├── css/
│   └── style.css          tek harici stil dosyası
├── js/
│   ├── prefs.js           kayıtlı tema ve dili sayfa çizilmeden önce uygular
│   ├── i18n.js            Türkçe ve İngilizce arayüz metinleri
│   ├── window-logic.js    pencere mantığı (kayıtlı durumu okuma, konum sınırlama); DOM'a dokunmaz, Node'da test edilir
│   ├── window-manager.js  pencereleri açar, sürükler, görev çubuğunu ve geçmişi yönetir, başka sayfanın penceresini çeker
│   └── main.js            tema, dil, başlat menüsü, saat, sinyal, özgeçmiş verisi, form
├── tests/
│   └── window-logic.test.js   window-logic.js için birim testleri
├── data/
│   └── data.json          deneyim, eğitim ve sertifika verisi
├── img/                   fotoğraf, sinyal çizimleri, duvar kâğıtları, site simgesi
│   └── simgeler/          masaüstü ve pencere simgeleri (SVG)
└── ekran-goruntuleri/     README'de kullanılan ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

Satır numaraları teslim edilen sürüme göredir.

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 ayrı sayfa | `index.html`, `ozgecmis.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | `<nav>`: `index.html` 309–315, `ozgecmis.html` 104–110, `iletisim.html` 118–124 (başlat menüsünde) |
| Anlamsal etiketler | `header`: pencere başlık çubukları (`index.html` 25, 162, 189, 219, 246, 276) ve görev çubuğu (`index.html` 306, `ozgecmis.html` 101, `iletisim.html` 115) · `nav`: yukarıdaki satırlar · `main`: her sayfada 23. satır · `section`: `index.html` 24, 35, 69, 96, 125, 161, 172, 188, 218, 245, 275 · `article`: `index.html` 75, 199, 229, 256, 286; `js/main.js` 478, 492, 546 (dinamik oluşturulan kartlar) · `footer` (başlat menüsü altlığı): `index.html` 316, `ozgecmis.html` 111, `iletisim.html` 125 |
| Meta viewport | Her sayfada 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 75–101. satırlar (`required`, `type="email"`, `minlength`, `maxlength`) |
| Görsellerde anlamlı `alt` | `index.html` 56. satır (fotoğraf), 62–63. satırlar (sinyal çizimi) |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | `css/style.css` (HTML içinde `style` niteliği ya da `<style>` etiketi yok) |
| CSS değişkenleri (`:root`) | 11 (`:root`, gündüz teması), 69 (`.theme-dark`, gece temasında değişen değişkenler) |
| Flexbox | 208 (masaüstü simgeleri), 281 (pencere başlık çubuğu), 404 (görev çubuğu), 791 (etiketler), 1056 (proje etiketleri), 1203 (filtreler) |
| CSS Grid | 264 (pencere katmanı), 568 (başlat menüsü), 702 (bölüm düzeni), 763 (giriş alanı), 904 (yetenekler), 1215 (sertifika kartları), 1260 (iletişim düzeni) |
| En az iki kırılma noktası | 1500 (`min-width: 640px`, tablet), 1526 (`min-width: 1024px`, masaüstü) |
| Mobilde açılıp kapanan menü | 1473–1484 (başlat menüsü: kapalıyken gizli, `start-menu-open` ile açılır) |
| Geçiş (transition) | 198, 228, 332, 429, 475, 525, 644, 918, 1011, 1229 |
| Animasyon | 1460 (`window-open`, pencere açılışı), 1123 (`spin`), 689 (`blink`); `@keyframes`: 1555, 1566, 1572 |
| `:hover` durumları | 243, 339, 437, 490, 528, 606, 656, 933, 978, 1019, 1075, 1183, 1232 |
| `:focus` durumları | 173–178 (`:focus-visible`), 201, 247, 1187 |

### JavaScript: DOM ve olaylar (`js/main.js`, `js/window-manager.js`)

| Gereksinim | Satır |
|---|---|
| Harici `.js` dosyası, satır içi olay yok | `js/prefs.js`, `js/i18n.js`, `js/window-logic.js`, `js/window-manager.js`, `js/main.js` |
| `addEventListener` ile en az 3 farklı olay | `js/main.js`: `click`: 142, 163, 198, 211, 609, 623 · `keydown`: 202 · `input`: 604, 787 · `submit`: 760 · `error`: 261 · `pointerenter` / `pointermove` / `pointerleave` / `pointercancel`: 376, 387, 398, 399. `js/window-manager.js`: `click`: 633, 801, 842 · `dblclick`: 651, 817 · `keydown`: 659, 856 · `pointerdown` / `pointermove` / `pointerup`: 681, 705, 743 · `popstate`: 871 · `resize`: 783 |
| Veriden `createElement` ile dinamik öğe oluşturma | `js/main.js` 75–82 (yardımcı fonksiyon), 478 ve 492 (deneyim ve eğitim), 545–558 (sertifika kartı); `js/window-manager.js` 240–260 (görev çubuğu düğmesi), 300–339 (pencere iskeleti) |
| Arama | `js/main.js` 520–534 (`matchesSearch`), 604 (arama kutusu) |
| Filtreleme | `js/main.js` 536–543 (`getVisibleCertificates`), 609 (filtre düğmeleri) |
| `classList` ile görünüm değiştirme | `js/main.js` 164–165 (tema), 194 (başlat menüsü), 468 (hata durumu), 508 (etkin filtre); `js/window-manager.js` 186–189 (pencere durumları) |

### JavaScript: veri

| Gereksinim | Satır |
|---|---|
| `fetch` ve `async/await` ile veri çekme | `js/main.js` 585–602 (`loadResumeData`), kaynak: `data/data.json`; başka sayfanın penceresini çekme: `js/window-manager.js` 383–405 (`fetchPageDocument`, `fetch` + `DOMParser`) |
| Yükleniyor ve hata durumlarının gösterilmesi | `js/main.js` 463–473 (`renderStatus`); `ozgecmis.html` 44–48. satırlar; pencere yüklenirken ve hata verince: `js/window-manager.js` 341–380 (yükleniyor göstergesi, hata kutusu ve "Tekrar dene") |
| `localStorage` | `js/main.js` 28–50 (okuma, yazma, silme); tema tercihi: 166; dil tercihi: 121–129 (`setLanguage`); form taslağı: 707–734; pencere durumu (`eis-desktop`): `js/window-manager.js` 41–55 (okuma, yazma), 129–143 (`saveState`), 900 (açılışta okuma); ilk yükleme: `js/prefs.js` |

### JavaScript: form (`js/main.js`)

| Gereksinim | Satır |
|---|---|
| Gönderimde doğrulama (`preventDefault`) | 760–785 |
| Hata mesajının ilgili alanın yanında gösterilmesi | 684–692 (`showFieldError`), 694–698 (`validateField`); `iletisim.html` 79, 85 ve 94. satırlardaki hata alanları |
| Başarılı gönderimde geri bildirim | 736–755 (`renderSuccess`) |

### Güvenli kodlama

- Kullanıcı girdisi ve veri dosyasından gelen tüm metinler `textContent` ile yazılır; projede `innerHTML`, `outerHTML`, `insertAdjacentHTML` ve `document.write` kullanılmaz (`js/main.js` 80, 686, 744; `js/window-manager.js` 255, 323).
- Başka sayfadan çekilen pencere içeriği `DOMParser` ile ayrıştırılır; betik çalıştırılmaz.
- E-posta bağlantısına eklenen kullanıcı girdisi `encodeURIComponent` ile kodlanır.
- API anahtarı gerektiren hiçbir servis kullanılmaz.

## Kullanılan API ve dış kaynaklar

- **Veri:** Harici bir API kullanılmaz. Özgeçmiş verisi projedeki `data/data.json` dosyasından `fetch` ile okunur.
- **Yazı tipleri:** Harici yazı tipi yüklenmez; sistem yazı tipleri kullanılır (`Tahoma, Verdana, "Segoe UI", sans-serif`).
- **Tasarım:** Arayüz Windows XP'nin görünümünden esinlenmiştir; Microsoft'a ait görsel, logo ya da ad kullanılmamıştır, duvar kâğıdı ve simgeler bu proje için çizilmiştir.
- **Görseller:** Duvar kâğıtları, simgeler, sinyal çizimleri ve site simgesi bu proje için üretilmiş SVG dosyalarıdır; fotoğraf bana aittir.

İletişim formu bir sunucuya veri göndermez. Doğrulama başarılı olduğunda mesaj, ziyaretçinin e-posta uygulamasında açılacak bir bağlantıya dönüştürülür.

## Yerelde çalıştırma

`fetch` ile yerel `data.json` okumak ve pencereleri başka sayfadan çekmek, dosya doğrudan açıldığında çalışmaz. Projeyi VS Code Live Server eklentisiyle ya da herhangi bir yerel sunucuyla açın:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresine gidin.

### Testleri çalıştırma

Pencere mantığının (`js/window-logic.js`) birim testleri Node.js'in yerleşik test çalıştırıcısıyla çalışır; bağımlılık gerekmez:

```bash
node --test
```

### Önbellek sürüm etiketi

Sayfalar CSS ve JS dosyalarını `?v=…` sürüm etiketiyle çağırır; böylece dosyalar değiştiğinde tarayıcı eski kopyayı önbellekten okumaz. CSS ya da JS değiştiğinde üç sayfadaki 18 etiketin hepsi tek komutla (Git Bash) güncellenir:

```bash
sed -i -E "s/\?v=[0-9a-z]+/?v=$(date +%Y%m%d)/g" *.html
```

## Ekran görüntüleri

### Masaüstü

| Ana Sayfa | Özgeçmiş | İletişim |
|---|---|---|
| ![Ana sayfanın masaüstü görünümü](ekran-goruntuleri/masaustu-anasayfa.png) | ![Özgeçmiş sayfasının masaüstü görünümü](ekran-goruntuleri/masaustu-ozgecmis.png) | ![İletişim sayfasının masaüstü görünümü](ekran-goruntuleri/masaustu-iletisim.png) |

### Telefon

| Ana Sayfa | Özgeçmiş | İletişim |
|---|---|---|
| ![Ana sayfanın telefon görünümü](ekran-goruntuleri/telefon-anasayfa.png) | ![Özgeçmiş sayfasının telefon görünümü](ekran-goruntuleri/telefon-ozgecmis.png) | ![İletişim sayfasının telefon görünümü](ekran-goruntuleri/telefon-iletisim.png) |

## Yapay zekâ kullanım beyanı

Bu projede yapay zekâ aracı olarak Claude (Anthropic, Claude Code) kullanılmıştır.

- **Nerede:** HTML, CSS ve JavaScript dosyalarının yazımı, görsel tasarım, sinyal çizimlerinin üretimi, tarayıcı testleri, ekran görüntüleri ve bu README'nin taslağının oluşturulması.
- **Nasıl:** Ödev belgesindeki gereksinimleri ve kendi bilgilerimi vererek siteyi adım adım, her aşamayı kendim kontrol ederek oluşturttum. Tasarım ve içerik kararlarını (tema, dil seçeneği, fotoğraf, imlece tepki veren sinyal) ben yönlendirdim; commit'leri tek tek inceleyip onaylayarak attım.
- **Bana ait olanlar:** Sitedeki tüm kişisel bilgiler, hakkımda metni, yetenekler, deneyim ve sertifika bilgileri, projeler bölümündeki projelerin kendisi ve bilgileri (proje adları, dereceler, kapsamları ve içerikleri), fotoğraf ve bu beyanın son hâli. Proje tanıtım metinleri, verdiğim bilgiler ve projelerimin kendi dosyaları temel alınarak yapay zekâ ile yazıldı; her birini kontrol edip onayladım.

- **Masaüstü arayüzü:** Siteyi, üç sayfayı koruyarak Windows XP'nin görünümünden esinlenen çok pencereli bir masaüstüne dönüştürme işi (pencere yöneticisi, görev çubuğu, başlat menüsü, duvar kâğıtları ve simgelerin SVG çizimleri, birim testleri, ekran görüntüleri) Claude Code ile yapıldı. Tasarım yönünü ben belirledim; her adımı inceleyip onaylayarak ilerledim.

Hazır şablon ya da başka bir projeden kopyalanmış kod kullanılmamıştır.
