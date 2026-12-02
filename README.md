# Emirhan Eracar Studio

Canlı site: https://emirhanas2.github.io/
Yönetim paneli: https://emirhanas2.github.io/admin/

## Başka bir yapay zekâ ile güncelleme

Bu GitHub deposunu yapay zekâ aracında aç ve şunu söyle:

> Önce AGENTS.md dosyasını oku. Gönderdiğim videoyu ve kapağı mevcut portfolyoma ekle. Aynı video varsa tekrar oluşturma. Tasarımı koru; gerekli kontrollerden sonra GitHub Pages'e yayınla ve canlı bağlantıyı doğrula.

Videoyu, kapağı ve istediğin başlık/açıklamayı ekle. Aracın bu depoyu okuyabilmesi ve GitHub hesabına yetkili bağlantı kurabilmesi gerekir. Sadece sohbet edebilen ve dosya/GitHub erişimi olmayan bir yapay zekâ doğrudan yayın yapamaz.

## Video ekleme aracı

Python 3 yeterlidir. Depo klasöründe örnek:

```sh
python3 tools/add-video.py --title "Yeni projem" --category sinematik --video "/tam/yol/video.mp4" --cover "/tam/yol/kapak.webp" --description "Projenin kısa açıklaması" --dry-run
```

Kontrol sonrası `--dry-run` yerine `--publish` kullanılır. `--publish` olmadan değişiklik yalnızca yerel dosyalara kaydedilir. Büyük videolar için `--video` yerine `--drive-url "https://drive.google.com/file/d/DOSYA_ID/view"` kullan. `--featured` ana sayfada öne çıkarır; `--landscape` yatay oynatıcıyı seçer.

Asıl yönergeler: [AGENTS.md](AGENTS.md). Makine tarafından okunabilen harita: [ai-site.json](ai-site.json).
