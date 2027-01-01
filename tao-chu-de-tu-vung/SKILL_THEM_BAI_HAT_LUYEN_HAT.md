---
name: them-bai-hat-luyen-hat
description: Quy trình chuẩn end-to-end để thêm một bài hát tiếng Trung mới vào chế độ Luyện hát (datas/songs/) của dự án Góc tiếng Trung — bao gồm xác minh tên bài & lời chuẩn Giản thể, kiểm chứng video YouTube nhúng được cho cả Nhạc gốc và Beat/Karaoke (tránh Error 101/150/153), đồng bộ mốc thời gian LRC thật, biên soạn JSON lời + từ vựng + giải thích sâu, vẽ bìa SVG 320×320 phong cách ấn triện, kiểm thử tự động + trình duyệt và push Git. Dùng khi người dùng yêu cầu thêm bài hát mới vào mục Luyện hát.
---

# Thêm Bài Hát Mới Vào Chế Độ Luyện Hát Tiếng Trung

Lấy thư mục chứa `index.html`, `app.js`, `singing.js` và `serve.js` làm thư mục gốc dự án (mặc định `D:\Desktop\study\tu_vung_tieng_trung`). Tham chiếu bài mẫu hoàn chỉnh tại `datas/songs/index.json`, `datas/songs/hai-yu-ni.json` và `datas/songs/images/hai-yu-ni.svg` trước khi tạo bài mới.

## Phạm vi tệp được phép tạo / cập nhật

Khi thêm một bài hát mới, **chỉ thao tác trên các tệp dữ liệu sau** (không sửa `index.html`, `style.css`, `singing.css`, `app.js`, `singing.js` hay `serve.js` trừ khi người dùng yêu cầu nâng cấp tính năng):

1. `datas/songs/<slug>.json` — tệp dữ liệu chi tiết của bài hát mới (UTF-8, **không BOM**).
2. `datas/songs/images/<slug>.svg` — ảnh bìa SVG `320×320` phong cách *"Sổ tay ấn triện hiện đại"*.
3. `datas/songs/index.json` — thêm mục bài hát mới vào mảng `songs[]` (giữ nguyên các bài đã có; chỉ đổi `defaultSong` khi người dùng yêu cầu).
4. *(Tùy chọn nếu tự host âm thanh/LRC hợp pháp)* `datas/songs/audio/<file>.(mp3|m4a|wav|ogg)` và `datas/songs/lrc/<file>.lrc` — hai route này đã được mở sẵn trong `serve.js`.

> **Quy tắc đặt `<slug>` bắt buộc (theo `serve.js`):** chỉ dùng chữ thường không dấu, số, gạch ngang `-` hoặc gạch dưới `_`, khớp biểu thức `^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$` (ví dụ: `hai-yu-ni`, `qi-li-xiang`, `ye-qu`). Kiểm tra `datas/songs/index.json` để không trùng `slug` đã có.

## Đầu vào & Điều kiện kích hoạt

- Người dùng có thể cung cấp:
  - Tên bài hát (chữ Hán, Pinyin hoặc tên Việt) + tên ca sĩ; **hoặc**
  - Một link YouTube cụ thể; **hoặc**
  - Yêu cầu agent tự đề xuất 1 ca khúc Hoa ngữ dễ học theo trình độ (ví dụ HSK 3–5, ballad chậm dễ bắt nhịp).
- Nếu bài hát có nhiều bản phối/cover chênh lệch lớn về cấu trúc đoạn hoặc tốc độ, ưu tiên **bản phổ biến nhất đúng nguyên tác**, hoặc hỏi nhanh người dùng xác nhận bản muốn học.

---

## Quy trình thực hiện 8 bước (SOP)

### Bước 1 — Xác minh chính xác thông tin bài hát & lời Giản thể chuẩn

1. **Xác minh tên bài gốc & lỗi nhớ nhầm phổ biến:**
   - Kiểm tra chính tả chữ Hán Giản thể gốc (ví dụ thực tế: người Việt hay nhớ nhầm `海岛你` thay vì tên gốc chính xác **`海屿你`** — *Hǎi Yǔ Nǐ*, chơi chữ đồng âm `屿`/`与`).
   - Nếu tên bài có biến thể hoặc tên dễ nhầm, điền đầy đủ vào `aliases[]` và viết callout giải thích trong `aliasNote` (`mistakenTitle`, `titleVi`, `bodyVi`). Nếu không có tên dễ nhầm, đặt `"aliasNote": null`.
2. **Thu thập siêu dữ liệu chính xác:**
   - `artist`, `credits` (`lyricist`, `composer`, `arranger`, `producer`), `year`, `genre`, `bpm`, `level` (vd `"HSK 3–5"`), `mood`.
3. **Chốt bản lời tiếng Trung Giản thể khớp 100% với bản thu âm sẽ nhúng:**
   - Tuyệt đối không tự bịa lời hoặc chép thiếu đoạn lặp (Verse / Pre-Chorus / Chorus / Bridge / Final Chorus).
   - So sánh bản lời trên video YouTube sẽ nhúng với bản LRC chuẩn để khớp từng câu (lưu ý các câu lược chữ ở lần hát thứ 2, như `就像开败的花` ở lần 1 thành `开败的花` ở lần 2).
   - Nếu bản lời chính thức trên nhạc nền có chữ viết theo thói quen ca khúc khác chính tả văn viết chuẩn (ví dụ `带上` thay vì `戴上`, `拼了命的` thay vì `拼了命地`), **giữ nguyên đúng bản hát** trong `hanzi` và giải thích rõ trong `singingTip` / `explanationVi`.

---

### Bước 2 — Tìm kiếm & kiểm chứng YouTube Embed cho CẢ Nhạc gốc và Beat/Karaoke

> **Cảnh báo bắt buộc (bài học thực tế từ 《海屿你》):**
> - Rất nhiều MV chính thức / kênh phân phối hãng đĩa bật khóa **Content-ID tắt nhúng ngoài YouTube** → sẽ văng **Error 101 / 150** trong trình phát của ứng dụng dù mở trực tiếp trên YouTube vẫn xem bình thường và endpoint `/oembed` vẫn trả HTTP `200`!
> - Endpoint `https://www.youtube.com/embed/<ID>` nếu gọi **thiếu header `Referer`** sẽ trả **Error 153 (`Lỗi cấu hình trình phát video`)** → **BẮT BUỘC** truyền header `Referer` khi kiểm chứng.

1. Tìm ít nhất **2 nhóm video** cho mỗi bài hát:
   - **Track 1 (`kind: "original"`, `id: "original-yt"`):** Nhạc gốc có giọng ca sĩ hát (ưu tiên bản âm thanh sạch, không chèn quảng cáo/intro thừa, không nói chuyện đầu video; có thể chọn video lyric/Vietsub uy tín nếu MV gốc khóa embed).
   - **Track 2 (`kind: "karaoke"`, `id: "karaoke-yt"`):** Beat / Karaoke không lời (`伴奏` / `Instrumental` / `Karaoke`), ưu tiên **cùng tempo và cùng thời lượng** với bản gốc để đồng bộ mượt với cùng bộ mốc LRC (hoặc đo rõ `offsetSec` nếu intro dài/ngắn hơn).
   - Chuẩn bị thêm `1–2` ID dự phòng cho `fallbackYoutubeIds[]` (cũng phải kiểm chứng embed OK!).
2. **Chạy lệnh Node kiểm chứng trực tiếp `/embed/<ID>`** (dùng cú pháp `@' ... '@ | node` trên PowerShell để không bị nuốt dấu ngoặc kép):

```powershell
@'
(async () => {
  const candidateIds = ["VIDEO_ID_GOC", "VIDEO_ID_KARAOKE", "VIDEO_ID_FALLBACK"];
  for (const id of candidateIds) {
    const res = await fetch(`https://www.youtube.com/embed/${id}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Referer": "https://nengoilahoang.github.io/"
      }
    });
    const html = await res.text();
    const unescaped = html.replace(/\\"/g, '"');
    const status = unescaped.match(/"previewPlayabilityStatus":\{"status":"([^"]+)"/)?.[1] || null;
    const playableInEmbed = /"previewPlayabilityStatus":\{[^}]*"playableInEmbed":true/.test(unescaped);
    const durationSec = Number(unescaped.match(/"videoDurationSeconds":"(\d+)"/)?.[1] || 0);
    const oembed = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    console.log({ id, status, playableInEmbed, durationSec, title: oembed?.title, author: oembed?.author_name });
  }
})();
'@ | node
```

3. **Tiêu chuẩn đạt (bắt buộc 100%):**
   - `status === "OK"` **VÀ** `playableInEmbed === true`.
   - `durationSec > 0` và khớp đúng bản đầy đủ (không phải clip cắt 30s/Shorts hay bản speed-up/slowed).
   - Loại bỏ thẳng mọi ID có `status !== "OK"`, `playableInEmbed !== true`, hoặc bản thu lệch tông/lệch tốc độ.

---

### Bước 3 — Đối chiếu mốc thời gian LRC thật (`startSec`/`endSec`) & quy ước dấu `offsetSec`

1. **Lấy mốc thời gian LRC thật** từ nguồn lời đồng bộ (LRCLIB `https://lrclib.net/api/search?q=...`, NetEase/QQ Music LRC, hoặc phụ đề video thật) khớp với đúng thời lượng `durationSec` của track `original-yt`.
   - **Tuyệt đối không ước lượng mò** kiểu chia đều 4 giây/câu nếu có thể tra được LRC thật — sẽ làm hỏng trải nghiệm bấm câu nhảy nhạc và lặp A–B.
   - Chuyển từng dòng `[mm:ss.xx]` sang số giây thập phân làm tròn 2 chữ số (`startSec`), và đặt `endSec` bằng `startSec` của câu kế tiếp (hoặc thời điểm dứt tiếng hát trước đoạn nhạc dạo/outro).
   - Đảm bảo dãy mốc **tăng dần đơn điệu**: `0 <= startSec < endSec <= next.startSec` và câu cuối không vượt quá `durationSec`.
2. **Quy ước dấu `offsetSec` chính xác trong `singing.js` (BẮT BUỘC tuân thủ):**
   - Công thức động cơ `singing.js`:
     - `totalOffsetSec = (activeTrack.offsetSec || 0) + userSyncOffsetSec`
     - Khi tua nhạc tới câu `i`: `playerStart = Math.max(0, line.startSec + totalOffsetSec)`
     - Khi tô sáng câu đang hát từ thời gian player: `lyricTime = playerTime - totalOffsetSec`
   - **Cách tính dấu trực quan:**
     - Nếu video YouTube của track đó có đoạn dạo đầu **dài hơn** bộ mốc LRC `2.5` giây (ca sĩ vào câu 1 muộn hơn `2.5s`) → đặt `"offsetSec": 2.5`.
     - Nếu video YouTube cắt bớt intro **ngắn hơn** LRC `1.5` giây (ca sĩ vào sớm hơn `1.5s`) → đặt `"offsetSec": -1.5`.
     - Nếu khớp ngay từ đầu → đặt `"offsetSec": 0`.
   - Nếu `karaoke-yt` cùng bản phối nhưng lệch độ dài intro so với `original-yt`, chỉnh riêng `offsetSec` trên track `karaoke-yt` để chuyển qua lại giữa Nhạc gốc ↔ Beat/Karaoke vẫn khớp từng câu!

---

### Bước 4 — Soạn tệp `datas/songs/<slug>.json` và cập nhật `datas/songs/index.json`

Ghi tệp JSON hợp lệ, mã hóa **UTF-8 không BOM** (`2` khoảng trắng thụt lề), tuân thủ chính xác các tên trường mà `singing.js` đọc trực tiếp:

#### 4.1 Schema `datas/songs/<slug>.json`

```json
{
  "slug": "ten-bai-hat",
  "title": "Tên Hán Việt / Tên Việt",
  "titleHanzi": "中文歌名",
  "titlePinyin": "Zhōngwén Gēmíng",
  "titleMeaningVi": "Giải nghĩa ngắn gọn tên bài hát",
  "artist": "Ca sĩ trình bày",
  "credits": {
    "lyricist": "Tác giả lời",
    "composer": "Tác giả nhạc",
    "arranger": "Phối khí",
    "producer": "Sản xuất"
  },
  "year": 2022,
  "genre": "C-Pop Ballad",
  "bpm": 75,
  "durationSec": 296,
  "level": "HSK 3–5",
  "mood": "Da diết · Tiếc nuối",
  "accentColor": "#1E4E68",
  "cover": "ten-bai-hat.svg",
  "media": {
    "defaultTrackId": "original-yt",
    "allowCustomYoutube": true,
    "tracks": [
      {
        "id": "original-yt",
        "kind": "original",
        "label": "Nhạc gốc (Ca sĩ hát · Tên ca sĩ)",
        "shortLabel": "Nhạc gốc",
        "sourceType": "youtube",
        "youtubeId": "11_CHAR_ID1",
        "fallbackYoutubeIds": ["11_CHAR_FB1"],
        "durationSec": 296,
        "offsetSec": 0
      },
      {
        "id": "karaoke-yt",
        "kind": "karaoke",
        "label": "Beat / Karaoke (Không lời · 伴奏)",
        "shortLabel": "Beat / Karaoke",
        "sourceType": "youtube",
        "youtubeId": "11_CHAR_ID2",
        "fallbackYoutubeIds": ["11_CHAR_FB2"],
        "durationSec": 296,
        "offsetSec": 0
      }
    ]
  },
  "aliases": ["Tên biến thể hoặc dễ nhớ nhầm"],
  "aliasNote": {
    "mistakenTitle": "Tên dễ nhầm",
    "titleVi": "Mẹo phân biệt tên bài",
    "bodyVi": "Giải thích ngắn gọn giúp người học nhớ đúng chữ Hán."
  },
  "summaryVi": "Tóm tắt nội dung cảm xúc và giá trị học tiếng Trung của ca khúc (2–3 câu).",
  "singingGuideVi": [
    "Mẹo phát âm / biến điệu thanh 3, 一/不 hoặc âm đa âm xuyên suốt bài.",
    "Mẹo lấy hơi ở vị trí dấu «/» trong các câu dài."
  ],
  "referenceLinks": [
    {
      "label": "Mở bản gốc trên YouTube",
      "url": "https://www.youtube.com/watch?v=11_CHAR_ID1",
      "kind": "youtube"
    },
    {
      "label": "Mở Beat / Karaoke trên YouTube",
      "url": "https://www.youtube.com/watch?v=11_CHAR_ID2",
      "kind": "search"
    }
  ],
  "sections": [
    {
      "id": "verse-1",
      "type": "verse",
      "label": "Verse 1",
      "labelVi": "Khổ 1 · Mở đầu",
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
      "literalVi": "Từ trước tới nay không chủ động phô bày sự yếu đuối",
      "phrasing": "从不 / 主动示弱",
      "singingTip": "«不» đứng trước thanh 3 «zhǔ» giữ nguyên thanh 4 (bù); uốn lưỡi rõ «zhǔ» và «shìruò».",
      "startSec": 13.4,
      "endSec": 17.75,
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
      "meaningVi": "Tỏ ra yếu thế, chịu thua, hạ mình trước",
      "category": "word",
      "pos": "Động từ",
      "hsk": "HSK 6",
      "explanationVi": "Ghép từ «示» (bày tỏ) và «弱» (yếu đuối). Dùng trong ngữ cảnh tình cảm hoặc cạnh tranh diễn tả việc không chịu xuống nước trước.",
      "toneNoteVi": "Hai thanh 4 liên tiếp (shì-ruò), cả hai đều uốn lưỡi «sh» và «r».",
      "example": {
        "hanzi": "面对这么大的压力，她也没有轻易示弱。",
        "pinyin": "Miànduì zhème dà de yālì, tā yě méiyǒu qīngyì shìruò.",
        "meaningVi": "Đối mặt với áp lực lớn như vậy, cô ấy cũng không dễ dàng chịu khuất phục."
      },
      "lineIds": ["l01"],
      "clozeEligible": true
    }
  ]
}
```

#### 4.2 Lưu ý bắt buộc về từng trường dữ liệu

- **`titleHanzi`:** Chỉ ghi tên chữ Hán Giản thể **không kèm dấu `《》`** (vì `singing.js` tự bọc `《...》`).
- **`sections[].type`:** Chỉ dùng 1 trong 6 giá trị chuẩn: `"intro" | "verse" | "pre-chorus" | "chorus" | "bridge" | "outro"`.
- **`lines[]`:**
  - `id` duy nhất dạng `"l01"`, `"l02"`, …; `sectionId` phải tồn tại trong `sections[].id`.
  - Tên trường mẹo hát là **`singingTip`** (KHÔNG viết `singingTipVi` — `singing.js` đọc đúng `line.singingTip` và `line.phrasing`).
  - `phrasing`: dùng dấu `/` đánh dấu chỗ ngắt hơi tự nhiên cho câu dài.
  - `singingTip`: viết cụ thể cho người Việt — chỉ rõ biến điệu thanh 3 (`3+3 → 2+3`), biến điệu `一`/`不`, âm uốn lưỡi `zh/ch/sh/r`, âm bật hơi `p/t/k/q/c/ch`, chữ đa âm (`着` `zhe/zhuó`, `没` `mò/méi`, `长` `cháng/zhǎng`...).
  - **`tokens[]`:**
    - **Luật chuỗi con chính xác:** `line.hanzi.includes(token.text)` phải đúng `100%`.
    - **Không chồng lấn:** Không để 2 token chiếm trùng ký tự trên cùng một câu.
    - **Từ lặp trong cùng câu:** Có thể ghi `"occurrence": 0` (chỉ số bắt đầu từ `0`) để đánh dấu đúng lần xuất hiện mong muốn.
  - **`grammarIds[]`:** Dùng cho cấu trúc ngữ pháp ngắt quãng có dấu `…` (ví dụ `对于…而…`, `快要把…吞没`, `连着…也…`) — UI sẽ hiển thị chip `Cấu trúc: ...` bấm tra được ngay dưới dòng hát.
- **`vocab[]`:**
  - Bao phủ toàn diện từ đáng học trong bài (thường `30–60` mục cho 1 bài hát đầy đủ), phân bổ đều 4 nhóm `category`:
    - `"word"` (từ vựng lõi), `"idiom"` (thành ngữ / cụm 4 chữ), `"grammar"` (cấu trúc câu / liên từ), `"poetic"` (hình ảnh thơ / cụm cố định giàu biểu cảm).
  - `hsk`: bắt buộc thuộc tập `"HSK 1" | "HSK 2" | "HSK 3" | "HSK 4" | "HSK 5" | "HSK 6" | "Ngoài HSK"` để khớp bộ lọc HSK trong `singing.js`.
  - Đủ `hanViet`, `meaningVi`, `explanationVi` (kèm mẹo nhớ / sắc thái / ngữ cảnh trong bài), `toneNoteVi`, câu `example` đời sống tự nhiên (khác lời bài hát), và `lineIds[]` liệt kê **tất cả** câu chứa từ đó.
  - `clozeEligible`: đặt `true` cho từ/cụm xuất hiện nguyên vẹn trong lời bài hát (đảm bảo ít nhất `10` mục `clozeEligible: true`, trong đó có tối thiểu `4` mục trong đoạn `chorus` để chế độ *Luyện điền lời → Điệp khúc* hoạt động tốt); đặt `false` với cấu trúc có dấu `…` hoặc từ đơn quá mơ hồ/trợ từ 1 chữ khó đoán.

#### 4.3 Cập nhật danh mục `datas/songs/index.json`

Thêm một phần tử mới vào mảng `songs[]`:

```json
{
  "slug": "ten-bai-hat",
  "title": "Tên Hán Việt / Tên Việt",
  "titleHanzi": "中文歌名",
  "titlePinyin": "Zhōngwén Gēmíng",
  "artist": "Ca sĩ trình bày",
  "year": 2022,
  "level": "HSK 3–5",
  "bpm": 75,
  "mood": "C-Pop Ballad · Da diết, tiếc nuối",
  "cover": "ten-bai-hat.svg",
  "accentColor": "#1E4E68",
  "lineCount": 48,
  "vocabCount": 58,
  "file": "datas/songs/ten-bai-hat.json",
  "aliases": ["Tên biến thể"]
}
```

> Đảm bảo `lineCount === song.lines.length`, `vocabCount === song.vocab.length`, `cover` trùng tên tệp SVG trong `datas/songs/images/`, và `accentColor` đồng bộ với `<slug>.json`.

---

### Bước 5 — Vẽ ảnh bìa SVG `320×320` phong cách "Sổ tay ấn triện hiện đại"

Tạo `datas/songs/images/<slug>.svg` tham chiếu cấu trúc của `datas/songs/images/hai-yu-ni.svg`:

- Bắt buộc `xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320" role="img" aria-labelledby="title desc"`, kèm thẻ `<title>` và `<desc>` tiếng Việt.
- **Khung bìa chuẩn đồng bộ toàn app:**
  - Viền giấy tuyên ngoài: `<rect width="320" height="320" rx="22" fill="#F6F0E4"/>` + đường viền mảnh `#DFD2BC`.
  - Khung tranh bên trong (`clipPath` `x="12" y="12" width="296" height="296" rx="16"`) + viền mảnh `#C9B89B`.
  - 4 góc bo kiểu sổ tay cổ điển (`#C73E2B` phía trên, `#F6F0E4` phía dưới).
- **Bảng màu hài hòa hệ thống ấn triện:** Giấy tuyên `#F6F0E4`, Đỏ son `#C73E2B`, Lam sứ `#1E4E68`, Xanh ngọc `#1F6E58`, Hổ phách `#C9872B`, Mực tàu `#1F1A17`.
- **Chi tiết riêng của bài hát:**
  - Vẽ cảnh thủy mặc tối giản lấy cảm hứng trực tiếp từ hình ảnh biểu tượng trong lời bài hát (tránh rối chi tiết nhỏ vì ảnh hiển thị cả ở kích thước lớn `140×140px` lẫn thumbnail `32×32px`).
  - Con dấu ấn triện đỏ góc trên phải (`rotate(-3)`) khắc `2` chữ Hán biểu trưng của tên bài (`font-family="'Noto Serif SC','Songti SC','STSong','SimSun',serif"`).
  - Nhãn tên bài gọn góc dưới trái (`《中文歌名》`).
- Không dùng liên kết ảnh ngoài (`http://...`) hay `<script>` bên trong SVG.

---

### Bước 6 — Chạy script Node kiểm tra toàn vẹn tự động

Chạy lệnh sau tại thư mục gốc dự án (thay `SLUG` bằng `slug` bài hát mới) và **chỉ tiếp tục khi đạt 0 lỗi**:

```powershell
@'
const fs = require("node:fs");
const path = require("node:path");

const slug = process.argv[2];
if (!slug) throw new Error("Truyền slug bài hát: node - <slug>");

const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };
const readNoBom = (p) => {
  const buf = fs.readFileSync(p);
  check(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `${p} có UTF-8 BOM!`);
  return buf.toString("utf8");
};

const safeSlugRe = /^[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/i;
check(safeSlugRe.test(slug), `Slug không khớp whitelist serve.js: ${slug}`);

const indexPath = path.join("datas", "songs", "index.json");
const songPath = path.join("datas", "songs", `${slug}.json`);
const index = JSON.parse(readNoBom(indexPath));
const song = JSON.parse(readNoBom(songPath));

const entry = (index.songs || []).find((s) => s.slug === slug);
check(Boolean(entry), `Không tìm thấy slug "${slug}" trong datas/songs/index.json`);
check(song.slug === slug, `song.slug (${song.slug}) != ${slug}`);
check(!String(song.titleHanzi || "").includes("《"), "titleHanzi không được chứa dấu 《》");

if (entry) {
  check(entry.lineCount === song.lines.length, `index.lineCount (${entry.lineCount}) != lines.length (${song.lines.length})`);
  check(entry.vocabCount === song.vocab.length, `index.vocabCount (${entry.vocabCount}) != vocab.length (${song.vocab.length})`);
  check(entry.file === `datas/songs/${slug}.json`, `entry.file sai: ${entry.file}`);
  check(entry.cover === song.cover, `cover không khớp giữa index.json và ${slug}.json`);
}

const coverPath = path.join("datas", "songs", "images", song.cover || "");
check(fs.existsSync(coverPath), `Thiếu ảnh bìa SVG: ${coverPath}`);
if (fs.existsSync(coverPath)) {
  const svg = readNoBom(coverPath);
  check(svg.includes('viewBox="0 0 320 320"'), "SVG bìa thiếu viewBox=\"0 0 320 320\"");
  check(!/<script\b/i.test(svg), "SVG chứa thẻ <script> không hợp lệ");
}

const validSectionTypes = new Set(["intro", "verse", "pre-chorus", "chorus", "bridge", "outro"]);
const sectionIds = new Set();
for (const sec of song.sections || []) {
  check(sec.id && !sectionIds.has(sec.id), `section.id trùng hoặc rỗng: ${sec.id}`);
  check(validSectionTypes.has(sec.type), `section.type không hợp lệ: ${sec.type}`);
  sectionIds.add(sec.id);
}

const validCats = new Set(["word", "idiom", "grammar", "poetic"]);
const validHsk = new Set(["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "Ngoài HSK"]);
const vocabIds = new Set();
for (const v of song.vocab || []) {
  check(v.id && !vocabIds.has(v.id), `vocab.id trùng hoặc rỗng: ${v.id}`);
  check(validCats.has(v.category), `vocab.category sai (${v.id}): ${v.category}`);
  check(validHsk.has(v.hsk), `vocab.hsk sai (${v.id}): ${v.hsk}`);
  check(Boolean(v.hanzi && v.pinyin && v.hanViet && v.meaningVi && v.explanationVi), `vocab thiếu trường cốt lõi: ${v.id}`);
  check(Boolean(v.example?.hanzi && v.example?.pinyin && v.example?.meaningVi), `vocab thiếu ví dụ đời sống: ${v.id}`);
  check(Array.isArray(v.lineIds) && v.lineIds.length > 0, `vocab.lineIds rỗng: ${v.id}`);
  vocabIds.add(v.id);
}

const lineIds = new Set();
let prevStart = -1;
let clozeCount = 0;
const chorusTypes = new Set((song.sections || []).filter((s) => s.type === "chorus").map((s) => s.id));
let chorusClozeCount = 0;

for (const line of song.lines || []) {
  check(line.id && !lineIds.has(line.id), `line.id trùng hoặc rỗng: ${line.id}`);
  check(sectionIds.has(line.sectionId), `line ${line.id} trỏ sectionId không tồn tại: ${line.sectionId}`);
  check(Boolean(line.hanzi && line.pinyin && line.meaningVi), `line ${line.id} thiếu hanzi/pinyin/meaningVi`);
  check(!("singingTipVi" in line), `line ${line.id} dùng sai tên trường singingTipVi (phải là singingTip!)`);
  check(Number.isFinite(line.startSec) && Number.isFinite(line.endSec), `line ${line.id} thiếu startSec/endSec`);
  check(line.startSec >= 0 && line.startSec < line.endSec, `line ${line.id} có startSec >= endSec`);
  check(line.startSec >= prevStart, `line ${line.id} mốc startSec không tăng dần (${line.startSec} < ${prevStart})`);
  if (song.durationSec) {
    check(line.endSec <= song.durationSec + 2, `line ${line.id} endSec (${line.endSec}) vượt durationSec (${song.durationSec})`);
  }
  prevStart = line.startSec;
  lineIds.add(line.id);

  for (const tok of line.tokens || []) {
    check(typeof tok.text === "string" && line.hanzi.includes(tok.text), `Token "${tok.text}" không có trong line ${line.id} ("${line.hanzi}")`);
    check(vocabIds.has(tok.vocabId), `Token vocabId không tồn tại ở line ${line.id}: ${tok.vocabId}`);
    const v = song.vocab.find((x) => x.id === tok.vocabId);
    if (v && v.clozeEligible !== false && !v.hanzi.includes("…")) {
      clozeCount += 1;
      if (chorusTypes.has(line.sectionId)) chorusClozeCount += 1;
    }
  }
  for (const gid of line.grammarIds || []) {
    check(vocabIds.has(gid), `grammarId không tồn tại ở line ${line.id}: ${gid}`);
  }
}

for (const v of song.vocab || []) {
  for (const lid of v.lineIds || []) {
    check(lineIds.has(lid), `vocab ${v.id} trỏ lineId không tồn tại: ${lid}`);
  }
}

check(clozeCount >= 10, `Quá ít mục clozeEligible (${clozeCount} < 10)`);
check(chorusClozeCount >= 4, `Điệp khúc cần tối thiểu 4 mục clozeEligible (hiện có ${chorusClozeCount})`);

const tracks = song.media?.tracks || [];
check(tracks.length >= 1, "song.media.tracks rỗng");
check(tracks.some((t) => t.id === song.media?.defaultTrackId), "media.defaultTrackId không khớp track nào");
const ytIds = [];
for (const tr of tracks) {
  if (tr.sourceType === "youtube") {
    check(/^[A-Za-z0-9_-]{11}$/.test(tr.youtubeId || ""), `Track ${tr.id} youtubeId không đủ 11 ký tự`);
    ytIds.push({ track: tr.id, id: tr.youtubeId, role: "primary" });
    for (const fb of tr.fallbackYoutubeIds || []) {
      check(/^[A-Za-z0-9_-]{11}$/.test(fb), `Track ${tr.id} fallback ID sai định dạng: ${fb}`);
      ytIds.push({ track: tr.id, id: fb, role: "fallback" });
    }
  }
}

(async () => {
  for (const item of ytIds) {
    const res = await fetch(`https://www.youtube.com/embed/${item.id}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Referer": "https://nengoilahoang.github.io/"
      }
    });
    const html = await res.text();
    const unescaped = html.replace(/\\"/g, '"');
    const status = unescaped.match(/"previewPlayabilityStatus":\{"status":"([^"]+)"/)?.[1] || "UNKNOWN";
    const playable = /"previewPlayabilityStatus":\{[^}]*"playableInEmbed":true/.test(unescaped);
    check(status === "OK" && playable, `YouTube ${item.track} (${item.role}) ${item.id} KHÔNG nhúng được: status=${status}, playableInEmbed=${playable}`);
  }
  if (errors.length) {
    console.error("PHÁT HIỆN LỖI:\n- " + errors.join("\n- "));
    process.exit(1);
  }
  console.log(`✓ HỢP LỆ 100%: ${slug} (${song.lines.length} câu, ${song.vocab.length} từ vựng, ${tracks.length} track YouTube embed OK)`);
})();
'@ | node - SLUG
```

---

### Bước 7 — Kiểm thử trực tiếp trên trình duyệt (`node serve.js`)

1. Khởi chạy server cục bộ tại thư mục gốc:
   ```powershell
   node serve.js --port 4173
   ```
2. Mở trình duyệt tới `http://127.0.0.1:4173/?mode=sing&song=<slug>` (kiểm tra cả Desktop `1440×900` lẫn Mobile `390×844`):
   - **Chọn bài & Hero:** Pill bài mới xuất hiện đúng trong `#sing-song-picker`, ảnh bìa SVG hiển thị sắc nét (HTTP `200`), tiêu đề `《...》`, Pinyin, tín chỉ, `aliasNote` (nếu có) không bị tràn khung.
   - **Phát nhạc thật & Đồng bộ:**
     - Bấm **Phát nhạc** ở track **Nhạc gốc** → xác minh YouTube vào trạng thái phát (`window.GocTiengTrungSing.getState().ytPlayerState === 1`), `ytHasError === false`, không có Error 101/150/153.
     - Chuyển sang tab **Beat / Karaoke** → bấm phát, xác minh phát nhạc không lời mượt mà.
     - Bấm trực tiếp vào một câu ở Verse và một câu ở Chorus → xác minh nhạc nhảy đúng tới câu hát đó (`currentTime ≈ startSec + offsetSec`) và thanh highlight chạy khớp giọng hát.
     - Kiểm tra thử nút tốc độ `0.75x / 0.85x / 1x`, nút loa phụ trợ TTS `🔊` trên câu hát, và đặt mốc lặp `A` → `B`.
   - **Từ vựng & Luyện điền lời:**
     - Bấm vào từ gạch chân trong lời → Vocab Inspector hiển thị đúng Hán Việt, giải thích, lưu ý thanh điệu, câu ví dụ đời sống; trên Mobile trượt mở Bottom Sheet gọn gàng.
     - Mở sub-tab **Từ vựng & Giải thích** → thử lọc theo loại từ / HSK / đoạn.
     - Mở sub-tab **Luyện điền lời** → thử phạm vi `Cả bài` và `Điệp khúc`, đảm bảo sinh đủ câu hỏi hợp lệ.
   - **Sạch lỗi:** Console trình duyệt `0` lỗi đỏ, Network `0` phản hồi `404`/`500`.
3. **Dừng tiến trình `node serve.js`** sau khi hoàn tất kiểm thử.

---

### Bước 8 — Quy trình Git commit & push lên GitHub

1. Kiểm tra trạng thái kho mã tại `D:\Desktop\study\tu_vung_tieng_trung`:
   ```powershell
   git status -s
   git diff --stat
   ```
2. Xác nhận **chỉ có các tệp sạch thuộc bài hát mới** (`datas/songs/index.json`, `datas/songs/<slug>.json`, `datas/songs/images/<slug>.svg`, và tệp audio/lrc nếu có). Tuyệt đối không để sót tệp tạm, ảnh chụp debug hay chỉnh sửa ngoài phạm vi.
3. Tạo commit rõ ràng bằng tiếng Việt và đẩy lên nhánh `main` của kho `https://github.com/nengoilaHoang/tu-vung-tieng-trung.git` (**tuyệt đối không dùng `--force`**):
   ```powershell
   git add datas/songs/index.json datas/songs/<slug>.json datas/songs/images/<slug>.svg
   git commit -m "feat: thêm bài hát 《<Tên Hán Tự>》 (<Tên Việt>) vào chế độ Luyện hát (<N> câu, <M> từ vựng)"
   git pull --rebase origin main
   git push origin main
   ```

---

## Checklist chốt trước khi bàn giao

- [ ] Tên bài gốc Giản thể, nghệ sĩ, tín chỉ và `aliasNote` (nếu dễ nhầm) đã xác minh chính xác.
- [ ] Cả **Nhạc gốc** và **Beat / Karaoke** (+ `fallbackYoutubeIds`) đều đã kiểm chứng `previewPlayabilityStatus.status === "OK"` & `playableInEmbed === true` trên `/embed/<ID>` kèm `Referer`.
- [ ] Mốc `startSec`/`endSec` đối chiếu từ LRC thật, tăng dần đơn điệu, khớp `durationSec` và đúng quy ước dấu `offsetSec`.
- [ ] `datas/songs/<slug>.json` mã hóa UTF-8 không BOM, dùng đúng tên trường `singingTip` (không phải `singingTipVi`), `100%` `tokens[].text` khớp chuỗi con thật, `0` tham chiếu gãy, đủ `vocab[]` (Hán Việt, HSK, ví dụ đời sống) và `clozeEligible`.
- [ ] `datas/songs/index.json` đã cập nhật khớp `lineCount` và `vocabCount`; ảnh bìa `datas/songs/images/<slug>.svg` chuẩn `320×320` phong cách ấn triện.
- [ ] Script kiểm tra Node đạt `0` lỗi; đã kiểm thử phát nhạc & đồng bộ trực tiếp qua `node serve.js` trên Desktop & Mobile với `0` lỗi Console/HTTP.
- [ ] Đã dừng server test, `git status` sạch và đã commit + push chuẩn lên `origin main` (khi người dùng yêu cầu triển khai).
