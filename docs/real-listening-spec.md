# Nghe Thực Chiến (Real-World Listening Practice) — Pedagogy, UX/UI & Technical Contract Spec

> **Target App:** `Góc tiếng Trung` (`D:\Desktop\study\tu_vung_tieng_trung`) — Vanilla HTML/CSS/JS + Node static server (`serve.js`), phong cách **"Sổ tay ấn triện hiện đại"**.
> **Mode mới (tab thứ 6):** `#tab-real-listen` · `data-mode="real-listen"` · nhãn **"Nghe thực chiến"** · URL `?lesson=<topic>&mode=real-listen&clip=<slug>`.
> **Nội dung:** Video YouTube **thật**, dài **60–150 giây**, tiếng Phổ thông **hiện đại** nói tự nhiên: **talkshow / phỏng vấn đường phố / phỏng vấn / cảnh phim đô thị hiện đại / vlog đời sống**. **TUYỆT ĐỐI KHÔNG** phim cổ trang/lịch sử, MV ca nhạc, video giọng đọc TTS/robot.
> **Owners & Consumers (mỗi người chỉ sửa file của mình):**
> - `@video-data`: **§3 (JSON Schema Contract)** → `datas/real-listening/index.json`, `datas/real-listening/<slug>.json`.
> - `@ui-builder`: **§1, §2, §4 (DOM & CSS Hook Contract)** → `index.html`, `real-listening.css` (file mới), ảnh tùy chọn `datas/real-listening/images/<slug>.svg`.
> - `@feature-dev`: **§3, §4, §5 (JS Bridge, Engine & `serve.js`)** → `real-listening.js` (file mới), `app.js`, `serve.js`, và `singing.js` (CHỈ phần loader YouTube dùng chung §5.2).
> - `@skill-author`: dùng §3 + §5.5 làm nguồn chuẩn cho `tao-chu-de-tu-vung/SKILL_THEM_VIDEO_LUYEN_NGHE_THUC_CHIEN.md`.
>
> Quy ước tên: mọi ID/class trong panel dùng tiền tố **`rl-`** (real-listen), trừ 3 ID gốc bắt buộc `#tab-real-listen`, `#real-listen-tab-badge`, `#real-listen-panel`. **Không sửa `style.css` / `singing.css`** — mọi style mới nằm trong `real-listening.css` (nạp SAU `singing.css`).

---

## 0. Phạm vi & Nguyên tắc bất biến

1. **Dữ liệu thật, không bịa:** `hanzi` + `startSec`/`endSec` của từng đoạn phải lấy từ phụ đề tiếng Trung thật của video (captionTracks) hoặc nghe-chép thủ công có đối chiếu — không được tự sáng tác lời thoại.
2. **Video luôn hiển thị khi phát** (chính sách YouTube IFrame): khung player ≥ 200px chiều ngang tối thiểu và **không bao giờ** `display:none`/`opacity:0`/phủ lớp (overlay, blur, che phụ đề cứng) lên iframe khi đang phát. Mọi phụ đề học tập hiển thị **bên dưới** video (`#rl-caption-bar`), không đè lên video.
3. **Tách biệt hoàn toàn** khỏi 14 chủ đề danh từ và khỏi `Luyện hát`: storage riêng `gocTiengTrung.realListening.v1`, player YouTube riêng (`#rl-yt-player`), không chia sẻ instance `YT.Player` với `singing.js`.
4. **Đường dẫn tương đối** (`datas/real-listening/...`, không có `/` đầu) để chạy được cả trên `serve.js` lẫn GitHub Pages (subpath).
5. **Không lỗi khi thiếu năng lực trình duyệt:** thiếu Web Speech / MediaRecorder / mạng YouTube đều phải có thông báo thân thiện, không throw unhandled error.

---

## 1. Visual Identity — Kế thừa & Khác biệt

### 1.1 Kế thừa design tokens (từ `style.css`, không định nghĩa lại)
`--paper`, `--paper-bright`, `--paper-tint`, `--paper-deep`, `--ink`, `--ink-soft`, `--muted`, `--line`, `--line-strong`, `--vermilion(-dark|-soft|-border)`, `--porcelain(-dark|-soft|-border)`, `--jade(-dark|-soft|-border)`, `--amber`, `--amber-text`, `--amber-soft`, `--amber-border`, `--font-sans`, `--font-serif`, `--font-hanzi`, `--font-pinyin`, `--topic-accent`.
Tái sử dụng class có sẵn: `.btn-primary`, `.btn-secondary`, `.btn-subtle`, `.btn-accent-soft`, `.icon-btn`, `.toggle-chip`, `.chip-dot`, `.segmented-mini`, `.seg-btn`, `.soundwave`, `.transport-icon-btn`, `.match-speak-btn`, `.metric-pill`, `.eyebrow`, `.load-status`, `.mode-tab`, `.mode-tab-badge`.

### 1.2 Phân biệt 3 chế độ "nghe"

| | **Luyện nghe** (`listen`) | **Luyện hát** (`sing`) | **Nghe thực chiến** (`real-listen`) — MỚI |
| --- | --- | --- | --- |
| Nguồn âm | TTS đọc câu chuyện theo tranh chủ đề | Nhạc thật YouTube + lời karaoke | **Video người thật nói** (YouTube), 1–2 phút |
| Đơn vị học | Câu kể theo tranh | Câu hát theo đoạn Verse/Chorus | **Đoạn hội thoại** (1 lượt lời, 4–12s) có người nói |
| Mặc định phụ đề | Hiện | Hiện (Pinyin + nghĩa) | **Ẩn — Nghe mù** (mở dần từng nấc) |
| Ấn triện đầu trang | Số thứ tự chủ đề (`一`, `二`…) | `歌` | **`实`** (thực chiến) |
| Màu chủ đạo trong panel | Lam sứ | Đỏ son + lam sứ | **Ngọc bích `--jade`** (nghe thật, tài liệu) + đỏ son cho ghi âm/"现场" |
| Motif thị giác | Tranh minh họa | Bìa đĩa thủy mặc | **"Phiếu ghi chép phóng viên"**: khung video sơn mài tối + nhãn `现场 · Nghe thật`; thẻ đoạn như phiếu giấy có mép răng cưa nét đứt; Nghe mù = **thanh mực che chữ** (redaction bars) |

### 1.3 Ngôn ngữ thị giác chi tiết (`real-listening.css`)
- **Khung video (`#rl-stage`)**: nền `linear-gradient(180deg, #2B241F 0%, #1F1A17 100%)`, bo `14px`, viền dưới `2px solid var(--jade)`; nhãn góc trên trái NGOÀI vùng iframe (trong thanh tiêu đề của stage, không đè video): seal nhỏ đỏ son `现场` + text `Nghe thật · Video gốc`.
- **Caption bar (`#rl-caption-bar`)**: ngay dưới iframe, nền `--paper-bright`, Hán tự `--font-hanzi` 1.35rem, Pinyin `--font-pinyin` màu `--porcelain`, nghĩa Việt `--ink-soft`. Ở mức `blind`: hiển thị các thanh mực `.rl-mask-bar` (màu `rgba(31,26,23,0.14)`, bo `4px`, cao `0.9em`, rộng `calc(var(--chars) * 1.05em)`) — mỗi thanh = 1 cụm ngắt bởi dấu câu, cho người học biết "có mấy cụm, dài cỡ nào" mà không lộ chữ.
- **Thẻ đoạn (`.rl-seg`)**: nền `--paper-bright`, viền `1px solid var(--line)`, mép trái `border-left: 3px dashed var(--line-strong)` (phiếu xé); đoạn đang nghe: `border-left: 3px solid var(--jade)` + `box-shadow: 0 0 0 2px var(--jade-border)`; đã nắm: dấu `通` xanh ngọc; đang luyện: dấu `练` hổ phách.
- **Huy hiệu người nói (`.rl-speaker-badge`)**: pill nhỏ, màu theo `data-speaker-color` ∈ `porcelain | vermilion | jade | amber | ink` (dùng biến `--<color>-soft` làm nền, `--<color>` làm chữ; `ink` dùng `--paper-tint`/`--ink-soft`).
- **Gạch chân token theo loại** (`.rl-token[data-category]`): `colloquial` = gạch sóng đỏ son; `filler` = chấm chấm `--muted`; `word` = gạch liền lam sứ; `idiom` = gạch đôi hổ phách; `grammar` = gạch đứt ngọc bích. Token là `<button>` trong suốt, `cursor: pointer`, focus-visible outline đỏ son.
- **Timeline (`#rl-timeline`)**: dải ngang cao `14px` bo `7px`, mỗi đoạn là khối rộng tỉ lệ thời lượng; màu theo trạng thái: `new` `--paper-deep`, `learning` `--amber-soft` viền `--amber-border`, `mastered` `--jade-soft` viền `--jade-border`; khối active viền `--porcelain` 2px; playhead `#rl-timeline-playhead` vạch đỏ son 2px.
- **Trạng thái ghi âm**: nhịp thở đỏ son (`@keyframes rl-rec-pulse`), tôn trọng `prefers-reduced-motion`.

---

## 2. Learner-First Pedagogy & UX Architecture

### 2.1 Vì sao nghe thực chiến khác sách giáo khoa & bài hát
| Hiện tượng trong lời nói thật | Ví dụ | Hệ quả với người Việt | Cách UI hỗ trợ |
| --- | --- | --- | --- |
| **Tốc độ nhanh** (4–7 chữ/giây) | talkshow, phỏng vấn | Nghe "trôi", không kịp tách từ | Tốc độ `0.75x/0.85x`, tự dừng cuối đoạn, lặp đoạn có khoảng nghỉ 0.6s |
| **Nuốt âm / nhược hóa / thanh nhẹ** | `不知道` → *bù zhī dao* nghe như "bu rdao"; `这样子` → "jiàngzi"; `我们` → "m-men" | Không nhận ra từ đã học | `listeningNoteVi` + `reductions[]` ("Viết là / Nghe thành") + nút 🔊 TTS chuẩn chậm để so |
| **Từ đệm & khẩu ngữ** | `就是说`, `其实`, `然后`, `反正`, `有点儿`, `那个`, `对吧` | Tưởng là nội dung chính, rối nghĩa | Category `filler` / `colloquial`, gạch chân riêng, giải thích "nói vs viết" (`spokenNoteVi`) |
| **Lượt lời tự nhiên, ngắt giữa chừng, tự sửa** | "我觉得…就是…怎么说呢" | Mất mạch câu | Đơn vị học = 1 lượt lời có người nói; huy hiệu người nói |
| **Bối cảnh văn hóa/xã hội** | đùa trong talkshow, chủ đề nóng | Hiểu chữ nhưng không hiểu ý | Hộp **Bối cảnh** trước khi nghe + câu hỏi `inference/attitude` |

### 2.2 Lộ trình học: Vòng 0 → Vòng lặp 4 bước × từng đoạn → Vòng kết
1. **Vòng 0 — Chuẩn bị & nghe tổng thể (top-down):** đọc **Bối cảnh** (ai nói, ở đâu, vì sao), xem 2–5 **từ khóa nên biết trước** (`vocab[].preListen`), rồi bấm **`Nghe cả clip 1 lần (không phụ đề)`** (`#rl-first-pass-btn`): đặt mức phụ đề `blind`, tắt tự dừng, phát từ đầu đến hết. Xong đánh dấu `firstPassDone`.
2. **Vòng lặp 4 bước cho MỖI đoạn (bottom-up — trái tim của chế độ):**

| Bước | Tên (UI) | Seal | Hành động chính (`#rl-loop-action-btn`) | Mức phụ đề đoạn | Hoàn thành khi |
| --- | --- | --- | --- | --- | --- |
| **1** | **Nghe mù** | `耳` | `▶ Nghe mù đoạn này` — phát đúng đoạn 1 lần, tự dừng cuối đoạn | ép `blind` (xóa peek) | Người học tự đánh giá: `Nghe rõ gần hết` (3) / `Được khoảng một nửa` (2) / `Chưa bắt được` (1) |
| **2** | **Soát chữ** | `字` | `▶ Nghe lại + xem chữ` — phát lại ở `0.85x` (nếu rate hiện tại > 0.85) | `hanzi-pinyin` | Bấm `Bước tiếp →` |
| **3** | **Hiểu khẩu ngữ** | `解` | `Mở ghi chú khẩu ngữ` — hiện `listeningNoteVi`, `reductions[]`, chip token; mở Inspector cho token đầu tiên thuộc `filler`/`colloquial` (nếu không có: token đầu tiên) | `full` | Bấm `Bước tiếp →` |
| **4** | **Nhại & chép** | `仿` | `● Thu âm nhại giọng` (mở `#rl-recorder-details`) + ô **chép chính tả ngắn** `#rl-focus-dict-input` (nếu đoạn đủ điều kiện §3.3 `dictation`) | ép `blind` khi gõ chính tả; trả kết quả kèm bản gốc | Bấm `Đã nắm đoạn này` (`#rl-seg-mastered-btn`) → đoạn `mastered`; nếu `autoAdvance` bật thì chuyển đoạn kế ở Bước 1 |

   - Rating 3 ở Bước 1 hiện thêm link nhỏ `Bỏ qua tới bước 4` (người nghe tốt không bị ép làm thủ tục).
   - Người học có thể bấm trực tiếp vào bất kỳ bước nào trong `#rl-loop-steps` (không khóa cứng), trạng thái bước lưu theo đoạn.
3. **Vòng kết — kiểm tra:** sub-view **Kiểm tra nghe hiểu** (câu hỏi gắn đoạn, điền từ khẩu ngữ, chép chính tả) + khuyến nghị **nghe lại cả clip không phụ đề** để cảm nhận tiến bộ (CTA trong màn tổng kết `#rl-check-summary-replay-btn`).

**Chuỗi text hướng dẫn chính xác cho `#rl-loop-instruction`:**
- Bước 1: `"Đừng nhìn chữ! Nghe trọn đoạn một lần rồi tự đánh giá mình bắt được bao nhiêu."`
- Bước 2: `"Nghe lại chậm hơn và dò theo Hán tự + Pinyin. Chỗ nào nghe khác với chữ viết?"`
- Bước 3: `"Đọc mẹo nghe: người bản xứ nuốt âm, nối âm hay dùng từ đệm ở đâu? Chạm từ gạch chân để tra."`
- Bước 4: `"Nhại lại đúng tốc độ & ngữ điệu, rồi thử chép lại đoạn này không nhìn chữ."`

### 2.3 Điều hướng, Entry & tách biệt chủ đề
1. **Tab thứ 6** `#tab-real-listen` đặt ngay SAU `#tab-sing` trong `#mode-switcher`; badge `#real-listen-tab-badge` = **số clip** trong thư viện (vd `"1"`), ẩn khi chưa tải catalog. `real-listening.js` tải nhẹ `datas/real-listening/index.json` lúc khởi động trang để điền badge (lỗi → giữ ẩn, im lặng).
2. **Khi vào `mode === "real-listen"`:**
   - `body.is-real-listen-mode`; ẩn `#lesson-menu-section`; ẩn `.eyebrow-sep` + `#lesson-menu-summary` (CSS).
   - Header `.page-intro`: `#topic-index-seal` = `实`; `#mode-eyebrow` = `"Luyện nghe thực chiến · Tiếng Trung đời thực"`; `#room-title` = `"Nghe thực chiến"`; `#room-title-hanzi` = `clip.titleHanzi` (không bọc `《》`); `#room-title-pinyin` = `clip.titlePinyin`; `#intro-text` = `"Nghe video thật 1–2 phút theo từng đoạn: nghe mù → soát chữ → hiểu khẩu ngữ → nhại giọng & chép chính tả."`; `--topic-accent` = `clip.accentColor` (mặc định `#1F6E58`).
   - `document.title` = `"Nghe thực chiến: <titleHanzi> · Góc tiếng Trung"`.
   - URL: `?lesson=<currentTopic>&mode=real-listen&clip=<clipSlug>` (giữ `lesson` để quay lại đúng chủ đề khi bấm tab khác; xóa `song`). Tham số tùy chọn chỉ-đọc `&seg=<segmentId>` mở thẳng đoạn đó khi vào (không tự ghi vào URL khi đổi đoạn để tránh spam history).
   - Dừng TTS đang đọc, dừng `listen` playback, dừng quiz timer, **tạm dừng player `Luyện hát`** (qua `onLeave` + media exclusivity §5.2).
3. **Khi đang ở `real-listen` mà chọn một chủ đề** (ribbon / Sổ tay chủ đề): tự chuyển về `"learn"` như hành vi của `sing`.
4. **Khi rời `real-listen`** (đổi tab, chọn chủ đề, `pagehide`): `GocTiengTrungRealListen.onLeave()` — pause YouTube/video cục bộ, dừng timer đồng bộ, `speechSynthesis.cancel()`, dừng MediaRecorder + tắt track micro, đóng inspector sheet; khôi phục header chủ đề (`restoreTopicHeader()`), bỏ `body.is-real-listen-mode`.

### 2.4 Responsive `#mode-switcher` cho 6 tab (BẮT BUỘC, không vỡ tab 1–5)
Hiện trạng: `style.css` dùng `inline-flex` (desktop), `width:100%` + `.mode-tab{flex:1}` (≤900px), `grid 2 cột` (≤600px); `singing.css` thêm `flex-wrap` (≤900px) và `#tab-sing{grid-column:1/-1}` (≤600px — dành cho 5 tab). Với 6 tab, `real-listening.css` (nạp sau `singing.css`) phải thêm **đúng** khối sau:

```css
/* ---------- 6-Tab Mode Switcher Harmony (real-listening.css) ---------- */
@media (min-width: 901px) and (max-width: 1280px) {
    .mode-switcher { display: flex; width: 100%; }
    .mode-tab { flex: 1 1 0; min-width: 0; padding: 7px 8px; font-size: 0.83rem; gap: 5px; }
    .mode-tab > span:not(.mode-tab-badge) { overflow: hidden; text-overflow: ellipsis; }
}
@media (min-width: 601px) and (max-width: 900px) {
    .mode-switcher { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: 100%; gap: 5px; }
    .mode-tab { width: 100%; flex: none; }
}
@media (max-width: 600px) {
    /* Trung hòa rule 5-tab của singing.css → lưới 2×3 đều nhau */
    .mode-switcher > #tab-sing { grid-column: auto; }
    .mode-switcher > #tab-sing:not([aria-selected="true"]),
    .mode-switcher > #tab-real-listen:not([aria-selected="true"]) {
        background: rgba(252, 248, 240, 0.56);
        border-color: var(--line-strong);
    }
}
```
- **>1280px:** giữ nguyên hàng ngang `inline-flex` mặc định; `.page-intro` vốn `flex-wrap` nên switcher tự xuống hàng nếu thiếu chỗ.
- **901–1280px:** 1 hàng 6 cột đều, chữ co gọn, không tràn.
- **601–900px:** lưới **3×2**.
- **≤600px:** lưới **2×3** (4 tab từ vựng trên, hàng cuối `Luyện hát` | `Nghe thực chiến` — nhóm "media thật" có nền giấy nhạt phân biệt). ≤500px badge tự ẩn theo `style.css`.
- Tùy chọn (desktop >1280px): vạch ngăn nhóm trước `#tab-sing` bằng `margin-left: 7px` + `::before` 1px `--line-strong` (cần `position: relative`). Không bắt buộc.
- Mục tiêu kiểm thử: 0 horizontal overflow tại 390×844, 768×1024, 1024×768, 1440×900; nhãn `Nghe thực chiến` không bị cắt ở ≥390px.

### 2.5 Thư viện video & Clip Hero
- **Library bar (`#rl-library-bar`)**: tiêu đề `Thư viện video` + `#rl-catalog-count` (`"1 video"`) + dải pill `#rl-clip-picker` (`.rl-clip-pill[data-clip-slug]`: thumb 48×27 (16:9), `titleHanzi`, nhãn thể loại, thời lượng `m:ss`, tiến độ `3/12 đoạn`). Cuộn ngang trên mobile (`overflow-x:auto; scroll-snap-type:x proximity`). Khi catalog có ≥2 thể loại: hiện `#rl-genre-filters` (chip `.rl-genre-chip[data-genre="all|talkshow|…"]`, `aria-pressed`); ≤1 thể loại: `hidden`.
- **Clip Hero (`#rl-hero`)** — để người học biết **AI nói, Ở ĐÂU, VÌ SAO** trước khi bấm play:
  - Thumb (`#rl-thumb-img`): `datas/real-listening/images/<thumbnail>` nếu có, nếu `thumbnail === null` dùng `https://i.ytimg.com/vi/<youtubeId>/hqdefault.jpg` (`loading="lazy"`, `alt` = tên clip).
  - Pills metadata: `#rl-genre-tag` (vd `Talkshow`), `#rl-duration-tag` (`⏱ 1:48`), `#rl-level-tag` (`HSK 4–5`), `#rl-rate-tag` (`Tốc độ: Nhanh · ~5.2 chữ/giây`), `#rl-topic-tag` (`Chủ đề: Đi làm & tăng ca`), `#rl-progress-pill` (`Đã nắm 0 / 12 đoạn`).
  - Tiêu đề: `#rl-title-hanzi` (h2), `#rl-title-pinyin`, `#rl-title-vi`; nguồn `#rl-source-line` (kênh + `#rl-source-link` `Xem trên YouTube ↗`, `target="_blank" rel="noopener noreferrer"`).
  - **Hộp Bối cảnh (`#rl-context`)** seal `景`: `#rl-context-setting` (1 câu bối cảnh), `#rl-context-summary` (tóm tắt tình huống — KHÔNG tiết lộ đáp án quiz), `#rl-speaker-list` (chip người nói: tên Hán + vai trò Việt), `#rl-prelisten-tips` (`<ul>` mẹo trước khi nghe), `#rl-prelisten-vocab` (chip từ khóa `preListen`, bấm mở Inspector).
  - `#rl-first-pass-btn` (`.btn-primary`) `▶ Nghe cả clip 1 lần (không phụ đề)`; sau khi xong đổi nhãn `↻ Nghe lại cả clip`.
  - `#rl-hero-collapse-btn` (`aria-expanded`, `aria-controls="rl-hero-details"`) thu gọn phần bối cảnh sau khi đã nghe (lưu pref `heroCollapsed`). Tự thu gọn trên mobile khi `firstPassDone === true`.
  - Nếu `media.hasBurnedInSubtitles === true`: hiện ghi chú `#rl-hardsub-note`: `"Video này có phụ đề in sẵn trên hình. Khi Nghe mù, hãy nhìn xuống caption bar hoặc nhắm mắt để luyện tai thật sự."` (KHÔNG che video).

### 2.6 Studio layout (3 sub-view dùng chung 1 sân khấu video)
Video phải luôn thấy được khi phát ở MỌI sub-view (vd nút `Nghe lại đoạn liên quan` trong Kiểm tra) ⇒ **sân khấu video nằm ngoài các sub-view**, sub-view chỉ thay cột nội dung:

```
#real-listen-panel
 ├─ #rl-status (.load-status)
 └─ #rl-workspace
     ├─ #rl-library-bar
     ├─ #rl-hero
     └─ .rl-studio  (grid)
         ├─ #rl-stage-col  ── sticky (desktop)
         │    ├─ .rl-stage-sticky  ── sticky top:0 (mobile, khi ghim)
         │    │    ├─ #rl-stage (video 16:9 + #rl-caption-bar)
         │    │    └─ .rl-transport-row (điều khiển chính)
         │    ├─ #rl-console-extra (timeline, tốc độ, toggles, offset, nguồn tùy chọn)
         │    └─ #rl-focus-card  (chỉ hiện ở sub-view "listen")
         └─ #rl-main-col
              ├─ #rl-subtabs
              ├─ #rl-view-listen  (reveal toolbar + danh sách đoạn)
              ├─ #rl-view-vocab
              └─ #rl-view-check
 ├─ #rl-inspector-backdrop
 └─ #rl-vocab-inspector (floating card desktop / bottom sheet mobile)
```
- **Desktop ≥1081px:** `.rl-studio { grid-template-columns: minmax(0, 1.08fr) minmax(360px, 0.92fr); gap: 16px; align-items: start; }`; `#rl-stage-col { position: sticky; top: 12px; max-height: calc(100vh - 24px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; }`.
- **≤1080px:** 1 cột (thứ tự: stage-col → main-col). `#rl-stage-col` `position: static; max-height: none`.
- **≤960px & `min-height: 640px`:** `.rl-stage-sticky { position: sticky; top: 0; z-index: 20; }` khi `#rl-stage-pin-btn[aria-pressed="true"]` (mặc định ghim; người học có thể bỏ ghim → thêm class `.is-unpinned` lên `.rl-stage-sticky` để `position: static`). Player giữ tối thiểu `min-height: 200px`.
- **Sub-view tabs (`#rl-subtabs`)**: 3 tab `role="tab"`; mỗi tab có nhãn đầy đủ `.rl-subtab-label` và nhãn ngắn `.rl-subtab-label-short` (chỉ hiện ≤500px):
  1. `Luyện nghe từng đoạn` / `Từng đoạn` — `data-rl-view="listen"` (mặc định).
  2. `Khẩu ngữ & Từ vựng` / `Khẩu ngữ` — `data-rl-view="vocab"` + `#rl-vocab-count-badge`.
  3. `Kiểm tra nghe hiểu` / `Kiểm tra` — `data-rl-view="check"` + `#rl-check-count-badge` (số câu hỏi).
- Đổi sub-view: `vocab` KHÔNG tạm dừng video; `check` TẠM DỪNG video và ép caption bar về `blind` (`#real-listen-panel[data-rl-view="check"]`) để không lộ đáp án. `#rl-focus-card` `hidden` khi view ≠ `listen`.

### 2.7 Sub-view 1 — Luyện nghe từng đoạn
- **Reveal toolbar (`#rl-reveal-toolbar`)** — mức phụ đề toàn cục, `role="radiogroup"`, `aria-label="Mức hiện phụ đề"`:
  `Nghe mù` (`blind`, mặc định) · `Chỉ Hán tự` (`hanzi`) · `Hán tự + Pinyin` (`hanzi-pinyin`) · `Đầy đủ + Nghĩa Việt` (`full`). Kèm `#rl-notes-toggle` (`Mẹo nghe`, `aria-pressed="true"`) và `#rl-reset-peeks-btn` (`Ẩn lại tất cả` — xóa mọi peek).
- **Mức hiển thị hiệu lực của 1 đoạn** = `max(globalLevel, peekLevel[segId])` theo thứ tự `blind < hanzi < hanzi-pinyin < full`. JS đặt `data-level` trên từng `.rl-seg`, trên `#rl-caption-bar` (theo đoạn active) và `#rl-focus-card`. CSS chỉ đọc `data-level`:

| `data-level` | Thanh mực `.rl-seg-mask` | `.rl-seg-hanzi` | `.rl-seg-pinyin` | `.rl-seg-vi` + `.rl-seg-literal` | `.rl-seg-note` |
| --- | --- | --- | --- | --- | --- |
| `blind` | hiện | ẩn | ẩn | ẩn | ẩn |
| `hanzi` | ẩn | hiện | ẩn | ẩn | ẩn |
| `hanzi-pinyin` | ẩn | hiện | hiện | ẩn | ẩn |
| `full` | ẩn | hiện | hiện | hiện | hiện nếu `#rl-segment-list.hide-notes` không có |

- **Nút "Hé xem câu này" tăng dần (`.rl-seg-peek-btn`, `data-action="peek"`)** — mỗi lần bấm nâng `peekLevel` đoạn đó 1 nấc so với mức hiệu lực; nhãn theo mức hiệu lực hiện tại: `blind` → `Hé chữ`; `hanzi` → `Hé pinyin`; `hanzi-pinyin` → `Hé nghĩa`; `full` (đang cao hơn global) → `Ẩn lại` (xóa peek đoạn đó). Khi global = `full`: nút `hidden`. Mỗi lần hé tăng `segments[id].peeks` (thống kê tự đánh giá). Peek chỉ tồn tại trong phiên (reset khi đổi clip), không tự tắt khi chuyển đoạn.
- **Danh sách đoạn (`#rl-segment-list`)**: mỗi đoạn là `.rl-seg` (DOM §4.4): nút `▶` phát đoạn, số thứ tự, thời điểm, huy hiệu người nói (ẩn nếu `speakers.length === 1`), thời lượng, dấu trạng thái, thanh mực / Hán tự có token bấm được / Pinyin / nghĩa Việt / nghĩa đen / mẹo nghe, nút `Hé…` và `🔊`. Chạm vùng trống của thẻ = chọn đoạn + phát đoạn. Tự cuộn tới đoạn active khi `#rl-autoscroll-btn` bật (`scrollIntoView({block:"nearest"})` — `nearest` để không giật trang trên mobile có sticky stage).
- **Focus card (`#rl-focus-card`)** cho đoạn active: `Đoạn 3 / 12`, người nói, `0:12 – 0:18 · 6.4s`, thẻ tốc độ đoạn; stepper 4 bước; hướng dẫn + nút hành động; nhóm tự đánh giá; hộp mẹo nghe + chip `reductions` ("Viết: 这样子 · Nghe thành: *jiàngzi*"); chip token của đoạn; recorder; ô chép chính tả; `Đã nắm đoạn này`.
- **Inspector từ vựng (`#rl-vocab-inspector`)**: mở khi bấm `.rl-token`, chip từ khóa, thẻ từ vựng. Desktop (>960px): **thẻ nổi** `position: fixed; right: 16px; bottom: 16px; width: min(380px, calc(100vw - 32px)); max-height: min(72vh, 640px); overflow-y: auto; z-index: 60` (không che video ở cột trái). ≤960px: **bottom sheet** `left:0; right:0; bottom:0; max-height: 78vh; border-radius: 18px 18px 0 0` + `#rl-inspector-backdrop` + `body.rl-sheet-open { overflow: hidden }`. Cả hai dùng chung class `.is-open`. Nội dung: Hán tự lớn + 🔊, Pinyin, **Hán Việt**, nhãn loại (`Khẩu ngữ` / `Từ đệm` / `Từ vựng` / `Thành ngữ` / `Mẫu câu`), HSK, nhãn văn phong (`Khẩu ngữ` / `Trung tính` / `Văn viết` / `Ngôn ngữ mạng`), nghĩa Việt, giải thích thực chiến, **Nói vs Viết** (`spokenNoteVi`), lưu ý thanh điệu/nối âm (`toneNoteVi`), danh sách đoạn chứa từ (bấm để nhảy + phát), ví dụ đời sống (Hán/Pinyin/Việt + 🔊), nút **Đã thuộc** (lưu `masteredVocabIds`).

### 2.8 Điều khiển phát chính xác (Precision Segment Controls)
| Control | ID | Hành vi |
| --- | --- | --- |
| Phát/Tạm dừng cả clip | `#rl-play-btn` (`#rl-play-label`: `Phát clip` / `Tạm dừng` / `Tiếp đoạn sau`) | Phát liên tục từ vị trí hiện tại. Nếu `autoPause` bật → dừng cuối mỗi đoạn, live text: `"Đã dừng cuối đoạn 3 — bấm Tiếp (Space hoặc →) để nghe đoạn 4"`, nhãn nút thành `Tiếp đoạn sau`. |
| Phát đoạn này | `#rl-seg-play-btn` | Phát đoạn active từ đầu, **luôn** dừng cuối đoạn (trừ khi lặp). |
| Lặp đoạn đang nghe | `#rl-loop-seg-btn` (`.toggle-chip`, `aria-pressed`) | Hết đoạn → nghỉ `600ms` → quay lại đầu đoạn; vô hạn tới khi tắt. |
| Đoạn trước / sau | `#rl-prev-seg-btn`, `#rl-next-seg-btn` | Chọn đoạn liền kề; nếu đang phát thì phát đoạn đó. |
| Lùi 3 giây | `#rl-back3-btn` (`−3s`) | `seekTo(max(0, now − 3))`, giữ trạng thái phát. |
| Tốc độ | `.rl-speed-btn[data-rate="0.75|0.85|1|1.15"]` trong `#rl-speed-group` | §5.3 #4. Mặc định `1`. |
| Tự dừng cuối đoạn | `#rl-autopause-btn` (`aria-pressed="true"` mặc định) | Áp dụng cho phát liên tục. |
| Tự cuộn | `#rl-autoscroll-btn` (`aria-pressed="true"`) | Cuộn danh sách theo đoạn active. |
| Đọc chuẩn chậm (TTS) | `#rl-tts-seg-btn` + `.rl-seg-tts-btn` mỗi đoạn | Pause video rồi đọc `segment.hanzi` bằng giọng Trung TTS `rate 0.8` để so thanh điệu chuẩn với giọng nói nhanh thật. Ẩn (`hidden`) nếu không có Web Speech. |
| Lệch đồng bộ | `#rl-offset-dec-btn` `−0.5s` · `#rl-offset-value` `0.0s` · `#rl-offset-inc-btn` `+0.5s` · `#rl-offset-reset-btn` `Reset` | Quy ước dấu §5.3 #2; lưu theo clip. |
| Nguồn tùy chọn | `<details id="rl-media-details">` `Đổi nguồn: link YouTube khác / video–audio cục bộ + phụ đề SRT/VTT` | §5.3 #5. |
| Ghim video (mobile) | `#rl-stage-pin-btn` | §2.6. |

**Phím tắt** (chỉ khi `real-listen` active, focus không ở `input/textarea/select/[contenteditable]`, không có modal): `Space` phát/tạm dừng (hoặc "tiếp đoạn sau" nếu đang dừng ở ranh giới autoPause); `←`/`→` đoạn trước/sau; `R` bật/tắt lặp đoạn; `B` lùi 3s; `H` hé xem đoạn active; `1`–`4` chọn mức phụ đề toàn cục; `Esc` đóng inspector. Hiển thị gợi ý phím trong `#rl-shortcut-hint` (ẩn ≤960px).

### 2.9 Thu âm nhại giọng (Shadowing)
- Trong `#rl-focus-card` → `<details id="rl-recorder-details">` `Nhại giọng (Shadowing)`.
- Chế độ `#rl-shadow-mode` (`.segmented-mini`): `Nghe rồi nhại` (`after`, mặc định: phát đoạn → dừng → người học bấm thu) · `Nhại đuổi cùng lúc` (`along`: bấm thu sẽ đồng thời phát đoạn; hiện cảnh báo `"Nên đeo tai nghe để tiếng video không lọt vào micro."`).
- Nút: `#rl-rec-toggle-btn` (`Thu âm` / `Dừng thu`, nhãn `#rl-rec-toggle-label`, tự dừng sau `max(8s, (endSec−startSec)×2.5)`), `#rl-rec-play-btn` (`Nghe lại giọng bạn`), `#rl-rec-compare-btn` (`So sánh: Gốc → Bạn` — phát đúng lát cắt đoạn trên video thật, dừng, rồi phát bản thu; nếu player chưa sẵn sàng thì dùng TTS làm mẫu), `#rl-rec-clear-btn`, `<audio id="rl-rec-audio" controls hidden>`, `#rl-rec-target` (Hán tự + Pinyin đoạn đang tập — chỉ hiện khi mức hiệu lực ≥ `hanzi`, ngược lại hiện `"Đoạn 3 · 6.4s"`), `#rl-rec-status` (`role="status"`).
- Bản thu giữ trong bộ nhớ theo `segmentId` (`Map<segId, objectURL>`), thu hồi `URL.revokeObjectURL` khi đổi clip; KHÔNG lưu localStorage.
- Fallback: không có `MediaRecorder`/`getUserMedia` → `"Trình duyệt này chưa hỗ trợ thu âm. Bạn vẫn có thể nhại theo video và dùng 🔊 để so phát âm."`; `NotAllowedError` → `"Bạn chưa cho phép dùng micro. Hãy bật quyền micro cho trang này rồi thử lại."`; `NotFoundError` → `"Không tìm thấy micro trên thiết bị."`; trang `file:`/không an toàn → thông báo cần mở qua `mo-web.cmd`.

### 2.10 Sub-view 2 — Khẩu ngữ & Từ vựng thực chiến
- Tiến độ: `#rl-vocab-progress-text` (`Đã thuộc X / Y mục`) + `<progress id="rl-vocab-progress">`.
- Bộ lọc: `#rl-vocab-search` (Hán tự, Pinyin không dấu/có dấu, Hán Việt, nghĩa Việt); `#rl-vocab-cat-filters` `.rl-filter-pill[data-cat="all|colloquial|filler|word|idiom|grammar"]` (`aria-pressed`; nhãn `Tất cả` / `Khẩu ngữ` / `Từ đệm` / `Từ vựng` / `Thành ngữ` / `Mẫu câu` kèm số lượng); `#rl-vocab-segment-filter` (`<select>`: `all` + `Đoạn 1 · 主持人` …); `#rl-vocab-hsk-filter` (`all`, `hsk1-3`, `HSK 4`, `HSK 5`, `HSK 6+` — `HSK 6+` gồm `HSK 6` và `Ngoài HSK`); `#rl-vocab-unmastered-only` (`.toggle-chip`).
- Kết quả: `#rl-vocab-result-count` (`"24 mục"`), grid `#rl-vocab-grid` (`.rl-vocab-card`), `#rl-vocab-empty`.
- Mỗi thẻ: Hán tự + 🔊, Pinyin, Hán Việt, nhãn loại & HSK & văn phong, nghĩa, giải thích rút gọn (2 dòng, bấm thẻ mở Inspector đầy đủ), nút `Đã thuộc`, và **nút nhảy tới đoạn** `.rl-jump-seg-btn[data-action="jump-segment"][data-seg-id]` (`▶ Đoạn 3`) → chuyển sub-view `listen`, chọn đoạn, phát đoạn.

### 2.11 Sub-view 3 — Kiểm tra nghe hiểu & Điền từ
- Chọn hình thức `#rl-check-mode` (`.segmented-mini`, `.rl-check-mode-btn[data-check-mode]`): `Hiểu nội dung` (`quiz`, mặc định) · `Điền từ khẩu ngữ` (`cloze`) · `Chép chính tả` (`dictation`). Nút `#rl-check-restart-btn` (`Làm lại vòng mới`).
- Thanh trạng thái: `#rl-check-progress-text` (`Câu 1 / 6`), `<progress id="rl-check-progress">`, `#rl-check-score` (số đúng), `#rl-check-accuracy` (`%`).
- **Nút `Nghe lại đoạn liên quan` (`#rl-check-replay-btn`)** có ở mọi hình thức: phát từ `startSec` của đoạn đầu tới `endSec` của đoạn cuối trong `segmentIds` liên quan (caption bar vẫn ép `blind`). Mỗi câu cho nghe lại không giới hạn; đếm `replays` để hiển thị trong tổng kết.
- **`quiz`**: duyệt `quiz[]` theo thứ tự; hiện nhãn kỹ năng `#rl-quiz-skill-tag` (`Ý chính` / `Chi tiết` / `Suy luận` / `Thái độ` / `Khẩu ngữ`), `#rl-quiz-prompt` (Việt, kèm `promptHanzi` nếu có), `#rl-quiz-options` (`.rl-quiz-option[data-option-id]`). Sau khi chọn: khóa lựa chọn, gắn `.is-correct`/`.is-wrong`, hiện `#rl-check-feedback` với `explanationVi` + **bản gốc các đoạn liên quan ở mức `full`** (`#rl-check-feedback-transcript`).
- **`cloze`** (sinh tự động): ứng viên = mọi cặp (đoạn, token) có `vocab.clozeEligible !== false` và `!vocab.hanzi.includes("…")`; ưu tiên `filler`/`colloquial`/`idiom`; tối đa 10 câu/vòng, mỗi vocab tối đa 1 lần/vòng. Hiện `#rl-cloze-prompt` (Hán tự đoạn với `<span class="rl-cloze-blank">＿＿</span>` tại đúng lần xuất hiện), `#rl-cloze-vi-cue` (nghĩa Việt đoạn), 4 lựa chọn `#rl-cloze-choices` (`.rl-cloze-choice[data-vocab-id]`; nhiễu ưu tiên cùng `category`, thiếu thì lấy category khác), gợi ý tăng dần `#rl-cloze-hint-btn` (`Gợi ý 0/2`: lần 1 Hán Việt + loại, lần 2 Pinyin) → `#rl-cloze-hints`.
- **`dictation`**: ứng viên = đoạn có `dictation !== false` và 4–24 chữ Hán (không tính dấu câu); tối đa 6 đoạn/vòng theo thứ tự xuất hiện. Nghe (`#rl-check-replay-btn`), gõ vào `<textarea id="rl-dict-input" lang="zh-CN">`, bấm `#rl-dict-submit-btn` (`Chấm bài`). Chấm: chuẩn hóa (bỏ khoảng trắng & dấu câu Trung/Latin, full-width → half-width), điểm = `round(100 × LCS(input, target) / max(len(target), len(input)))`; `≥ 90` đúng, `60–89` gần đúng (vẫn tính `.is-wrong` nhưng thông điệp khích lệ), `< 60` sai. Hiện diff `#rl-dict-diff` theo từng chữ: `.rl-diff-ok` (đúng), `.rl-diff-miss` (thiếu — gạch chân đỏ son), `.rl-diff-extra` (thừa — gạch ngang). Gợi ý `#rl-dict-pinyin-hint-btn` (`Xem Pinyin`) hiện Pinyin đoạn và đánh dấu câu "có gợi ý".
- Phản hồi chung `#rl-check-feedback` (`.is-correct`/`.is-wrong`): `#rl-check-feedback-msg`, `#rl-check-feedback-detail`, `#rl-check-feedback-transcript`, `#rl-check-next-btn`.
- Tổng kết `#rl-check-summary`: seal `#rl-check-summary-seal` — `≥ 90%` `耳聪` ("Tai thính"), `≥ 70%` `渐通` ("Dần thông"), còn lại `再听` ("Nghe lại nhé"); `#rl-check-summary-title`, `#rl-check-summary-accuracy`, `#rl-check-summary-replays`, danh sách câu sai `#rl-check-summary-missed` (mỗi mục có nút `▶ Nghe lại đoạn`), `#rl-check-summary-retry-btn` (`Làm lại`), `#rl-check-summary-replay-btn` (`Nghe lại cả clip không phụ đề`), `#rl-check-summary-back-btn` (`Về luyện từng đoạn`).
- Chưa có dữ liệu (nguồn tùy chọn §5.3 #5 hoặc `quiz` rỗng): `#rl-check-empty` — `"Nguồn này chưa có bộ câu hỏi. Hãy dùng Chép chính tả hoặc quay lại clip có sẵn."`; `cloze` cần vocab → ẩn nút mode nếu không đủ ≥ 4 vocab đủ điều kiện.

---

## 3. JSON Schema Contract (`@video-data` ↔ `@feature-dev` ↔ `@skill-author`)

Tất cả tệp JSON: **UTF-8 không BOM**, JSON chuẩn (không comment, không trailing comma), thụt lề 2 dấu cách. Số giây làm tròn **tối đa 2 chữ số thập phân**. Chuỗi tiếng Trung là **Giản thể**. Pinyin **có dấu thanh** (ā á ǎ à, ü), viết liền theo từ, chữ đầu câu viết hoa, giữ dấu câu Latin tương ứng.

### 3.1 Catalog: `datas/real-listening/index.json`

```json
{
  "schemaVersion": 1,
  "defaultClip": "example-clip-slug",
  "clips": [
    {
      "slug": "example-clip-slug",
      "title": "Tên clip tiếng Việt ngắn gọn",
      "titleHanzi": "中文标题",
      "titlePinyin": "Zhōngwén biāotí",
      "genre": "talkshow",
      "genreLabelVi": "Talkshow",
      "level": "HSK 4–5",
      "durationSec": 108,
      "speechRate": "fast",
      "topicVi": "Đi làm & tăng ca",
      "thumbnail": null,
      "youtubeId": "XXXXXXXXXXX",
      "accentColor": "#1F6E58",
      "segmentCount": 14,
      "vocabCount": 24,
      "quizCount": 6,
      "file": "datas/real-listening/example-clip-slug.json",
      "addedAt": "2027-01-01"
    }
  ]
}
```

| Field | Type | Required | Rule |
| --- | --- | --- | --- |
| `schemaVersion` | `1` | Yes | Hằng số `1`. |
| `defaultClip` | `string` | Yes | Phải bằng `slug` của một phần tử trong `clips`. |
| `clips` | `ClipCatalogEntry[]` | Yes | ≥ 1 phần tử; `slug` duy nhất. Thứ tự = thứ tự hiển thị trong thư viện. |
| `clips[].slug` | `string` | Yes | `^[a-z0-9][a-z0-9-]*[a-z0-9]$`, **không** được là `index`. Trùng tên tệp detail. |
| `clips[].title` | `string` | Yes | Tên tiếng Việt. |
| `clips[].titleHanzi` | `string` | Yes | Tên tiếng Trung (không bọc `《》`/`「」`). |
| `clips[].titlePinyin` | `string` | Yes | Pinyin có dấu. |
| `clips[].genre` | `"talkshow" \| "street-interview" \| "interview" \| "modern-drama" \| "vlog" \| "speech"` | Yes | Không có giá trị cho cổ trang — cổ trang/MV/TTS bị cấm. |
| `clips[].genreLabelVi` | `string` | No | Mặc định theo bảng: `talkshow`→`Talkshow`, `street-interview`→`Phỏng vấn đường phố`, `interview`→`Phỏng vấn`, `modern-drama`→`Phim hiện đại`, `vlog`→`Vlog đời sống`, `speech`→`Chia sẻ / Diễn thuyết`. |
| `clips[].level` | `string` | Yes | vd `"HSK 3–4"`, `"HSK 4–5"`. |
| `clips[].durationSec` | `number` | Yes | = `media.durationSec` của detail; `60 ≤ x ≤ 150`. |
| `clips[].speechRate` | `"slow" \| "natural" \| "fast" \| "very-fast"` | Yes | = `speechRate` của detail. |
| `clips[].topicVi` | `string` | Yes | Chủ đề tình huống ngắn (≤ 40 ký tự). |
| `clips[].thumbnail` | `string \| null` | Yes | Tên tệp trong `datas/real-listening/images/` (vd `"example-clip-slug.svg"`) hoặc `null` → UI dùng `https://i.ytimg.com/vi/<youtubeId>/hqdefault.jpg`. |
| `clips[].youtubeId` | `string` | Yes | `^[A-Za-z0-9_-]{11}$`, = `media.youtubeId`. |
| `clips[].accentColor` | `string` | No | Hex `#RRGGBB`, hài hòa bảng màu ấn triện; mặc định `#1F6E58`. |
| `clips[].segmentCount` / `vocabCount` / `quizCount` | `number` | Yes | Bằng đúng độ dài `segments` / `vocab` / `quiz` của detail. |
| `clips[].file` | `string` | Yes | Chính xác `"datas/real-listening/<slug>.json"`. |
| `clips[].addedAt` | `string` | No | `YYYY-MM-DD`. |

### 3.2 Detail: `datas/real-listening/<slug>.json`

```json
{
  "schemaVersion": 1,
  "slug": "example-clip-slug",
  "title": "Tên clip tiếng Việt ngắn gọn",
  "titleHanzi": "中文标题",
  "titlePinyin": "Zhōngwén biāotí",
  "genre": "talkshow",
  "genreLabelVi": "Talkshow",
  "level": "HSK 4–5",
  "speechRate": "fast",
  "speechRateLabelVi": "Nhanh",
  "charsPerSec": 5.2,
  "topicVi": "Đi làm & tăng ca",
  "situationTags": ["công sở", "hài hước", "đời sống đô thị"],
  "accentColor": "#1F6E58",
  "thumbnail": null,
  "source": {
    "channel": "Tên kênh YouTube",
    "channelUrl": "https://www.youtube.com/@channel",
    "videoTitle": "Tiêu đề gốc trên YouTube",
    "url": "https://www.youtube.com/watch?v=XXXXXXXXXXX",
    "program": "Tên chương trình (nếu có)",
    "captionSource": "youtube-manual",
    "captionLanguage": "zh-Hans",
    "verifiedAt": "2027-01-01"
  },
  "media": {
    "youtubeId": "XXXXXXXXXXX",
    "fallbackYoutubeIds": [],
    "durationSec": 108,
    "offsetSec": 0,
    "hasBurnedInSubtitles": false,
    "allowCustomMedia": true
  },
  "context": {
    "settingVi": "Một talkshow hài ở Thượng Hải; MC hỏi khách mời về chuyện tăng ca.",
    "summaryVi": "Khách mời kể một ngày đi làm điển hình và cách anh ấy đối phó với sếp nhắn tin lúc nửa đêm.",
    "preListenTipsVi": [
      "Chú ý cách MC dùng 然后 để nối ý liên tục — đó là từ đệm, không mang nghĩa 'sau đó' chặt chẽ.",
      "Khách mời nói nhanh và hay nuốt thanh nhẹ ở cuối câu."
    ],
    "learningGoalsVi": [
      "Nhận ra 5 từ đệm phổ biến trong hội thoại thật",
      "Nghe hiểu ý chính câu chuyện tăng ca"
    ]
  },
  "speakers": [
    { "id": "host", "name": "主持人", "nameVi": "MC", "roleVi": "Người dẫn chương trình", "color": "porcelain" },
    { "id": "guest", "name": "嘉宾", "nameVi": "Khách mời", "roleVi": "Diễn viên hài", "color": "vermilion" }
  ],
  "segments": [
    {
      "id": "s01",
      "index": 0,
      "speakerId": "host",
      "startSec": 0.8,
      "endSec": 6.4,
      "hanzi": "其实我一直想问你，你们平时加班多吗？",
      "pinyin": "Qíshí wǒ yìzhí xiǎng wèn nǐ, nǐmen píngshí jiābān duō ma?",
      "vietnamese": "Thật ra tôi vẫn luôn muốn hỏi anh, bình thường các anh có hay tăng ca không?",
      "literalVi": "Thật ra tôi luôn muốn hỏi bạn, các bạn bình thường tăng ca nhiều không?",
      "listeningNoteVi": "«其实» ở đầu câu là từ đệm mở chuyện, đọc lướt thành «qí-shi» (thanh nhẹ ở 实). «你们» nói nhanh nghe như «nǐ-m».",
      "speedTag": "natural",
      "reductions": [
        { "text": "你们", "standardPinyin": "nǐmen", "heardAs": "nǐm", "noteVi": "Âm «men» bị rút gọn khi nói nhanh." }
      ],
      "tokens": [
        { "text": "其实", "vocabId": "qi-shi" },
        { "text": "一直", "vocabId": "yi-zhi" },
        { "text": "加班", "vocabId": "jia-ban" }
      ],
      "grammarIds": [],
      "dictation": true
    }
  ],
  "vocab": [
    {
      "id": "qi-shi",
      "hanzi": "其实",
      "pinyin": "qíshí",
      "hanViet": "kỳ thực",
      "meaningVi": "thật ra, kỳ thực",
      "category": "filler",
      "pos": "Phó từ / từ đệm",
      "hsk": "HSK 3",
      "register": "spoken",
      "explanationVi": "Trong sách: 'thật ra' (đính chính). Trong hội thoại thật: thường chỉ là từ mở lời, làm mềm câu hỏi, không nhất thiết có ý phản bác.",
      "spokenNoteVi": "Văn viết trang trọng hay dùng 实际上; khi nói người ta dùng 其实 gần như phản xạ.",
      "toneNoteVi": "qí (thanh 2) + shí đọc nhẹ, lướt khi nói nhanh.",
      "example": {
        "hanzi": "其实我也不太清楚。",
        "pinyin": "Qíshí wǒ yě bú tài qīngchu.",
        "meaningVi": "Thật ra tôi cũng không rõ lắm."
      },
      "segmentIds": ["s01"],
      "preListen": false,
      "clozeEligible": true
    }
  ],
  "quiz": [
    {
      "id": "q01",
      "type": "single-choice",
      "skill": "gist",
      "promptVi": "MC hỏi khách mời về chủ đề gì?",
      "promptHanzi": null,
      "options": [
        { "id": "a", "textVi": "Chuyện tăng ca", "textHanzi": "加班" },
        { "id": "b", "textVi": "Chuyện du lịch", "textHanzi": "旅游" },
        { "id": "c", "textVi": "Chuyện nấu ăn", "textHanzi": "做饭" }
      ],
      "answerId": "a",
      "explanationVi": "Ở đoạn 1 MC hỏi «你们平时加班多吗？» — 加班 là tăng ca.",
      "segmentIds": ["s01"]
    },
    {
      "id": "q02",
      "type": "true-false",
      "skill": "detail",
      "promptVi": "Khách mời nói anh ấy chưa bao giờ phải tăng ca.",
      "promptHanzi": null,
      "options": [
        { "id": "true", "textVi": "Đúng" },
        { "id": "false", "textVi": "Sai" }
      ],
      "answerId": "false",
      "explanationVi": "…",
      "segmentIds": ["s02", "s03"]
    }
  ]
}
```

### 3.3 Field Specification & Referential Integrity Rules

**A. Root**
- Required: `schemaVersion` (`1`), `slug`, `title`, `titleHanzi`, `titlePinyin`, `genre`, `level`, `speechRate`, `topicVi`, `thumbnail` (`string|null`), `source`, `media`, `context`, `speakers`, `segments`, `vocab`, `quiz`.
- Optional: `genreLabelVi`, `speechRateLabelVi` (mặc định: `slow`→`Chậm rõ`, `natural`→`Tự nhiên`, `fast`→`Nhanh`, `very-fast`→`Rất nhanh`), `charsPerSec` (`number` = tổng chữ Hán của mọi `segments[].hanzi` (không tính dấu câu) ÷ tổng `(endSec − startSec)`, làm tròn 1 chữ số; UI hiện `~5.2 chữ/giây`), `situationTags` (`string[]`), `accentColor`.
- `slug`, `title`, `titleHanzi`, `titlePinyin`, `genre`, `level`, `speechRate`, `topicVi`, `thumbnail`, `accentColor` **phải khớp** mục tương ứng trong `index.json`.

**B. `source`** (bằng chứng xác minh, phục vụ skill & verifier)
- Required: `channel` (`string`), `videoTitle` (`string`), `url` (`"https://www.youtube.com/watch?v=<youtubeId>"`), `captionSource` (`"youtube-manual" | "youtube-asr-verified" | "human-transcribed"`), `verifiedAt` (`YYYY-MM-DD`).
- Optional: `channelUrl`, `program`, `captionLanguage` (`"zh-Hans" | "zh-CN" | "zh" | "zh-Hant" | "zh-TW"…` — nếu nguồn là Phồn thể thì `hanzi` vẫn phải chuyển sang Giản thể).

**C. `media`**
- `youtubeId` (required, `^[A-Za-z0-9_-]{11}$`) — phải qua kiểm tra nhúng runtime: `https://www.youtube.com/embed/<ID>` → `previewPlayabilityStatus.status === "OK"` và `playableInEmbed === true`; `oembed` HTTP 200.
- `fallbackYoutubeIds` (required, `string[]`, có thể `[]`) — chỉ chứa ID **cùng nội dung, cùng mốc thời gian** (vd bản re-upload y hệt) đã qua kiểm tra nhúng; khác mốc thời gian thì KHÔNG đưa vào.
- `durationSec` (required, `number`, `60 ≤ x ≤ 150`) — `videoDetails.lengthSeconds` thật.
- `offsetSec` (required, `number`, thường `0`) — quy ước dấu §5.3 #2.
- `hasBurnedInSubtitles` (optional, `boolean`, mặc định `false`) — video có chữ Hán in cứng trên hình.
- `allowCustomMedia` (optional, `boolean`, mặc định `true`) — hiện khối nguồn tùy chọn.

**D. `context`**
- Required: `settingVi` (`string`, 1 câu: ai – ở đâu – tình huống), `summaryVi` (`string`, 1–3 câu, **không tiết lộ đáp án quiz**), `preListenTipsVi` (`string[]`, 1–4 mục).
- Optional: `learningGoalsVi` (`string[]`).

**E. `speakers[]`** (≥ 1)
- `id` (required, unique, `^[a-z0-9][a-z0-9-]*$`), `name` (required — tên/vai hiển thị tiếng Trung, vd `主持人`, `路人A`, `女主`), `nameVi` (required), `roleVi` (optional), `color` (required, `"porcelain" | "vermilion" | "jade" | "amber" | "ink"`; các speaker trong một clip nên khác màu).

**F. `segments[]`** (khuyến nghị 8–25 đoạn cho clip 1–2 phút)
- `id` (required, unique, `^s\d{2,3}$`, theo thứ tự `s01`, `s02`…).
- `index` (required, `number`) — **bằng đúng vị trí trong mảng** (0-based).
- `speakerId` (required) — phải tồn tại trong `speakers[].id`.
- `startSec`, `endSec` (required, `number`):
  - `0 ≤ startSec < endSec ≤ media.durationSec + 0.5`.
  - Độ dài mỗi đoạn `1.5 ≤ endSec − startSec ≤ 16` (mục tiêu 4–12s; 1 lượt lời tự nhiên; lượt lời dài thì cắt tại ranh giới ngữ nghĩa/dấu câu).
  - Tăng dần: `segments[i].startSec ≥ segments[i−1].startSec` và `segments[i].startSec ≥ segments[i−1].endSec − 0.3` (chỉ cho phép chồng tối đa 0.3s khi hai người nói đè nhau).
  - Lấy từ mốc captionTracks thật (ghép nhiều cue liên tiếp của cùng người nói thành 1 đoạn: `startSec` = start cue đầu, `endSec` = end cue cuối).
- `hanzi` (required) — đúng lời thực nói (giữ từ đệm, lặp từ, tự sửa nếu có trong audio; có thể bỏ tiếng ừ/à vô nghĩa), Giản thể, dấu câu Trung toàn-độ-rộng (`，。？！、…`).
- `pinyin` (required), `vietnamese` (required — dịch tự nhiên như người Việt nói), `literalVi` (optional — nghĩa sát chữ khi khác đáng kể).
- `listeningNoteVi` (required, **chuỗi không rỗng**) — giải thích vì sao đoạn này khó nghe / hiện tượng nói nhanh, nuốt âm, thanh nhẹ, biến điệu (一/不/thanh 3), nhấn giọng, từ đệm, văn hóa.
- `speedTag` (optional, `"slow" | "natural" | "fast"`).
- `reductions` (optional, `Array<{ text: string, standardPinyin: string, heardAs: string, noteVi: string }>`) — `hanzi.includes(text)` bắt buộc đúng.
- `tokens` (required, `Array<{ text: string, vocabId: string, occurrence?: number }>`, có thể `[]` nhưng khuyến nghị ≥ 1):
  - **Rule 1 (Exact substring):** `segment.hanzi.includes(token.text)`.
  - **Rule 2 (FK):** `token.vocabId` ∈ `vocab[].id`; và `vocab[vocabId].segmentIds` **phải chứa** `segment.id` (song hướng).
  - **Rule 3 (Occurrence & non-overlap):** `occurrence` (0-based) chỉ định lần xuất hiện thứ n của `text` trong `hanzi` (mặc định 0). Các token trong một đoạn không được chồng lấn vị trí; JS đánh dấu theo thứ tự vị trí, ưu tiên token dài hơn khi trùng điểm bắt đầu.
  - `token.text` thường bằng `vocab.hanzi`; với mẫu ngữ pháp ngắt quãng (vd `一…就…`) dùng `grammarIds` thay vì token.
- `grammarIds` (optional, `string[]`) — `vocabId` loại `grammar` áp cho cả đoạn (hiện chip `Mẫu câu: 一…就…`); mỗi ID tồn tại và vocab đó có `segmentIds` chứa đoạn này.
- `dictation` (optional, `boolean`) — `false` để loại đoạn khỏi chép chính tả (vd nhiều tiếng lóng/tên riêng); mặc định tự động theo điều kiện 4–24 chữ Hán.

**G. `vocab[]`** (khuyến nghị 15–35 mục; **≥ 3 mục** thuộc `filler` hoặc `colloquial`)
- `id` (required, unique kebab-case, `^[a-z0-9][a-z0-9-]*$`).
- `hanzi`, `pinyin`, `hanViet` (required — âm Hán Việt từng chữ, vd `"kỳ thực"`), `meaningVi` (required).
- `category` (required):
  - `colloquial` — khẩu ngữ/cụm nói đời thường (vd `得了吧`, `靠谱`, `没事儿`, `怎么说呢`).
  - `filler` — từ đệm/diễn ngôn (vd `就是说`, `其实`, `然后`, `反正`, `那个`, `对吧`).
  - `word` — từ vựng lõi.
  - `idiom` — thành ngữ / quán dụng ngữ / cụm cố định (vd `说白了`, `一言难尽`).
  - `grammar` — mẫu câu/cấu trúc (vd `有点儿 + adj`, `一…就…`, `A是A，但是…`).
- `pos` (optional), `hsk` (required, `"HSK 1" | "HSK 2" | "HSK 3" | "HSK 4" | "HSK 5" | "HSK 6" | "Ngoài HSK"`).
- `register` (optional, `"spoken" | "neutral" | "written" | "internet"`; mặc định `spoken` cho `filler`/`colloquial`, `neutral` cho còn lại).
- `explanationVi` (required — nghĩa trong clip + cách dùng thực tế khác sách vở thế nào).
- `spokenNoteVi` (optional — so sánh nói vs viết, sắc thái, khi nào KHÔNG nên dùng).
- `toneNoteVi` (optional — thanh điệu, thanh nhẹ, nối/nuốt âm, nhi hóa 儿).
- `example` (required, `{ hanzi, pinyin, meaningVi }`) — câu đời sống tự nhiên, **khác** câu trong clip.
- `segmentIds` (required, mảng không rỗng; mỗi ID tồn tại; và ít nhất một đoạn trong đó có token/grammarIds trỏ tới vocab này — song hướng đầy đủ).
- `preListen` (optional, `boolean`) — 2–5 mục nên biết trước khi nghe (hiện ở Hero).
- `clozeEligible` (optional, `boolean`) — mặc định `true` nếu `!hanzi.includes("…")` và `hanzi` xuất hiện nguyên vẹn trong ít nhất 1 `segment.hanzi` của `segmentIds`; đặt `false` cho mẫu ngắt quãng.

**H. `quiz[]`** (khuyến nghị 4–8 câu; tối thiểu 3)
- `id` (required, unique, `^q\d{2}$`).
- `type` (required, `"single-choice" | "true-false"`).
- `skill` (required, `"gist" | "detail" | "inference" | "attitude" | "colloquial"`) — phủ ≥ 3 kỹ năng khác nhau; ≥ 1 câu `gist`, ≥ 1 câu `colloquial` (hỏi nghĩa thực của một khẩu ngữ/từ đệm trong ngữ cảnh).
- `promptVi` (required), `promptHanzi` (optional, `string | null`).
- `options` (required): `single-choice` 3–4 phương án `{ id: "a"|"b"|"c"|"d", textVi: string, textHanzi?: string | null }`; `true-false` **đúng 2** phương án `[{ "id": "true", "textVi": "Đúng" }, { "id": "false", "textVi": "Sai" }]`.
- `answerId` (required) — bằng một `options[].id`.
- `explanationVi` (required) — nêu đoạn và câu gốc làm căn cứ.
- `segmentIds` (required, không rỗng, mỗi ID tồn tại, **liên tiếp** theo `index` — để nút `Nghe lại đoạn liên quan` phát 1 khoảng liền).

### 3.4 Checklist validate tự động (Node, `@video-data` chạy trước khi `[done]`; `@skill-author` đưa vào SKILL)
1. Đọc bytes: không có BOM `EF BB BF`; `JSON.parse` thành công cho `index.json` và mọi `<slug>.json`.
2. Mọi field required có mặt & đúng kiểu/enum/regex như §3.1–§3.3.
3. Khớp chéo catalog ↔ detail: `slug`, `file`, `youtubeId`, `durationSec`, `speechRate`, `segmentCount`, `vocabCount`, `quizCount`, `thumbnail`; `defaultClip` tồn tại; nếu `thumbnail` ≠ null thì tệp `datas/real-listening/images/<thumbnail>` tồn tại.
4. `60 ≤ media.durationSec ≤ 150`; timing đoạn hợp lệ & tăng dần (§3.3 F); `index === i`; ID duy nhất.
5. 0 token sai substring, 0 `vocabId`/`grammarIds`/`speakerId`/`segmentIds`/`answerId` gãy; song hướng token ↔ `vocab.segmentIds` đầy đủ; `reductions[].text` là substring.
6. `listeningNoteVi` không rỗng ở mọi đoạn; ≥ 3 vocab `filler|colloquial`; quiz phủ ≥ 3 skill và có `gist` + `colloquial`.
7. Mạng: `/embed/<youtubeId>` → `status === "OK"` & `playableInEmbed === true`; oEmbed 200; `lengthSeconds` khớp `durationSec` (±1s).
8. In tổng kết: số đoạn, tổng chữ, `charsPerSec` tính lại (so với giá trị khai báo ±0.3), số vocab theo category, số quiz theo skill.

---

## 4. DOM & CSS Hook Contract (`@ui-builder` ↔ `@feature-dev`)

### 4.1 Bổ sung tối thiểu vào `index.html`
1. **Trong `<head>`** — ngay sau `singing.css` và `singing.js` tương ứng:
   ```html
   <link rel="stylesheet" href="real-listening.css">
   <script src="real-listening.js" defer></script>
   ```
   Thứ tự script bắt buộc: `app.js` → `singing.js` → `real-listening.js` (đều `defer`).
2. **Trong `#mode-switcher`**, ngay sau `#tab-sing`:
   ```html
   <button type="button" class="mode-tab" id="tab-real-listen" role="tab" aria-selected="false" aria-controls="real-listen-panel" data-mode="real-listen">
       <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
           <rect x="2.5" y="4.5" width="19" height="13" rx="2.5"/>
           <path d="m10 8.5 4.5 2.5-4.5 2.5z"/>
           <path d="M7 21h10"/>
       </svg>
       <span>Nghe thực chiến</span>
       <span class="mode-tab-badge" id="real-listen-tab-badge" hidden></span>
   </button>
   ```
3. **Trong `<main class="page">`**, ngay sau `</section>` của `#sing-panel`:
   `<section id="real-listen-panel" class="real-listen-panel" role="tabpanel" aria-labelledby="tab-real-listen" data-rl-view="listen" hidden>` chứa cấu trúc theo §2.6 và bảng ID dưới đây. Inspector + backdrop đặt ở cuối bên trong `#real-listen-panel`.

### 4.2 Exact Element IDs & `data-*` Registry
Mọi ID dưới đây **bắt buộc có trong HTML tĩnh** (trừ khi ghi "JS render"). Nút đều `type="button"`. Văn bản tiếng Trung `lang="zh-CN"`, Pinyin `lang="zh-Latn-pinyin"`.

#### A. Root, Status, Library & Hero
| ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#real-listen-panel` | `<section role="tabpanel" aria-labelledby="tab-real-listen" data-rl-view="listen" hidden>` | Root. JS cập nhật `data-rl-view` = `listen \| vocab \| check`. |
| `#rl-status` | `<div class="load-status" role="status">` | Đang tải / lỗi tải (`hidden` khi xong). |
| `#rl-workspace` | `<div class="rl-workspace" hidden>` | Toàn bộ nội dung, hiện sau khi nạp clip. |
| `#rl-library-bar` | `<section class="rl-library-bar" aria-labelledby="rl-library-title">` | Thanh thư viện. |
| `#rl-library-title` | `<h2>` | `Thư viện video`. |
| `#rl-catalog-count` | `<span>` | `"1 video"`. |
| `#rl-genre-filters` | `<div role="group" aria-label="Lọc theo thể loại" hidden>` | Chip `.rl-genre-chip[data-genre]` (JS render). |
| `#rl-clip-picker` | `<nav aria-label="Chọn video">` | Pill `.rl-clip-pill[data-clip-slug]` (JS render, `aria-current="true"` cho clip đang mở). |
| `#rl-hero` | `<section class="rl-hero">` | Clip hero. |
| `#rl-thumb-img` | `<img width="320" height="180" loading="lazy" alt="">` | Thumbnail 16:9. |
| `#rl-genre-tag`, `#rl-duration-tag`, `#rl-level-tag`, `#rl-rate-tag`, `#rl-topic-tag` | `<span class="rl-meta-pill">` | Pills metadata (§2.5). |
| `#rl-progress-pill` | `<span class="rl-meta-pill rl-progress-pill">` | `Đã nắm X / Y đoạn`. |
| `#rl-title-hanzi` | `<h2 lang="zh-CN">` | Tên Hán tự. |
| `#rl-title-pinyin` | `<span lang="zh-Latn-pinyin">` | Pinyin. |
| `#rl-title-vi` | `<span>` | Tên Việt. |
| `#rl-source-line` | `<p>` | `Nguồn: <kênh> · <chương trình>`, chứa `#rl-source-link`. |
| `#rl-source-link` | `<a target="_blank" rel="noopener noreferrer">` | `Xem trên YouTube ↗`. |
| `#rl-hero-collapse-btn` | `<button aria-expanded="true" aria-controls="rl-hero-details">` | `Thu gọn bối cảnh` / `Xem bối cảnh`. |
| `#rl-hero-details` | `<div>` | Phần thu gọn được (chứa context + first-pass). |
| `#rl-context` | `<aside class="rl-context" aria-labelledby="rl-context-title">` | Hộp Bối cảnh (seal `景`). |
| `#rl-context-title` | `<strong>` | `Bối cảnh trước khi nghe`. |
| `#rl-context-setting` | `<p>` | `context.settingVi`. |
| `#rl-context-summary` | `<p>` | `context.summaryVi`. |
| `#rl-speaker-list` | `<ul>` | `<li class="rl-speaker-chip" data-speaker-id data-speaker-color>` (JS render). |
| `#rl-prelisten-tips` | `<ul>` | `context.preListenTipsVi` (JS render). |
| `#rl-prelisten-vocab` | `<div>` | Chip `.rl-prelisten-chip[data-vocab-id]` (JS render; `hidden` nếu không có `preListen`). |
| `#rl-hardsub-note` | `<p class="rl-hardsub-note" hidden>` | Ghi chú phụ đề cứng. |
| `#rl-first-pass-btn` | `<button class="btn-primary">` | `▶ Nghe cả clip 1 lần (không phụ đề)`. |

#### B. Stage, Caption & Transport (`#rl-stage-col`)
| ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#rl-studio` | `<div class="rl-studio">` | Grid 2 cột. |
| `#rl-stage-col` | `<div class="rl-stage-col">` | Cột sân khấu (sticky desktop). |
| `#rl-stage-sticky` | `<div class="rl-stage-sticky">` | Khối ghim mobile (stage + transport row). |
| `#rl-stage` | `<section class="rl-stage" aria-label="Video luyện nghe">` | Khung sơn mài; thanh tiêu đề `.rl-stage-head` (seal `现场`, `#rl-source-badge`, `#rl-stage-pin-btn`). |
| `#rl-source-badge` | `<span>` | `YouTube` / `YouTube tùy chọn` / `Tệp cục bộ`. |
| `#rl-stage-pin-btn` | `<button class="toggle-chip" aria-pressed="true">` | `Ghim video` (chỉ hiện ≤960px). |
| `#rl-player-wrap` | `<div class="rl-player-wrap">` | `aspect-ratio: 16/9; min-height: 200px; background:#1F1A17; border-radius:10px; overflow:hidden; position:relative`. |
| `#rl-yt-player` | `<div class="rl-yt-player">` | Mount target `new YT.Player("rl-yt-player")`. CSS: `#rl-player-wrap iframe { width:100%; height:100%; display:block; border:0; }`. |
| `#rl-local-video` | `<video playsinline controls preload="metadata" hidden>` | Phát MP4/WebM/MP3/M4A cục bộ (`.is-audio-only` khi là audio). |
| `#rl-audio-poster` | `<div class="rl-audio-poster" hidden>` | Nền thủy mặc + `耳` khi tệp cục bộ chỉ có audio (nằm dưới `<video>` — không phải YouTube nên được phép). |
| `#rl-yt-loading` | `<div class="rl-yt-loading">` | `Đang kết nối trình phát YouTube…` (`pointer-events:none`, ẩn khi `onReady`). |
| `#rl-yt-error` | `<div class="rl-yt-error" role="alert" hidden>` | Chứa `#rl-yt-error-msg`, `#rl-yt-retry-btn` (`Thử lại`), `<a id="rl-yt-open-external" target="_blank" rel="noopener noreferrer">Mở trên YouTube ↗</a>`. |
| `#rl-caption-bar` | `<div class="rl-caption-bar" data-level="blind" aria-live="off">` | Phụ đề học tập dưới video, chứa `#rl-caption-speaker`, `#rl-caption-mask` (thanh mực), `#rl-caption-hanzi` (`lang="zh-CN"`, token bấm được), `#rl-caption-pinyin`, `#rl-caption-vi`. |
| `.rl-transport-row` | `<div>` | `#rl-prev-seg-btn`, `#rl-back3-btn`, `#rl-play-btn`, `#rl-seg-play-btn`, `#rl-next-seg-btn`, `#rl-loop-seg-btn`. |
| `#rl-prev-seg-btn` / `#rl-next-seg-btn` | `<button class="transport-icon-btn" aria-label="Đoạn trước"/"Đoạn sau">` | |
| `#rl-back3-btn` | `<button class="transport-icon-btn" aria-label="Lùi 3 giây">` | Nhãn `−3s`. |
| `#rl-play-btn` | `<button class="btn-primary">` | Chứa `.icon-play`, `.icon-pause`, `#rl-play-label`. |
| `#rl-seg-play-btn` | `<button class="btn-accent-soft">` | `Phát đoạn này`. |
| `#rl-loop-seg-btn` | `<button class="toggle-chip" aria-pressed="false">` | `Lặp đoạn đang nghe`. |
| `#rl-console-extra` | `<section class="rl-console">` | Phần điều khiển mở rộng. |
| `.rl-console-top` | `<div>` | `#rl-soundwave` (`.soundwave`, 5 `<span>`), `#rl-live-text` (`role="status" aria-live="polite"`). |
| `#rl-timeline` | `<div role="group" aria-label="Dòng thời gian các đoạn">` | Khối `.rl-timeline-seg` (JS render, §4.4) + `#rl-timeline-playhead`. |
| `#rl-time-current` / `#rl-time-total` | `<span>` | `0:00` / `1:48`. |
| `#rl-speed-group` | `<div class="segmented-mini" role="group" aria-label="Tốc độ phát">` | 4 nút `.rl-speed-btn` `data-rate="0.75"`, `"0.85"`, `"1"` (`aria-pressed="true"`), `"1.15"`; nhãn `0.75x`, `0.85x`, `1x`, `1.15x`. |
| `#rl-autopause-btn` | `<button class="toggle-chip" aria-pressed="true">` | `Tự dừng cuối đoạn`. |
| `#rl-autoscroll-btn` | `<button class="toggle-chip" aria-pressed="true">` | `Tự cuộn`. |
| `#rl-tts-seg-btn` | `<button class="btn-subtle">` | `🔊 Đọc chuẩn chậm` (`hidden` nếu không có TTS). |
| `.rl-offset-strip` | `<div>` | `#rl-offset-dec-btn` (`−0.5s`), `#rl-offset-value` (`0.0s`), `#rl-offset-inc-btn` (`+0.5s`), `#rl-offset-reset-btn` (`Reset`); nhãn `Lệch phụ đề`. |
| `#rl-shortcut-hint` | `<p class="rl-shortcut-hint">` | `Phím tắt: Space phát/tạm dừng · ←/→ đoạn · R lặp · B lùi 3s · H hé chữ · 1–4 mức phụ đề`. |
| `#rl-media-details` | `<details>` | Nguồn tùy chọn (`hidden` nếu `media.allowCustomMedia === false`). |
| `#rl-yt-custom-input` | `<input type="text" placeholder="Dán link YouTube hoặc Video ID…" aria-label="Dán link YouTube hoặc Video ID">` | |
| `#rl-yt-custom-load-btn` | `<button class="btn-accent-soft">` | `Nạp video`. |
| `#rl-yt-custom-reset-btn` | `<button class="btn-subtle" hidden>` | `Về clip gốc`. |
| `#rl-yt-custom-status` | `<span role="status">` | Phản hồi link. |
| `#rl-local-file` | `<input type="file" accept="video/*,audio/*,.mp4,.webm,.mp3,.m4a,.wav,.ogg">` | |
| `#rl-local-filename` | `<span>` | `Chưa chọn tệp`. |
| `#rl-local-clear-btn` | `<button class="btn-subtle" hidden>` | `Gỡ tệp`. |
| `#rl-sub-file` | `<input type="file" accept=".srt,.vtt,text/vtt,text/plain">` | |
| `#rl-sub-status` | `<span role="status">` | `Dùng phân đoạn có sẵn` / `Đã nạp 18 dòng phụ đề`. |

#### C. Focus Card (4-step loop, shadowing, mini dictation)
| ID | Tag / Attributes | Purpose |
| --- | --- | --- |
| `#rl-focus-card` | `<section class="rl-focus-card" data-level="blind" data-step="1" aria-labelledby="rl-focus-index">` | `hidden` khi view ≠ `listen`. |
| `#rl-focus-index` | `<h3>` | `Đoạn 3 / 12`. |
| `#rl-focus-speaker` | `<span class="rl-speaker-badge">` | Người nói (ẩn nếu 1 speaker). |
| `#rl-focus-time` | `<span>` | `0:12 – 0:18 · 6.4s`. |
| `#rl-focus-speed-tag` | `<span hidden>` | `Nói nhanh` (từ `speedTag`). |
| `#rl-loop-steps` | `<ol class="rl-loop-steps">` | 4 `<li>` chứa `<button class="rl-loop-step" data-step="1..4">` (seal `耳/字/解/仿` + nhãn `Nghe mù` / `Soát chữ` / `Hiểu khẩu ngữ` / `Nhại & chép`); bước hiện tại `aria-current="step"` + `.is-current`; bước xong `.is-done`. |
| `#rl-loop-instruction` | `<p>` | Text §2.2. |
| `#rl-loop-action-btn` | `<button class="btn-primary">` | Nhãn `#rl-loop-action-label` theo bước. |
| `#rl-loop-next-btn` | `<button class="btn-subtle">` | `Bước tiếp →` (ẩn ở bước 4). |
| `#rl-loop-skip-btn` | `<button class="btn-subtle" hidden>` | `Bỏ qua tới bước 4` (chỉ khi rating 3). |
| `#rl-rating-group` | `<div role="group" aria-label="Tự đánh giá mức nghe được" hidden>` | 3 `.rl-rating-btn[data-rating="3"\|"2"\|"1"]` (`aria-pressed`). |
| `#rl-peek-btn` | `<button class="btn-subtle">` | Hé xem đoạn active (cùng logic `.rl-seg-peek-btn`). |
| `#rl-focus-note` | `<div class="rl-focus-note" hidden>` | Seal `听` + `#rl-focus-note-text` + `#rl-focus-reductions` (chip `.rl-reduction-chip`: `Viết: … · Nghe thành: …`, title = `noteVi`). |
| `#rl-focus-tokens` | `<div hidden>` | Chip `.rl-token.rl-token-chip[data-vocab-id][data-category]` (+ chip grammar). |
| `#rl-recorder-details` | `<details class="rl-recorder">` | Shadowing (§2.9). |
| `#rl-shadow-mode` | `<div class="segmented-mini" role="group" aria-label="Kiểu nhại giọng">` | `.rl-shadow-mode-btn[data-shadow-mode="after"\|"along"]`. |
| `#rl-rec-target` | `<p>` | Mục tiêu đang tập. |
| `#rl-rec-toggle-btn` | `<button>` | Chứa `#rl-rec-toggle-label`; `.is-recording` khi ghi. |
| `#rl-rec-play-btn` / `#rl-rec-compare-btn` | `<button disabled>` | Nghe lại / So sánh Gốc → Bạn. |
| `#rl-rec-clear-btn` | `<button hidden>` | Xóa bản thu. |
| `#rl-rec-status` | `<p role="status" aria-live="polite">` | Trạng thái/đếm giây/lỗi. |
| `#rl-rec-audio` | `<audio controls hidden>` | Bản thu. |
| `#rl-focus-dict` | `<div class="rl-focus-dict" hidden>` | Chép chính tả đoạn active (bước 4; `hidden` nếu đoạn không đủ điều kiện). |
| `#rl-focus-dict-input` | `<input type="text" lang="zh-CN" autocomplete="off" aria-label="Chép lại đoạn vừa nghe">` | |
| `#rl-focus-dict-check-btn` | `<button class="btn-accent-soft">` | `Kiểm tra`. |
| `#rl-focus-dict-result` | `<div aria-live="polite" hidden>` | Điểm % + diff (cùng class `.rl-diff-*`) + bản gốc. |
| `#rl-seg-mastered-btn` | `<button class="btn-secondary" aria-pressed="false">` | `Đã nắm đoạn này` / `✓ Đã nắm`. |

#### D. Sub-view Tabs & Sub-view 1 list
| ID | Attributes | Purpose |
| --- | --- | --- |
| `#rl-main-col` | `<div class="rl-main-col">` | Cột nội dung. |
| `#rl-subtabs` | `role="tablist" aria-label="Khu vực luyện nghe thực chiến"` | |
| `#rl-subtab-listen` | `role="tab" aria-selected="true" aria-controls="rl-view-listen" data-rl-view="listen"` | `Luyện nghe từng đoạn` / `Từng đoạn`. |
| `#rl-subtab-vocab` | `role="tab" aria-selected="false" aria-controls="rl-view-vocab" data-rl-view="vocab"` | `Khẩu ngữ & Từ vựng` / `Khẩu ngữ` + `#rl-vocab-count-badge`. |
| `#rl-subtab-check` | `role="tab" aria-selected="false" aria-controls="rl-view-check" data-rl-view="check"` | `Kiểm tra nghe hiểu` / `Kiểm tra` + `#rl-check-count-badge`. |
| `#rl-view-listen` | `role="tabpanel" aria-labelledby="rl-subtab-listen"` | |
| `#rl-view-vocab` | `role="tabpanel" aria-labelledby="rl-subtab-vocab" hidden` | |
| `#rl-view-check` | `role="tabpanel" aria-labelledby="rl-subtab-check" hidden` | |
| `#rl-reveal-toolbar` | `<div class="rl-reveal-toolbar">` | |
| `#rl-reveal-group` | `role="radiogroup" aria-label="Mức hiện phụ đề"` | 4 `<button role="radio" class="rl-reveal-btn" data-reveal="blind\|hanzi\|hanzi-pinyin\|full" aria-checked>`; nhãn `Nghe mù` · `Chỉ Hán tự` · `Hán tự + Pinyin` · `Đầy đủ + Nghĩa Việt`. Phím mũi tên trái/phải di chuyển trong nhóm (roving tabindex). |
| `#rl-notes-toggle` | `<button class="toggle-chip" aria-pressed="true">` | `Mẹo nghe`. |
| `#rl-reset-peeks-btn` | `<button class="btn-subtle">` | `Ẩn lại tất cả`. |
| `#rl-list-hint` | `<p>` | `Chạm một đoạn để nghe · "Hé chữ" để mở dần phụ đề · chạm từ gạch chân để tra khẩu ngữ`. |
| `#rl-segment-list` | `<div class="rl-segment-list" data-reveal="blind">` | `.rl-seg` (JS render). Thêm `.hide-notes` khi tắt Mẹo nghe. |

#### E. Sub-view 2 — Glossary (`#rl-view-vocab`)
`#rl-vocab-progress-text`, `<progress id="rl-vocab-progress" max="1" value="0">`, `<input type="search" id="rl-vocab-search" placeholder="Tìm Hán tự, pinyin, Hán Việt, nghĩa…">`, `#rl-vocab-cat-filters` (`role="group"`; `.rl-filter-pill[data-cat]` JS render hoặc tĩnh 6 nút — `aria-pressed`), `<select id="rl-vocab-segment-filter">`, `<select id="rl-vocab-hsk-filter">` (options tĩnh: `all` `Mọi cấp`, `hsk1-3` `HSK 1–3`, `HSK 4`, `HSK 5`, `HSK 6+`), `#rl-vocab-unmastered-only` (`.toggle-chip`, `aria-pressed="false"`, `Chỉ mục chưa thuộc`), `#rl-vocab-result-count`, `#rl-vocab-grid` (`.rl-vocab-card` JS render), `<p id="rl-vocab-empty" hidden>Không tìm thấy mục phù hợp.</p>`.

#### F. Sub-view 3 — Check (`#rl-view-check`)
| ID | Purpose |
| --- | --- |
| `#rl-check-mode` | `.segmented-mini` + `.rl-check-mode-btn[data-check-mode="quiz"\|"cloze"\|"dictation"]` (`aria-pressed`). |
| `#rl-check-restart-btn` | `Làm lại vòng mới`. |
| `#rl-check-progress-text`, `#rl-check-progress` (`<progress>`), `#rl-check-score`, `#rl-check-accuracy` | Trạng thái vòng. |
| `#rl-check-stage` | Khu câu hỏi hiện tại. |
| `#rl-check-replay-btn` | `▶ Nghe lại đoạn liên quan` (`.btn-accent-soft`). |
| `#rl-quiz-block` | Khối `quiz` (`hidden` ở mode khác): `#rl-quiz-skill-tag`, `#rl-quiz-prompt`, `#rl-quiz-prompt-hanzi` (`lang="zh-CN"`, `hidden` nếu null), `#rl-quiz-options` (`.rl-quiz-option[data-option-id]` JS render, `role="group"`). |
| `#rl-cloze-block` | Khối `cloze`: `#rl-cloze-prompt` (`lang="zh-CN"`), `#rl-cloze-vi-cue`, `#rl-cloze-hint-btn`, `#rl-cloze-hints` (`hidden`), `#rl-cloze-choices` (`.rl-cloze-choice[data-vocab-id]` JS render). |
| `#rl-dict-block` | Khối `dictation`: `<textarea id="rl-dict-input" lang="zh-CN" rows="2">`, `#rl-dict-pinyin-hint-btn`, `#rl-dict-pinyin-hint` (`hidden`), `#rl-dict-submit-btn`, `#rl-dict-diff` (`hidden`). |
| `#rl-check-feedback` | `hidden`; `.is-correct`/`.is-wrong`; chứa `#rl-check-feedback-msg`, `#rl-check-feedback-detail`, `#rl-check-feedback-transcript`, `#rl-check-next-btn`. |
| `#rl-check-summary` | `hidden`; chứa `#rl-check-summary-seal` (seal chữ `#rl-check-summary-seal-hanzi`), `#rl-check-summary-title`, `#rl-check-summary-accuracy`, `#rl-check-summary-replays`, `#rl-check-summary-missed`, `#rl-check-summary-retry-btn`, `#rl-check-summary-replay-btn`, `#rl-check-summary-back-btn`. |
| `#rl-check-empty` | `hidden`; thông báo thiếu dữ liệu. |

#### G. Inspector (floating card / bottom sheet)
| ID | Purpose |
| --- | --- |
| `#rl-inspector-backdrop` | `<div class="rl-inspector-backdrop" hidden>` (chỉ dùng ≤960px). |
| `#rl-vocab-inspector` | `<aside class="rl-vocab-inspector" role="dialog" aria-modal="false" aria-labelledby="rl-insp-hanzi" hidden>`; mở = bỏ `hidden` + `.is-open`. |
| `#rl-inspector-close-btn` | `aria-label="Đóng giải thích"` (hiện ở mọi kích thước). |
| `#rl-inspector-empty` / `#rl-inspector-body` | Rỗng / nội dung. |
| `#rl-insp-category` (`data-category`), `#rl-insp-hsk`, `#rl-insp-register` | Nhãn. |
| `#rl-insp-mastered-btn` (`aria-pressed`, chứa `#rl-insp-mastered-label`) | `Đã thuộc`. |
| `#rl-insp-hanzi` (`<h3 lang="zh-CN">`), `#rl-insp-speak-btn` (`.match-speak-btn`), `#rl-insp-pinyin`, `#rl-insp-hanviet` | |
| `#rl-insp-meaning`, `#rl-insp-explanation` | |
| `#rl-insp-spoken-note` | `Nói vs Viết` (`hidden` nếu rỗng). |
| `#rl-insp-tone-note` | `Thanh điệu & nối âm` (`hidden` nếu rỗng). |
| `#rl-insp-segment-refs` | Nút `.rl-jump-seg-btn[data-action="jump-segment"][data-seg-id]` (JS render). |
| `#rl-insp-example` | Chứa `#rl-insp-ex-hanzi`, `#rl-insp-ex-pinyin`, `#rl-insp-ex-meaning`, `#rl-insp-ex-speak-btn`. |

### 4.3 Standard State Classes & data attributes
| Hook | Applied To | Meaning |
| --- | --- | --- |
| `body.is-real-listen-mode` | `<body>` | Đang ở `real-listen`; CSS ẩn `.eyebrow-sep`, `#lesson-menu-summary`. |
| `body.rl-sheet-open` | `<body>` | Bottom sheet đang mở (≤960px) — khóa cuộn nền. |
| `[data-rl-view]` | `#real-listen-panel` | `listen \| vocab \| check`. |
| `[data-level]` | `.rl-seg`, `#rl-caption-bar`, `#rl-focus-card` | Mức hiển thị hiệu lực (§2.7). `#real-listen-panel[data-rl-view="check"] #rl-caption-bar` luôn hiển thị như `blind`. |
| `[data-reveal]` | `#rl-segment-list` | Mức toàn cục (tham khảo styling). |
| `[data-status]` | `.rl-seg`, `.rl-timeline-seg` | `new \| learning \| mastered`. |
| `[data-step]` | `#rl-focus-card` | `1..4`. |
| `[data-speaker-color]` | `.rl-seg`, `.rl-speaker-badge`, `.rl-speaker-chip`, `.rl-timeline-seg` | Màu người nói. |
| `[data-category]` | `.rl-token`, `.rl-vocab-card`, `#rl-insp-category`, `.rl-filter-pill` | `colloquial \| filler \| word \| idiom \| grammar`. |
| `.is-active` | `.rl-seg`, `.rl-timeline-seg`, `.rl-clip-pill`, `.soundwave`, `.rl-speed-btn` | Đang chọn. |
| `.is-playing` | `.rl-seg`, `#rl-stage` | Đang phát (video). |
| `.is-paused-at-boundary` | `#rl-stage` | Dừng ở cuối đoạn do autoPause (Space = tiếp đoạn sau). |
| `.is-looping` | `.rl-seg`, `#rl-loop-seg-btn` | Đang lặp đoạn. |
| `.is-peeked` | `.rl-seg` | Đoạn đang được hé cao hơn mức toàn cục. |
| `.is-selected` | `.rl-token` | Từ đang mở trong inspector. |
| `.is-mastered` | `.rl-token`, `.rl-vocab-card`, `#rl-insp-mastered-btn`, `.rl-seg` | Đã thuộc/đã nắm. |
| `.is-recording` | `#rl-rec-toggle-btn`, `#rl-recorder-details` | Đang thu âm. |
| `.is-speaking` | mọi nút 🔊 | Đang đọc TTS. |
| `.is-correct` / `.is-wrong` | `.rl-quiz-option`, `.rl-cloze-choice`, `#rl-check-feedback`, `.rl-cloze-blank` | Chấm điểm. |
| `.is-open` | `#rl-vocab-inspector` | Inspector đang mở. |
| `.is-unpinned` | `#rl-stage-sticky` | Người học bỏ ghim video trên mobile. |
| `.is-custom-source` | `#rl-stage` | Đang dùng nguồn tùy chọn. |
| `.hide-notes` | `#rl-segment-list` | Tắt mẹo nghe. |

### 4.4 Dynamic DOM Contract (render bởi `real-listening.js`, style bởi `real-listening.css`)

**Segment card:**
```html
<article class="rl-seg is-active" id="rl-seg-s03" data-seg-id="s03" data-seg-index="2"
         data-speaker-id="guest" data-speaker-color="vermilion" data-level="blind" data-status="learning"
         aria-current="true">
  <div class="rl-seg-gutter">
    <button type="button" class="rl-seg-play-btn" data-action="play-seg" data-seg-index="2" aria-label="Nghe đoạn 3">▶</button>
    <span class="rl-seg-num">03</span>
    <span class="rl-seg-time">0:12</span>
  </div>
  <div class="rl-seg-body">
    <header class="rl-seg-head">
      <span class="rl-speaker-badge" data-speaker-color="vermilion"><span lang="zh-CN">嘉宾</span> · Khách mời</span>
      <span class="rl-seg-dur">6.4s</span>
      <span class="rl-seg-status-seal" data-status="learning" aria-label="Đang luyện" lang="zh-CN">练</span>
    </header>
    <div class="rl-seg-mask" aria-hidden="true">
      <span class="rl-mask-bar" style="--chars:8"></span><span class="rl-mask-bar" style="--chars:11"></span>
    </div>
    <p class="rl-seg-hanzi" lang="zh-CN"><button type="button" class="rl-token" data-vocab-id="qi-shi" data-category="filler">其实</button>我…</p>
    <p class="rl-seg-pinyin" lang="zh-Latn-pinyin">Qíshí wǒ …</p>
    <p class="rl-seg-vi">Thật ra tôi …</p>
    <p class="rl-seg-literal"><span class="rl-literal-tag">Nghĩa đen</span> …</p>
    <div class="rl-seg-grammar-row"><button type="button" class="rl-token rl-token-grammar-chip" data-vocab-id="yi-jiu" data-category="grammar">Mẫu câu: 一…就…</button></div>
    <p class="rl-seg-note"><span class="rl-note-tag">Mẹo nghe</span> …</p>
  </div>
  <div class="rl-seg-actions">
    <button type="button" class="rl-seg-peek-btn" data-action="peek" data-seg-index="2" aria-label="Hé chữ đoạn 3">Hé chữ</button>
    <button type="button" class="rl-seg-tts-btn match-speak-btn" data-action="tts" data-seg-index="2" aria-label="Đọc chuẩn chậm đoạn 3"><svg aria-hidden="true">…</svg></button>
  </div>
</article>
```
- Khi `data-level="blind"`, các phần tử chữ phải **không thể đọc bởi trình đọc màn hình** lẫn mắt: dùng `display:none` (không chỉ `opacity`), và `.rl-token` bên trong không focus được.
- `.rl-mask-bar`: 1 thanh / cụm tách bởi `，。？！、；：…` ; `--chars` = số ký tự của cụm.

**Timeline block:**
```html
<button type="button" class="rl-timeline-seg" data-seg-index="2" data-status="learning" data-speaker-color="vermilion"
        style="--start:11.1%;--width:5.9%" aria-label="Đoạn 3, 0:12 đến 0:18"></button>
<span id="rl-timeline-playhead" style="--pos:12.4%"></span>
```
Vị trí tuyệt đối trong `#rl-timeline` (`position:relative`): `left: var(--start); width: max(3px, var(--width))`; `%` tính trên `media.durationSec` (hoặc độ dài nguồn tùy chọn).

**Vocab card:** `<article class="rl-vocab-card" data-vocab-id data-category>` chứa `.rl-vocab-hanzi` (`lang="zh-CN"`), `.rl-vocab-pinyin`, `.rl-vocab-hanviet`, `.rl-vocab-meaning`, `.rl-vocab-expl`, nhãn `.rl-cat-tag[data-category]`, `.rl-hsk-tag`, `.rl-register-tag`, nút `.rl-vocab-speak-btn` (`data-action="speak-vocab"`), `.rl-vocab-master-btn` (`data-action="toggle-master"`, `aria-pressed`), các `.rl-jump-seg-btn[data-action="jump-segment"][data-seg-id]`.

**Clip pill:** `<button type="button" class="rl-clip-pill" data-clip-slug aria-current="true|false">` chứa `<img class="rl-clip-thumb">`, `.rl-clip-name` (`lang="zh-CN"`), `.rl-clip-meta` (`Talkshow · 1:48`), `.rl-clip-progress` (`3/12 đoạn`).

**Nhãn tiếng Việt cố định:** category → `colloquial` `Khẩu ngữ`, `filler` `Từ đệm`, `word` `Từ vựng`, `idiom` `Thành ngữ`, `grammar` `Mẫu câu`; register → `spoken` `Khẩu ngữ`, `neutral` `Trung tính`, `written` `Văn viết`, `internet` `Ngôn ngữ mạng`; skill → `gist` `Ý chính`, `detail` `Chi tiết`, `inference` `Suy luận`, `attitude` `Thái độ`, `colloquial` `Khẩu ngữ`; status seal → `learning` `练` (Đang luyện), `mastered` `通` (Đã nắm), `new` không hiện seal.


---

## 5. JS Bridge, YouTube Coexistence, Storage & `serve.js` Contract (`@feature-dev`)

### 5.1 `app.js` ↔ `real-listening.js` Bridge Contract

#### A. Bổ sung vào `window.GocTiengTrungApp` (trong `app.js`, giữ nguyên 100% API cũ của `singing.js`)
| Method | Signature / Behavior |
| --- | --- |
| `isRealListenMode()` | Trả về `appState.currentMode === "real-listen"`. |
| `getRequestedClipSlug()` | Trả về `appState.pendingClipSlug \|\| appState.currentClipSlug \|\| readRouteFromUrl().clip \|\| null`. |
| `getRequestedSegmentId()` | Trả về `appState.pendingSegmentId \|\| readRouteFromUrl().seg \|\| null` (xóa `pendingSegmentId` sau khi tiêu thụ). |
| `setRealListenTabBadge(text)` | Cập nhật `#real-listen-tab-badge` (ẩn khi chuỗi rỗng). |
| `updateRealListenHeader({ titleVi, titleHanzi, titlePinyin, accentColor, clipSlug, updateUrl = false, replaceUrl = false } = {})` | Lưu `appState.currentClipSlug`, `appState.realListenHeaderMeta`; nếu đang ở `real-listen` → gọi `applyRealListenHeader()`, `updateDocumentTitle()`, và `syncUrl(appState.currentSlug, "real-listen", replaceUrl, { clipSlug })` khi `updateUrl`. |
| `loadYouTubeIframeAPI(timeoutMs = 10000)` | Trình nạp YouTube IFrame API dùng chung duy nhất (§5.2). |
| `pauseOtherMedia(activeMode)` | Bảo vệ chống phát chồng tiếng giữa các tab (§5.2). |

#### B. Module API do `real-listening.js` xuất ra: `window.GocTiengTrungRealListen`
Đăng ký stub an toàn ở đầu file (giống `singing.js`), sau đó gán object đầy đủ:
- `onEnter({ clipSlug, segId } = {})`: nạp `datas/real-listening/index.json` (có cache), mở clip (`clipSlug` → `lastClip` trong store → `defaultClip`), chọn `segId` nếu có, khởi tạo hoặc tái sử dụng YouTube player **sau khi `#real-listen-panel` đã bỏ `hidden`**, cập nhật header & badge.
- `onLeave()`: dừng sync timer, `pauseMedia()`, đóng mobile/desktop inspector sheet (gỡ `body.rl-sheet-open`).
- `pauseMedia()`: tạm dừng `ytPlayer` (trong `try/catch`), tạm dừng `#rl-local-video`, dừng `#rl-rec-audio`, hủy timer lặp đoạn, `speechSynthesis.cancel()`, dừng `MediaRecorder` + tắt mọi `MediaStreamTrack` của micro.
- `loadClip(slug, { updateUrl = true, replaceUrl = false, segId = null } = {})`: chuyển sang clip khác trong cùng mode `real-listen`.
- `getState()`: trả về bản sao chỉ-đọc phục vụ kiểm thử (`{ initialized, active, clipSlug, activeSegmentIndex, activeSegmentId, revealLevel, subView, sourceType, isPlaying, ytPlayerState, durationSec, currentTime, loopSegment, autoPause, rate, masteredSegmentCount, masteredVocabCount }`).

#### C. Wiring tối thiểu trong `app.js`
1. **`dom`**: thêm `tabRealListen: document.querySelector("#tab-real-listen")`, `realListenTabBadge: document.querySelector("#real-listen-tab-badge")`, `realListenPanel: document.querySelector("#real-listen-panel")`.
2. **`appState`**: mở rộng `currentMode` thành `"learn" | "listen" | "quiz" | "ask" | "sing" | "real-listen"`; thêm `currentClipSlug: null`, `pendingClipSlug: null`, `pendingSegmentId: null`, `realListenHeaderMeta: null`.
3. **Helper `isStandaloneMode(mode = appState.currentMode)`**: `return mode === "sing" || mode === "real-listen";` — dùng thay cho mọi kiểm tra `appState.currentMode === "sing"` ở:
   - `renderLessonMenu()` (active state + click handler chuyển `targetMode = "learn"` + `dom.lessonMenuSection.hidden = isStandaloneMode()`).
   - `renderHandbookGrid()` (click chọn chủ đề khi đang ở `sing` hoặc `real-listen` → chuyển về `"learn"`).
4. **`readRouteFromUrl()`**: thêm `clip: params.get("clip") || null`, `seg: params.get("seg") || null`, nhận `mode === "real-listen"`.
5. **`syncUrl(slug, mode, replace = false, extra = {})`**:
   - Giữ `mode` khi thuộc `"quiz" | "listen" | "ask" | "sing" | "real-listen"`.
   - Set `song` chỉ khi `mode === "sing"` (khác → `delete("song")`).
   - Set `clip` chỉ khi `mode === "real-listen"` (khác → `delete("clip")`).
   - `delete("seg")` khi cập nhật URL để không dính tham số đoạn cũ.
   - History state: `{ lesson: slug, mode, song: mode === "sing" ? songSlug : null, clip: mode === "real-listen" ? clipSlug : null }`.
6. **`setMode(mode, { updateUrl = true, resetQuiz = false, resetAsk = false, songSlug = null, clipSlug = null, segId = null } = {})`**:
   - Chấp nhận `mode === "real-listen" && dom.realListenPanel ? "real-listen" : ...`.
   - **Thứ tự bắt buộc (trước khi ẩn panel cũ!):**
     1. Nếu `prevMode === "listen" && !isListen`: `stopListeningPlayback({ resetIndex: false })`.
     2. Nếu `prevMode === "sing" && !isSing`: `window.GocTiengTrungSing?.onLeave?.()`.
     3. Nếu `prevMode === "real-listen" && !isRealListen`: `window.GocTiengTrungRealListen?.onLeave?.()`.
     4. Nếu `prevMode !== normalized && speechSupported`: `speechSynthesis.cancel()`.
   - `document.body.classList.toggle("is-sing-mode", isSing);`
   - `document.body.classList.toggle("is-real-listen-mode", isRealListen);`
   - `dom.lessonMenuSection.hidden = isSing || isRealListen || !(appState.catalog?.lessons?.length);`
   - Nếu `(prevMode === "sing" || prevMode === "real-listen") && !isSing && !isRealListen`: gọi `restoreTopicHeader()`.
   - Cập nhật `aria-selected` cho cả 6 tab và `hidden` cho cả 6 panel (`dom.realListenPanel.hidden = !isRealListen`).
   - Nhánh `else if (isRealListen)`:
     - `stopQuizTimer(); stopListeningPlayback({ resetIndex: false });`
     - Lưu `pendingClipSlug` / `pendingSegmentId` nếu truyền vào; gọi `applyRealListenHeader()`.
     - Nếu `updateUrl && appState.currentSlug`: `syncUrl(appState.currentSlug, "real-listen", false, { clipSlug: appState.currentClipSlug || clipSlug })`.
     - Gọi `window.GocTiengTrungRealListen?.onEnter?.({ clipSlug: clipSlug || appState.currentClipSlug || undefined, segId: segId || undefined })`.
   - Nhánh cuối `if (!isSing && !isRealListen && updateUrl && appState.currentSlug)`: `syncUrl(appState.currentSlug, normalized, false, { songSlug: null, clipSlug: null })`.
7. **`applyRealListenHeader(meta)` & `updateDocumentTitle()`**: theo đúng chuỗi ở §2.3 (`topicIndexSeal = "实"`, `accentColor` mặc định `#1F6E58`, `titleHanzi` **không** bọc `《》`).
8. **`selectLesson(...)`**: nhận thêm `clipSlug`, `segId`; khi `appState.currentMode === "real-listen" && mode !== "real-listen"` gọi `onLeave()`; truyền `clipSlug` vào `setMode` và `syncUrl`.
9. **`popstate`**: bổ sung `else if (route.mode === "real-listen" && route.clip && route.clip !== appState.currentClipSlug) { window.GocTiengTrungRealListen?.loadClip?.(route.clip, { updateUrl: false, segId: route.seg }); }`.
10. **`pagehide`**: gọi cả `window.GocTiengTrungSing?.onLeave?.()` lẫn `window.GocTiengTrungRealListen?.onLeave?.()`.
11. **Click `#tab-real-listen`**: `if (appState.currentMode !== "real-listen") setMode("real-listen", { updateUrl: true });`.

---

### 5.2 CRITICAL — Shared YouTube IFrame API Loader & Coexistence (`singing.js` ↔ `real-listening.js`)

Cả `Luyện hát` (`singing.js`) và `Nghe thực chiến` (`real-listening.js`) đều dùng `https://www.youtube.com/iframe_api` và callback toàn cục `window.onYouTubeIframeAPIReady`. Để **tuyệt đối không** ghi đè callback, không nạp trùng `<script>`, không rò rỉ âm thanh khi đổi tab:

#### 1. Shared Singleton Loader trong `app.js` (`window.GocTiengTrungApp.loadYouTubeIframeAPI`)
```js
const YT_API_URL = "https://www.youtube.com/iframe_api";
let ytApiSharedPromise = null;
let ytApiHookInstalled = false;
const ytApiWaiters = [];

function resolveYtWaiters(yt) {
    while (ytApiWaiters.length) {
        const { resolve } = ytApiWaiters.shift();
        resolve(yt);
    }
}

function rejectYtWaiters(err) {
    ytApiSharedPromise = null;
    while (ytApiWaiters.length) {
        const { reject } = ytApiWaiters.shift();
        reject(err);
    }
}

function loadYouTubeIframeAPI(timeoutMs = 10000) {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("Trình duyệt không khả dụng."));
    }
    if (window.YT && typeof window.YT.Player === "function") {
        return Promise.resolve(window.YT);
    }

    if (!ytApiSharedPromise) {
        ytApiSharedPromise = new Promise((resolve, reject) => {
            ytApiWaiters.push({ resolve, reject });

            if (!ytApiHookInstalled) {
                ytApiHookInstalled = true;
                const prev = window.onYouTubeIframeAPIReady;
                window.onYouTubeIframeAPIReady = () => {
                    try {
                        if (typeof prev === "function") prev();
                    } catch { /* ignore external handler error */ }
                    if (window.YT && typeof window.YT.Player === "function") {
                        resolveYtWaiters(window.YT);
                    }
                };
            }

            let script = document.querySelector(`script[src^="${YT_API_URL}"]`);
            if (!script) {
                script = document.createElement("script");
                script.src = YT_API_URL;
                script.async = true;
                script.onerror = () => {
                    script.remove();
                    rejectYtWaiters(new Error("Không tải được script YouTube (kiểm tra kết nối mạng)."));
                };
                document.head.append(script);
            }

            // Safety poll phòng trường hợp YT.Player sẵn sàng đúng giữa lúc gắn hook
            const poll = setInterval(() => {
                if (window.YT && typeof window.YT.Player === "function") {
                    clearInterval(poll);
                    resolveYtWaiters(window.YT);
                } else if (!ytApiSharedPromise) {
                    clearInterval(poll);
                }
            }, 150);
        });
    }

    // Timeout cục bộ theo từng caller — nếu script bị treo mạng, reset shared promise để nút "Thử lại" nạp lại được
    const currentPromise = ytApiSharedPromise;
    return new Promise((resolve, reject) => {
        let settled = false;
        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            if (ytApiSharedPromise === currentPromise && !(window.YT && typeof window.YT.Player === "function")) {
                ytApiSharedPromise = null;
                document.querySelector(`script[src^="${YT_API_URL}"]`)?.remove();
            }
            reject(new Error("Không kết nối được YouTube IFrame API (hết 10 giây)."));
        }, timeoutMs);

        currentPromise.then(
            (yt) => { if (!settled) { settled = true; clearTimeout(timer); resolve(yt); } },
            (err) => { if (!settled) { settled = true; clearTimeout(timer); reject(err); } }
        );
    });
}
```

#### 2. Cập nhật tối thiểu trong `singing.js` (chỉ 2 điểm)
- Trong `loadYouTubeApi()` (khoảng dòng 813): ủy quyền trực tiếp cho `window.GocTiengTrungApp.loadYouTubeIframeAPI(YT_API_TIMEOUT_MS)` nếu tồn tại (giữ nguyên nhánh dự phòng bên dưới).
- Trên `window.GocTiengTrungSing`: bổ sung `pauseMedia()` (tạm dừng `ytPlayer`, `<audio>`, TTS, `MediaRecorder` + dừng sync timer — tương đương phần dừng media của `onLeave()`). Khi chuẩn bị phát nhạc thật trong `singing.js`, gọi `window.GocTiengTrungApp?.pauseOtherMedia?.("sing")`.

#### 3. Cách ly Player & Độc quyền âm thanh (`pauseOtherMedia`)
- **Hai mount target hoàn toàn độc lập:** `singing.js` dùng `#sing-yt-player`, `real-listening.js` dùng `#rl-yt-player`. Hai `YT.Player` có thể cùng tồn tại trong DOM nhưng **tại mọi thời điểm tối đa 1 player được phép phát**.
- **`pauseOtherMedia(activeMode)` trong `app.js`:**
  - Nếu `activeMode !== "listen"`: `stopListeningPlayback({ resetIndex: false })`.
  - Nếu `activeMode !== "sing"`: `(window.GocTiengTrungSing?.pauseMedia || window.GocTiengTrungSing?.onLeave)?.()`.
  - Nếu `activeMode !== "real-listen"`: `(window.GocTiengTrungRealListen?.pauseMedia || window.GocTiengTrungRealListen?.onLeave)?.()`.
- `real-listening.js` gọi `window.GocTiengTrungApp?.pauseOtherMedia?.("real-listen")` mỗi khi bắt đầu phát YouTube, phát `<video>` cục bộ, hoặc nhận sự kiện `onStateChange(PLAYING)` (phòng trường hợp người dùng bấm trực tiếp nút Play bên trong iframe YouTube!).
- **Không khởi tạo `YT.Player` khi panel đang `hidden`:** chỉ gọi `ensureYouTubePlayer()` bên trong `onEnter()` sau khi `dom.realListenPanel.hidden = false`. Khi quay lại tab `real-listen` lần 2, tái sử dụng `state.ytPlayer` nếu còn khỏe (`typeof player.getPlayerState === "function"` và iframe vẫn còn trong `#rl-player-wrap`); nếu đã hỏng hoặc đổi nguồn, gọi `player.destroy()` an toàn rồi tạo lại `<div id="rl-yt-player" class="rl-yt-player">` trước khi khởi tạo mới.
- **Cấu hình `YT.Player` cho `real-listening.js`:**
  ```js
  playerVars: {
      autoplay: 0,
      controls: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
      cc_load_policy: 0, // Tắt phụ đề mặc định YouTube để giữ trải nghiệm Nghe mù
      iv_load_policy: 3, // Ẩn thẻ annotation gây nhiễu
      enablejsapi: 1,
      ...(location.protocol !== "file:" ? { origin: location.origin } : {}),
  }
  ```
- **Auto-Failover khi YouTube báo lỗi (`2`, `5`, `100`, `101`, `150`, `153`):** thử tuần tự `media.fallbackYoutubeIds[]`; chỉ hiện `#rl-yt-error` sau khi mọi ID đều thất bại.

---

### 5.3 Engine Behavior & Edge Cases (`real-listening.js`)

1. **Khởi động nhẹ (Pre-fetch badge):** ngay khi `real-listening.js` chạy, `fetch("datas/real-listening/index.json", { cache: "no-store" })` (im lặng nếu lỗi) để cache catalog và gọi `GocTiengTrungApp.setRealListenTabBadge(String(catalog.clips.length))`. Không tải detail JSON hay YouTube API cho tới khi người học thực sự bấm tab `Nghe thực chiến`.
2. **Quy ước dấu đồng bộ thời gian (`offsetSec` + `userSyncOffsetSec`)** — giống hệt `singing.js` §7.1:
   - `totalOffsetSec = (clip.media.offsetSec || 0) + userSyncOffsetSec`.
   - `playerStart(seg) = Math.max(0, seg.startSec + totalOffsetSec)`.
   - `playerEnd(seg) = Math.max(playerStart(seg) + 0.4, seg.endSec + totalOffsetSec)`.
   - `scriptTime = playerTime - totalOffsetSec` → tìm đoạn thỏa `startSec <= scriptTime < endSec` (nếu nằm ở khoảng lặng giữa đoạn `i` và `i+1`, giữ đoạn `i`).
   - Lưu `userSyncOffsetSec` theo từng clip (bước nhảy `±0.5s`, phạm vi `-15s` đến `+15s`).
3. **Vòng lặp đồng bộ thời gian thực (`120ms` khi đang phát):**
   - Cập nhật `#rl-time-current`, `#rl-time-total`, `--pos` trên `#rl-timeline-playhead`, và `.is-active` trên `#rl-soundwave`.
   - Thứ tự ưu tiên xử lý mốc kết thúc đoạn (`BOUNDARY_EPS = 0.08`):
     1. **Chế độ có giới hạn đích (`boundEndSec` — phát 1 đoạn / lặp đoạn / nghe lại câu quiz / so sánh shadowing):** khi `playerTime >= boundEndSec - BOUNDARY_EPS`:
        - Nếu `loopSegment === true` (và đang ở chế độ luyện đoạn): pause → `setTimeout(600ms)` (gắn `playGen` để hủy sạch nếu người học bấm thao tác khác trong 600ms đó) → `seekTo(boundStartSec, true)` + phát lại.
        - Nếu đang ở chế độ `shadowCompare`: pause → tự phát `#rl-rec-audio` (bản thu giọng người học).
        - Còn lại: pause gọn tại cuối đoạn.
     2. **Phát liên tục + `autoPause === true` (không phải first-pass):** khi `playerTime >= playerEnd(activeSeg) - BOUNDARY_EPS`: pause, gắn `.is-paused-at-boundary` trên `#rl-stage`, đổi `#rl-play-label` thành `"Tiếp đoạn sau"` (nếu chưa phải đoạn cuối), cập nhật `#rl-live-text`. Khi người học bấm `Space` hoặc `#rl-play-btn` lúc đang `.is-paused-at-boundary`, tự nhảy sang `activeSeg + 1` và phát tiếp.
     3. **Phát liên tục (không `autoPause` hoặc first-pass):** cập nhật đoạn active theo `scriptTime`, đồng bộ `#rl-caption-bar`, `#rl-focus-card`, danh sách đoạn và tự cuộn (`block: "nearest"`). Khi hết clip trong `firstPass`: đánh dấu `firstPassDone = true`, lưu store, đổi nhãn `#rl-first-pass-btn`.
4. **Tốc độ phát (`ALLOWED_RATES = [0.75, 0.85, 1, 1.15]`):**
   - Với `<video>` cục bộ: đặt trực tiếp `video.playbackRate = rate`.
   - Với YouTube: gọi `player.setPlaybackRate(rate)`. (YouTube hỗ trợ `0.75` và `1` trên mọi video; một số video chỉ hỗ trợ bước `0.25` — nếu `getAvailablePlaybackRates()` không có `0.85` hoặc `1.15`, vẫn gọi thử `setPlaybackRate(rate)` rồi fallback sang mức gần nhất còn lại mà không báo lỗi.)
   - Với TTS phụ trợ (`🔊`): tạm dừng video/audio đang phát trước, gọi `GocTiengTrungApp.speakChinese(seg.hanzi, triggerBtn, { rate: 0.8 })` để luôn chậm & rõ thanh điệu hơn lời nói nhanh.
5. **Tự động nạp nguồn tùy chọn (Custom YouTube + Local Media + SRT/VTT):**
   - **YouTube URL parser:** nhận `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/embed/ID`, `youtube.com/shorts/ID`, `music.youtube.com/watch?v=ID`, hoặc chuỗi ID 11 ký tự (`^[A-Za-z0-9_-]{11}$`). Nạp qua `loadVideoById(id)` (hoặc `cueVideoById`), gắn `.is-custom-source` lên `#rl-stage`, hiện `#rl-yt-custom-reset-btn`.
   - **Tệp cục bộ (`#rl-local-file`):** tạo `URL.createObjectURL(file)` (thu hồi URL cũ khi đổi/gỡ/đổi clip/leave), tạm dừng và ẩn `#rl-yt-player`, hiện `#rl-local-video`. Nếu file là audio (`type.startsWith("audio/")` hoặc `.mp3/.m4a/.wav/.ogg`) → gắn `.is-audio-only` + bỏ `hidden` ở `#rl-audio-poster`.
   - **Bộ phân tích SRT / VTT (`#rl-sub-file`):** bỏ BOM, bỏ header `WEBVTT` / `NOTE` / `STYLE`, tách cue theo mốc `(\d{1,2}:)?\d{2}:\d{2}[.,]\d{3}\s*-->\s*(\d{1,2}:)?\d{2}:\d{2}[.,]\d{3}`, loại thẻ `<[^>]+>`, sinh mảng `segments[]` tạm (`speakerId: "custom"`, `tokens: []`, `listeningNoteVi: "Phụ đề nạp từ tệp cục bộ."`), giữ bản gốc `clip` để nút `Về clip gốc` / `Gỡ tệp` khôi phục nguyên vẹn.
6. **Chép chính tả (LCS Diff) & Chuẩn hóa tìm kiếm:**
   - Chuẩn hóa chính tả: chuyển full-width → half-width, bỏ toàn bộ khoảng trắng và dấu câu (`[\s\p{P}\p{S}]` với cờ `u`), so sánh ký tự theo **LCS (Longest Common Subsequence)** → điểm `% = Math.round(100 * lcsLen / Math.max(target.length, input.length, 1))`; sinh mảng diff (`ok` / `miss` / `extra`).
   - Tìm kiếm từ vựng: chuẩn hóa `normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase()` so khớp cả Hán tự, Pinyin không dấu, Hán Việt không dấu, và nghĩa Việt.

---

### 5.4 LocalStorage Schema (`gocTiengTrung.realListening.v1`)

Tách biệt hoàn toàn khỏi `gocTiengTrung.progress.v1` và `gocTiengTrung.singing.v1`. Mọi thao tác đọc/ghi bọc `try/catch` để không lỗi ở chế độ ẩn danh / đầy bộ nhớ.

```json
{
  "version": 1,
  "lastClip": "example-clip-slug",
  "prefs": {
    "revealLevel": "blind",
    "showNotes": true,
    "autoPause": true,
    "autoScroll": true,
    "autoAdvance": true,
    "rate": 1,
    "shadowMode": "after",
    "heroCollapsed": false,
    "stagePinned": true
  },
  "clips": {
    "example-clip-slug": {
      "firstPassDone": false,
      "lastSegmentId": "s01",
      "syncOffsetSec": 0,
      "masteredVocabIds": [],
      "segments": {
        "s01": {
          "status": "learning",
          "step": 2,
          "rating": 2,
          "peeks": 1,
          "dictationBestPct": null
        }
      },
      "check": {
        "quizBestAccuracy": null,
        "quizAttempts": 0,
        "clozeBestAccuracy": null,
        "dictationBestAccuracy": null
      }
    }
  }
}
```

---

### 5.5 `serve.js` Route & MIME Whitelist Additions

Giữ nguyên cơ chế chống path traversal (`fileName === "." || fileName === ".." || fileName.includes("..")` và `absoluteFile !== rootDir && !absoluteFile.startsWith(rootDir + sep)`). Bổ sung:

1. **Trong `pages` Map:**
   - `["/real-listening.css", "real-listening.css"]`
   - `["/real-listening.js", "real-listening.js"]`
   - `["/datas/real-listening/index.json", "datas/real-listening/index.json"]`
2. **Trong `contentTypes`:**
   - `".mp4": "video/mp4"`
   - `".webm": "video/webm"`
   - `".srt": "text/plain; charset=utf-8"`
   - `".vtt": "text/vtt; charset=utf-8"`
3. **4 regex pattern an toàn** (dùng lại `safeSegment` và `safeFile` sẵn có):
   - Detail JSON: `^/datas/real-listening/(${safeSegment})\.json$` → `datas/real-listening/${m[1]}.json`
   - Thumbnail/artwork: `^/datas/real-listening/images/(${safeFile}\.(?:svg|png|jpg|jpeg|webp))$` → `datas/real-listening/images/${fileName}`
   - Optional local media: `^/datas/real-listening/audio/(${safeFile}\.(?:mp3|m4a|wav|ogg|mp4|webm))$` → `datas/real-listening/audio/${fileName}`
   - Optional subtitles: `^/datas/real-listening/subtitles/(${safeFile}\.(?:srt|vtt))$` → `datas/real-listening/subtitles/${fileName}`

---

## 6. Responsive, Accessibility & QA Acceptance Checklist (`@ui-builder`, `@feature-dev`, `@verifier`)

1. **6-Tab `#mode-switcher` & Zero Regression:**
   - Desktop `1440×900`, Laptop `1024×768`, Tablet `768×1024`, Mobile `390×844`: 0 tràn ngang (`document.documentElement.scrollWidth <= window.innerWidth`), nhãn `Nghe thực chiến` rõ ràng không bị cắt, lưới 2×3 đều nhau ở `≤ 600px` (không còn khoảng trống lẻ do `#tab-sing` cũ).
   - 5 tab cũ (`Học hình ảnh`, `Luyện nghe`, `Ghép cặp`, `这是什么？`, `Luyện hát`) hoạt động y nguyên không hồi quy.
2. **Real YouTube Playback & Coexistence:**
   - Vào `Nghe thực chiến`: video thật đạt `YT.PlayerState.PLAYING (1)`, **0** lỗi Error `101`/`150`/`153`, thời lượng thật `60–150s`, bấm từng đoạn nhảy và phát đúng mốc, không có overlay che lên iframe.
   - Đổi `Nghe thực chiến` → `Luyện hát` → `Nghe thực chiến`: **cả hai** trình phát YouTube đều phát sạch, player cũ luôn tạm dừng ngay khi rời tab, không trùng `<script src="...iframe_api">`, 0 console/page/HTTP error.
3. **Pedagogy & Interactive Flows:**
   - Mặc định mở ở `Nghe mù` (thanh mực hiện, Hán tự/Pinyin/Việt ẩn thực sự). Chuyển 4 mức phụ đề + nút `Hé chữ` / `Hé pinyin` / `Hé nghĩa` / `Ẩn lại` hoạt động chính xác cho cả danh sách đoạn lẫn `#rl-caption-bar`.
   - Vòng lặp 4 bước, tự đánh giá, lặp đoạn (`Lặp đoạn đang nghe`), lùi `-3s`, tốc độ `0.75x/0.85x/1x/1.15x`, tự dừng cuối đoạn, sync offset `±0.5s`, TTS phụ trợ `🔊`, và Shadowing fallback hoạt động trơn tru.
   - Bấm từ gạch chân → mở Inspector (thẻ nổi desktop / bottom sheet có nền mờ & phím `Esc` đóng trên mobile), nút `Đã thuộc` lưu bền qua reload (`gocTiengTrung.realListening.v1`).
   - Tab `Khẩu ngữ & Từ vựng`: tìm không dấu, lọc category/đoạn/HSK/chưa thuộc, nút `▶ Đoạn X` nhảy thẳng về phát đoạn đó.
   - Tab `Kiểm tra nghe hiểu`: đủ 3 hình thức (`Hiểu nội dung`, `Điền từ khẩu ngữ`, `Chép chính tả`), caption bar ép `blind` trong lúc làm, nút `Nghe lại đoạn liên quan` phát đúng đoạn, màn tổng kết hiện ấn triện + câu sai + CTA nghe lại clip.
4. **Security & Static Integrity:**
   - `node --check` sạch trên `serve.js`, `app.js`, `singing.js`, `real-listening.js`.
   - `serve.js` trả `200` cho các route hợp lệ và `404` cho đường dẫn vượt cấp (`..`, `%2e%2e`).
   - Tôn trọng `@media (prefers-reduced-motion: reduce)` và chuẩn ARIA (`role="tab"`, `role="radiogroup"`, `aria-pressed`, `aria-live="polite"`, `lang="zh-CN"`).
