---
name: them-video-luyen-nghe-thuc-chien
description: Quy trình chuẩn end-to-end để thêm một video YouTube tiếng Phổ thông hiện đại (1–2 phút: talkshow, phỏng vấn, phim đô thị hiện đại, vlog đời sống) vào chế độ Nghe thực chiến (datas/real-listening/) của dự án Góc tiếng Trung — bao gồm kiểm chứng nhúng YouTube (tránh Error 101/150/153), trích xuất phụ đề captionTracks thật, phân đoạn và biên soạn khẩu ngữ/từ đệm/từ vựng/quiz, kiểm thử tự động Node + trình duyệt và push Git. Dùng khi người dùng đưa link/ID YouTube hoặc yêu cầu tìm thêm video luyện nghe thực chiến mới.
---

# Thêm Video Mới Vào Chế Độ Nghe Thực Chiến

Lấy thư mục chứa `index.html`, `app.js`, `real-listening.js` và `serve.js` làm thư mục gốc dự án (mặc định `D:\Desktop\study\tu_vung_tieng_trung`). Tham chiếu clip mẫu đã kiểm chứng tại `datas/real-listening/index.json` và `datas/real-listening/shanghai-zufang-gaizao.json`, cùng hợp đồng kỹ thuật tại `docs/real-listening-spec.md`.

## Phạm vi tệp được phép tạo / cập nhật

Khi thêm một video mới, **chỉ thao tác trên các tệp dữ liệu sau** (không sửa `index.html`, `style.css`, `singing.css`, `real-listening.css`, `app.js`, `singing.js`, `real-listening.js` hay `serve.js` trừ khi người dùng yêu cầu nâng cấp tính năng):

1. `datas/real-listening/<slug>.json` — tệp dữ liệu chi tiết của clip mới (UTF-8, **không BOM**).
2. `datas/real-listening/index.json` — thêm mục mới vào mảng `clips[]` (giữ nguyên các clip đã có; chỉ đổi `defaultClip` khi người dùng yêu cầu).
3. *(Tùy chọn)* `datas/real-listening/images/<slug>.svg` (hoặc `.png`, `.jpg`, `.jpeg`, `.webp`, tỉ lệ `16:9` chuẩn `320×180`) nếu muốn dùng ảnh bìa tự vẽ; nếu đặt `"thumbnail": null`, giao diện tự lấy `https://i.ytimg.com/vi/<youtubeId>/hqdefault.jpg`.
4. *(Tùy chọn nếu tự host)* `datas/real-listening/audio/<file>.(mp3|m4a|wav|ogg|mp4|webm)` và `datas/real-listening/subtitles/<file>.(srt|vtt)` — các route tĩnh này đã được mở sẵn trong `serve.js`.

> **Quy tắc đặt `<slug>` bắt buộc (khớp `serve.js` & schema):** chỉ dùng chữ thường không dấu, số và gạch ngang `-` theo biểu thức `^[a-z0-9][a-z0-9-]*[a-z0-9]$`, **tuyệt đối không** đặt là `index` và không trùng `slug` đã có trong `datas/real-listening/index.json` (ví dụ: `shanghai-zufang-gaizao`, `beijing-jiaban-talkshow`).

## Điều kiện kích hoạt & Chính sách chọn video

- **Hai chế độ đầu vào:**
  1. Người dùng cung cấp trực tiếp **URL YouTube hoặc Video ID 11 ký tự**.
  2. Người dùng yêu cầu agent **tự tìm 1 video mới** phù hợp trình độ HSK hoặc chủ đề đời sống.
- **Tiêu chuẩn nội dung BẮT BUỘC:**
  - **Tiếng Phổ thông hiện đại nói tự nhiên** bởi người thật: `talkshow`, `street-interview` (phỏng vấn đường phố), `interview` (phỏng vấn đời sống/nghề nghiệp), `modern-drama` (trích đoạn phim đô thị hiện đại), `vlog` (vlog đời sống), hoặc `speech` (chia sẻ / diễn thuyết ngắn).
  - **Thời lượng thật:** `60 ≤ durationSec ≤ 150` giây (từ 1 phút đến 2 phút 30 giây).
  - **Phụ đề thật:** có phụ đề tiếng Trung thật (`captionTracks` thủ công `youtube-manual` được ưu tiên cao nhất; nếu dùng `asr` phải đối chiếu sát audio thực và đánh dấu `youtube-asr-verified`). **TUYỆT ĐỐI KHÔNG tự bịa thoại hay tự bịa mốc thời gian.**
  - **CẤM TUYỆT ĐỐI (trừ khi người dùng yêu cầu đích danh rõ ràng):** phim **cổ trang / lịch sử / tiên hiệp**, MV ca nhạc (dùng `SKILL_THEM_BAI_HAT_LUYEN_HAT.md`), video giọng đọc AI/TTS/robot, hoặc clip đọc văn bản cứng không mang khẩu ngữ tự nhiên.

---

## Quy trình thực hiện 7 bước (SOP)

### Bước 1 — Kiểm chứng YouTube 3 tầng (Embed + Thời lượng + Trích xuất `captionTracks` thật)

> **Các bẫy thực tế bắt buộc tránh:**
> 1. Gọi `https://www.youtube.com/embed/<ID>` **thiếu header `Referer`** sẽ bị YouTube trả **Error 153 (`Lỗi cấu hình trình phát video`)** → **BẮT BUỘC** truyền header `Referer` (vd `https://nengoilahoang.github.io/` hoặc `http://127.0.0.1:4173/`).
> 2. Endpoint `/oembed` trả HTTP `200` **KHÔNG đảm bảo nhúng được** — nhiều video bản quyền vẫn dính **Error 101 / 150** khi nhúng! Chỉ chấp nhận video có `previewPlayabilityStatus.status === "OK"` **VÀ** `playableInEmbed === true`.
> 3. Để trích xuất URL `timedtext` XML ổn định, gọi Innertube `/youtubei/v1/player?prettyPrint=false` với client **`ANDROID` phiên bản `20.10.38`**.

Chạy script Node kiểm chứng 3 tầng dưới đây trên PowerShell (thay `VIDEO_ID` bằng ID 11 ký tự ứng viên):

```powershell
@'
(async () => {
  const videoId = process.argv[2];
  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId || "")) {
    throw new Error("Cần truyền đúng YouTube Video ID 11 ký tự.");
  }

  // 1) Kiểm chứng nhúng trực tiếp /embed/<ID> kèm Referer (chống Error 101/150/153)
  const embedRes = await fetch(`https://www.youtube.com/embed/${videoId}`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
      "Referer": "https://nengoilahoang.github.io/"
    }
  });
  const embedHtml = await embedRes.text();
  const unescaped = embedHtml.replace(/\\"/g, '"');
  const status = unescaped.match(/"previewPlayabilityStatus":\{"status":"([^"]+)"/)?.[1] || null;
  const playableInEmbed = /"previewPlayabilityStatus":\{[^}]*"playableInEmbed":true/.test(unescaped);

  // 2) Kiểm chứng oEmbed HTTP 200
  const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
  const oembed = oembedRes.ok ? await oembedRes.json() : null;

  // 3) Gọi Innertube ANDROID 20.10.38 lấy lengthSeconds thật + danh sách captionTracks
  const playerRes = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip"
    },
    body: JSON.stringify({
      videoId,
      context: { client: { clientName: "ANDROID", clientVersion: "20.10.38", hl: "zh-CN", gl: "US" } }
    })
  });
  const playerData = await playerRes.json();
  const lengthSeconds = Number(playerData?.videoDetails?.lengthSeconds || 0);
  const tracks = playerData?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];

  console.log("=== KẾT QUẢ KIỂM CHỨNG ===");
  console.log({
    videoId,
    embedStatus: status,
    playableInEmbed,
    oembedOk: oembedRes.ok,
    lengthSeconds,
    inRange60To150: lengthSeconds >= 60 && lengthSeconds <= 150,
    channel: oembed?.author_name || playerData?.videoDetails?.author,
    title: oembed?.title || playerData?.videoDetails?.title,
    captionTracks: tracks.map((t) => ({ lang: t.languageCode, kind: t.kind || "manual" }))
  });

  if (status !== "OK" || !playableInEmbed || !oembedRes.ok) {
    console.error("LOẠI: Video không nhúng được an toàn!");
    process.exit(1);
  }
  if (lengthSeconds < 60 || lengthSeconds > 150) {
    console.error(`LOẠI: Thời lượng ${lengthSeconds}s nằm ngoài chuẩn 60–150s!`);
    process.exit(1);
  }

  // Ưu tiên phụ đề tiếng Trung thủ công (manual), sau đó mới tới ASR
  const zhTrack =
    tracks.find((t) => /^zh/i.test(t.languageCode) && t.kind !== "asr") ||
    tracks.find((t) => /^zh/i.test(t.languageCode));
  if (!zhTrack) {
    console.error("LOẠI: Video không có captionTracks tiếng Trung (zh*).");
    process.exit(1);
  }

  const xml = await fetch(zhTrack.baseUrl).then((r) => r.text());
  const decode = (s) =>
    s.replace(/<[^>]+>/g, "")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();

  let cues = [...xml.matchAll(/<p t="(\d+)" d="(\d+)"[^>]*>([\s\S]*?)<\/p>/g)]
    .map((m) => ({
      startSec: +(Number(m[1]) / 1000).toFixed(2),
      endSec: +((Number(m[1]) + Number(m[2])) / 1000).toFixed(2),
      text: decode(m[3])
    }))
    .filter((c) => c.text);

  if (!cues.length) {
    cues = [...xml.matchAll(/<text start="([\d.]+)" dur="([\d.]+)"[^>]*>([\s\S]*?)<\/text>/g)]
      .map((m) => ({
        startSec: +Number(m[1]).toFixed(2),
        endSec: +(Number(m[1]) + Number(m[2])).toFixed(2),
        text: decode(m[3])
      }))
      .filter((c) => c.text);
  }

  console.log(`\n=== PHỤ ĐỀ THẬT (${zhTrack.languageCode}, ${zhTrack.kind || "manual"}, ${cues.length} cues) ===`);
  cues.forEach((c, i) => console.log(`${String(i + 1).padStart(2, "0")} [${c.startSec} -> ${c.endSec}] ${c.text}`));
})();
'@ | node - VIDEO_ID
```

**Lưu ý khi trích xuất phụ đề:**
- Nếu `captionTracks` trả về Phồn thể (`zh-Hant` / `zh-TW`), ghi đúng `"captionLanguage": "zh-Hant"` trong `source`, và **chuyển toàn bộ `segments[].hanzi` & `vocab[].hanzi` sang chữ Hán Giản thể chuẩn** (kiểm tra kỹ các chữ dễ chuyển nhầm ngữ cảnh như `發→发`, `裡→里`, `後→后`, `面→面/麵`, `乾→干`, `著→着`).
- Quan sát khung hình video (hoặc ảnh thumbnail `hqdefault.jpg`) xem video có in cứng phụ đề chữ Hán lên hình hay không để khai báo chính xác `media.hasBurnedInSubtitles: true | false` (giúp UI hiển thị nhắc nhở phù hợp khi Nghe mù mà không che iframe).

---

### Bước 2 — Gom cue thành đoạn hội thoại (`segments[]`) & biên soạn ghi chú nghe thực chiến

1. **Gom đoạn tự nhiên (khuyến nghị `8–25` đoạn cho clip `60–150s`):**
   - Ghép các cue phụ đề liên tiếp của cùng một người nói thành một lượt lời có nghĩa hoàn chỉnh: `startSec` = mốc bắt đầu của cue đầu tiên, `endSec` = mốc kết thúc của cue cuối cùng (làm tròn tối đa `2` chữ số thập phân).
   - Độ dài mỗi đoạn: bắt buộc `1.5 ≤ endSec - startSec ≤ 16` giây (lý tưởng `4–12s`). Nếu một lượt lời dài quá 16s, tách tại dấu câu hoặc điểm ngắt hơi tự nhiên.
   - Thứ tự thời gian tăng dần: `segments[i].startSec ≥ segments[i-1].startSec` và `segments[i].startSec ≥ segments[i-1].endSec - 0.3` (chỉ cho phép chồng lấn tối đa `0.3s` khi hai người nói đè nhau); `endSec ≤ media.durationSec + 0.5`.
   - `id` theo thứ tự `"s01"`, `"s02"`, … (`^s\d{2,3}$`), `index` là số nguyên 0-based khớp đúng vị trí trong mảng (`0, 1, 2...`).
2. **Viết chuẩn lời thoại & học liệu cho từng đoạn:**
   - `hanzi`: giữ sát lời người bản xứ thực nói (kể cả từ đệm `其实/就是/然后`, câu đảo trật tự khẩu ngữ, cấu trúc `把…给…`), dùng Giản thể và dấu câu Trung toàn độ rộng (`，。？！、…`).
   - `pinyin`: Pinyin chuẩn có dấu thanh điệu (`ā á ǎ à, ü`), viết liền theo từ, viết hoa đầu câu, giữ dấu câu Latin tương ứng.
   - `vietnamese`: dịch tự nhiên như tiếng Việt đời thường; thêm `literalVi` khi nghĩa sát chữ khác đáng kể giúp người học hiểu cấu trúc gốc.
   - **`listeningNoteVi` (BẮT BUỘC không rỗng ở mọi đoạn):** chỉ rõ vì sao đoạn đó khó nghe với người Việt — tốc độ nhanh, nuốt âm/rút gọn, thanh nhẹ, biến điệu (`一`/`不`/thanh 3), từ đệm lướt, cách đọc con số/đơn vị (vd `90㎡` đọc `jiǔshí píngmǐ`, năm `1930年` đọc từng số), hay sắc thái ngữ điệu.
   - `reductions[]` *(khuyến nghị có ở các đoạn có nuốt âm / thanh nhẹ / biến điệu rõ)*: mỗi mục gồm `{ "text", "standardPinyin", "heardAs", "noteVi" }` — **`segment.hanzi.includes(r.text)` bắt buộc đúng**.
   - `tokens[]`: mỗi mục `{ "text", "vocabId", "occurrence?" }` — **`segment.hanzi.includes(tok.text)` bắt buộc đúng**, không chồng lấn ký tự trong cùng đoạn, và **song hướng** với `vocab[vocabId].segmentIds`. Dùng `occurrence` (0-based) khi 1 từ lặp nhiều lần trong cùng đoạn.
   - `grammarIds[]`: dùng cho cấu trúc ngữ pháp ngắt quãng có dấu `…` (như `一…的时候`, `把…给…`, `一…就…`) — cũng phải song hướng với `vocab[gid].segmentIds`.
   - `dictation`: đặt `false` cho các đoạn có chữ tiếng Anh, con số/ký hiệu (`90㎡`, `1930年`), tên phiên âm nước ngoài khó gõ; bảo đảm clip có tối thiểu `4–6` đoạn `dictation: true` (hoặc mặc định hợp lệ với `4–24` chữ Hán thuần) để chế độ *Chép chính tả* hoạt động tốt.
3. **Tính `charsPerSec` chính xác:**
   - Công thức chuẩn: tổng số chữ Hán (`[\u4e00-\u9fff]`) trong tất cả `segments[].hanzi` chia cho tổng thời lượng nói `Σ(endSec - startSec)`, làm tròn `1` chữ số thập phân (ví dụ `382 / 108.20 = 3.5`). Chọn `speechRate` tương ứng (`slow` / `natural` / `fast` / `very-fast`).

---

### Bước 3 — Biên soạn kho `vocab[]` khẩu ngữ thực chiến & bộ câu hỏi `quiz[]`

1. **`vocab[]` (khuyến nghị `15–35` mục):**
   - **Bắt buộc có ít nhất `3` mục** thuộc nhóm `filler` (từ đệm: `其实`, `就是`, `然后`, `反正`, `那个`…) hoặc `colloquial` (khẩu ngữ: `一下子`, `挺…的`, `待在`, `划算`…).
   - Đánh dấu `"preListen": true` cho **`2–5` từ khóa quan trọng nhất** (hiển thị ngay trong hộp Bối cảnh ở Hero để người học làm nóng trước khi Nghe mù).
   - Mỗi mục bắt buộc đủ:
     - `id` (unique kebab-case `^[a-z0-9][a-z0-9-]*$`), `hanzi`, `pinyin`, `hanViet` (âm Hán Việt), `meaningVi`.
     - `category`: thuộc 1 trong 5 giá trị `"colloquial" | "filler" | "word" | "idiom" | "grammar"`.
     - `pos` (từ loại), `hsk` (bắt buộc thuộc `"HSK 1" | "HSK 2" | "HSK 3" | "HSK 4" | "HSK 5" | "HSK 6" | "Ngoài HSK"`), `register` (`"spoken" | "neutral" | "written" | "internet"`).
     - `explanationVi` (giải nghĩa thực tế trong clip và khác sách giáo khoa chỗ nào), `spokenNoteVi` (so sánh nói vs viết / sắc thái sử dụng), `toneNoteVi` (lưu ý thanh điệu, thanh nhẹ, biến điệu, âm dễ nhầm).
     - `example`: `{ "hanzi", "pinyin", "meaningVi" }` — câu giao tiếp đời sống tự nhiên, **khác câu trong clip**.
     - `segmentIds[]`: mảng không rỗng liệt kê các đoạn chứa từ đó — **bắt buộc khớp song hướng** với `tokens[]` / `grammarIds[]` của các đoạn tương ứng.
     - `clozeEligible`: `true` cho từ/cụm xuất hiện nguyên vẹn trong `segment.hanzi` (đảm bảo toàn clip có tối thiểu `4` vocab `clozeEligible: true` để mở chế độ *Điền từ khẩu ngữ*); `false` cho mẫu câu ngắt quãng có dấu `…`.
2. **`quiz[]` (khuyến nghị `4–8` câu, tối thiểu `3` câu):**
   - `id`: `"q01"`, `"q02"`, … (`^q\d{2}$`).
   - `type`: `"single-choice"` (`3–4` lựa chọn `id: "a"|"b"|"c"|"d"`, có `textVi` và `textHanzi` tùy chọn) hoặc `"true-false"` (**đúng 2 lựa chọn** `[{ "id": "true", "textVi": "Đúng" }, { "id": "false", "textVi": "Sai" }]`).
   - `skill`: thuộc `"gist" | "detail" | "inference" | "attitude" | "colloquial"` — **bắt buộc phủ ≥ 3 kỹ năng khác nhau**, trong đó có **≥ 1 câu `gist`** (ý chính) và **≥ 1 câu `colloquial`** (hỏi sắc thái/nghĩa thực của một khẩu ngữ hoặc từ đệm trong ngữ cảnh).
   - `segmentIds[]`: các đoạn làm căn cứ trả lời phải **liên tiếp theo `index`** (vd `["s15", "s16"]` hợp lệ; `["s01", "s05"]` KHÔNG hợp lệ vì nút *Nghe lại đoạn liên quan* phát một khoảng thời gian liên tục từ đoạn đầu tới đoạn cuối).
   - `explanationVi`: trích rõ số đoạn và câu gốc tiếng Trung làm bằng chứng.
   - Kiểm tra lại `context.summaryVi`: chỉ tóm tắt bối cảnh, **không làm lộ đáp án** của các câu quiz!

---

### Bước 4 — Ghi `datas/real-listening/<slug>.json` & cập nhật `datas/real-listening/index.json`

Ghi tệp JSON hợp lệ, mã hóa **UTF-8 không BOM**, thụt lề 2 khoảng trắng.

#### 4.1 Schema `datas/real-listening/<slug>.json`

```json
{
  "schemaVersion": 1,
  "slug": "shanghai-zufang-gaizao",
  "title": "Cải tạo căn hộ cũ Thượng Hải: Không mua nhà vẫn sống tự do",
  "titleHanzi": "花30万装修市区老破小：不买房也可以自由快乐",
  "titlePinyin": "Huā sānshí wàn zhuāngxiū shìqū lǎopòxiǎo: bù mǎifáng yě kěyǐ zìyóu kuàilè",
  "genre": "interview",
  "genreLabelVi": "Phỏng vấn",
  "level": "HSK 3–5",
  "speechRate": "natural",
  "speechRateLabelVi": "Tự nhiên",
  "charsPerSec": 3.5,
  "topicVi": "Thuê nhà & cải tạo căn hộ đô thị",
  "situationTags": ["đời sống đô thị", "thuê nhà", "thiết kế nội thất"],
  "accentColor": "#1F6E58",
  "thumbnail": null,
  "source": {
    "channel": "一条Yit",
    "channelUrl": "https://www.youtube.com/@Yit",
    "videoTitle": "Tiêu đề gốc trên YouTube",
    "url": "https://www.youtube.com/watch?v=TZkY9mWs0uc",
    "program": "Tên chương trình / series (nếu có)",
    "captionSource": "youtube-manual",
    "captionLanguage": "zh-Hant",
    "verifiedAt": "2027-01-01"
  },
  "media": {
    "youtubeId": "TZkY9mWs0uc",
    "fallbackYoutubeIds": [],
    "durationSec": 142,
    "offsetSec": 0,
    "hasBurnedInSubtitles": true,
    "allowCustomMedia": true
  },
  "context": {
    "settingVi": "1 câu mô tả ai — ở đâu — bối cảnh.",
    "summaryVi": "1–3 câu giới thiệu tình huống (không tiết lộ đáp án quiz).",
    "preListenTipsVi": [
      "Mẹo nghe 1: đặc điểm giọng nói / từ đệm đáng chú ý.",
      "Mẹo nghe 2: lưu ý phụ đề in sẵn hoặc tốc độ."
    ],
    "learningGoalsVi": [
      "Mục tiêu nghe hiểu 1",
      "Mục tiêu khẩu ngữ 2"
    ]
  },
  "speakers": [
    {
      "id": "fang",
      "name": "方明锐",
      "nameVi": "Phương Minh Duệ",
      "roleVi": "Nhà thiết kế nội thất",
      "color": "jade"
    }
  ],
  "segments": [
    {
      "id": "s01",
      "index": 0,
      "speakerId": "fang",
      "startSec": 2.16,
      "endSec": 10.36,
      "hanzi": "Hello，请进！我叫方明锐，来自沈阳，是一名室内设计师。",
      "pinyin": "Hello, qǐng jìn! Wǒ jiào Fāng Míngruì, láizì Shěnyáng, shì yì míng shìnèi shèjìshī.",
      "vietnamese": "Chào mọi người, mời vào! Tôi tên là Phương Minh Duệ, đến từ Thẩm Dương, là một nhà thiết kế nội thất.",
      "literalVi": "Hello, mời vào! Tôi tên Phương Minh Duệ, đến từ Thẩm Dương, là một vị nhà thiết kế trong nhà.",
      "listeningNoteVi": "Biến điệu của «一»: trước thanh 2 «名» đọc thanh 4 «yì míng».",
      "speedTag": "natural",
      "reductions": [
        {
          "text": "一名",
          "standardPinyin": "yī míng",
          "heardAs": "yì míng",
          "noteVi": "«一» trước thanh 2 biến thành thanh 4."
        }
      ],
      "tokens": [
        { "text": "室内设计师", "vocabId": "shi-nei-she-ji-shi" }
      ],
      "grammarIds": [],
      "dictation": false
    }
  ],
  "vocab": [
    {
      "id": "shi-nei-she-ji-shi",
      "hanzi": "室内设计师",
      "pinyin": "shìnèi shèjìshī",
      "hanViet": "thất nội thiết kế sư",
      "meaningVi": "nhà thiết kế nội thất",
      "category": "word",
      "pos": "Danh từ nghề nghiệp",
      "hsk": "HSK 4",
      "register": "neutral",
      "explanationVi": "Nghề thiết kế không gian nội thất.",
      "spokenNoteVi": "Khẩu ngữ thường nói gọn «做室内设计的».",
      "toneNoteVi": "Hai âm uốn lưỡi «shì» và «shè» thanh 4, kết thanh 1 «shī».",
      "example": {
        "hanzi": "我朋友是一名室内设计师，专门改造老房子。",
        "pinyin": "Wǒ péngyou shì yì míng shìnèi shèjìshī, zhuānmén gǎizào lǎo fángzi.",
        "meaningVi": "Bạn tôi là một nhà thiết kế nội thất, chuyên cải tạo nhà cũ."
      },
      "segmentIds": ["s01"],
      "preListen": true,
      "clozeEligible": true
    }
  ],
  "quiz": [
    {
      "id": "q01",
      "type": "single-choice",
      "skill": "gist",
      "promptVi": "Câu hỏi ý chính tiếng Việt?",
      "promptHanzi": null,
      "options": [
        { "id": "a", "textVi": "Phương án A", "textHanzi": "选项A" },
        { "id": "b", "textVi": "Phương án B", "textHanzi": "选项B" },
        { "id": "c", "textVi": "Phương án C", "textHanzi": "选项C" }
      ],
      "answerId": "a",
      "explanationVi": "Ở đoạn 1...",
      "segmentIds": ["s01"]
    }
  ]
}
```

> **Quy ước dấu `media.offsetSec` (thống nhất với `real-listening.js`):**
> `totalOffsetSec = (media.offsetSec || 0) + userSyncOffsetSec`; `playerStart = Math.max(0, seg.startSec + totalOffsetSec)`; `scriptTime = playerTime - totalOffsetSec`. Nếu lời nói trong video xảy ra **muộn hơn** mốc phụ đề `1.0s` → `offsetSec: 1`; **sớm hơn** `1.0s` → `offsetSec: -1`; khớp ngay từ phụ đề YouTube → `offsetSec: 0`.

> **Màu người nói `speakers[].color`:** chỉ chọn trong 5 màu chuẩn `"porcelain" | "vermilion" | "jade" | "amber" | "ink"` (nên dùng màu khác nhau cho từng người nói trong cùng 1 clip).

#### 4.2 Cập nhật danh mục `datas/real-listening/index.json`

Thêm phần tử mới vào mảng `clips[]` (khớp 100% giá trị với `<slug>.json`):

```json
{
  "slug": "ten-clip-moi",
  "title": "Tên clip tiếng Việt ngắn gọn",
  "titleHanzi": "中文标题",
  "titlePinyin": "Zhōngwén biāotí",
  "genre": "talkshow",
  "genreLabelVi": "Talkshow",
  "level": "HSK 4–5",
  "durationSec": 108,
  "speechRate": "fast",
  "topicVi": "Chủ đề tình huống ngắn (≤ 40 ký tự)",
  "thumbnail": null,
  "youtubeId": "11_CHAR_ID",
  "accentColor": "#1F6E58",
  "segmentCount": 14,
  "vocabCount": 24,
  "quizCount": 6,
  "file": "datas/real-listening/ten-clip-moi.json",
  "addedAt": "2027-01-01"
}
```

- **Enum `genre` hợp lệ:** `"talkshow" | "street-interview" | "interview" | "modern-drama" | "vlog" | "speech"`.
- **Enum `speechRate` hợp lệ:** `"slow" | "natural" | "fast" | "very-fast"`.
- **Thumbnail tùy chọn:** nếu muốn tạo ảnh bìa riêng thay cho `hqdefault.jpg`, lưu tại `datas/real-listening/images/<slug>.svg` (`viewBox="0 0 320 180" width="320" height="180"`, không chứa `<script>`) và đặt `"thumbnail": "<slug>.svg"` ở cả `index.json` lẫn `<slug>.json`.

---

### Bước 5 — Chạy script Node kiểm tra 8 hạng mục tự động (§3.4)

Chạy lệnh sau tại thư mục gốc dự án (thay `SLUG` bằng `slug` clip mới) và **chỉ tiếp tục khi đạt 0 lỗi**:

```powershell
@'
const fs = require("node:fs");
const path = require("node:path");

const slug = process.argv[2];
if (!slug) throw new Error("Truyền slug clip: node - <slug>");

const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };
const readNoBom = (p) => {
  const buf = fs.readFileSync(p);
  check(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `${p} có UTF-8 BOM!`);
  return buf.toString("utf8");
};

const slugRe = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;
const ytIdRe = /^[A-Za-z0-9_-]{11}$/;
const validGenres = new Set(["talkshow", "street-interview", "interview", "modern-drama", "vlog", "speech"]);
const validRates = new Set(["slow", "natural", "fast", "very-fast"]);
const validSpeakerColors = new Set(["porcelain", "vermilion", "jade", "amber", "ink"]);
const validCaptionSources = new Set(["youtube-manual", "youtube-asr-verified", "human-transcribed"]);
const validCats = new Set(["colloquial", "filler", "word", "idiom", "grammar"]);
const validHsk = new Set(["HSK 1", "HSK 2", "HSK 3", "HSK 4", "HSK 5", "HSK 6", "Ngoài HSK"]);
const validRegs = new Set(["spoken", "neutral", "written", "internet"]);
const validQuizTypes = new Set(["single-choice", "true-false"]);
const validSkills = new Set(["gist", "detail", "inference", "attitude", "colloquial"]);

check(slugRe.test(slug) && slug !== "index", `Slug không hợp lệ: ${slug}`);

const indexPath = path.join("datas", "real-listening", "index.json");
const clipPath = path.join("datas", "real-listening", `${slug}.json`);
const index = JSON.parse(readNoBom(indexPath));
const clip = JSON.parse(readNoBom(clipPath));

check(index.schemaVersion === 1, "index.schemaVersion phải là 1");
check(clip.schemaVersion === 1, "clip.schemaVersion phải là 1");
check((index.clips || []).some((c) => c.slug === index.defaultClip), "index.defaultClip không tồn tại trong clips[]");

const entry = (index.clips || []).find((c) => c.slug === slug);
check(Boolean(entry), `Không tìm thấy "${slug}" trong datas/real-listening/index.json`);
check(clip.slug === slug, `clip.slug (${clip.slug}) != ${slug}`);
check(!/[《》「」]/.test(clip.titleHanzi || ""), "titleHanzi không được bọc 《》 hoặc 「」");
check(validGenres.has(clip.genre), `genre không hợp lệ: ${clip.genre}`);
check(validRates.has(clip.speechRate), `speechRate không hợp lệ: ${clip.speechRate}`);
check(validCaptionSources.has(clip.source?.captionSource), `source.captionSource không hợp lệ`);
check(Boolean(clip.source?.channel && clip.source?.videoTitle && clip.source?.url && clip.source?.verifiedAt), "source thiếu trường bắt buộc");
check(Boolean(clip.context?.settingVi && clip.context?.summaryVi && Array.isArray(clip.context?.preListenTipsVi) && clip.context.preListenTipsVi.length >= 1), "context thiếu trường bắt buộc");

const dur = clip.media?.durationSec;
check(typeof dur === "number" && dur >= 60 && dur <= 150, `media.durationSec (${dur}) phải nằm trong [60, 150]`);
check(ytIdRe.test(clip.media?.youtubeId || ""), `media.youtubeId không hợp lệ: ${clip.media?.youtubeId}`);
check(Array.isArray(clip.media?.fallbackYoutubeIds), "media.fallbackYoutubeIds phải là mảng");
check(typeof clip.media?.offsetSec === "number", "media.offsetSec phải là number");

if (entry) {
  for (const k of ["slug", "title", "titleHanzi", "titlePinyin", "genre", "level", "speechRate", "topicVi", "thumbnail", "accentColor"]) {
    check(entry[k] === clip[k], `Lệch trường "${k}" giữa index.json và ${slug}.json`);
  }
  check(entry.youtubeId === clip.media?.youtubeId, "youtubeId lệch giữa index.json và detail");
  check(entry.durationSec === dur, "durationSec lệch giữa index.json và detail");
  check(entry.segmentCount === clip.segments.length, `segmentCount (${entry.segmentCount}) != ${clip.segments.length}`);
  check(entry.vocabCount === clip.vocab.length, `vocabCount (${entry.vocabCount}) != ${clip.vocab.length}`);
  check(entry.quizCount === clip.quiz.length, `quizCount (${entry.quizCount}) != ${clip.quiz.length}`);
  check(entry.file === `datas/real-listening/${slug}.json`, `entry.file sai: ${entry.file}`);
}

if (clip.thumbnail !== null) {
  const thumbPath = path.join("datas", "real-listening", "images", clip.thumbnail);
  check(fs.existsSync(thumbPath), `Thiếu ảnh thumbnail: ${thumbPath}`);
}

const speakerIds = new Set();
check(Array.isArray(clip.speakers) && clip.speakers.length >= 1, "speakers[] phải có ít nhất 1 phần tử");
for (const sp of clip.speakers || []) {
  check(sp.id && !speakerIds.has(sp.id), `speaker.id trùng hoặc rỗng: ${sp.id}`);
  check(Boolean(sp.name && sp.nameVi), `speaker thiếu name/nameVi: ${sp.id}`);
  check(validSpeakerColors.has(sp.color), `speaker.color không hợp lệ (${sp.id}): ${sp.color}`);
  speakerIds.add(sp.id);
}

const vocabMap = new Map();
const vocabCatCounts = {};
let fillerColloqCount = 0;
let clozeEligibleVocabCount = 0;
for (const v of clip.vocab || []) {
  check(/^[a-z0-9][a-z0-9-]*$/.test(v.id || "") && !vocabMap.has(v.id), `vocab.id sai hoặc trùng: ${v.id}`);
  check(validCats.has(v.category), `vocab.category sai (${v.id}): ${v.category}`);
  check(validHsk.has(v.hsk), `vocab.hsk sai (${v.id}): ${v.hsk}`);
  if (v.register !== undefined) check(validRegs.has(v.register), `vocab.register sai (${v.id}): ${v.register}`);
  check(Boolean(v.hanzi && v.pinyin && v.hanViet && v.meaningVi && v.explanationVi), `vocab thiếu trường cốt lõi: ${v.id}`);
  check(Boolean(v.example?.hanzi && v.example?.pinyin && v.example?.meaningVi), `vocab thiếu example: ${v.id}`);
  check(Array.isArray(v.segmentIds) && v.segmentIds.length > 0, `vocab.segmentIds rỗng: ${v.id}`);
  vocabMap.set(v.id, v);
  vocabCatCounts[v.category] = (vocabCatCounts[v.category] || 0) + 1;
  if (v.category === "filler" || v.category === "colloquial") fillerColloqCount += 1;
  if (v.clozeEligible !== false && !v.hanzi.includes("…")) clozeEligibleVocabCount += 1;
}
check(fillerColloqCount >= 3, `Cần ≥ 3 vocab thuộc filler hoặc colloquial (hiện có ${fillerColloqCount})`);
check(clozeEligibleVocabCount >= 4, `Cần ≥ 4 vocab clozeEligible (hiện có ${clozeEligibleVocabCount})`);

const segMap = new Map();
const segRefsFromSegments = new Map(); // vocabId -> Set(segId)
let totalHanzi = 0;
let totalSpokenSec = 0;
let dictationCount = 0;

for (let i = 0; i < (clip.segments || []).length; i += 1) {
  const seg = clip.segments[i];
  check(/^s\d{2,3}$/.test(seg.id || "") && !segMap.has(seg.id), `segment.id sai hoặc trùng: ${seg.id}`);
  check(seg.index === i, `segment ${seg.id} có index=${seg.index}, phải bằng ${i}`);
  check(speakerIds.has(seg.speakerId), `segment ${seg.id} trỏ speakerId không tồn tại: ${seg.speakerId}`);
  check(seg.startSec >= 0 && seg.startSec < seg.endSec && seg.endSec <= dur + 0.5, `segment ${seg.id} mốc thời gian vượt giới hạn`);
  const span = +(seg.endSec - seg.startSec).toFixed(2);
  check(span >= 1.5 && span <= 16, `segment ${seg.id} độ dài ${span}s nằm ngoài [1.5, 16]`);
  if (i > 0) {
    const prev = clip.segments[i - 1];
    check(seg.startSec >= prev.startSec, `segment ${seg.id} startSec không tăng dần`);
    check(seg.startSec >= prev.endSec - 0.3, `segment ${seg.id} chồng lấn quá 0.3s với ${prev.id}`);
  }
  check(Boolean(seg.hanzi && seg.pinyin && seg.vietnamese), `segment ${seg.id} thiếu hanzi/pinyin/vietnamese`);
  check(typeof seg.listeningNoteVi === "string" && seg.listeningNoteVi.trim().length > 0, `segment ${seg.id} thiếu listeningNoteVi`);

  for (const r of seg.reductions || []) {
    check(seg.hanzi.includes(r.text), `reduction "${r.text}" không phải substring của ${seg.id}`);
  }

  const occupied = [];
  for (const tok of seg.tokens || []) {
    check(typeof tok.text === "string" && seg.hanzi.includes(tok.text), `token "${tok.text}" không nằm trong ${seg.id}`);
    check(vocabMap.has(tok.vocabId), `token vocabId không tồn tại ở ${seg.id}: ${tok.vocabId}`);
    const occ = Number.isInteger(tok.occurrence) ? tok.occurrence : 0;
    let from = 0, pos = -1;
    for (let c = 0; c <= occ; c += 1) { pos = seg.hanzi.indexOf(tok.text, from); if (pos === -1) break; from = pos + tok.text.length; }
    check(pos !== -1, `token "${tok.text}" (occurrence=${occ}) không tìm thấy ở ${seg.id}`);
    if (pos !== -1) {
      const end = pos + tok.text.length;
      check(!occupied.some((o) => pos < o.end && end > o.start), `token "${tok.text}" chồng lấn ở ${seg.id}`);
      occupied.push({ start: pos, end });
    }
    if (!segRefsFromSegments.has(tok.vocabId)) segRefsFromSegments.set(tok.vocabId, new Set());
    segRefsFromSegments.get(tok.vocabId).add(seg.id);
    if (vocabMap.has(tok.vocabId)) {
      check(vocabMap.get(tok.vocabId).segmentIds.includes(seg.id), `Song hướng thiếu: vocab "${tok.vocabId}".segmentIds chưa chứa "${seg.id}"`);
    }
  }
  for (const gid of seg.grammarIds || []) {
    check(vocabMap.has(gid), `grammarId không tồn tại ở ${seg.id}: ${gid}`);
    if (!segRefsFromSegments.has(gid)) segRefsFromSegments.set(gid, new Set());
    segRefsFromSegments.get(gid).add(seg.id);
    if (vocabMap.has(gid)) {
      check(vocabMap.get(gid).segmentIds.includes(seg.id), `Song hướng thiếu: grammar "${gid}".segmentIds chưa chứa "${seg.id}"`);
    }
  }

  const hzChars = (seg.hanzi.match(/[\u4e00-\u9fff]/g) || []).length;
  totalHanzi += hzChars;
  totalSpokenSec += span;
  if (seg.dictation !== false && hzChars >= 4 && hzChars <= 24) dictationCount += 1;
  segMap.set(seg.id, seg);
}

for (const [vid, v] of vocabMap.entries()) {
  const refSet = segRefsFromSegments.get(vid) || new Set();
  for (const sid of v.segmentIds || []) {
    check(segMap.has(sid), `vocab "${vid}" trỏ segmentId không tồn tại: ${sid}`);
    check(refSet.has(sid), `Song hướng thiếu: segment "${sid}" không gắn token/grammarId "${vid}"`);
  }
}

const quizIds = new Set();
const skillCounts = {};
check(Array.isArray(clip.quiz) && clip.quiz.length >= 3, "quiz[] cần tối thiểu 3 câu");
for (const q of clip.quiz || []) {
  check(/^q\d{2}$/.test(q.id || "") && !quizIds.has(q.id), `quiz.id sai hoặc trùng: ${q.id}`);
  check(validQuizTypes.has(q.type), `quiz.type sai (${q.id}): ${q.type}`);
  check(validSkills.has(q.skill), `quiz.skill sai (${q.id}): ${q.skill}`);
  if (q.type === "true-false") {
    check(q.options?.length === 2 && q.options[0].id === "true" && q.options[1].id === "false", `quiz true-false sai options (${q.id})`);
  } else {
    check(q.options?.length >= 3 && q.options?.length <= 4, `quiz single-choice cần 3–4 options (${q.id})`);
  }
  check((q.options || []).some((o) => o.id === q.answerId), `quiz ${q.id} answerId không khớp options`);
  check(Array.isArray(q.segmentIds) && q.segmentIds.length > 0, `quiz ${q.id} thiếu segmentIds`);
  const idxs = (q.segmentIds || []).map((sid) => segMap.get(sid)?.index);
  check(idxs.every((x) => Number.isInteger(x)), `quiz ${q.id} có segmentId không tồn tại`);
  for (let k = 1; k < idxs.length; k += 1) {
    check(idxs[k] === idxs[k - 1] + 1, `quiz ${q.id} segmentIds không liên tiếp: ${q.segmentIds.join(",")}`);
  }
  quizIds.add(q.id);
  skillCounts[q.skill] = (skillCounts[q.skill] || 0) + 1;
}
check(Object.keys(skillCounts).length >= 3, `quiz phải phủ ≥ 3 kỹ năng (hiện có ${Object.keys(skillCounts).length})`);
check((skillCounts.gist || 0) >= 1, "quiz cần ≥ 1 câu skill 'gist'");
check((skillCounts.colloquial || 0) >= 1, "quiz cần ≥ 1 câu skill 'colloquial'");

const calcCps = +(totalHanzi / Math.max(totalSpokenSec, 0.1)).toFixed(1);
if (typeof clip.charsPerSec === "number") {
  check(Math.abs(calcCps - clip.charsPerSec) <= 0.3, `charsPerSec khai báo (${clip.charsPerSec}) lệch tính lại (${calcCps}) quá ±0.3`);
}

(async () => {
  const ytIds = [clip.media.youtubeId, ...(clip.media.fallbackYoutubeIds || [])];
  for (const id of ytIds) {
    const res = await fetch(`https://www.youtube.com/embed/${id}`, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        "Referer": "https://nengoilahoang.github.io/"
      }
    });
    const html = await res.text();
    const unescaped = html.replace(/\\"/g, '"');
    const st = unescaped.match(/"previewPlayabilityStatus":\{"status":"([^"]+)"/)?.[1] || "UNKNOWN";
    const playable = /"previewPlayabilityStatus":\{[^}]*"playableInEmbed":true/.test(unescaped);
    check(st === "OK" && playable, `YouTube ${id} KHÔNG nhúng được: status=${st}, playableInEmbed=${playable}`);
  }

  const oembedRes = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${clip.media.youtubeId}&format=json`);
  check(oembedRes.ok, `oEmbed trả HTTP ${oembedRes.status}`);

  const playerRes = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "com.google.android.youtube/20.10.38 (Linux; U; Android 14) gzip" },
    body: JSON.stringify({ videoId: clip.media.youtubeId, context: { client: { clientName: "ANDROID", clientVersion: "20.10.38", hl: "zh-CN", gl: "US" } } })
  });
  const pData = await playerRes.json();
  const realLen = Number(pData?.videoDetails?.lengthSeconds || 0);
  check(Math.abs(realLen - dur) <= 1, `lengthSeconds thật (${realLen}s) lệch media.durationSec (${dur}s) quá ±1s`);

  if (errors.length) {
    console.error("PHÁT HIỆN LỖI:\n- " + errors.join("\n- "));
    process.exit(1);
  }
  console.log(`✓ HỢP LỆ 100%: ${slug}`);
  console.log({
    segments: clip.segments.length,
    totalHanzi,
    totalSpokenSec: +totalSpokenSec.toFixed(2),
    charsPerSecDeclared: clip.charsPerSec,
    charsPerSecCalculated: calcCps,
    dictationEligibleSegments: dictationCount,
    vocabByCategory: vocabCatCounts,
    quizBySkill: skillCounts,
    realDurationSec: realLen
  });
})();
'@ | node - SLUG
```

---

### Bước 6 — Kiểm thử trực tiếp trên trình duyệt (`node serve.js`)

1. Khởi chạy server cục bộ tại thư mục gốc:
   ```powershell
   node serve.js --port 4173
   ```
2. Mở trình duyệt tới `http://127.0.0.1:4173/?mode=real-listen&clip=<slug>` (kiểm tra cả Desktop `1440×900` lẫn Mobile `390×844`):
   - **Thư viện & Hero:** Clip mới hiển thị trong `#rl-clip-picker`, thumbnail tải sạch (HTTP `200`), hộp Bối cảnh, danh sách người nói, từ khóa `preListen` và nhãn `hasBurnedInSubtitles` (nếu có) hiển thị rõ ràng, không tràn ngang.
   - **Phát YouTube thật & Đồng bộ đoạn:**
     - Bấm phát → xác minh YouTube đạt `PLAYING (1)` (`window.GocTiengTrungRealListen.getState().ytPlayerState === 1`), không có Error `101`/`150`/`153`, không có lớp phủ đè lên khung video.
     - Bấm từng đoạn bất kỳ (đầu / giữa / cuối) → video nhảy đúng mốc `startSec + offsetSec` và tự dừng gọn cuối đoạn khi `Tự dừng cuối đoạn` bật.
   - **Nghe mù & Vòng lặp 4 bước:**
     - Xác minh mặc định mở ở `Nghe mù` (thanh mực hiện, chữ Hán/Pinyin/Việt ẩn thực sự).
     - Chuyển qua 4 mức phụ đề (`Nghe mù` → `Chỉ Hán tự` → `Hán tự + Pinyin` → `Đầy đủ + Nghĩa Việt`) + thử nút `Hé chữ` / `Hé pinyin` / `Hé nghĩa` / `Ẩn lại`.
     - Kiểm tra lặp đoạn (`Lặp đoạn đang nghe`), lùi `-3s`, tốc độ `0.75x / 0.85x / 1x / 1.15x`, nút đọc chuẩn chậm TTS `🔊`, và thẻ Focus 4 bước.
   - **Khẩu ngữ & Kiểm tra nghe hiểu:**
     - Bấm từ gạch chân → mở `#rl-vocab-inspector` (thẻ nổi trên Desktop / bottom sheet trên Mobile), kiểm tra Hán Việt, giải thích Nói vs Viết, ví dụ đời sống và nút `Đã thuộc`.
     - Mở sub-tab **Khẩu ngữ & Từ vựng** → thử lọc theo loại (`Khẩu ngữ`, `Từ đệm`, `Mẫu câu`...) và bấm nút nhảy `▶ Đoạn X`.
     - Mở sub-tab **Kiểm tra nghe hiểu** → xác minh cả 3 hình thức (`Hiểu nội dung`, `Điền từ khẩu ngữ`, `Chép chính tả`), caption bar ép `blind` trong khi làm, nút `Nghe lại đoạn liên quan` phát đúng đoạn.
   - **Sạch lỗi & Đồng tồn tại:** Chuyển thử `Nghe thực chiến` → `Luyện hát` → `Nghe thực chiến` đảm bảo video cũ luôn tự tạm dừng; Console `0` lỗi đỏ, Network `0` phản hồi `404`/`500`.
3. **Dừng tiến trình `node serve.js`** sau khi kiểm thử xong.

---

### Bước 7 — Quy trình Git commit & push lên GitHub

1. Kiểm tra trạng thái kho mã tại `D:\Desktop\study\tu_vung_tieng_trung`:
   ```powershell
   git status -s
   git diff --stat
   ```
2. Xác nhận **chỉ có các tệp sạch thuộc video mới** (`datas/real-listening/index.json`, `datas/real-listening/<slug>.json`, và ảnh bìa trong `datas/real-listening/images/` nếu có). Tuyệt đối không để sót tệp tạm, ảnh chụp debug hay chỉnh sửa ngoài phạm vi.
3. Commit rõ ràng bằng tiếng Việt và đẩy lên nhánh `main` của kho `https://github.com/nengoilaHoang/tu-vung-tieng-trung.git` (**tuyệt đối không dùng `--force`**):
   ```powershell
   git add datas/real-listening/index.json datas/real-listening/<slug>.json
   # Nếu có ảnh bìa riêng, thêm: git add datas/real-listening/images/<slug>.svg
   git commit -m "feat: thêm video Nghe thực chiến «<Tên Việt>» (<N> đoạn, <M> khẩu ngữ & từ vựng, <Q> câu hỏi)"
   git pull --rebase origin main
   git push origin main
   ```

---

## Checklist chốt trước khi bàn giao

- [ ] Video là tiếng Phổ thông **hiện đại** nói tự nhiên (talkshow / phỏng vấn / phim đô thị hiện đại / vlog đời sống — **không** cổ trang, MV hay TTS), thời lượng thật `60–150s`.
- [ ] Đã kiểm chứng `/embed/<youtubeId>` kèm `Referer` (`status === "OK"`, `playableInEmbed === true`), `oEmbed` HTTP `200`, và trích xuất `captionTracks` thật qua Innertube `ANDROID 20.10.38` (không bịa lời/mốc thời gian).
- [ ] Đã chuyển toàn bộ `hanzi` sang Giản thể, gom `8–25` đoạn tăng dần đơn điệu, đủ `pinyin`, `vietnamese`, `listeningNoteVi`, `reductions`, `tokens` khớp substring 100%, `grammarIds`, `charsPerSec` chính xác.
- [ ] Kho `vocab[]` đủ `15–35` mục (`≥ 3` mục `filler`/`colloquial`, `2–5` mục `preListen`), đầy đủ Hán Việt, HSK, nói vs viết, ví dụ đời sống và `segmentIds` song hướng 100%.
- [ ] Bộ `quiz[]` có `≥ 3` câu (phủ `≥ 3` kỹ năng gồm `gist` + `colloquial`), `segmentIds` liên tiếp, `context.summaryVi` không làm lộ đáp án.
- [ ] `datas/real-listening/index.json` khớp 100% với `<slug>.json`; tất cả JSON mã hóa UTF-8 không BOM.
- [ ] Script Node kiểm tra 8 hạng mục đạt `0` lỗi; đã kiểm thử trực tiếp trên trình duyệt qua `node serve.js` (Desktop & Mobile) với `0` lỗi Console/HTTP.
- [ ] Đã dừng server test, `git status` sạch và đã commit + push chuẩn lên `origin main` (khi người dùng yêu cầu triển khai).
