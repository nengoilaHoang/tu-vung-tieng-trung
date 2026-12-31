# Luyện Hát Tiếng Trung (Singing Practice) — UX/UI, Pedagogy & Technical Contract Spec

> **Target App:** `Góc tiếng Trung` (`D:\Desktop\study\tu_vung_tieng_trung`) — Vanilla HTML/CSS/JS + Node static server (`serve.js`), phong cách **"Sổ tay ấn triện hiện đại"**.
> **First Featured Song:** **《海屿你》** (*Hǎi Yǔ Nǐ* — Hải Dữ Nhĩ, ca sĩ: 马也_Crabbit / Cole先生, sáng tác: Fanko 冯思源, 2022), thiết kế kiến trúc mở rộng mượt mà cho nhiều bài hát về sau.
> **Owners & Consumers:**
> - `@song-data`: tuân thủ **Phần 3 (JSON Schema Contract)** cho `datas/songs/index.json` & `datas/songs/hai-yu-ni.json`.
> - `@ui-builder`: tuân thủ **Phần 1, 2, 4 (DOM & CSS Hook Contract)** cho `index.html`, `singing.css`, và `datas/songs/images/hai-yu-ni.svg`.
> - `@feature-dev`: tuân thủ **Phần 3, 4, 5 (JS Bridge, Engine & `serve.js` Contract)** cho `singing.js`, `app.js`, và `serve.js`.

---

## 1. Visual Identity & Design System Alignment

Toàn bộ chế độ **Luyện hát** kế thừa 100% biến CSS đã có trong `style.css` (tuyệt đối không sửa `style.css`, toàn bộ style mới nằm gọn trong `singing.css`):

| Token / System | Value / Existing Class | Usage in Singing Studio |
| --- | --- | --- |
| **Paper surfaces** | `--paper` (`#F6F0E4`), `--paper-bright` (`#FCF8F0`), `--paper-tint` (`#EFE6D6`), `--paper-deep` (`#E5D9C3`) | Nền trang, thẻ lời bài hát, khung từ điển, thẻ luyện điền lời |
| **Ink & borders** | `--ink` (`#1F1A17`), `--ink-soft` (`#4A3F37`), `--muted` (`#6C5E52`), `--line` (`#DFD2BC`), `--line-strong` (`#C9B89B`) | Chữ Hán, chữ Việt, đường viền thẻ, gạch đứt chia khối |
| **Vermilion seal** | `--vermilion` (`#C73E2B`), `--vermilion-dark`, `--vermilion-soft`, `--vermilion-border` | Con dấu `歌`, CTA chính, nhãn Điệp khúc (Chorus), trạng thái đang thu âm, ghi chú nổi bật |
| **Porcelain blue** | `--porcelain` (`#1E4E68`), `--porcelain-dark`, `--porcelain-soft`, `--porcelain-border` | Tab active, Pinyin, câu hát đang chọn, nhãn Verse, gạch chân từ vựng bấm được |
| **Jade green** | `--jade` (`#1F6E58`), `--jade-dark`, `--jade-soft`, `--jade-border` | Trạng thái "Đã thuộc", trả lời đúng, nhãn Bridge, thanh tiến độ học từ |
| **Amber gold** | `--amber` (`#C9872B`), `--amber-text` (`#995F11`), `--amber-soft`, `--amber-border` | Nhãn Pre-Chorus, Thành ngữ 4 chữ, Hán Việt badge, đường viền bảng điều khiển phòng thu |
| **Typography** | `--font-sans` (`Be Vietnam Pro`), `--font-serif` (`Playfair Display`), `--font-hanzi` (`Noto Serif SC`), `--font-pinyin` | Tiêu đề editorial (`--font-serif`), lời Hán tự (`--font-hanzi`), Pinyin (`--font-pinyin`), giao diện Việt (`--font-sans`) |
| **Reusable classes** | `.btn-primary`, `.btn-secondary`, `.btn-subtle`, `.btn-accent-soft`, `.icon-btn`, `.toggle-chip`, `.chip-dot`, `.segmented-mini`, `.seg-btn`, `.soundwave`, `.transport-icon-btn`, `.match-speak-btn`, `.lesson-type`, `.metric-pill`, `.eyebrow`, `.load-status` | Tái sử dụng trực tiếp trong `#sing-panel` để đồng bộ xúc giác nút bấm & bo góc |
| **Audio console bar** | Dark lacquer gradient `linear-gradient(180deg, #2B241F 0%, #1F1A17 100%)` + `border-bottom: 2px solid var(--amber)` | Tái hiện ngôn ngữ thị giác phòng thu giống `.listen-console-top` |

### Song Cover Artwork Spec (`datas/songs/images/hai-yu-ni.svg`)
- **Kích thước chuẩn:** `viewBox="0 0 320 320"` (tỉ lệ 1:1 — đẹp cả ở thẻ Hero `140×140px` lẫn thumbnail trình chọn bài `32×32px`).
- **Chủ đề thị giác:** Tranh thủy mặc hiện đại / bìa sổ tay ấn triện cho 《海屿你》: nền giấy tuyên ấm (`#F6F0E4`) chuyển sắc hoàng hôn sang mặt biển lam sứ (`#1E4E68` → `#15394D`), một hòn đảo nhỏ mờ sương (`屿`), sóng vỗ bờ cát với ánh trăng/nắng vàng hổ phách (`#C9872B`), vài cánh hoa rơi (`开败的花`), và con dấu đỏ nhỏ góc phải mang chữ `海屿` (`#C73E2B`).

---

## 2. Learner-First UX & Pedagogy Architecture

### 2.1 Navigation, Entry & Topic Separation
1. **Tab mới trong `#mode-switcher`:** Thêm tab thứ 5 `#tab-sing` (`data-mode="sing"`, nhãn **"Luyện hát"**, biểu tượng nốt nhạc SVG, badge `#sing-tab-badge` hiện số bài hát hoặc tiến độ thuộc từ).
2. **Tách biệt hoàn toàn khỏi 14 chủ đề danh từ:**
   - Khi vào `mode === "sing"`:
     - Gắn class `body.is-sing-mode` và ẩn `#lesson-menu-section` (dải 14 chủ đề đồ vật) để người học tập trung vào không gian âm nhạc; hiển thị **Song Picker Bar** (`#sing-song-picker`) ngay đầu `#sing-panel` để chọn bài hát (mở rộng tự nhiên khi có nhiều bài).
     - Cập nhật `.page-intro`: `#topic-index-seal` = `歌`, `#mode-eyebrow` = `"Luyện hát tiếng Trung qua ca khúc"`, `#room-title` = `"Luyện hát tiếng Trung"`, `#room-title-hanzi` = `"《海屿你》"`, `#room-title-pinyin` = `"Hǎi Yǔ Nǐ"`, `#intro-text` = mô tả ngắn gọn của chế độ luyện hát, và cập nhật `--topic-accent` theo `song.accentColor`.
     - URL đồng bộ dạng `?lesson=<currentTopic>&mode=sing&song=<songSlug>` (giữ nguyên `lesson` để khi bấm lại tab `Học hình ảnh` / `Luyện nghe` / `Ghép cặp` / `这是什么？`, người dùng trở lại đúng chủ đề đang học mà không bị mất ngữ cảnh).
   - Khi đang ở `mode === "sing"` mà người học mở **Sổ tay chủ đề** (`#overall-progress-pill` → `#topics-modal`) và bấm chọn một chủ đề danh từ: `app.js` tự chuyển `mode` về `"learn"` để mở ngay chủ đề đó.
   - Khi rời khỏi `mode === "sing"` (hoặc `pagehide`): dừng ngay mọi TTS đang đọc, tạm dừng `<audio>` nhạc gốc, dừng thu âm `MediaRecorder` nếu đang ghi, và đóng drawer mobile.
3. **Responsive `#mode-switcher` với 5 tab (CỰC KỲ QUAN TRỌNG):**
   - Trong `style.css`, ở `@media (max-width: 600px)`, `.mode-switcher` là `grid-template-columns: repeat(2, minmax(0, 1fr))`.
   - Để tránh ô trống lẻ hàng với 5 tab, `singing.css` đặt `#tab-sing { grid-column: 1 / -1; }` tại `@media (max-width: 600px)` — tạo bố cục 2×2 cho 4 chế độ từ vựng + 1 thanh nổi bật toàn chiều ngang cho **"Luyện hát"**.

### 2.2 Song Hero & Alias Note (`《海屿你》` vs `"海岛你"`)
- **Song Picker Strip (`#sing-song-picker`):** Dải pill nằm ngang liệt kê tất cả bài hát trong `datas/songs/index.json` (thumb SVG + tên Hán tự + tên Việt + tiến độ từ vựng), kèm nhãn tổng số bài (`#sing-catalog-count`).
- **Song Hero Card (`.sing-hero-card`):**
  - Ảnh bìa SVG (`#sing-cover-img`) đóng khung giấy mỹ thuật + ấn triện `歌`.
  - Siêu dữ liệu: HSK level (`#sing-level-tag`), nhịp điệu/BPM (`#sing-tempo-tag`), tiến độ thuộc từ (`#sing-mastery-pill`).
  - Tiêu đề lớn: `《海屿你》` (`#sing-title-hanzi`), `Hǎi Yǔ Nǐ` (`#sing-title-pinyin`), `Hải Dữ Nhĩ` (`#sing-title-vi`), nghĩa tên bài (`#sing-title-meaning`).
  - Tín chỉ nghệ sĩ (`#sing-credits`: ca sĩ, tác giả lời & nhạc, năm phát hành).
  - **Callout giải thích tên bài (`#sing-alias-note`):** Hiển thị tinh tế bằng tông giấy vàng ấm (`--amber-soft` + viền `--amber-border` + dấu `释`) khi `song.aliasNote` khác `null`:
    > *"Nhiều bạn nhớ nhầm tên bài là **《海岛你》** (Hải Đảo Nhĩ), nhưng tên gốc chính xác là **《海屿你》 (Hǎi Yǔ Nǐ)**. Chữ **屿 (yǔ — Hán Việt: dữ)** nghĩa là hòn đảo nhỏ (gần nghĩa với 岛 dǎo), đồng thời đồng âm chơi chữ với **与 (yǔ — cùng với)** → vừa là «Biển, hòn đảo và em», vừa là «Biển cả cùng em»."*
  - Tóm tắt cảm xúc bài hát (`#sing-summary-vi`) + nút mở link tham khảo nhanh (`#sing-ref-links`: tìm bản gốc trên YouTube / tra cứu nhạc trong tab mới `target="_blank" rel="noopener noreferrer"`).

### 2.3 Three Studio Sub-Views (`#sing-subtabs`)
Ngay dưới Hero là thanh chuyển 3 khu vực làm việc (`role="tablist"`):
1. **`Lời bài hát & Tập hát`** (`data-sing-view="lyrics"`, mặc định): Sân khấu Karaoke tương tác + Bảng điều khiển TTS/A-B Loop/Nhạc gốc/Thu âm + Thẻ tra từ tức thì.
2. **`Từ vựng & Giải thích`** (`data-sing-view="vocab"`): Sổ tay toàn bộ từ vựng, thành ngữ 4 chữ, cấu trúc ngữ pháp & hình ảnh thơ trong bài; lọc theo loại/đoạn/HSK/chưa thuộc, tìm kiếm tức thì, nghe phát âm TTS, lưu tiến độ **"Đã thuộc"** vào `localStorage`.
3. **`Luyện điền lời`** (`data-sing-view="cloze"`): Bài tập nhớ câu hát & khắc sâu từ vựng dạng điền khuyết (Cloze Active Recall) sinh tự động từ lời bài hát + kho từ vựng, hỗ trợ cả **Chọn thẻ từ (4 lựa chọn — không cần bộ gõ)** lẫn **Tự gõ Hán tự**, gợi ý từng nấc (Hán Việt → Pinyin), và chấm điểm có ấn triện xếp hạng.

### 2.4 Interactive Lyric Stage & Zero-API Local Singing Tools (`#sing-view-lyrics`)
Bố cục 2 cột trên Desktop (`minmax(336px, 0.88fr) minmax(0, 1.12fr)`), cột trái `position: sticky; top: 12px`; xếp dọc 1 cột tại `<= 960px`:

- **Cột trái — Studio Console & Vocab Inspector:**
  1. **Audio & TTS Practice Console (`.sing-console`):**
     - Thanh trạng thái tối màu (`.sing-console-top`): sóng âm `#sing-soundwave` + trạng thái `#sing-live-text` + nhãn nguồn âm `#sing-audio-source-badge` (`Giọng đọc TTS` / `Nhạc gốc`).
     - **Tốc độ đọc / phát (`.sing-speed-control`):** 3 nút `0.65x`, `0.8x`, `1x` (áp dụng cho cả Web Speech API `utterance.rate` lẫn `<audio>.playbackRate`!).
     - **Thanh điều khiển chính:** Câu trước (`#sing-prev-btn`), Phát / Tạm dừng (`#sing-play-btn`), Dừng (`#sing-stop-btn`), Câu sau (`#sing-next-btn`), Đọc đoạn hiện tại (`#sing-play-section-btn`).
     - **Thanh lặp A–B (`.sing-ab-bar`):**
       - `Lặp 1 câu` (`#sing-loop-line-btn`) — lặp vô hạn câu đang chọn.
       - `Đặt A` (`#sing-ab-set-a-btn`), `Đặt B` (`#sing-ab-set-b-btn`), `Lặp A–B` (`#sing-ab-toggle-btn`), `Xóa` (`#sing-ab-clear-btn`), nhãn trạng thái `#sing-ab-status` (`"A–B: Câu 13 → 21"`). Hoạt động cho cả chế độ TTS (đọc tuần tự từ câu A tới câu B rồi quay lại A) lẫn chế độ nhạc gốc (khi `currentTime >= endSec(B)` tự seek về `startSec(A)`).
     - **Công cụ mở rộng 1 — Nhạc gốc & LRC (`<details id="sing-media-details">`):**
       - Nạp tệp nhạc từ máy người học (`MP3 / WAV / M4A / OGG` qua `URL.createObjectURL`, 100% cục bộ không upload).
       - Nạp tệp `.lrc` tùy chọn để ghi đè mốc thời gian `startSec`/`endSec` từng câu.
       - Tinh chỉnh độ trễ đồng bộ **Sync Offset** (`-0.5s` / `+0.5s` / `Reset`, lưu vào `localStorage` theo từng bài).
       - Thanh tua thời gian (`#sing-audio-seek`) + đồng hồ (`#sing-audio-time`) hiện khi đã nạp nhạc.
     - **Công cụ mở rộng 2 — Thu âm nhại giọng / Shadowing (`<details id="sing-recorder-details">`):**
       - Hiển thị câu đang chọn làm mục tiêu tập đọc/hát (`#sing-rec-target`).
       - Dùng `navigator.mediaDevices.getUserMedia({ audio: true })` + `MediaRecorder` (100% trình duyệt).
       - Nút `Thu âm` / `Dừng thu` (`#sing-rec-toggle-btn`), `Nghe lại giọng bạn` (`#sing-rec-play-btn`), `So sánh: Mẫu → Bạn` (`#sing-rec-compare-btn` — đọc TTS câu hiện tại rồi tự phát bản thu của bạn!), `Xóa bản thu` (`#sing-rec-clear-btn`), và `<audio id="sing-rec-audio" controls>` ẩn cho tới khi có bản thu.
       - **Graceful Fallback:** Nếu trình duyệt không hỗ trợ `MediaRecorder` hoặc người học từ chối quyền micro (`NotAllowedError` / `NotFoundError`), hiện thông báo thân thiện trong `#sing-rec-status` (tuyệt đối không throw unhandled error hay làm vỡ trang).
  2. **Thẻ Giải Thích Từ Vựng Nhanh (`#sing-vocab-inspector`):**
     - Mặc định hiển thị từ vựng nổi bật đầu tiên của bài (hoặc cập nhật ngay khi người học bấm bất kỳ từ gạch chân nào trong lời bài hát).
     - Nội dung đầy đủ: Hán tự lớn + nút nghe TTS (`#sing-insp-speak-btn`), Pinyin, **Hán Việt** (`#sing-insp-hanviet`), nhãn loại từ (`#sing-insp-category`), nhãn HSK (`#sing-insp-hsk`), nút toggle **"Đã thuộc"** (`#sing-insp-mastered-btn`), nghĩa tiếng Việt, giải thích ngữ cảnh trong bài & sắc thái sử dụng, liên kết tới câu hát chứa từ (`#sing-insp-lyric-ref`), và **Ví dụ giao tiếp đời sống** (Hán tự + Pinyin + Nghĩa Việt + nút nghe TTS ví dụ `#sing-insp-ex-speak-btn`).
     - **Mobile (`<= 960px`):** Khi người học bấm một từ trong lời bài hát, `#sing-vocab-inspector` trượt mở dạng Bottom Sheet (`.is-mobile-open`) kèm nền mờ `#sing-inspector-backdrop` và nút đóng `#sing-inspector-close-btn` để xem ngay mà không bị mất vị trí cuộn lời bài hát.

- **Cột phải — Bảng Lời Bài Hát Karaoke (`.sing-lyrics-card`):**
  - **Thanh nhảy đoạn (`#sing-section-nav`):** Pill cho từng đoạn (`Verse 1`, `Pre-Chorus 1`, `Chorus 1`, `Bridge`...) bấm để cuộn mượt tới đúng đoạn.
  - **Thanh bật/tắt lớp học liệu (`.sing-toggle-bar`):** `Pinyin` (`#sing-toggle-pinyin`), `Nghĩa Việt` (`#sing-toggle-vi`), `Mẹo hát & phát âm` (`#sing-toggle-tips`), `Tự cuộn` (`#sing-toggle-autoscroll`).
  - **Danh sách câu hát (`#sing-lyrics-list`):**
    - Phân nhóm theo đoạn (`.sing-section-group[data-section-type="verse|pre-chorus|chorus|bridge"]`) với nhãn màu phân biệt, cảm xúc đoạn, và nút `▶ Đọc đoạn này`.
    - Mỗi dòng (`.sing-line`) hiển thị: nút `▶` nghe riêng câu, số dòng, Hán tự với **từ/cụm từ tương tác (`.sing-token`)**, Pinyin, Nghĩa Việt, và hộp **Mẹo hát / Ngắt hơi / Biến điệu** (`.sing-line-tip`, hiển thị nhịp ngắt `/` và lưu ý phát âm cho người Việt).
    - Hỗ trợ gắn mốc `A` / `B` nhanh ngay trên dòng đang chọn (hoặc qua thanh A-B ở bảng điều khiển).

---

## 3. JSON Schema Contract (`@song-data` ↔ `@feature-dev`)

Tất cả tệp JSON phải mã hóa **UTF-8 (không BOM)**, hợp lệ JSON chuẩn.

### 3.1 Catalog File: `datas/songs/index.json`

```json
{
  "defaultSong": "hai-yu-ni",
  "songs": [
    {
      "slug": "hai-yu-ni",
      "title": "Hải Dữ Nhĩ",
      "titleHanzi": "海屿你",
      "titlePinyin": "Hǎi Yǔ Nǐ",
      "artist": "马也_Crabbit / Cole先生",
      "year": 2022,
      "level": "HSK 3–5",
      "bpm": 72,
      "mood": "Ballad · Da diết, tiếc nuối",
      "cover": "hai-yu-ni.svg",
      "accentColor": "#1E4E68",
      "lineCount": 46,
      "vocabCount": 36,
      "file": "datas/songs/hai-yu-ni.json",
      "aliases": ["海岛你", "海屿妳", "Hải Đảo Nhĩ"]
    }
  ]
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `defaultSong` | `string` | Yes | `slug` bài hát mở mặc định |
| `songs` | `SongCatalogEntry[]` | Yes | Danh sách bài hát (ít nhất 1 phần tử) |
| `songs[].slug` | `string` | Yes | Định danh URL-safe (`^[a-z0-9][a-z0-9_-]*[a-z0-9]$`) |
| `songs[].title` | `string` | Yes | Tên hiển thị tiếng Việt / Hán Việt |
| `songs[].titleHanzi` | `string` | Yes | Tên tiếng Trung Giản thể (không bao gồm dấu `《》`, UI tự bọc `《...》`) |
| `songs[].titlePinyin` | `string` | Yes | Pinyin có dấu thanh điệu |
| `songs[].artist` | `string` | Yes | Nghệ sĩ trình bày |
| `songs[].year` | `number` | No | Năm phát hành |
| `songs[].level` | `string` | Yes | Nhãn trình độ ước lượng (vd `"HSK 3–5"`) |
| `songs[].bpm` | `number` | No | Tempo nhịp bài hát |
| `songs[].mood` | `string` | No | Sắc thái / thể loại ngắn gọn |
| `songs[].cover` | `string` | Yes | Tên tệp ảnh trong `datas/songs/images/` (vd `"hai-yu-ni.svg"`) |
| `songs[].accentColor` | `string` | No | Mã màu hex chủ đạo hài hòa bảng màu ấn triện |
| `songs[].lineCount` | `number` | Yes | Tổng số câu hát trong `lines` |
| `songs[].vocabCount` | `number` | Yes | Tổng số mục trong `vocab` |
| `songs[].file` | `string` | Yes | Đường dẫn tương đối từ thư mục gốc (vd `"datas/songs/hai-yu-ni.json"`) |
| `songs[].aliases` | `string[]` | No | Các tên gọi khác / tên dễ nhớ nhầm |

### 3.2 Song Detail File: `datas/songs/<slug>.json`

```json
{
  "slug": "hai-yu-ni",
  "title": "Hải Dữ Nhĩ",
  "titleHanzi": "海屿你",
  "titlePinyin": "Hǎi Yǔ Nǐ",
  "titleMeaningVi": "Biển, hòn đảo nhỏ và em (chơi chữ: Biển cùng em)",
  "artist": "马也_Crabbit / Cole先生",
  "credits": {
    "lyricist": "Fanko 冯思源",
    "composer": "Fanko 冯思源",
    "arranger": "罗洋 (卡其漠)",
    "producer": "马也_Crabbit"
  },
  "year": 2022,
  "genre": "C-Pop Ballad",
  "bpm": 72,
  "durationSec": 236,
  "level": "HSK 3–5",
  "mood": "Da diết · Tiếc nuối · Cố chấp",
  "accentColor": "#1E4E68",
  "cover": "hai-yu-ni.svg",
  "aliases": ["海岛你", "海屿妳", "Hải Đảo Nhĩ"],
  "aliasNote": {
    "mistakenTitle": "海岛你",
    "titleVi": "Mẹo phân biệt tên bài: 《海屿你》 vs «海岛你»",
    "bodyVi": "Nhiều bạn nhớ nhầm là «海岛你» (Hải Đảo Nhĩ), nhưng tên chính xác là 《海屿你》 (Hǎi Yǔ Nǐ). Chữ 屿 (yǔ — Hán Việt: dữ) nghĩa là hòn đảo nhỏ, gần nghĩa với 岛 (dǎo), lại đồng âm với 与 (yǔ — cùng với), tạo lớp nghĩa kép lãng mạn: biển cả ôm ấp hòn đảo cũng như anh cố chấp ở bên em."
  },
  "summaryVi": "Bản ballad sâu lắng kể về sự cố chấp và tiếc nuối khi tình yêu rạn nứt giữa hiện thực...",
  "singingGuideVi": [
    "Khi nghe TTS tập đọc, giữ đúng thanh điệu gốc (đặc biệt biến điệu thanh 3 và 一/不); khi hát theo nhạc nền, cao độ đi theo giai điệu nhưng cần giữ rõ phụ âm đầu zh/ch/sh/r.",
    "Các câu điệp khúc dài 12–14 chữ nên ngắt hơi nhẹ ở vị trí dấu «/» trong phần Mẹo hát."
  ],
  "referenceLinks": [
    {
      "label": "Tìm nghe bản gốc trên YouTube",
      "url": "https://www.youtube.com/results?search_query=%E6%B5%B7%E5%B1%BF%E4%BD%A0+%E9%A9%AC%E4%B9%9F",
      "kind": "youtube"
    }
  ],
  "sections": [
    {
      "id": "verse-1",
      "type": "verse",
      "label": "Verse 1",
      "labelVi": "Đoạn 1 · Mở đầu",
      "emotionVi": "Trầm lắng, tự sự"
    }
  ],
  "lines": [
    {
      "id": "l01",
      "sectionId": "verse-1",
      "hanzi": "从不主动示弱",
      "pinyin": "Cóng bù zhǔdòng shìruò",
      "meaningVi": "Chưa từng chủ động tỏ ra yếu mềm",
      "literalVi": "Từ trước tới nay không chủ động tỏ vẻ yếu đuối",
      "phrasing": "从不 / 主动示弱",
      "singingTip": "Chú ý âm uốn lưỡi «zhǔ» và «shìruò» (r uốn lưỡi); từ «不» đọc thanh 4 (bù) vì đứng trước thanh 3 «zhǔ».",
      "startSec": 16.0,
      "endSec": 19.5,
      "tokens": [
        { "text": "从不", "vocabId": "cong-bu" },
        { "text": "主动", "vocabId": "zhu-dong" },
        { "text": "示弱", "vocabId": "shi-ruo" }
      ],
      "grammarIds": []
    }
  ],
  "vocab": [
    {
      "id": "shi-ruo",
      "hanzi": "示弱",
      "pinyin": "shìruò",
      "hanViet": "thị nhược",
      "meaningVi": "Tỏ ra yếu thế, chịu thua, yếu mềm",
      "category": "word",
      "pos": "Động từ",
      "hsk": "HSK 5",
      "explanationVi": "Nghĩa gốc là «cho thấy sự yếu đuối» (示: bày tỏ, 弱: yếu). Trong bài hát diễn tả cái tôi cao của hai người yêu nhau, không ai chịu xuống nước trước.",
      "toneNoteVi": "Cả hai âm tiết đều thanh 4 (shì-ruò), hạ giọng dứt khoát; phát âm «r» uốn lưỡi nhẹ.",
      "example": {
        "hanzi": "就算遇到困难，她也不轻易示弱。",
        "pinyin": "Jiùsuàn yùdào kùnnan, tā yě bù qīngyì shìruò.",
        "meaningVi": "Dù gặp khó khăn, cô ấy cũng không dễ dàng chịu thua."
      },
      "lineIds": ["l01"],
      "clozeEligible": true
    }
  ]
}
```

#### Field Specification & Referential Integrity Rules

1. **Root Metadata:**
   - Required: `slug` (`string`), `title` (`string`), `titleHanzi` (`string`), `titlePinyin` (`string`), `artist` (`string`), `level` (`string`), `cover` (`string`), `summaryVi` (`string`), `sections` (`Section[]`), `lines` (`LyricLine[]`), `vocab` (`VocabEntry[]`).
   - Optional: `titleMeaningVi` (`string`), `credits` (`{ lyricist?, composer?, arranger?, producer? }`), `year` (`number`), `genre` (`string`), `bpm` (`number`), `durationSec` (`number`), `mood` (`string`), `accentColor` (`string`), `aliases` (`string[]`), `aliasNote` (`{ mistakenTitle: string, titleVi: string, bodyVi: string } | null`), `singingGuideVi` (`string[]`), `referenceLinks` (`Array<{ label: string, url: string, kind: "youtube" | "search" | "lyrics" }>`).
2. **`sections[]`:**
   - `id` (`string`, required, unique), `type` (`"intro" | "verse" | "pre-chorus" | "chorus" | "bridge" | "outro"`, required), `label` (`string`, required), `labelVi` (`string`, required), `emotionVi` (`string`, optional).
3. **`lines[]`:**
   - `id` (`string`, required, unique, e.g., `"l01"`), `sectionId` (`string`, required — **MUST** match an existing `sections[].id`).
   - `hanzi` (`string`, required), `pinyin` (`string`, required), `meaningVi` (`string`, required).
   - Optional: `literalVi` (`string`), `phrasing` (`string`, dùng dấu `/` ngăn cụm lấy hơi), `singingTip` (`string`), `startSec` (`number`), `endSec` (`number`), `grammarIds` (`string[]` — các `vocabId` ngữ pháp không liền kề như `对于…而…` bổ sung cho dòng đó).
   - `tokens` (`Array<{ text: string, vocabId: string, occurrence?: number }>`, required — có thể `[]`):
     - **Rule 1 (Exact Substring):** `line.hanzi.includes(token.text)` **BẮT BUỘC đúng** cho mọi token.
     - **Rule 2 (Valid Foreign Key):** `token.vocabId` (và mọi phần tử trong `grammarIds`) **BẮT BUỘC tồn tại** trong `vocab[].id`.
     - **Rule 3 (Non-Overlapping & Multi-Occurrence):** `singing.js` sẽ map token theo thứ tự ưu tiên xuất hiện (nếu có `occurrence`, đánh số từ `0`) và dài-trước-ngắn-sau nếu trùng tiền tố, tuyệt đối không lồng nhau. Với câu lặp từ (vd `掩饰演饰`), có thể truyền `{ "text": "掩饰", "vocabId": "yan-shi", "occurrence": 0 }` hoặc chỉ cần truyền 1 token để UI highlight lần xuất hiện đầu tiên.
4. **`vocab[]`:**
   - `id` (`string`, required, unique kebab-case).
   - `hanzi` (`string`, required), `pinyin` (`string`, required), `hanViet` (`string`, required), `meaningVi` (`string`, required).
   - `category` (`"word" | "idiom" | "grammar" | "poetic"`, required):
     - `word`: Từ vựng lõi (động từ, danh từ, tính từ, phó từ)
     - `idiom`: Thành ngữ / cụm 4 chữ (vd `分分合合`, `情有独钟`, `渐行渐远`)
     - `grammar`: Cấu trúc ngữ pháp / liên từ (vd `从不…`, `即便是…`, `快要把…吞没`, `对于…而…`)
     - `poetic`: Hình ảnh thơ / cụm cố định giàu biểu cảm (vd `开败的花`, `现实的枷锁`, `回忆的漩涡`)
   - `pos` (`string`, optional — vd `"Thành ngữ"`, `"Động từ"`, `"Cấu trúc"`, `"Cụm thơ"`).
   - `hsk` (`"HSK 1" | "HSK 2" | "HSK 3" | "HSK 4" | "HSK 5" | "HSK 6" | "Ngoài HSK"`, required).
   - `explanationVi` (`string`, required — giải nghĩa ngữ cảnh bài hát + sắc thái/cách dùng + mẹo nhớ).
   - `toneNoteVi` (`string`, optional — lưu ý thanh điệu / biến điệu / phụ âm khó cho người Việt).
   - `example` (`{ hanzi: string, pinyin: string, meaningVi: string }`, required — câu ví dụ giao tiếp đời sống tự nhiên).
   - `lineIds` (`string[]`, required — mảng không rỗng các `lines[].id` chứa từ/cấu trúc này; mọi ID phải tồn tại trong `lines[]`).
   - `clozeEligible` (`boolean`, optional — mặc định `true` nếu `!hanzi.includes("…")` và xuất hiện nguyên vẹn trong ít nhất 1 `line.hanzi`; đặt `false` với mẫu ngữ pháp ngắt quãng có dấu `…`).

---

## 4. DOM & CSS Hook Contract (`@ui-builder` ↔ `@feature-dev`)

### 4.1 Minimal Additions to `index.html`

1. **Trong `<head>`** (ngay sau `style.css` và `app.js`):
   ```html
   <link rel="stylesheet" href="singing.css">
   <script src="singing.js" defer></script>
   ```
2. **Trong `#mode-switcher`** (thêm ngay sau `#tab-ask`):
   ```html
   <button type="button" class="mode-tab" id="tab-sing" role="tab" aria-selected="false" aria-controls="sing-panel" data-mode="sing">
       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
           <path d="M9 18V5l12-2v13"/>
           <circle cx="6" cy="18" r="3"/>
           <circle cx="18" cy="16" r="3"/>
       </svg>
       <span>Luyện hát</span>
       <span class="mode-tab-badge" id="sing-tab-badge" hidden></span>
   </button>
   ```
3. **Trong `<main class="page">`** (thêm ngay sau `</section>` của `#ask-panel`):
   `<section id="sing-panel" class="sing-panel" role="tabpanel" aria-labelledby="tab-sing" hidden>` chứa cấu trúc đầy đủ theo bảng ID bên dưới.

### 4.2 Exact Element IDs & `data-*` Registry

#### A. Root, Status, Song Picker & Hero
| Element ID | Tag | Purpose / Contract |
| --- | --- | --- |
| `#sing-panel` | `<section>` | Root tabpanel (`role="tabpanel"`, `aria-labelledby="tab-sing"`, `hidden` by default) |
| `#sing-status` | `<div>` | `.load-status`, thông báo đang tải / lỗi (`role="status"`, `hidden` khi tải xong) |
| `#sing-workspace` | `<div>` | Container chính toàn bộ nội dung bài hát (`hidden` cho tới khi nạp xong JSON) |
| `#sing-song-picker-bar` | `<section>` | Thanh chọn bài hát (mở rộng cho nhiều bài) |
| `#sing-song-picker` | `<nav>` | Chứa các nút `.sing-song-pill[data-song-slug]` do JS render |
| `#sing-catalog-count` | `<span>` | Hiển thị số bài trong thư viện (vd `"1 bài hát"`) |
| `#sing-cover-img` | `<img>` | Ảnh bìa SVG (`datas/songs/images/<cover>`) |
| `#sing-level-tag` | `<span>` | Nhãn HSK bài hát (vd `HSK 3–5`) |
| `#sing-tempo-tag` | `<span>` | Nhãn thể loại / BPM (vd `♩ 72 BPM · C-Pop Ballad`) |
| `#sing-mastery-pill` | `<span>` | Tiến độ thuộc từ của bài hiện tại (vd `Đã thuộc 0 / 36 từ`) |
| `#sing-title-hanzi` | `<h2>` | Tên Hán tự `《海屿你》` (`lang="zh-CN"`) |
| `#sing-title-pinyin` | `<span>` | Pinyin tên bài (`lang="zh-Latn-pinyin"`) |
| `#sing-title-vi` | `<span>` | Tên tiếng Việt / Hán Việt (`Hải Dữ Nhĩ`) |
| `#sing-title-meaning` | `<p>` | Nghĩa tên bài hát |
| `#sing-credits` | `<p>` | Ca sĩ, tác giả lời/nhạc, năm |
| `#sing-summary-vi` | `<p>` | Mô tả ngắn cảm xúc & giá trị học tập của bài |
| `#sing-alias-note` | `<aside>` | Hộp giải thích `《海屿你》` vs `海岛你` (`hidden` nếu `song.aliasNote` rỗng) |
| `#sing-alias-title` | `<strong>` | Tiêu đề hộp alias note |
| `#sing-alias-body` | `<p>` | Nội dung giải thích chi tiết |
| `#sing-ref-links` | `<div>` | Chứa các thẻ `<a class="sing-ref-link" target="_blank" rel="noopener noreferrer">` tới YouTube/nguồn nghe |

#### B. Studio Sub-View Tabs
| Element ID | Attributes | Purpose |
| --- | --- | --- |
| `#sing-subtabs` | `role="tablist"`, `aria-label="Khu vực luyện hát"` | Thanh chuyển 3 chế độ con |
| `#sing-subtab-lyrics` | `role="tab"`, `aria-selected="true"`, `aria-controls="sing-view-lyrics"`, `data-sing-view="lyrics"` | Tab **Lời bài hát & Tập hát** |
| `#sing-subtab-vocab` | `role="tab"`, `aria-selected="false"`, `aria-controls="sing-view-vocab"`, `data-sing-view="vocab"` | Tab **Từ vựng & Giải thích** (chứa `#sing-vocab-count-badge`) |
| `#sing-subtab-cloze` | `role="tab"`, `aria-selected="false"`, `aria-controls="sing-view-cloze"`, `data-sing-view="cloze"` | Tab **Luyện điền lời** |
| `#sing-view-lyrics` | `role="tabpanel"`, `aria-labelledby="sing-subtab-lyrics"` | Khu vực sân khấu karaoke + console + inspector |
| `#sing-view-vocab` | `role="tabpanel"`, `aria-labelledby="sing-subtab-vocab"`, `hidden` | Khu vực từ điển chuyên sâu |
| `#sing-view-cloze` | `role="tabpanel"`, `aria-labelledby="sing-subtab-cloze"`, `hidden` | Khu vực bài tập điền lời |

#### C. Sub-View 1 — Audio/TTS Console, A–B Loop, Local Media, Shadowing & Inspector
| Element ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#sing-console` | `<section>` | Khối điều khiển âm thanh phòng thu |
| `#sing-soundwave` | `<span>` | `.soundwave` (5 `<span>` con, bật `.is-active` khi đang phát/đọc) |
| `#sing-live-text` | `<span>` | Trạng thái phát trực tiếp (`role="status"`, `aria-live="polite"`) |
| `#sing-audio-source-badge` | `<span>` | Nhãn nguồn đang phát (`"Giọng đọc TTS"` / `"Nhạc gốc"`) |
| `.sing-speed-btn` | `<button>` ×3 | `data-rate="0.65"`, `data-rate="0.8"`, `data-rate="1"` (`aria-pressed`) |
| `#sing-prev-btn` | `<button>` | Câu trước (`.transport-icon-btn`) |
| `#sing-play-btn` | `<button>` | Phát/Tạm dừng chính (`.btn-primary`, chứa `.icon-play`, `.icon-pause`, `#sing-play-label`) |
| `#sing-stop-btn` | `<button>` | Dừng hẳn & về đầu câu (`.transport-icon-btn`) |
| `#sing-next-btn` | `<button>` | Câu tiếp theo (`.transport-icon-btn`) |
| `#sing-play-section-btn` | `<button>` | Đọc/hát riêng đoạn hiện tại (`.btn-subtle`) |
| `#sing-no-speech` | `<p>` | Thông báo graceful fallback khi trình duyệt không có Web Speech API (`hidden` mặc định) |
| `#sing-loop-line-btn` | `<button>` | `.toggle-chip`, `aria-pressed="false"`, lặp vô hạn 1 câu đang chọn |
| `#sing-ab-set-a-btn` | `<button>` | Gán câu đang chọn làm điểm **A** |
| `#sing-ab-set-b-btn` | `<button>` | Gán câu đang chọn làm điểm **B** |
| `#sing-ab-toggle-btn` | `<button>` | `.toggle-chip`, `aria-pressed="false"`, bật/tắt lặp đoạn **A–B** |
| `#sing-ab-clear-btn` | `<button>` | Xóa mốc A–B (`hidden` khi chưa đặt) |
| `#sing-ab-status` | `<span>` | Hiển thị phạm vi A–B (vd `"A–B: Chưa chọn"` hoặc `"Lặp: Câu 13 → Câu 21"`) |
| `#sing-media-details` | `<details>` | Hộp nạp nhạc gốc & LRC đồng bộ |
| `#sing-audio-el` | `<audio>` | Phần tử HTML5 `<audio preload="metadata">` điều khiển phát nhạc cục bộ |
| `#sing-audio-file` | `<input type="file">` | `accept="audio/*,.mp3,.wav,.m4a,.ogg"` |
| `#sing-audio-filename` | `<span>` | Tên file nhạc đang nạp (mặc định `"Chưa chọn tệp nhạc"`) |
| `#sing-audio-clear-btn` | `<button>` | Gỡ tệp nhạc cục bộ (`hidden` khi chưa nạp) |
| `#sing-audio-scrubber-row` | `<div>` | Thanh tua nhạc (`hidden` khi chưa nạp nhạc), chứa `#sing-audio-seek` (`<input type="range">`) và `#sing-audio-time` (`"00:00 / 00:00"`) |
| `#sing-lrc-file` | `<input type="file">` | `accept=".lrc,.txt,text/plain"` |
| `#sing-lrc-status` | `<span>` | Trạng thái LRC (mặc định `"Dùng mốc thời gian có sẵn"`) |
| `#sing-offset-dec-btn` | `<button>` | Giảm độ trễ `-0.5s` |
| `#sing-offset-value` | `<span>` | Độ trễ hiện tại (vd `"0.0s"`) |
| `#sing-offset-inc-btn` | `<button>` | Tăng độ trễ `+0.5s` |
| `#sing-offset-reset-btn` | `<button>` | Đặt độ trễ về `0.0s` |
| `#sing-recorder-details` | `<details>` | Hộp thu âm nhại giọng (Shadowing) |
| `#sing-rec-target` | `<p>` | Hiển thị câu mục tiêu đang tập thu (Hán tự + Pinyin) |
| `#sing-rec-toggle-btn` | `<button>` | Nút `Thu âm` / `Dừng thu` (chứa `#sing-rec-toggle-label`, gắn `.is-recording` khi ghi) |
| `#sing-rec-play-btn` | `<button>` | Nghe lại bản thu (`disabled` khi chưa có bản thu) |
| `#sing-rec-compare-btn` | `<button>` | Nghe mẫu TTS → tự động phát bản thu của bạn (`disabled` khi chưa có bản thu) |
| `#sing-rec-clear-btn` | `<button>` | Xóa bản thu hiện tại (`hidden` khi chưa có) |
| `#sing-rec-status` | `<p>` | Trạng thái thu âm / đếm giây / thông báo khi trình duyệt không hỗ trợ hoặc từ chối quyền mic (`role="status"`, `aria-live="polite"`) |
| `#sing-rec-audio` | `<audio controls>` | Trình phát bản thu âm (`hidden` khi chưa có bản thu) |
| `#sing-inspector-backdrop` | `<div>` | Nền mờ cho Mobile Bottom Sheet inspector (`hidden` mặc định) |
| `#sing-vocab-inspector` | `<aside>` | Thẻ giải thích từ vựng chi tiết (sticky trái trên desktop, bottom sheet trên mobile khi có `.is-mobile-open`) |
| `#sing-inspector-close-btn` | `<button>` | Nút đóng sheet (hiển thị trên mobile `<= 960px`, ẩn trên desktop) |
| `#sing-inspector-empty` | `<div>` | Trạng thái gợi ý bấm vào từ khi chưa có dữ liệu |
| `#sing-inspector-body` | `<div>` | Khối nội dung từ đang xem (`hidden` nếu empty) |
| `#sing-insp-category` | `<span>` | Nhãn phân loại (`Từ vựng` / `Thành ngữ` / `Ngữ pháp` / `Hình ảnh thơ`, set `data-category`) |
| `#sing-insp-hsk` | `<span>` | Nhãn HSK (`HSK 4`, `HSK 5`...) |
| `#sing-insp-mastered-btn` | `<button>` | Nút đánh dấu **"Đã thuộc"** (`aria-pressed="false"`, chứa `#sing-insp-mastered-label`) |
| `#sing-insp-hanzi` | `<h3>` | Hán tự lớn (`lang="zh-CN"`) |
| `#sing-insp-speak-btn` | `<button>` | Nghe phát âm từ (`.match-speak-btn`) |
| `#sing-insp-pinyin` | `<span>` | Pinyin (`lang="zh-Latn-pinyin"`) |
| `#sing-insp-hanviet` | `<span>` | Âm **Hán Việt** |
| `#sing-insp-meaning` | `<p>` | Nghĩa tiếng Việt |
| `#sing-insp-explanation` | `<p>` | Giải thích ngữ cảnh bài hát & sắc thái |
| `#sing-insp-tone-note` | `<p>` | Lưu ý phát âm/thanh điệu (`hidden` nếu rỗng) |
| `#sing-insp-lyric-ref` | `<button>` | Câu hát trích dẫn — bấm để nhảy tới & sáng câu đó |
| `#sing-insp-example` | `<div>` | Khối ví dụ đời sống, chứa `#sing-insp-ex-hanzi`, `#sing-insp-ex-pinyin`, `#sing-insp-ex-meaning`, `#sing-insp-ex-speak-btn` |

#### D. Sub-View 1 — Interactive Lyric Sheet (Right Column)
| Element ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#sing-lyrics-card` | `<section>` | Khung lời bài hát (gắn `.hide-pinyin`, `.hide-vi`, `.hide-tips` khi tắt từng lớp) |
| `#sing-section-nav` | `<nav>` | Dải nút `.sing-section-pill[data-section-id]` nhảy nhanh từng đoạn |
| `#sing-toggle-pinyin` | `<button>` | `.toggle-chip`, `aria-pressed="true"` — Bật/tắt Pinyin |
| `#sing-toggle-vi` | `<button>` | `.toggle-chip`, `aria-pressed="true"` — Bật/tắt Nghĩa Việt |
| `#sing-toggle-tips` | `<button>` | `.toggle-chip`, `aria-pressed="true"` — Bật/tắt Mẹo hát & phát âm |
| `#sing-toggle-autoscroll` | `<button>` | `.toggle-chip`, `aria-pressed="true"` — Bật/tắt tự cuộn theo câu đang phát |
| `#sing-guide-box` | `<div>` | Hộp mẹo tổng quan bài hát (`song.singingGuideVi`, `hidden` nếu rỗng) |
| `#sing-lyrics-list` | `<div>` | Container chứa các `.sing-section-group` và `.sing-line` do JS render |

**Dynamic Lyric DOM Contract (rendered by `singing.js`, styled by `singing.css`):**
```html
<div class="sing-section-group" data-section-id="chorus-1" data-section-type="chorus">
  <header class="sing-section-head">
    <div class="sing-section-head-left">
      <span class="sing-section-badge" data-section-type="chorus">Chorus 1</span>
      <strong class="sing-section-label-vi">Điệp khúc 1</strong>
      <span class="sing-section-emotion">Cao trào · Day dứt</span>
    </div>
    <button type="button" class="sing-section-play-btn" data-action="play-section" data-section-id="chorus-1">▶ Đọc đoạn</button>
  </header>

  <article class="sing-line" data-line-id="l13" data-line-index="12" data-section-id="chorus-1">
    <div class="sing-line-gutter">
      <button type="button" class="sing-line-play-btn" data-action="play-line" data-line-index="12" aria-label="Nghe câu 13">▶</button>
      <span class="sing-line-num">13</span>
      <span class="sing-ab-tag" hidden></span>
    </div>
    <div class="sing-line-body">
      <div class="sing-line-hanzi" lang="zh-CN">
        我<button type="button" class="sing-token" data-vocab-id="bu-zhi-wei-he" data-category="grammar">不知为何</button>
      </div>
      <p class="sing-line-pinyin" lang="zh-Latn-pinyin">Wǒ bùzhī wèihé</p>
      <p class="sing-line-vi">Anh chẳng hiểu vì sao</p>
      <p class="sing-line-tip"><span class="sing-tip-tag">Mẹo hát</span> <span class="sing-tip-phrasing">我 / 不知为何</span> · ...</p>
      <!-- Optional discontinuous grammar chips if line.grammarIds is non-empty -->
      <div class="sing-line-grammar-row">
        <button type="button" class="sing-token sing-token-grammar-chip" data-vocab-id="dui-yu-er" data-category="grammar">Cấu trúc: 对于…而…</button>
      </div>
    </div>
    <div class="sing-line-actions">
      <button type="button" class="sing-mini-ab-btn" data-action="set-a" data-line-index="12" title="Đặt mốc A">A</button>
      <button type="button" class="sing-mini-ab-btn" data-action="set-b" data-line-index="12" title="Đặt mốc B">B</button>
    </div>
  </article>
</div>
```

#### E. Sub-View 2 — Dedicated Vocabulary & Explanation Drawer/Tab (`#sing-view-vocab`)
| Element ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#sing-vocab-progress-text` | `<span>` | `"Đã thuộc X / Y từ"` |
| `#sing-vocab-progress` | `<progress>` | Thanh tiến độ thuộc từ của bài |
| `#sing-vocab-search` | `<input type="search">` | Tìm theo Hán tự, Pinyin, Hán Việt, nghĩa Việt |
| `#sing-vocab-cat-filters` | `<div>` | Nút lọc `.sing-filter-pill[data-cat="all|word|idiom|grammar|poetic"]` (`aria-pressed`) |
| `#sing-vocab-section-filter` | `<select>` | Lọc theo đoạn bài hát (`value="all"` + options động từ `sections[]`) |
| `#sing-vocab-hsk-filter` | `<select>` | Lọc theo HSK (`value="all"`, `"hsk1-3"`, `"HSK 4"`, `"HSK 5"`, `"HSK 6+"`) |
| `#sing-vocab-unmastered-only` | `<button>` | `.toggle-chip`, `aria-pressed="false"` — Chỉ hiện từ chưa thuộc |
| `#sing-vocab-result-count` | `<span>` | Số kết quả đang hiển thị (vd `"36 mục"`) |
| `#sing-vocab-grid` | `<div>` | Grid thẻ `.sing-vocab-card[data-vocab-id]` do JS render |
| `#sing-vocab-empty` | `<p>` | Thông báo không tìm thấy từ phù hợp (`hidden` khi có kết quả) |

#### F. Sub-View 3 — Active Recall Cloze Practice (`#sing-view-cloze`)
| Element ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#sing-cloze-scope` | `<div role="group">` | `.segmented-mini`: buttons `.sing-cloze-scope-btn[data-scope="all|chorus|unmastered"]` |
| `#sing-cloze-mode` | `<div role="group">` | `.segmented-mini`: buttons `.sing-cloze-mode-btn[data-input-mode="choices|type"]` (`Chọn thẻ từ` / `Tự gõ Hán tự`) |
| `#sing-cloze-restart-btn` | `<button>` | `.btn-subtle`, làm vòng mới |
| `#sing-cloze-progress-text` | `<span>` | `"Câu 1 / 10"` |
| `#sing-cloze-progress` | `<progress>` | Thanh tiến độ vòng luyện |
| `#sing-cloze-streak` | `<strong>` | Chuỗi đúng liên tiếp |
| `#sing-cloze-score` | `<strong>` | Số câu đúng |
| `#sing-cloze-accuracy` | `<strong>` | Tỉ lệ chính xác `%` |
| `#sing-cloze-stage` | `<div>` | Khu vực câu hỏi đang làm |
| `#sing-cloze-section-tag` | `<span>` | Tên đoạn chứa câu hát |
| `#sing-cloze-speak-line-btn` | `<button>` | Đọc âm thanh câu hát gợi ý (`.btn-subtle`) |
| `#sing-cloze-prev-line` | `<p>` | Câu hát liền trước (làm mờ, tạo ngữ cảnh giai điệu) |
| `#sing-cloze-prompt-hanzi` | `<div>` | Câu hát cần điền với `<span class="sing-cloze-blank">____</span>` (`lang="zh-CN"`) |
| `#sing-cloze-vi-cue` | `<p>` | Nghĩa tiếng Việt của câu hát làm gợi ý ngữ nghĩa |
| `#sing-cloze-hint-btn` | `<button>` | Nút gợi ý tăng dần (`Gợi ý 0/2`: lần 1 Hán Việt + loại từ, lần 2 Pinyin) |
| `#sing-cloze-hints` | `<div>` | Hộp hiện các pill gợi ý (`hidden` khi chưa dùng) |
| `#sing-cloze-choices` | `<div>` | Lưới 4 nút `.sing-cloze-choice-btn[data-vocab-id]` (hiển thị khi `choices` mode) |
| `#sing-cloze-type-wrap` | `<div>` | Khung tự gõ Hán tự (`hidden` khi `choices` mode), chứa `<input id="sing-cloze-input" lang="zh-CN">` và `#sing-cloze-submit-btn` |
| `#sing-cloze-feedback` | `<div>` | Hộp phản hồi sau khi trả lời (`hidden` mặc định; gắn `.is-correct` / `.is-wrong`), chứa `#sing-cloze-feedback-msg`, `#sing-cloze-feedback-detail`, `#sing-cloze-next-btn` |
| `#sing-cloze-summary` | `<div>` | Màn tổng kết phong cách ấn triện (`hidden` mặc định), chứa `#sing-cloze-summary-seal`, `#sing-cloze-summary-seal-hanzi`, `#sing-cloze-summary-rank`, `#sing-cloze-summary-title`, `#sing-cloze-summary-accuracy`, `#sing-cloze-summary-streak`, `#sing-cloze-summary-score`, `#sing-cloze-missed-list`, `#sing-cloze-review-btn`, `#sing-cloze-replay-btn`, `#sing-cloze-back-lyrics-btn` |

### 4.3 Standard State Classes
| Class | Applied To | Meaning |
| --- | --- | --- |
| `body.is-sing-mode` | `<body>` | Đang ở chế độ Luyện hát (hỗ trợ CSS responsive/layout đặc thù nếu cần) |
| `.is-active` | `.sing-line`, `.sing-song-pill`, `.sing-section-pill`, `.soundwave` | Câu/bài/đoạn đang chọn hoặc sóng âm đang hoạt động |
| `.is-playing` | `.sing-line`, `.sing-line-play-btn`, `#sing-console` | Đang phát âm thanh (TTS hoặc nhạc gốc) |
| `.is-selected` | `.sing-token` | Từ vựng đang mở trong Inspector |
| `.is-mastered` | `.sing-token`, `.sing-vocab-card`, `#sing-insp-mastered-btn` | Từ đã được người học đánh dấu "Đã thuộc" |
| `.is-in-ab-range` | `.sing-line` | Nằm trong đoạn lặp A–B |
| `.is-ab-start` / `.is-ab-end` | `.sing-line` | Mốc bắt đầu A / mốc kết thúc B |
| `.is-recording` | `#sing-rec-toggle-btn`, `#sing-recorder-details` | Đang ghi âm giọng người học (nhịp thở đỏ son) |
| `.is-speaking` | Bất kỳ nút loa nào | Đang đọc TTS |
| `.is-correct` / `.is-wrong` | `.sing-cloze-choice-btn`, `#sing-cloze-feedback`, `.sing-cloze-blank` | Trạng thái chấm điểm bài tập điền lời |
| `.is-mobile-open` | `#sing-vocab-inspector` | Đang mở Bottom Sheet giải thích từ trên màn hình `<= 960px` |
| `.hide-pinyin` / `.hide-vi` / `.hide-tips` | `#sing-lyrics-card` | Ẩn lớp Pinyin / Nghĩa Việt / Mẹo hát bằng CSS sạch |

---

## 5. JS Integration, Storage & `serve.js` Contract (`@feature-dev`)

### 5.1 `app.js` ↔ `singing.js` Bridge Contract
- **`app.js` exposes `window.GocTiengTrungApp`** (khởi tạo đồng bộ trước `initApp()`):
  - `speechSupported`: `boolean`
  - `getChineseVoice()`: trả về `SpeechSynthesisVoice | null`
  - `speakChinese(text, triggerEl, opts)`: hàm đọc ngắn 1 từ/cụm có sẵn
  - `isSingMode()`: trả về `appState.currentMode === "sing"`
  - `setSingTabBadge(text)`: cập nhật `#sing-tab-badge` (ẩn nếu rỗng)
  - `updateSingHeader({ titleVi, titleHanzi, titlePinyin, accentColor, songSlug, updateUrl })`: cập nhật `.page-intro`, `--topic-accent`, `document.title` và tham số `?song=<songSlug>` trong URL khi đang ở `sing` mode.
- **`singing.js` exposes `window.GocTiengTrungSing`**:
  - `onEnter({ songSlug } = {})`: nạp catalog `datas/songs/index.json` (có cache), mở bài hát (`songSlug` hoặc bài cuối cùng trong `localStorage` hoặc `defaultSong`), cập nhật header & badge.
  - `onLeave()`: dừng ngay TTS, tạm dừng `<audio>`, dừng `MediaRecorder` + tắt track micro nếu đang mở, đóng mobile inspector sheet.
  - `loadSong(slug, opts)`: đổi bài hát trong cùng chế độ `sing`.
  - `getState()`: trả về trạng thái chỉ đọc phục vụ kiểm thử.
- **Wiring tối thiểu trong `app.js`:**
  - Thêm `tabSing` (`#tab-sing`), `singTabBadge` (`#sing-tab-badge`), `singPanel` (`#sing-panel`) vào `dom`.
  - Trong `readRouteFromUrl()`: nhận `mode === "sing"` và thêm trường `song: params.get("song") || null`.
  - Trong `syncUrl(slug, mode, replace, extra)`: giữ `mode=sing` và `song=<songSlug>` khi `mode === "sing"`, xóa `song` khi chuyển sang mode khác.
  - Trong `setMode(mode, opts)`:
    - Hỗ trợ `normalized === "sing"`.
    - Khi rời `sing`: gọi `window.GocTiengTrungSing?.onLeave?.()`, hiện lại `dom.lessonMenuSection.hidden = !(appState.catalog?.lessons?.length)`, khôi phục tiêu đề `#room-title` / `#room-title-hanzi` / `#room-title-pinyin` / `#topic-index-seal` / `--topic-accent` từ `appState.currentRoom`, bỏ `body.is-sing-mode`.
    - Khi vào `sing`: gọi `stopQuizTimer()`, `stopListeningPlayback(...)`, ẩn `dom.lessonMenuSection.hidden = true`, thêm `body.is-sing-mode`, đặt `dom.singPanel.hidden = false`, gọi `window.GocTiengTrungSing?.onEnter?.({ songSlug: opts.songSlug })`.
  - Trong nút chọn chủ đề (ribbon & handbook modal): nếu `appState.currentMode === "sing"`, chuyển về `"learn"` khi chọn chủ đề mới.
  - Trong `pagehide`: gọi `window.GocTiengTrungSing?.onLeave?.()`.

### 5.2 LocalStorage Schema (`gocTiengTrung.singing.v1`)
Tách riêng khỏi `gocTiengTrung.progress.v1` của 14 chủ đề để tuyệt đối không xung đột:
```json
{
  "lastSong": "hai-yu-ni",
  "prefs": {
    "showPinyin": true,
    "showVi": true,
    "showTips": true,
    "autoScroll": true,
    "ttsRate": 1,
    "clozeInputMode": "choices"
  },
  "songs": {
    "hai-yu-ni": {
      "masteredVocabIds": [],
      "lastLineId": "l01",
      "syncOffsetSec": 0,
      "clozeBestAccuracy": null,
      "clozeCompletions": 0
    }
  }
}
```

### 5.3 `serve.js` Whitelist Additions
Bổ sung an toàn (giữ nguyên kiểm tra `rootDir + sep` chống path traversal):
- Static pages map: `"/singing.css" -> "singing.css"`, `"/singing.js" -> "singing.js"`, `"/datas/songs/index.json" -> "datas/songs/index.json"`.
- Dynamic safe regex:
  - Song detail JSON: `^/datas/songs/(${safeSegment})\.json$` → `datas/songs/${slug}.json`
  - Song artwork images: `^/datas/songs/images/(${safeFile}\.(?:svg|png|jpg|webp))$` (chặn `.` / `..`) → `datas/songs/images/${fileName}`

---

## 6. Responsive & Accessibility Checklist (`@ui-builder` & `@verifier`)
- **Desktop (`1440×900`):** 2 cột cân đối ở `Lời bài hát & Tập hát` (Console + Inspector sticky trái, Lời bài hát phải); 2 cột ở `Từ vựng & Giải thích`; 5 tab trong `#mode-switcher` gọn gàng không vỡ dòng.
- **Tablet (`<= 960px`):** Chuyển thành 1 cột; Vocab Inspector hoạt động dạng Bottom Sheet trượt lên có nền mờ và nút đóng khi bấm từ trong lời bài hát.
- **Mobile (`390×844`):**
  - `#tab-sing` chiếm trọn hàng cuối (`grid-column: 1 / -1`) trong lưới 2 cột của `#mode-switcher`.
  - Ảnh bìa Hero thu nhỏ gọn gàng (hoặc xếp dọc cân đối), không tràn ngang (`overflow-x: clip`).
  - Nút điều khiển phát / tốc độ / A–B loop / chip lọc từ vựng vừa vặn ngón tay (`min-height >= 36px`), không bị cắt chữ.
- **Accessibility & Reduced Motion:**
  - Mọi `role="tab"`, `aria-selected`, `aria-pressed`, `aria-live="polite"`, `lang="zh-CN"`, `lang="zh-Latn-pinyin"` chuẩn chỉnh.
  - Phím `Escape` đóng Mobile Vocab Inspector Sheet nếu đang mở.
  - Tôn trọng `@media (prefers-reduced-motion: reduce)` cho hiệu ứng sóng âm, nhịp thu âm và transition.

---

## 7. Real Music Player Upgrade (Nhạc Thật qua YouTube IFrame API + TTS Phụ Trợ)

> **Mục tiêu nâng cấp:** Chuyển chế độ phát chính của **Luyện hát** sang **nhạc thật** (giọng ca sĩ hát & bản Beat/Karaoke qua **YouTube IFrame Player API**, kèm nạp tệp nhạc cục bộ MP3/WAV/M4A + LRC và dán link YouTube tùy chọn) — hoạt động 100% trên cả `serve.js` cục bộ lẫn GitHub Pages mà không cần commit tệp MP3 bản quyền. **Giọng đọc TTS tiếng Trung (`🔊`)** trở thành công cụ phụ trợ phát âm trên từng câu hát, thẻ từ vựng, ví dụ và chế độ dự phòng khi ngoại tuyến.

### 7.1 JSON Schema Additions (`datas/songs/<slug>.json` — `@song-data`)

Thêm đối tượng tùy chọn `media` ở cấp gốc của `datas/songs/<slug>.json` (giữ nguyên toàn bộ trường ở §3.2 để tương thích ngược hoàn toàn):

```json
{
  "media": {
    "defaultTrackId": "original-yt",
    "allowCustomYoutube": true,
    "tracks": [
      {
        "id": "original-yt",
        "kind": "original",
        "label": "Nhạc gốc (Ca sĩ hát)",
        "shortLabel": "Nhạc gốc",
        "sourceType": "youtube",
        "youtubeId": "XXXXXXXXXXX",
        "fallbackYoutubeIds": ["YYYYYYYYYYY", "ZZZZZZZZZZZ"],
        "durationSec": 218,
        "offsetSec": 0
      },
      {
        "id": "karaoke-yt",
        "kind": "karaoke",
        "label": "Beat / Karaoke (Không lời)",
        "shortLabel": "Beat / Karaoke",
        "sourceType": "youtube",
        "youtubeId": "AAAAAAAAAAA",
        "fallbackYoutubeIds": ["BBBBBBBBBBB"],
        "durationSec": 218,
        "offsetSec": 0
      }
    ]
  }
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `media` | `object` | No | Cấu hình nguồn nhạc thật của bài hát. Nếu vắng mặt, UI tự dùng chế độ TTS + nạp file cục bộ. |
| `media.defaultTrackId` | `string` | Yes (when `media` present) | `id` của track mở mặc định trong `media.tracks[]` (ưu tiên track `kind: "original"`). |
| `media.allowCustomYoutube` | `boolean` | No (default `true`) | Cho phép người học dán link YouTube / Video ID tùy chọn để hát cùng bản cover/karaoke bất kỳ. |
| `media.tracks` | `MediaTrack[]` | Yes (when `media` present) | Danh sách nguồn nhạc thật có sẵn (ít nhất 1 phần tử). Chỉ đưa các track đã xác minh phát/nhúng được. |
| `tracks[].id` | `string` | Yes | Định danh duy nhất trong bài (vd `"original-yt"`, `"karaoke-yt"`). |
| `tracks[].kind` | `"original" \| "karaoke" \| "cover"` | Yes | Loại bản thu để gắn nhãn & biểu tượng. |
| `tracks[].label` | `string` | Yes | Nhãn đầy đủ hiển thị trong tooltip / trạng thái. |
| `tracks[].shortLabel` | `string` | No | Nhãn gọn trên tab chuyển track (vd `"Nhạc gốc"`, `"Beat / Karaoke"`); fallback về `label`. |
| `tracks[].sourceType` | `"youtube" \| "audio"` | Yes | `"youtube"` dùng YouTube IFrame API; `"audio"` dùng `<audio>` trực tiếp từ `audioUrl`. |
| `tracks[].youtubeId` | `string` | Yes if `sourceType === "youtube"` | YouTube Video ID 11 ký tự đã xác minh nhúng được (tránh MV chính thức khóa embed Error 101/150). |
| `tracks[].fallbackYoutubeIds` | `string[]` | No | Danh sách Video ID dự phòng theo thứ tự ưu tiên; tự động chuyển khi YouTube báo lỗi `onError`. |
| `tracks[].audioUrl` | `string` | Yes if `sourceType === "audio"` | Đường dẫn tệp nhạc tương đối (vd `"datas/songs/audio/hai-yu-ni.mp3"`). |
| `tracks[].lrcUrl` | `string` | No | Đường dẫn tệp `.lrc` tùy chọn (vd `"datas/songs/lrc/hai-yu-ni.lrc"`). |
| `tracks[].durationSec` | `number` | Yes | Thời lượng thực tế tính bằng giây khớp đúng với nguồn nhạc của track. |
| `tracks[].offsetSec` | `number` | No (default `0`) | Độ lệch mặc định (giây) giữa mốc `lines[].startSec` và thời gian thực trong video/audio của track đó. |

#### Quy ước dấu đồng bộ thời gian (`offsetSec` & `userSyncOffsetSec`) — BẮT BUỘC thống nhất
- Gọi `totalOffsetSec = (activeTrack?.offsetSec || 0) + userSyncOffsetSec`.
- **Mốc phát thực tế trên player của câu `i`:** `playerStart = Math.max(0, line.startSec + totalOffsetSec)`, `playerEnd = Math.max(playerStart + 0.4, line.endSec + totalOffsetSec)`.
- **Tra câu đang hát từ `playerTime = player.getCurrentTime()`:** tính `lyricTime = playerTime - totalOffsetSec`, chọn câu thỏa `startSec <= lyricTime < endSec` (nếu nằm ở khoảng dạo giữa 2 câu, giữ câu gần nhất trước đó nhưng không đánh dấu sai lệch).
- Ý nghĩa trực quan cho người học: nếu nhạc YouTube có đoạn dạo đầu **dài hơn** 2 giây so với lời → bấm `+0.5s` 4 lần (`+2.0s`) để đẩy mốc lời khớp theo nhạc.

### 7.2 Music-First Console DOM & CSS Hook Contract (`@ui-builder` ↔ `@feature-dev`)

Cập nhật khu vực `#sing-console` trong `index.html` và bổ sung style vào `singing.css` (tuyệt đối giữ nguyên các ID sẵn có cho A–B loop, local audio/LRC file input, shadowing recorder, vocab inspector, vocab tab, cloze tab):

#### A. Nguồn nhạc, YouTube Player & Scrubber (trong `#sing-console`)
| Element ID / Class | Tag / Attributes | Purpose & Contract |
| --- | --- | --- |
| `#sing-source-tabs` | `<div role="group" aria-label="Nguồn âm thanh">` | Dải pill chuyển nguồn ngay dưới `.sing-console-top`: JS render các nút `.sing-source-btn[data-source-mode="track"][data-track-id="..."]` từ `song.media.tracks[]` **trước**, sau đó giữ 2 nút tĩnh `#sing-source-local-btn` (`data-source-mode="local"`, `"Nhạc cục bộ"`) và `#sing-source-tts-btn` (`data-source-mode="tts"`, `"Đọc mẫu (TTS)"`). Nút đang chọn gắn `aria-pressed="true"` + `.is-active`. |
| `#sing-source-tracks` | `<div class="sing-source-tracks">` | Container con bên trong `#sing-source-tabs` để JS `replaceChildren()` các nút track của bài hát mà không ghi đè `#sing-source-local-btn` và `#sing-source-tts-btn`. |
| `#sing-yt-stage` | `<div class="sing-yt-stage">` | Khung chứa trình phát YouTube thật. **Hiển thị rõ ràng** khi nguồn đang chọn là YouTube (tuân thủ chính sách nhúng YouTube — tuyệt đối KHÔNG `display: none` hay `opacity: 0` khi đang phát YouTube); chỉ đặt `hidden` khi người học chuyển sang nguồn `local` hoặc `tts`. |
| `#sing-yt-player-wrap` | `<div class="sing-yt-player-wrap">` | Khung tỉ lệ cố định `aspect-ratio: 16 / 9`, viền sơn mài tối (`#1F1A17`) + bo góc `12px`, `min-height: 168px` (đảm bảo luôn >= 200×113px trên mọi màn hình). |
| `#sing-yt-player` | `<div class="sing-yt-player">` | Mount target cho `new YT.Player("sing-yt-player", ...)`. CSS đặt `width: 100%; height: 100%` và `#sing-yt-player-wrap iframe { width: 100%; height: 100%; display: block; border: 0; }`. |
| `#sing-yt-loading` | `<div class="sing-yt-loading">` | Lớp phủ nhẹ hiển thị `"Đang kết nối trình phát nhạc YouTube…"` khi API đang khởi tạo (`hidden` ngay khi `onReady`, `pointer-events: none`). |
| `#sing-yt-error` | `<div class="sing-yt-error" role="alert" hidden>` | Hộp thông báo lỗi / ngoại tuyến chỉ hiện khi YouTube không tải được hoặc toàn bộ `youtubeId` + `fallbackYoutubeIds` đều lỗi. Chứa `#sing-yt-error-msg`, nút `#sing-yt-retry-btn` (`"Thử lại"`), liên kết `<a id="sing-yt-open-external" target="_blank" rel="noopener noreferrer">Mở trên YouTube ↗</a>`, và nút `#sing-yt-switch-tts-btn` (`"Dùng Đọc mẫu (TTS)"`). |
| `#sing-scrubber-bar` | `<div class="sing-scrubber-bar">` | Thanh tua nhạc chính luôn hiện khi nguồn là `youtube` hoặc `local` (ẩn khi nguồn là `tts`). Chứa `<span id="sing-time-current">00:00</span>`, `<input id="sing-seek-slider" type="range" min="0" max="100" step="0.1" value="0" aria-label="Tua thời gian bài hát">`, và `<span id="sing-time-total">00:00</span>`. |
| `.sing-speed-btn` | `<button>` ×3 | Cập nhật 3 mức tốc độ thân thiện với nhạc thật + YouTube IFrame API: **`data-rate="0.75"` (`0.75x`)**, **`data-rate="0.85"` (`0.85x`)**, **`data-rate="1"` (`1x`, mặc định `aria-pressed="true"`)**. |
| `#sing-play-label` | `<span>` | Mặc định `"Phát nhạc"` (khi đang phát: `"Tạm dừng"`; khi ở nguồn TTS: `"Đọc toàn bài"` / `"Tạm dừng"`). |
| `#sing-play-section-btn` | `<button>` | Mặc định `"Phát đoạn này"` (khi ở nguồn TTS: `"Đọc đoạn này"`). |
| `.sing-offset-strip` | `<div class="sing-offset-strip">` | Đưa cụm chỉnh độ trễ đồng bộ (`#sing-offset-dec-btn` `−0.5s`, `#sing-offset-value` `0.0s`, `#sing-offset-inc-btn` `+0.5s`, `#sing-offset-reset-btn` `Reset`) ra hiển thị trực tiếp ngay dưới thanh A–B để người học chỉnh lệch lời chỉ trong 1 chạm khi đang hát theo nhạc thật! |

#### B. Dán Link YouTube Tùy Chọn & Nạp Nhạc Cục Bộ (trong `<details id="sing-media-details">`)
Đổi tiêu đề `<summary>` thành **"Đổi video YouTube / Nạp nhạc MP3 & LRC"**, thêm khối dán link YouTube ngay đầu `.sing-tool-body`:

| Element ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#sing-yt-custom-box` | `<div class="sing-yt-custom-box">` | Khối nhập URL/ID YouTube tùy chọn (`hidden` nếu `song.media?.allowCustomYoutube === false`) |
| `#sing-yt-custom-input` | `<input type="text">` | `placeholder="Dán link YouTube hoặc Video ID…"`, `aria-label="Dán link YouTube hoặc Video ID"` |
| `#sing-yt-custom-load-btn` | `<button>` | `.btn-accent-soft`, nhãn `"Nạp video"` |
| `#sing-yt-custom-reset-btn` | `<button>` | `.btn-subtle`, nhãn `"Về nhạc gốc"`, `hidden` khi chưa dùng link tùy chọn |
| `#sing-yt-custom-status` | `<span>` | Phản hồi hợp lệ / lỗi link (vd `"Hỗ trợ youtube.com/watch?v=..., youtu.be/... hoặc ID 11 ký tự"`) |

*(Lưu ý: bỏ thanh tua trùng lặp `#sing-audio-scrubber-row` / `#sing-audio-seek` / `#sing-audio-time` bên trong `<details>` vì đã hợp nhất lên `#sing-scrubber-bar` chính ở ngoài console; giữ nguyên `#sing-audio-el`, `#sing-audio-file`, `#sing-audio-filename`, `#sing-audio-clear-btn`, `#sing-lrc-file`, `#sing-lrc-status`.)*

#### C. Nút Hành Động Kép Trên Mỗi Câu Hát (`.sing-line`)
- **Chính (`▶` `.sing-line-play-btn`, `data-action="play-line"`, và khi bấm vùng trống của `.sing-line`):**
  - Ở chế độ nhạc thật (`youtube` / `local`): tua và phát **nhạc thật** ngay tại `startSec + totalOffsetSec` của câu đó!
  - Ở chế độ `tts`: đọc câu đó bằng giọng đọc tiếng Trung TTS.
- **Phụ trợ phát âm (`🔊` `.sing-line-tts-btn`, `data-action="tts-line"`):**
  - Đặt trong `.sing-line-actions` ngay trước 2 nút `A` / `B` (luôn nhìn thấy gọn gàng cả trên desktop lẫn mobile touch, kích thước `28×28px`, dùng SVG loa sắc nét đồng bộ `.match-speak-btn`).
  - Khi bấm: tự động tạm dừng nhạc thật (nếu đang phát để tránh chồng tiếng) và đọc rõ câu Hán tự bằng Chinese TTS theo tốc độ hiện tại (gắn `.is-speaking` khi đang đọc).
- Cập nhật `.sing-lyrics-hint`: `"Bấm ▶ hoặc chạm câu để phát nhạc đúng dòng · bấm 🔊 để nghe đọc phát âm · bấm từ gạch chân để tra nghĩa"`.

### 7.3 Engine Behavior & Edge Cases (`singing.js` & `app.js` — `@feature-dev`)

1. **YouTube IFrame API Loader (Singleton, Safe, Non-Blocking):**
   - Tải `<script src="https://www.youtube.com/iframe_api">` duy nhất 1 lần khi vào `sing` mode và bài hát có track YouTube; bảo toàn `window.onYouTubeIframeAPIReady` nếu đã có; gắn timeout bảo vệ (`10000ms`) để môi trường mất mạng hiện `#sing-yt-error` mượt mà thay vì treo.
   - Cấu hình `YT.Player`: `playerVars: { autoplay: 0, controls: 1, rel: 0, modestbranding: 1, playsinline: 1, enablejsapi: 1, ...(location.protocol !== "file:" ? { origin: location.origin } : {}) }`.
   - **Auto-Failover thông minh:** Khi `onError` xảy ra (Error `2`, `5`, `100`, `101`, `150`, `153`), tự động thử tuần tự `fallbackYoutubeIds[]`. Chỉ hiển thị `#sing-yt-error` sau khi mọi ID dự phòng đều thất bại.
2. **Real-Time Karaoke Sync Loop (`150ms` timer khi `YT.PlayerState.PLAYING`):**
   - Cập nhật `#sing-seek-slider` (trừ khi người dùng đang kéo), `#sing-time-current`, `#sing-time-total`, `#sing-soundwave.is-active`.
   - Kiểm tra **Lặp 1 câu** (`playerTime >= activeLineEnd` → `seekTo(activeLineStart, true)`), **Lặp A–B** (`playerTime >= lineBEnd` → `seekTo(lineAStart, true)`), và **Phát 1 đoạn** (nếu người học bấm `#sing-play-section-btn` thì dừng hoặc lặp nhẹ khi hết đoạn đó).
   - Xác định câu đang hát theo `lyricTime = playerTime - totalOffsetSec`, cập nhật `.is-active` / `.is-playing` trên `.sing-line`, và `scrollIntoView({ behavior: "smooth", block: "center" })` khi `#sing-toggle-autoscroll` bật.
3. **Speed Control (`0.75x`, `0.85x`, `1x`):**
   - Đồng bộ `ALLOWED_RATES = [0.75, 0.85, 1]` (tự migrate giá trị cũ từ `localStorage`: `0.65 → 0.75`, `0.8 → 0.85`).
   - Áp dụng `player.setPlaybackRate(rate)` cho YouTube (nếu `getAvailablePlaybackRates()` không chứa `0.85`, vẫn gọi thử `setPlaybackRate(rate)` và chỉ fallback về mức gần nhất nếu player không chấp nhận), `audioEl.playbackRate = rate` cho nhạc cục bộ, và `utterance.rate = rate` cho TTS.
4. **Custom YouTube URL Parser:**
   - Trích xuất Video ID 11 ký tự (`^[A-Za-z0-9_-]{11}$`) từ: `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/embed/ID`, `youtube.com/shorts/ID`, `music.youtube.com/watch?v=ID`, hoặc chuỗi ID trực tiếp. Nạp qua `player.loadVideoById(id)` (hoặc khởi tạo player nếu đang ở nguồn khác) và chuyển nguồn sang custom YouTube.
5. **Clean Audio Teardown (`onLeave` & Sub-View Switching):**
   - `window.GocTiengTrungSing.onLeave()` (được `app.js` gọi khi chuyển sang tab `learn`/`listen`/`quiz`/`ask` hoặc `pagehide`): gọi `ytPlayer.pauseVideo()` (trong `try/catch`), dừng sync timer, pause `<audio>`, `speechSynthesis.cancel()`, dừng `MediaRecorder`.
   - Khi chuyển sang sub-view `cloze`: tự động tạm dừng nhạc YouTube/Audio để không đè tiếng gợi ý của bài tập điền lời.
6. **Shadowing Compare (`#sing-rec-compare-btn`):**
   - Khi đang ở chế độ nhạc thật (`youtube` / `local`) và câu hiện tại có `startSec`/`endSec` hợp lệ: phát đúng lát cắt câu hát đó bằng nhạc thật rồi tự động tạm dừng và phát tiếp bản thu giọng của người học! Nếu đang ở chế độ TTS hoặc YouTube chưa sẵn sàng, đọc mẫu bằng TTS rồi phát bản thu.
7. **Storage (`gocTiengTrung.singing.v1`):**
   - Lưu thêm `songs[slug].lastTrackId` và `songs[slug].customYoutubeId` (tùy chọn) bên cạnh `masteredVocabIds`, `lastLineId`, `syncOffsetSec`, `clozeBestAccuracy`, `clozeCompletions`.

### 7.4 `serve.js` Route & MIME Additions (`@feature-dev`)
Mở rộng `serve.js` để hỗ trợ sẵn tệp audio/LRC tự host cho các bài hát tương lai (giữ nguyên kiểm tra `..` và `rootDir + sep`):
- Bổ sung vào `contentTypes`: `".mp3": "audio/mpeg"`, `".m4a": "audio/mp4"`, `".wav": "audio/wav"`, `".ogg": "audio/ogg"`, `".lrc": "text/plain; charset=utf-8"`.
- Bổ sung 2 pattern an toàn:
  - `^/datas/songs/audio/(${safeFile}\.(?:mp3|m4a|wav|ogg))$` → `datas/songs/audio/${fileName}`
  - `^/datas/songs/lrc/(${safeFile}\.lrc)$` → `datas/songs/lrc/${fileName}`

