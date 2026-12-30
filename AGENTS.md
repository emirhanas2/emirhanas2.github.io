# Emirhan Eracar portfolio — instructions for every AI agent

## Purpose and authorization
This is the owner's live portfolio, https://emirhanas2.github.io/ . Speak Turkish in plain language. The owner wants AI assistants to add their finished videos and projects while preserving the existing charcoal/lime design. A request to add a video to this live site includes normal publication. If the user asks for a draft only, do not publish. Never request passwords or tokens in chat, embed credentials in source, or change repository/account permissions as part of content updates.

## Discover first
- Repository: https://github.com/emirhanas2/emirhanas2.github.io (branch `main`).
- GitHub Pages deploys the repository root from `main` automatically.
- Buildless HTML/CSS/JS; no installation or build required for the site.
- `data/catalog.json` is the source of truth. `catalog.js` must contain the identical array assigned to `window.PORTFOLIO_FILMS`.
- `index.html`, `concepts.css`, `studio.css`, `app.js`: curated homepage with seven curated vertical stories and the catalog's `featured: true` projects. `icerikler/index.html`, `library.js`, `library.css`: complete catalog by topic at `/icerikler/`. Both pages use `player.js` and `screening.css` for film playback. Keep the `#player` dialog IDs in both HTML files in sync when changing player controls. When coordinating public markup changes with JavaScript or CSS changes, update the matching asset version in the HTML so a cached older script is not reused. The concept fan selects seven vertical films by ID in `initialiseConceptShowcase()`. Hero-only optimized variants live in `assets/concepts/`. The on-demand showreel uses `assets/studio/showreel.mp4`, the matching WebP still and chapter thumbnails under `assets/studio/cues/scene-*.webp`. The design section lives at `/#tasarim`, with approved originals exported to `assets/design/` and a lightweight gallery in `app.js`.
- `studio-ui.js` and `studio-ui.css` are shared. The contact dialog accepts the `/#iletisim` link. The owner’s Google Form loads on an explicit click on “Siteden mesaj gönder”. Only its public responder link is used. Google Forms handles submissions. Keep the local email and Gmail draft options and Instagram and LinkedIn links as alternatives. Do not add tracking, expose responses or include edit links, drafts or account data in the repository. The 1200 × 630 link preview is `assets/yanki/portfolio.png`.
- The four featured landscape films have on-demand 4 × 4 WebP sheets in `assets/studio/frames/`. Each thumbnail samples the midpoint of one of 16 equal intervals of the integer duration, row by row. When replacing an original, regenerate the matching sheet or remove the entry from `addScenePicker()`. A local test server with HTTP range support is needed to check playback from specific times. The player prefers `localVideo` for selected shorts under `assets/spotlight/`. Preserve their existing `driveId` for the fallback link and duplicate detection.
- `cinema.js` and `cinema.css` handle the homepage YANKI scene carousel, the expandable landscape gallery at `#sinematik-isler` and six extra shorts under `.shorts-extra`. The showreel remains a separate film. `mixer.js` syncs the 22–30 second cut with its two audio layers under `assets/yanki/`. Keep player.js queues in sync with each carousel.
- `assets/`: publicly served video files and covers. `assets/premieres/` contains the December film batch as local H.264/AAC files. Match the original filename in the catalog to avoid re-adding platform variants.
- `admin/`: browser management panel. Its edits commit to this same repository. Fetch latest changes before editing to avoid overwriting another device's updates.
- `tools/add-video.py`: dependency-free Python 3 helper for adding videos, synchronizing both catalog files, and optionally publishing.
- The direct links `/#showreel`, `/#afis/eko-art`, `/#afis/krono-tat`, `/#afis/8-mart` and `/#iletisim` are used by the PDF. Keep these links stable. Only the three approved posters belong in this gallery. Do not re-add the retired dubbing demo. Preserve the university press office experience in the bio.
- Rebuild `output/pdf/emirhan-eracar-portfolyo.pdf` with `python3 tools/export-portfolio.py` from the repository root when changing the featured films, posters or contact data. See the script header for dependencies and fonts. Check the rendered page and its link targets. Update `assets/emirhan-eracar.vcf` if the public contact details change.
- `ai-site.json`: machine-readable project map.

## Standard task: add a video
1. Read this file and inspect `git status`. Preserve unrelated edits. Fetch/pull `main` with fast-forward only when the worktree is clean. Never force push, reset away changes, or assume a cached catalog is current.
2. Get the finished video (local MP4 or Google Drive file link), a cover (JPG/PNG/WebP), title, category, and short description. Infer from supplied project context; ask only for missing essentials. Inspect actual media before inventing descriptions. Make an AI cover only when requested/authorized and an image-generation tool is available; never claim a placeholder is AI generated.
3. Check existing titles, Drive IDs and filenames for duplicates. Keep one public version per work. Edit an existing record rather than duplicating it. Keep existing IDs stable.
4. Run `python3 tools/add-video.py --help`. Use `--dry-run` first, then the same arguments with `--publish` for an authorized live addition. It accepts `--video /absolute/file.mp4` OR `--drive-url https://drive.google.com/file/d/ID/view`, `--cover /absolute/cover.webp`, `--title`, `--category`, `--detail`, `--description`; optional `--featured`, `--landscape`, `--duration SECONDS`.
5. MP4 limit in this workflow: 90 MiB per file (GitHub rejects very large Git blobs). Cover limit: 12 MiB. Prefer optimized web assets. For larger videos use a publicly watchable Drive link, or optimize with user-authorized tools. Do not delete originals. Drive files must be “Anyone with the link / Viewer”; verify anonymous access. The helper does NOT change Drive permissions.
6. Validate paths, title/cover/video match, syntax (`node --check app.js`, `node --check library.js`, `node --check player.js`, `node --check catalog.js`), counts and lack of duplicates. Preview locally when browser tools are available. Cover uploads must stay under `assets/`; no secrets, original archive folders or unrelated workspace files may be staged.
7. Publish only reviewed paths. The helper uses one commit for catalog and assets. If it fails after committing/pushing, inspect `git status`, `git log`, and remote state before retrying. Do not add the video twice. If GitHub credentials are unavailable, prepare the change and ask for a supported GitHub sign-in; do not invent success.
8. Append a dated entry to the change log below with the source, videos added or moved, design decisions, and checks. Only record the checks actually performed.
9. Verify the matching Pages workflow succeeds, then check the live page/catalog and new media. With GitHub CLI: `gh run list --repo emirhanas2/emirhanas2.github.io --limit 3`, then `gh run watch RUN_ID --repo emirhanas2/emirhanas2.github.io --exit-status`. Without CLI, use available GitHub tools or browser. Report the real live link and what changed, or clearly state a blocker.

## Categories
`oyun`: Oyun hikâyeleri; `futbol`: Kayıt Dışı Futbol; `finans`: Finans hikâyeleri; `olcek`: Ölçek; `sinematik`: Sinematik hikâyeler; `arsiv`: Denemeler & referanslar; `produksiyon`: Film & prodüksiyon.

## Editing / removing / reordering
Edit `data/catalog.json`, then regenerate `catalog.js` with JSON serialization (never execute arbitrary data as code). Preserve unknown fields. A record needs `id`, `title`, `category`, `label`, `detail`, `poster`, `filename`, and either `localVideo` or `driveId`. `poster` and `localVideo` are relative to `assets/`, without a leading slash. Optional: `description`, `featured`, `landscape`, `duration`, `generatedCover`, `addedOn` (date added to the site as YYYY-MM-DD). New CLI and admin additions populate this date. The archive renders all videos by default, sorts dated entries first, and uses the most recent dated batch for “Son eklenenler”. Undated records retain catalog order. `series: "portal"` places Portal episodes only in their own archive section, before category grouping. The home selection includes a Portal story and a separate photograph story. The archive splits the `sinematik` category by orientation. Landscape films use `/icerikler/#sinema` and vertical stories use `/icerikler/#sinematik`. The rest are grouped by category.

The optional `thumbnail` field points to a smaller WebP relative to `assets/` for archive cards and player recommendations. On poster replacement, regenerate or remove this field. The admin panel removes it on replacement. Keep the original `poster` for full-screen use.
Removing means remove the catalog record, not the user's Drive source file. Updating a cover means copy a new asset and point the record to it. Always commit the JSON and JS together. Do not reintroduce previously removed reference videos or duplicates from old inventories. The player resolves `#izle/<id>` links directly from stable catalog IDs. When a featured film changes in the film preview, update the clip, stills in `assets/studio/` and cut positions in `initialiseStudioReel()` together. Do not publish hidden test/sample videos; test with isolated fixtures.

## Security and constraints
Do not add remote-control endpoints, put GitHub tokens in files, or expose local machines to the internet. Other AIs need repository/file access plus authorized GitHub write access; this project cannot give every chat service automatic access. The public management panel uses a user-supplied fine-grained GitHub key in tab memory, limited to this repo's Contents read/write. Never persist that key or print it. Drafts in that panel are device-local; published changes are shared.


## Değişiklik günlüğü

### 2026-12-04 — Yeni videolar ve portfolyo yenilemesi

1. GitHub’daki son katalog ve Drive’daki `videolar` klasörü karşılaştırıldı. İşlerin yanlışlıkla Drive’ım ana dizinine yüklendiği kullanıcı tarafından doğrulandı.
2. 2–4 Aralık tarihli 27 yeni video dosyası ana dizinden `videolar` klasörüne taşındı. Drive’ın taşıma sonucu ve hedef klasörde 27 dosyanın kimlikleri ayrı ayrı doğrulandı.
3. GTA San Andreas, Super Mario ve Space Invaders için her çalışmanın bir sürümü seçildi. Kalan üç alternatif kaynak Drive klasöründe duruyor. Portfolyoda Portal serisinden 18, oyun hikâyelerinden 3 ve Kayıt Dışı Futbol’dan 3 yeni video eklendi.
4. Sadece portfolyoda kullanılacak 24 Drive dosyasına “Bağlantıya sahip olan herkes · Görüntüleyen” erişimi verildi. 24 ön izleme bağlantısı tarayıcı oturumu olmadan kontrol edildi.
5. Portal serisinin 18 özgün kapağı WebP’ye dönüştürüldü. Üç oyun videosunun kapakları proje karelerinden hazırlandı. Garrincha ve İlhan Mansız için özgün proje görselleri, Carlos Kaiser için videonun ön izleme karesi kullanıldı.
6. `data/catalog.json` ve `catalog.js` birlikte güncellendi. Yeni 24 kayıt için `addedOn` kullanıldı. Önceki 82 iş ile toplam 106 kayıt doğrulandı. Yeni roller ve açıklamalar mevcut kategorilerle uyumlu.
7. Açılışta Çabuk Çorba, Pull&Bear, TinTin ve MLONA’dan yaklaşık 12 saniyelik sessiz bir seçki kurgulandı. Site, video yüklenene kadar aynı seçkiden sabit bir kare gösteriyor. Ön izleme sayfa görünürken oynuyor ve kullanıcı tarafından duraklatılabiliyor. Azaltılmış hareket ve veri tasarrufu tercihleri otomatik oynatmayı engelliyor.
8. Seçili işlerde ilk filmin sunumu büyütüldü. Arşivde yeni eklenenler filtresi, başlığa göre sıralama, konu ve açıklama araması, sonuç sayacı ve süreler eklendi. Açılıştaki “Son eklenenleri izle” bağlantısı son ekleme grubunu açıyor. Yeni CLI ve panel kayıtları, sonraki yüklemelerin arşivde doğru sıralanması için tarih bilgisi alıyor.
9. Portal bölümü kapaklardan üç çalışmayı öne çıkarıyor ve 18 bölümü arşivde tek bağlantıyla açıyor. Görünür kartlar doğrudan ilgili videoyu açıyor.
10. JavaScript sözdizimi, yükleme aracı deneme kipi, katalog eşitliği ve medya yolları kontrol edildi. Masaüstü ve 390 px telefon ön izlemesinde Portal filtresi (18 bölüm), son eklenenler (24 video), Türkçe arama, sıralama, filtre temizleme (106 sonuç) ve Drive oynatıcısının açılışı doğrulandı. Azaltılmış hareket tercihinde seçkinin sabit kareyle açıldığı kontrol edildi.
11. Site tasarımı ve 24 video `62b0068` değişikliğiyle GitHub Pages’e yayınlandı. Yayın işi başarıyla tamamlandı. Canlı sitede 106 video, 24 son eklenen ve 18 Portal bölümü doğrulandı. Canlı katalog, tasarım dosyaları ve açılış karesi yerel sürümle eşleşti.


### 2026-12-04 — Etkileşimli seçki ve izleme deneyimi

1. Açılış seçkisinin gerçek kesim noktaları 0, 2,96, 5,96 ve 8,96 saniye olarak ölçüldü. Dört çalışmanın adı ve karesi seçkiyle eşlendi. Bir kareye dokunmak sabit ön izlemeyi seçiyor, oynatmak seçili yerden devam ediyor. Ayrı düğme çalışmanın tam videosunu açıyor.
2. Üç yeni WebP kare mevcut reel dosyasından çıkarıldı. Ana menüye tam arşiv bağlantısı eklendi. Tam arşiv bağlantıları açık arama ve filtreyi temizliyor. Portal kapaklarının oynat simgesi telefonda da görünüyor.
3. Video penceresi oynatıcı ve proje bilgilerini bir araya getirecek şekilde düzenlendi. “Bunları da izle” bölümü önce aynı seriden, sonra aynı kategoriden en fazla üç iş gösteriyor. Drive oynatıcısı hazırlanırken eser kapağı gösteriliyor.
4. Katalog kimliklerine dayanan `#izle/<id>` bağlantıları ve bağlantı kopyalama eklendi. Doğrudan URL yerel videoyu sesli otomatik başlatmadan açıyor. Arşivden açılan videoya geri dönüldüğünde arama ve filtre korunuyor. Escape odağı açan düğmeye geri taşıyor.
5. “Sürpriz video” arşivde görünür olan sonuçlardan seçim yapıyor, peş peşe aynı işi seçmiyor ve ikiden az sonuç varsa gizleniyor.
6. Tarayıcıda kesim geçişleri, manuel oynatma ve duraklatma, mobil genişlik, hareket azaltma, veri tasarrufu ve reel yüklenemediğinde sabit kare kontrol edildi. Yerel ve Drive kaynakları, öneriler, paylaşım bağlantısı, geri ve ileri geçiş, odak ve Portal filtresindeki sürpriz video doğrulandı. Arşivdeki 106 kayıt değişmedi.
7. Ana sayfada JavaScript ve stil dosyalarının sürüm adresleri eşlendi. Yeni HTML’in tarayıcıda kalmış eski etkileşim kodunu yeniden kullanması önlendi.


### 2026-12-04 — Üç kapaklı açılış ve doğal film kapakları

1. İlk yayın `e2ea3ce` incelendi. Üst üste gelen üç kapak fikri ana sayfaya geri getirildi. Ortadaki kapak seçili videoyu açıyor, yan kapaklar öne alınabiliyor ve alt sıradan altı konsept arasında seçim yapılabiliyor.
2. Seçkiye GTA 6: Büyük sızıntı (oyun), 10 numaranın evrimi (futbol), Gizli Kafatası (Portal), Demirbank (finans), Gece benzinliği (sinematik hikâye) ve Çabuk Çorba (prodüksiyon) alındı. Bunlar izlenme sıralaması bulunmadığı için temsil gücü ve görsel çeşitliliğe dayanan editoryal seçimler. Deneme ve referanslar arşivde bulunuyor.
3. Çabuk Çorba (2:12.00), Pull&Bear (0:07.60), TinTin (1:38.50) ve MLONA (1:46.00) için kendi çekimlerinden 1280 × 720 WebP kapaklar hazırlandı. Gömülü siyah kenarlar kırpıldı ve hafif renk ayarı yapıldı. Üretken görsel kullanılmadı. Dört kapak hem statik ana sayfaya hem kataloğun JSON ve JS kopyalarına bağlandı.
4. Önceki etkileşimli film seçkisi, öne çıkan dört kapağın altında “Film seçkisini izle” olarak açılıyor. Kapalıyken MP4 yüklenmiyor.
5. Tarayıcıda masaüstü ve telefon görünümü, altı konsept seçimi, ön ve yan kapaklar, klavye odağı, dört yeni görsel ve 106 kayıt doğrulandı. Üç yerel dosya yolu ve üç Drive ön izleme bağlantısı kontrol edildi.

### 2026-12-04 — Altı konsepte tek bakış

1. Üç kapaklı açılışın hemen altındaki konsept seçicilerine aynı altı çalışmanın kapakları ve başlıkları eklendi. Masaüstünde altı kapak tek sıra, telefonda üçer kartlık iki sıra olarak görünüyor.
2. Konsept adı üstteki kapağı öne alıyor. Fotoğraf ve video adı aynı çalışmanın paylaşılabilir izleme bağlantısını açıyor. İki etkileşim aynı katalog kaydını ve görseli kullanıyor.
3. Ön izlemede altı görselin yüklendiği, üç üst kapağın durduğu, seçimin doğru kapağa geçtiği ve karta klavye odağının geri döndüğü doğrulandı. 390 ve 320 pikselde yatay taşma görülmedi, arşiv 106 kaydı gösterdi.

### 2026-12-08 — Sinematik vitrin seçimi

1. Ana sayfadaki “Sinematik hikâyeler” seçkisinde Gece benzinliği yerine Gece metrosu seçildi. Üstteki üçlü vitrin ve alttaki altı kapak aynı video kaydını kullanıyor. Videonun mevcut kapağından daha hafif bir WebP hazırlandı.
2. Tarayıcıda yeni kapağın her iki konumu ve doğru Drive ön izlemesini açtığı görüldü. Drive bağlantısı oturumsuz açıldı. Gece benzinliği ve diğer videolar 106 kayıtlı arşivde duruyor.

### 2026-12-11 — Ana sayfa seçkisi ve konuya göre video arşivi

1. Ana sayfada üçlü vitrin, altı konsept kapağı ve dört öne çıkan film tutuldu. Uzun video listesiyle Portal’ın ek vitrini yerine menüde, girişte ve seçkinin altında “Tüm içeriklerim” bağlantısı yer alıyor.
2. `/icerikler/` sayfası mevcut katalogdan yedi ayrı bölüm oluşturuyor. Film ve prodüksiyon 4, Portal 18, oyun 22, futbol 25, finans 17, sinematik hikâyeler 11, denemeler ve referanslar 9 kayıt içeriyor. Portal, sinematik hikâyelerde ikinci kez listelenmiyor.
3. “Tümü” yedi bölümü beraber gösteriyor. Konu seçildiğinde yalnızca o bölüm geliyor. Ayrıca Türkçe arama, başlığa göre sıralama, son eklenenler ve filtreli sonuçlardan sürpriz video bulunuyor.
4. Her iki sayfa aynı oynatıcıyı kullanıyor. Ana sayfadaki eski arşiv, Portal ve son eklenenler bağlantıları yeni sayfaya yönleniyor. Önceden paylaşılan video bağlantıları çalışıyor.
5. 106 benzersiz kayıt, tüm konu filtreleri, yerel ve Drive oynatıcıları, arama sonrası klavye odağı, eski bağlantıların yönlendirmeleri ve 320 pikselde yatay taşma olmadığı tarayıcıda kontrol edildi. Katalog verileri değişmedi.

### 2026-12-20 — Yeni seçki, sahne seçimi ve iletişim

1. GitHub’daki son sürümle yerel kaynak eşlendi. Drive’daki videolar klasörü, yeni alt klasör ve ana dizindeki videolar, eski katalog ve daha önce elenen işler karşılaştırıldı. Aynı işin diğer platform sürümleri ve eski Kombassan kurgusu ikinci kez eklenmedi. Kullanıcının dışarıda bıraktığı üç iş ve portfolyo için seçilmemiş ham kayıt yayımlanmadı. Drive’da kaynak dosya taşınmadı veya silinmedi.
2. 12 Ölçek, 11 Kayıt Dışı Futbol, 9 finans, 8 oyun ve 1 sinematik hikâye seçildi. Ölçek 9 için yeni kurgu, 10 için atölye sürümü, Quake için Blender kurgusu seçildi. Yalnızca bu 41 MP4 için dosya kimlikleri ve adları eşleştirilip bağlantıya sahip herkese görüntüleme erişimi açıldı. Oturumsuz ön izleme istekleri 41 beklenen dosya adını döndürdü.
3. 40 özgün Drive kapağı web için WebP’ye çevrildi. Sabun pompası kapağı 19,8. saniyeden alındı. 41 kayıt yükleme aracının deneme kipinden geçirildi. Asıl dosya adlarını ve kalıcı kimlikleri korumak için toplu olarak iki kataloğa birlikte yazıldı. Eski 106 kayıt korundu. Ölçek admin paneline, komut satırı aracına, proje haritasına ve arşive eklendi.
4. Ana sayfada üç kapak, yedi konsept, seçime göre renk değiştiren gökyüzü, klavye ve dokunmatik kontroller yer alıyor. İlk üçlü Rıdvan Dilmen, Satürn yüzer mi? ve Gece metrosu. Film seçkisi açılıştan ve Seçili filmler bölümünden izlenebiliyor. Paylaşım kartı 1200 × 630 tarayıcı görüntüsünden hazırlandı.
5. Çabuk Çorba, Pull&Bear, TinTin ve MLONA için kendi videolarından 16’şar kare çıkarıldı. Sahne seçicisi kullanıldığında kareler yükleniyor. Kapak seçilen saniyeden, ilk konum ise filmin başından oynatıyor.
6. Ana sayfa, arşiv ve video oynatıcısına iletişim eklendi. Bana ulaşın, e-posta uygulamasına veya Gmail’e konu ve mesajı aktarıyor. Bir film üzerinden yazıldığında film adı ve bağlantısı ekleniyor. Göndermeyi ziyaretçi tamamlıyor. Alıcı, Türkçe metin, özel karakterler ve film bağlantısı mesaj göndermeden denetlendi.
7. Katalog eşitliği, benzersiz kimlikler, dosya adları, kapaklar, JavaScript sözdizimi ve medya yolları kontrol edildi. 320–1920 piksel arası 19 genişlikte iki sayfada da taşma görülmedi. Yedi kapak seçimi, mobil kaydırma, klavye, azaltılmış hareket, 12 saniyelik seçki ve dört filmde seçilen konumdan oynatma sınandı. Arşivde sekiz bölüm, son eklenen 41 iş, Türkçe arama, oynatıcıdan geri dönüş ve toplam 147 video doğrulandı.
8. `4246004` GitHub Pages yayını [50566468871](https://github.com/emirhanas2/emirhanas2.github.io/actions/runs/50566468871) başarıyla tamamlandı. Yayındaki 61 dosyanın içeriği yerel sürümle birebir eşleşti. 41 Drive kaydının her birinde genel bağlantı izni yalnızca görüntüleyici, aramada keşfedilme kapalı. Canlı sitede dört filmin seçili sahneden başladığı, son eklenenlerin 41 video gösterdiği, Ölçek filtresinin 12 bölüm getirdiği ve Satürn videosunun iletişim taslağına doğru başlıkla ve bağlantıyla eklendiği kontrol edildi. Doğrudan `/#iletisim` bağlantısı da açıldı.

### 2026-12-22 — Quake videosunun kaldırılması

1. Kullanıcının isteğiyle “Quake’te roketle zıplamak” (`quake-roket`) katalogdan ve ana sayfadan çıkarıldı. Kullanılmayan site kapağı kaldırıldı. Drive’daki dosya ve izinleri korundu. Gelecekteki toplu aktarımlarda bu çalışmanın diğer sürümlerini de tekrar eklemeyin.
2. Yedi konseptli vitrindeki oyun seçimi daha önce kullanılan “GTA 6: Büyük sızıntı” oldu. Her iki sayfanın katalog sürümü ve ana sayfa betiğinin sürümü yenilendi.
3. Katalog eşitliği, dosya yolları ve betiklerin sözdizimi doğrulandı. Yerel tarayıcıda eski izleme bağlantılarının oynatıcı açmadığı, GTA 6 kapağının doğru işe bağlandığı, toplam 146 video, 29 oyun ve 40 son eklenen iş bulunduğu kontrol edildi.


### 2026-12-22 — İletişim, film seçkisi, afiş galerisi ve mobil arşiv

1. Canlı portfolyo, ana dal, mevcut seçki ve arşiv incelendi. Son kullanıcı tercihlerine göre kişisel portfolyo ve doğrudan iletişim öne alındı. Üç kapaklı vitrin ve yedi konsept korundu.
2. Sahibinin verdiği Instagram hesabı ve portfolyo belgesindeki LinkedIn adresi iletişim menüsüne ve her iki sayfanın altına eklendi. Üstteki bağlantı ekran dışına çıkınca sağ altta iletişim kısayolu görünüyor. Hakkımda metni kısaltıldı ve proje adları korundu.
3. Kullanıcının Google hesabında “Emirhan Eracar’a yaz” formu oluşturuldu. Ziyaretçinin e-posta adresini elle girdiği ve mesaj yazdığı iki alan zorunlu. Google hesabıyla giriş zorunlu değil. Yanıt özeti kapalı, yeni yanıtlar için e-posta bildirimi açık. Form yalnızca ziyaretçi ilgili düğmeye bastığında yükleniyor. Film üzerinden açıldığında filmin adı ve bağlantısı hazır geliyor. E-posta ve Gmail taslakları da kullanılabilir. Oturumsuz form açılışı ve ön doldurma, sitede gömülü form ve taslak bağlantıları kontrol edildi. Gerçek yanıt gönderilmedi.
4. Adobe portfolyosundan yalnızca 06–13 Mart tarihli Eko-Art sergi afişi, Krono-Tat ve Ziraat Bankası 8 Mart konsepti WebP olarak aktarıldı. LC Waikiki ve eski Eko-Art atölye afişini kullanıcı açıkça istemedikçe ekleme. Vokal.io için yerel Son Sinyal demosunun ekran görüntüsü kullanıldı. Galeride büyütme, tam boyut ve klavye geçişi kontrol edildi.
5. Portfolyoda önceden yayımlanan Satürn, Rıdvan Dilmen, Gizli Kafatası, Demirbank ve Gece metrosu Drive kaynaklarından 720 × 1280 H.264/AAC kopyalar hazırlandı. Katalog kimlikleri korundu. Yedi vitrin videosu artık sayfadan oynuyor. Kaynak dosya ve paylaşım izinleri değiştirilmedi.
6. Pull&Bear, MLONA, TinTin ve Çabuk Çorba filmlerinden, altı dikey videodan ve stüdyo imzasından 32 saniyelik bir showreel hazırlandı. Bu kurgu için enstrümantal müzik üretildi. Bölüm başlangıçları 0, 6, 12, 18 ve 24 saniye. İmza 30. saniyede görünüyor. Ana sayfa yüklenirken video indirilmez. İzleyici ilgili bölüme, tam filme veya arşive geçebilir.
7. Beş deneme ve referans kaydı görünür katalogdan çıkarıldı. Kaynaklar korundu. Gece Vardiyası’nın dört bölümüne kapaklarındaki adlar verildi ve sinematik hikâyelere taşındı. Toplam 141 video, yedi konu ve son eklenenler filtresinde 40 iş var. Quake ve önceki istisnalar geri eklenmedi.
8. Mobil başlık çakışması giderildi. Telefonlarda konu seçimi sayaçlı menüye taşındı. Dikey kapakların tamamı gösteriliyor. Oynatıcıda düğmeler, klavye ve dokunmatik kaydırma görünür sırayı takip eder. Drive oynatıcısında kaydırma alanı videonun altındadır.
9. İki katalog eşitliği, benzersiz kimlikler, başlıklar, dosya adları, yollar, 141 kapak, galeri ve bölüm görselleri, JavaScript sözdizimi, iki oynatıcıdaki HTML eşitliği kontrol edildi. Yeni altı MP4 baştan sona çözüldü. Tarayıcıda iki sayfa 320–1920 piksel arası 22 genişlikte denendi. Yedi vitrin videosu, müzikli seçki, bölümden tam filme geçiş, geri dönüş, dokunma, arama ve filtrelenmiş listede gezinme denendi.
10. Yerelde azaltılmış hareket ayarında, Çabuk Çorba’nın seçilen 15. saniyeden başlaması ve film adının ve bağlantısının iletişim formuna aktarılması doğrulandı.
11. `aadc7ec` [GitHub Pages yayını](https://github.com/emirhanas2/emirhanas2.github.io/actions/runs/50941015182) tamamlandı. 29 yayımlanmış dosya yerel içerikle bire bir eşleşti. Altı MP4 dosyasının istenen bayt aralığını sunduğu doğrulandı. Canlı sitede Eko-Art sergi afişi büyütüldü, sosyal bağlantılar ve formun zorunlu alanları görüldü. Mobil arşivde 141 video ve 40 son eklenen iş doğrulandı. Showreel ve Satürn videosu canlı sayfada oynatıldı.

### 2026-12-22 — Hakkımda bölümünde deneyim düzeltmesi

Kullanıcının açıklamasına göre iş deneyimi “Üniversitenin basın biriminde çalıştım.” olarak düzeltildi. Sitenin HTML, JavaScript ve JSON dosyaları tarandı. Bu bilgi yalnızca ana sayfadaki Hakkımda bölümünde geçiyordu.

### 2026-12-26 — YANKI

YANKI, Sinematik hikâyeler bölümüne ayrı bir film olarak hazırlandı. Kaynak, orijinal renklerle tamamlanan 40 saniyelik 1080p aksiyon kurgusu. Kapak filmin yağmur altındaki düello karesinden alındı. Mevcut 32 saniyelik showreel korundu. Yerel ön izlemede 142 kayıt, iki kataloğun eşitliği, kapak yolları ve JavaScript sözdizimi kontrol edildi. Film bağlantısı açıldı ve tarayıcıda 22,79 saniyeden itibaren 1920 × 1080 oynatma doğrulandı.

### 2026-12-26 — YANKI açılışı ve kurgu masası

YANKI’nın beş karesi üzerinden sahne seçimi, sessiz görsel geçişler ve 22–30. saniyelerin müzik ve efekt kanallarını ayrı dinleten kurgu masası eklendi. Eski 32 saniyelik showreel, tasarım galerisi ve iletişim yolları korundu. Hakkımda yazısı kişinin eğitim ve basın deneyimine göre yenilendi.

Drive’daki videolar klasöründen 10 oyun, 9 fotoğraf ve 14 finans anlatısı için yerel 720 × 1280 video ve WebP kapakları hazırlandı. Aynı konunun görsel dili farklı kurguları ayrı adlarla kaydedildi. Ham medya, platform kopyaları ve geçmişte dışarıda bırakılan işler eklenmedi. Drive erişim ayarları değiştirilmedi.

Yerelde 33 videonun tamamı çözüldü. İki katalogda aynı 175 kayıt, kapaklar ve betiklerin sözdizimi doğrulandı. Tarayıcıda YANKI’nın beş başlangıç konumu, yeni işler sırası, kurgu masasının iki ses düğmesi, showreel oynatma, arama ve mobil görünüm denendi.

### 2026-12-26 — Ses anları ve zaman kodlu bağlantılar

Kurgu Masası bağlantısı dar ekranlara da yerleştirildi. Patlama, Damla ve Kılıç düğmeleri dalga formunda işaretlenen seslerin 0,25 saniye öncesinden başlar. Seçilen müzik ve efekt durumu korunur. Sahne seçerken otomatik geçiş bekler. Kullanıcı isterse geçişi düğmeyle hemen başlatabilir.

Yerel videoların belirli bir anına `#izle/<id>?t=<saniye>` ile gidilebilir. Ana sayfa ve arşiv oynatıcılarının HTML eşitliği ve JavaScript sözdizimi kontrol edildi. 17 genişlikte taşma kontrolü, üç ses anı, fare ve klavye ile geçişler ve 24 fps YANKI planlarının başlangıçları tarayıcıda denendi. Zaman kodlu bağlantı ile tam film bağlantısı, test panosu kullanılarak karşılaştırıldı.

### 2026-12-26 — Mobil açılışın sadeleştirilmesi

Ana sayfada 620 piksel ve altında menü ve YANKI'nın beş sahnesi ayrı düğmelerle açılıyor. İletişim, YANKI, Showreel ve Kurgu Masası doğrudan erişilebilir kaldı. Sahne şeridi kapanınca otomatik geçiş duruyor. Son seçim korunuyor.

Tarayıcıda 320–1920 piksel arasında 37 genişlikte taşma ve yerleşim kontrol edildi. Klavyeyle gezinme, Escape ile odağın geri dönmesi, iletişim, Showreel, Kurgu Masası ve beş sahnenin başlangıç zamanları denendi. Hareket azaltma tercihi açık ve kapalıyken açılış incelendi. Aynı sanat eleştirmeni 10 ekran görüntüsünü ve kodu değerlendirerek bu sürüme 100/100 verdi.

### 2026-12-27 — PERDE kısa film seçkisi

Drive’daki 25 dosyadan devam planları ve kopyalar birleştirilerek 13 film hazırlandı. YANKI kendi bağlantısında güncellendi. On iki yeni filmle katalog 187 kayda çıktı. Son Düello, Kralın Gül Bahçesi ve Kızıl Takip ana sayfada Kısa filmler bölümünde yer alıyor. Son eklenenler filtresi yeni 12 filmi gösteriyor.

Ses ve görüntü süreleri kontrol edildi. Aynı sanat eleştirmeni filmleri zaman sıralı kareler ve ses üzerinden değerlendirdi. Tüm filmler 95 veya 96 aldı. 390 pikselde ana sayfa ve Son Düello oynatıcısı denendi.

Oynatıcı açılınca medya bilgilerini yükler. Ağ veya kaynak hatasında bağlantıyı bir kez yenileyerek izleme konumunu korur.

### 2026-12-27 — Ana sayfada Sinematik İşler

**Amaç.** Daha önce “Kısa filmler” bölümünde üç kart vardı. Diğer filmlere ulaşmak için ziyaretçinin arşivde son eklenenlere gitmesi gerekiyordu. Artık [Sinematik İşler](https://emirhanas2.github.io/#sinematik-isler) ana sayfada, YANKI açılışının hemen altında. Bölüm son eklenme tarihinden bağımsız çalışıyor.

- **index.html** — Başlık, kalıcı bölüm bağlantısı, film sayısı ve Emirhan’ın kurgu yaklaşımını anlatan kısa bir giriş eklendi. Arşive yönlendiren bağlantı yerine aynı sayfada açılan bir düğme yerleştirildi. Düğmenin kontrol ettiği alan ve açık/kapalı durumu ekran okuyuculara bildiriliyor. Önbellekteki eski kodun kullanılmaması için cinema.css ve cinema.js sürümleri sinema-27a oldu.
- **cinema.js** — PORTFOLIO_FILMS içinden category değeri sinematik ve landscape değeri true olan kayıtlar seçiliyor. İlk üç sıra leads listesindeki Son Düello, Kralın Gül Bahçesi ve Kızıl Takip için ayrıldı. Kalan işler katalog sırasıyla geliyor. İlk üç film ikinci defa eklenmiyor. YANKI hem açılıştan hem seçkiden aynı kayıtla oynuyor. Düğme üçten fazla iş varsa görünüyor. Açılınca odak ilk yeni karta, kapanınca düğmeye gidiyor. Film sayısı ve oynatıcı sırası tüm seçkiyi kapsıyor. Altı dikey kısa öykü ayrı kaldı.
- **cinema.css** — Masaüstünde üç sütun, küçük ekranlarda ilk kart tam genişlikte ve altında iki sütun kullanılıyor. Son sırada tek kalan kart geniş yerleşiyor. Film sayısı, giriş metni, açma düğmesi ve klavye odağı için stiller eklendi. Gizli kartlar kapalıyken yer kaplamıyor.
- **Katalog ve medya** — 187 kayıt ve mevcut medya dosyaları korundu. Videolar yeniden yüklenmedi. Başlangıçta üç kart, açıldığında 13 kart var. Sonraki yatay sinematik filmler için standart katalog ekleme sürecini izleyin. data/catalog.json ile catalog.js eşleşmeli. Yeni kayda category olarak sinematik, landscape olarak true verildiğinde bölüm otomatik güncellenir. Vitrin sırasını değiştirmek için yalnızca cinema.js içindeki leads kimliklerini düzenleyin.
- **Yerel kontrol** — 320, 390, 768 ve 1440 pikselde 3 → 13 → 3 kart geçişi ve yatay taşma kontrol edildi. Kar Üstünde İki Rakip açıldığında oynatıcı 4 / 13 gösterdi ve görüntü 1920 × 1080 oynadı. Altı kısa öykü yerinde kaldı.

### 2026-12-29 — Portfolyo, afişler ve iletişim

1. Ana dal temizken güncel GitHub sürümü 0508803 alındı. Mevcut ana sayfa ve arşivin masaüstü ve mobil görüntülerini sanat yönetimi ve ziyaretçi deneyimi için iki ayrı ajan değerlendirdi. Kullanıcının kaldırılmasını istediği Vokal.io kartı, bağlantısı ve sitedeki görseli çıkarıldı. Kullanıcının kaynak dosyalarına dokunulmadı.
2. YANKI, beş sahnesi ve kurgu masası korundu. Sabit menüde bölüm takibi, doğrudan filmlere erişim ve görünür iletişim bağlantısı eklendi. Sinematik seçki önce üç, genişleyince on üç film gösteriyor. Prodüksiyon seçkisinde dört iş var. Dikey seçkide yatay Çabuk Çorba tekrarı yerine Gökdelenin tepesinde, 1932 kullanıldı. Altı ek kısa öykü açılır alana taşındı ve telefonda ilk kartın kenar boşluğu düzeltildi.
3. Eko-Art sergi afişi, Krono-Tat ve 8 Mart için ayrı bağlantılar, tasarım notları, tam boy görseller, küçük ön izlemeler, klavye geçişi ve bağlantı kopyalama eklendi. Showreel ve afişler doğrudan açılabiliyor. Film, afiş ve Showreel üzerinden iletişimde seçilen işin bağlantısı taslağa ekleniyor. Rehber kartı yalnızca yayındaki iletişim bilgilerini içeriyor. Testlerde mesaj gönderilmedi.
4. Hakkımda metninde Kastamonu Üniversitesi basın birimi deneyimi korundu. Mevcut işlerle tek sayfalık PDF hazırlandı. PDF üretim betiği eklendi, 16 bağlantı ve sayfa görünümü incelendi. PDF ile rehber kartı tarayıcıdan indirilip kaynaklarıyla karşılaştırıldı.
5. Arşivde yatay sinematik filmler ile dikey hikâyeler ayrıldı. 62 kapak için orijinal korunarak en çok 420 piksel eninde, kalite 79 WebP ön izlemeler üretildi. Bütün katalogdaki kart görselleri toplam 47.451.975 bayttan 12.822.928 bayta indi. Kapak değişiminde eski küçük görseli kullanmaması için yönetim paneli güncellendi.
6. Ana sayfa için yapılandırılmış profil bilgisi, arama motorları için site haritası ve robots.txt eklendi. Bağlı betik ve stil sürümleri yenilendi. Tüm 187 kaydın önceki sürümle küçük görsel alanı dışında bire bir aynı olduğu, JSON ve JS eşitliği, yerel medya ve HTML yolları, görsel dosyaları, JS sözdizimi ve site haritası doğrulandı. Video eklenmedi, taşınmadı veya silinmedi.
7. Yerel sunucuda ana sayfa ve arşiv 320–1920 piksel arasında 33 genişlikte kontrol edildi. Film seçkisinde 3 → 13 → 3 geçişi, müzik ve efekt düğmeleri, Showreel üzerinden film oynatma, dikey seçki, afiş geçişi, Escape ile geri dönüş, iletişim taslağı ve indirmeler denendi. Arşivde 187 iş, 13 sinematik film, 16 dikey hikâye, 4 prodüksiyon ve son eklenen 12 iş doğrulandı. İki ajanın öznel son değerlendirmesi sanat yönetiminde 96/100, ziyaretçi deneyiminde 95/100 oldu.
8. Git’in daha önce ayarlanmış geçici GitHub CLI yolu artık mevcut değildi. Resmî CLI paketinin SHA-256 değeri GitHub sürüm kaydıyla karşılaştırıldı. Mevcut yetkili oturum yalnızca yayın komutuna tanımlandı. Hesap izinleri ve genel Git ayarları değiştirilmedi. Sonraki yayınlarda benzer bir hata varsa önce yerel kaydı ve uzak dalı karşılaştırın. Doğrulanmış GitHub CLI üzerinden mevcut oturumu kullanarak yalnızca eksik gönderimi tamamlayın.
9. [ea9c7fb yayını](https://github.com/emirhanas2/emirhanas2.github.io/actions/runs/52418082897) başarıyla tamamlandı. Değişen 82 yayın dosyası yerel sürümleriyle bayt düzeyinde eşleşti. Kaldırılan görselin eski adresi HTTP 404 döndürdü. Canlı sitede üç afiş, Eko-Art bağlantısını içeren e-posta taslağı, PDF bağlantısı, 13 sinematik film, 187 arşiv kartı ve 62 küçük kapak doğrulandı. Yerel aramada “Gokdelenin” ve “Çabuk Çorba” ayrı ayrı tek sonuç verdi. Test sunucusu kapatıldı.

### 2026-12-30 — YANKI beşinci açılış sahnesinin yenilenmesi

1. Ana sayfadaki YANKI sahne seçicisinde hareket bulanıklığı yüksek olan beşinci sahne (“Kılıçlar”, 643. kare) yerine aynı klipten yosunlu zırhlı şövalye yakın planı (“Şövalye”, başlangıç 676. kare / 28,1875 sn, kapak 678. kare) seçildi.
2. `assets/yanki/still-4.webp` (1920 × 816), `assets/yanki/thumb-4.webp` (260 × 140) ve paylaşım kartındaki (`assets/yanki/portfolio.png`) beşinci küçük kare yenilendi.
3. `cinema.js` içindeki sahne adı, başlangıç zamanı, odak konumu (`--focus: 44%`) ve önbellek sürümü (`?v=atelier-30a`) güncellendi. `cinema.css` içinde yalnızca eski açık gri sahne için bulunan aşırı koyu gradyan istisnası kaldırıldı. `index.html` içinde `cinema.css` ve `cinema.js` sürümleri `atelier-30a` yapıldı.
4. JavaScript sözdizimi (`node --check`) ve yerel ön izlemede masaüstü (1440 × 900) ile mobil (390 × 844) görünüm, sahne seçimi, yatay taşma olmaması, konsolda hata olmaması ve oynatıcının `#izle/video-753c0857ae62488a?t=28.1875` bağlantısıyla açılması doğrulandı.

