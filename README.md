# Ece İrem Şaş — Kişisel Portfolyo

- **Canlı site:** https://eceiremsas.github.io/portfolyo/
- **GitHub deposu:** https://github.com/eceiremsas/portfolyo

CEN303 Web Mobil Programlama dersi final projesi. Herhangi bir çerçeve ya da kütüphane kullanılmadan, yalnızca HTML, CSS ve JavaScript ile yazılmıştır.

## Sitenin amacı

Kendimi, çalışma alanlarımı, yeteneklerimi, projelerimi, deneyimimi ve sertifikalarımı tanıtan; Türkçe ve İngilizce okunabilen, koyu ve açık temalı kişisel portfolyo sitesi.

## Sayfalar

| Sayfa | Dosya | İçerik |
|---|---|---|
| Ana Sayfa | `index.html` | Tanıtım, fotoğraf, imlece tepki veren sinyal çizimi, hakkımda, yetenekler, projeler (NASA Space Apps Challenge 2026 — Nominal; PharmaMind AI — DELTA BİGG; Kids Activity Planner — Java; Recipe and Nutrition Tracker — C/C++), bağlantılar |
| Özgeçmiş | `ozgecmis.html` | Deneyim, eğitim ve sertifikalar. Veriler `data/data.json` dosyasından çekilir; sertifikalar aranabilir ve kuruma göre filtrelenebilir |
| İletişim | `iletisim.html` | Bağlantılar ve JavaScript ile doğrulanan iletişim formu |

Tüm sayfalarda ortak gezinme menüsü, dil (TR/EN) ve tema (koyu/açık) düğmeleri bulunur.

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
│   └── main.js            tema, dil, menü, sinyal, özgeçmiş verisi, form
├── data/
│   └── data.json          deneyim, eğitim ve sertifika verisi
├── img/                   fotoğraf, sinyal çizimleri, site simgesi
└── ekran-goruntuleri/     README'de kullanılan ekran görüntüleri
```

## Gereksinimlerin karşılandığı yerler

Satır numaraları teslim edilen sürüme göredir.

### HTML

| Gereksinim | Nerede |
|---|---|
| En az 3 ayrı sayfa | `index.html`, `ozgecmis.html`, `iletisim.html` |
| Tüm sayfalarda ortak gezinme menüsü | Her sayfada 27–33. satırlar (`<nav>`) |
| Anlamsal etiketler | `header`: her sayfada 18. satır · `nav`: 27. satır · `main`: 45. satır · `section`: `index.html` 46, 80, 107, 136, 210 · `article`: `index.html` 86, 145, 161, 174, 190; `js/main.js` 426, 440, 494 (dinamik oluşturulan kartlar) · `footer`: `index.html` 245, `ozgecmis.html` 109, `iletisim.html` 122 |
| Meta viewport | Her sayfada 5. satır |
| Doğrulama nitelikli form | `iletisim.html` 85–111. satırlar (`required`, `type="email"`, `minlength`, `maxlength`) |
| Görsellerde anlamlı `alt` | `index.html` 67. satır (fotoğraf), 73–74. satırlar (sinyal çizimi) |

### CSS (`css/style.css`)

| Gereksinim | Satır |
|---|---|
| Tek harici stil dosyası | `css/style.css` (HTML içinde `style` niteliği ya da `<style>` etiketi yok) |
| CSS değişkenleri (`:root`) | 10 (`:root`, koyu tema), 48 (`.theme-light`, açık temada aynı değişkenlerin yeni değerleri) |
| Flexbox | 199 (üst bilgi), 233 (menü), 597 (etiketler), 895 (proje etiketleri), 1074 (filtreler) |
| CSS Grid | 453 (bölüm düzeni), 536 (giriş alanı), 752 (yetenekler), 856 (projeler), 1115 (sertifika kartları), 1174 (iletişim düzeni) |
| En az iki kırılma noktası | 1287 (`min-width: 640px`, tablet), 1391 (`min-width: 1024px`, masaüstü) |
| Mobilde açılıp kapanan menü | 354–373 |
| Geçiş (transition) | 88, 283, 365, 654, 1131 |
| Animasyon | 1263 (`rise`), 1274 (`blink`), 1280 (`spin`) |
| `:hover` durumları | 216, 287, 429, 771, 794, 926, 1094, 1135 |
| `:focus` durumları | 153–157 (`:focus-visible`), 184, 1058 |

### JavaScript: DOM ve olaylar (`js/main.js`)

| Gereksinim | Satır |
|---|---|
| Harici `.js` dosyası, satır içi olay yok | `js/prefs.js`, `js/i18n.js`, `js/main.js` |
| `addEventListener` ile en az 3 farklı olay | `click`: 123, 144, 174, 185, 557, 571 · `keydown`: 178 · `input`: 552, 734 · `submit`: 707 · `error`: 211 · `pointerenter` / `pointermove` / `pointerleave` / `pointercancel`: 325, 336, 347, 348 |
| Veriden `createElement` ile dinamik öğe oluşturma | 73–80 (yardımcı fonksiyon), 426 ve 440 (deneyim ve eğitim), 493–506 (sertifika kartı) |
| Arama | 468–482 (`matchesSearch`), 552 (arama kutusu) |
| Filtreleme | 484–491 (`getVisibleCertificates`), 557 (filtre düğmeleri) |
| `classList` ile görünüm değiştirme | 145–146 (tema), 165 (mobil menü), 416 (hata durumu), 456 (etkin filtre) |

### JavaScript: veri (`js/main.js`)

| Gereksinim | Satır |
|---|---|
| `fetch` ve `async/await` ile veri çekme | 533–550 (`loadResumeData`), kaynak: `data/data.json` |
| Yükleniyor ve hata durumlarının gösterilmesi | 411–421 (`renderStatus`); `ozgecmis.html` 55–59. satırlar |
| `localStorage` | 26–48 (okuma, yazma, silme); tema tercihi: 147; dil tercihi: 102–110 (`setLanguage`); form taslağı: 654–681; ilk yükleme: `js/prefs.js` |

### JavaScript: form (`js/main.js`)

| Gereksinim | Satır |
|---|---|
| Gönderimde doğrulama (`preventDefault`) | 707–732 |
| Hata mesajının ilgili alanın yanında gösterilmesi | 631–639 (`showFieldError`), 641–645 (`validateField`); `iletisim.html` 89, 95 ve 104. satırlardaki hata alanları |
| Başarılı gönderimde geri bildirim | 683–702 (`renderSuccess`) |

### Güvenli kodlama

- Kullanıcı girdisi ve veri dosyasından gelen tüm metinler `textContent` ile yazılır; projede `innerHTML` kullanılmaz (`js/main.js` 78, 633, 691).
- E-posta bağlantısına eklenen kullanıcı girdisi `encodeURIComponent` ile kodlanır.
- API anahtarı gerektiren hiçbir servis kullanılmaz.

## Kullanılan API ve dış kaynaklar

- **Veri:** Harici bir API kullanılmaz. Özgeçmiş verisi projedeki `data/data.json` dosyasından `fetch` ile okunur.
- **Yazı tipleri:** Google Fonts üzerinden Instrument Serif (başlıklar), Newsreader (metin) ve JetBrains Mono (küçük etiketler).
- **Tasarım rehberi:** Görsel stil, açık kaynaklı [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT lisanslı) stil kataloğundaki "Editorial Grid / Magazine" stilinden esinlenilerek seçilmiştir. Siteye bu projeden kod, kütüphane ya da dosya eklenmemiştir; yalnızca stil önerileri (yazı tipi eşleşmesi, renk ve düzen ilkeleri) rehber olarak kullanılmıştır.
- **Görseller:** Sinyal çizimleri ve site simgesi bu proje için üretilmiş SVG dosyalarıdır; fotoğraf bana aittir.

İletişim formu bir sunucuya veri göndermez. Doğrulama başarılı olduğunda mesaj, ziyaretçinin e-posta uygulamasında açılacak bir bağlantıya dönüştürülür.

## Yerelde çalıştırma

`fetch` ile yerel `data.json` okumak, dosya doğrudan açıldığında çalışmaz. Projeyi VS Code Live Server eklentisiyle ya da herhangi bir yerel sunucuyla açın:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresine gidin.

### Önbellek sürüm etiketi

Sayfalar CSS ve JS dosyalarını `?v=…` sürüm etiketiyle çağırır; böylece dosyalar değiştiğinde tarayıcı eski kopyayı önbellekten okumaz. CSS ya da JS değiştiğinde üç sayfadaki 12 etiketin hepsi tek komutla (Git Bash) güncellenir:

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

- **Tasarım yenilemesi:** Arayüz, Claude Code ile UI UX Pro Max adlı açık kaynaklı tasarım rehberinin stil kataloğu taranarak "Editorial Grid / Magazine" (dergi/akademik yayın) stiline göre yeniden tasarlanmıştır. Stil seçimini ve son görünümü ben onayladım.

Hazır şablon ya da başka bir projeden kopyalanmış kod kullanılmamıştır.
