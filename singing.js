(() => {
    "use strict";

    const CATALOG_URL = "datas/songs/index.json";
    const SONG_IMAGE_BASE = "datas/songs/images";
    const STORAGE_KEY = "gocTiengTrung.singing.v1";
    const SVG_NS = "http://www.w3.org/2000/svg";
    const ALLOWED_RATES = [0.65, 0.8, 1];
    const CLOZE_MAX_QUESTIONS = 10;

    const CATEGORY_LABELS = {
        word: "Từ vựng",
        idiom: "Thành ngữ",
        grammar: "Ngữ pháp",
        poetic: "Hình ảnh thơ",
    };

    const SECTION_TYPE_LABELS = {
        intro: "Mở đầu",
        verse: "Lời",
        "pre-chorus": "Tiền điệp khúc",
        chorus: "Điệp khúc",
        bridge: "Đoạn chuyển",
        outro: "Kết bài",
    };

    /* ---------- DOM References (per docs/singing-ux-spec.md §4.2) ---------- */

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const singPanel = $("#sing-panel");
    if (!singPanel) {
        window.GocTiengTrungSing = {
            onEnter() {},
            onLeave() {},
            loadSong() {},
            getState() {
                return { mounted: false };
            },
        };
        return;
    }

    const dom = {
        panel: singPanel,
        status: $("#sing-status"),
        workspace: $("#sing-workspace"),
        songPickerBar: $("#sing-song-picker-bar"),
        songPicker: $("#sing-song-picker"),
        catalogCount: $("#sing-catalog-count"),

        // Hero
        coverImg: $("#sing-cover-img"),
        levelTag: $("#sing-level-tag"),
        tempoTag: $("#sing-tempo-tag"),
        masteryPill: $("#sing-mastery-pill"),
        titleHanzi: $("#sing-title-hanzi"),
        titlePinyin: $("#sing-title-pinyin"),
        titleVi: $("#sing-title-vi"),
        titleMeaning: $("#sing-title-meaning"),
        credits: $("#sing-credits"),
        summaryVi: $("#sing-summary-vi"),
        aliasNote: $("#sing-alias-note"),
        aliasTitle: $("#sing-alias-title"),
        aliasBody: $("#sing-alias-body"),
        refLinks: $("#sing-ref-links"),

        // Sub-view tabs
        subtabs: $("#sing-subtabs"),
        subtabLyrics: $("#sing-subtab-lyrics"),
        subtabVocab: $("#sing-subtab-vocab"),
        subtabCloze: $("#sing-subtab-cloze"),
        vocabCountBadge: $("#sing-vocab-count-badge"),
        viewLyrics: $("#sing-view-lyrics"),
        viewVocab: $("#sing-view-vocab"),
        viewCloze: $("#sing-view-cloze"),

        // Audio/TTS Console
        console: $("#sing-console"),
        soundwave: $("#sing-soundwave"),
        liveText: $("#sing-live-text"),
        audioSourceBadge: $("#sing-audio-source-badge"),
        speedBtns: $$(".sing-speed-btn", singPanel),
        prevBtn: $("#sing-prev-btn"),
        playBtn: $("#sing-play-btn"),
        playLabel: $("#sing-play-label"),
        stopBtn: $("#sing-stop-btn"),
        nextBtn: $("#sing-next-btn"),
        playSectionBtn: $("#sing-play-section-btn"),
        noSpeech: $("#sing-no-speech"),

        // A-B Loop
        loopLineBtn: $("#sing-loop-line-btn"),
        abSetABtn: $("#sing-ab-set-a-btn"),
        abSetBBtn: $("#sing-ab-set-b-btn"),
        abToggleBtn: $("#sing-ab-toggle-btn"),
        abClearBtn: $("#sing-ab-clear-btn"),
        abStatus: $("#sing-ab-status"),

        // Local Audio & LRC
        mediaDetails: $("#sing-media-details"),
        audioEl: $("#sing-audio-el"),
        audioFile: $("#sing-audio-file"),
        audioFilename: $("#sing-audio-filename"),
        audioClearBtn: $("#sing-audio-clear-btn"),
        audioScrubberRow: $("#sing-audio-scrubber-row"),
        audioSeek: $("#sing-audio-seek"),
        audioTime: $("#sing-audio-time"),
        lrcFile: $("#sing-lrc-file"),
        lrcStatus: $("#sing-lrc-status"),
        offsetDecBtn: $("#sing-offset-dec-btn"),
        offsetValue: $("#sing-offset-value"),
        offsetIncBtn: $("#sing-offset-inc-btn"),
        offsetResetBtn: $("#sing-offset-reset-btn"),

        // Voice Shadowing Recorder
        recorderDetails: $("#sing-recorder-details"),
        recTarget: $("#sing-rec-target"),
        recToggleBtn: $("#sing-rec-toggle-btn"),
        recToggleLabel: $("#sing-rec-toggle-label"),
        recPlayBtn: $("#sing-rec-play-btn"),
        recCompareBtn: $("#sing-rec-compare-btn"),
        recClearBtn: $("#sing-rec-clear-btn"),
        recStatus: $("#sing-rec-status"),
        recAudio: $("#sing-rec-audio"),

        // Vocab Inspector & Mobile Sheet
        inspectorBackdrop: $("#sing-inspector-backdrop"),
        vocabInspector: $("#sing-vocab-inspector"),
        inspectorCloseBtn: $("#sing-inspector-close-btn"),
        inspectorEmpty: $("#sing-inspector-empty"),
        inspectorBody: $("#sing-inspector-body"),
        inspCategory: $("#sing-insp-category"),
        inspHsk: $("#sing-insp-hsk"),
        inspMasteredBtn: $("#sing-insp-mastered-btn"),
        inspMasteredLabel: $("#sing-insp-mastered-label"),
        inspHanzi: $("#sing-insp-hanzi"),
        inspSpeakBtn: $("#sing-insp-speak-btn"),
        inspPinyin: $("#sing-insp-pinyin"),
        inspHanviet: $("#sing-insp-hanviet"),
        inspMeaning: $("#sing-insp-meaning"),
        inspExplanation: $("#sing-insp-explanation"),
        inspToneNote: $("#sing-insp-tone-note"),
        inspLyricRef: $("#sing-insp-lyric-ref"),
        inspExample: $("#sing-insp-example"),
        inspExHanzi: $("#sing-insp-ex-hanzi"),
        inspExPinyin: $("#sing-insp-ex-pinyin"),
        inspExMeaning: $("#sing-insp-ex-meaning"),
        inspExSpeakBtn: $("#sing-insp-ex-speak-btn"),

        // Lyric Sheet
        lyricsCard: $("#sing-lyrics-card"),
        sectionNav: $("#sing-section-nav"),
        togglePinyin: $("#sing-toggle-pinyin"),
        toggleVi: $("#sing-toggle-vi"),
        toggleTips: $("#sing-toggle-tips"),
        toggleAutoscroll: $("#sing-toggle-autoscroll"),
        guideBox: $("#sing-guide-box"),
        lyricsList: $("#sing-lyrics-list"),

        // Sub-View 2: Vocab Explorer
        vocabProgressText: $("#sing-vocab-progress-text"),
        vocabProgress: $("#sing-vocab-progress"),
        vocabSearch: $("#sing-vocab-search"),
        vocabCatFilters: $("#sing-vocab-cat-filters"),
        vocabSectionFilter: $("#sing-vocab-section-filter"),
        vocabHskFilter: $("#sing-vocab-hsk-filter"),
        vocabUnmasteredOnly: $("#sing-vocab-unmastered-only"),
        vocabResultCount: $("#sing-vocab-result-count"),
        vocabGrid: $("#sing-vocab-grid"),
        vocabEmpty: $("#sing-vocab-empty"),

        // Sub-View 3: Cloze Active Recall
        clozeScope: $("#sing-cloze-scope"),
        clozeMode: $("#sing-cloze-mode"),
        clozeRestartBtn: $("#sing-cloze-restart-btn"),
        clozeProgressText: $("#sing-cloze-progress-text"),
        clozeProgress: $("#sing-cloze-progress"),
        clozeStreak: $("#sing-cloze-streak"),
        clozeScore: $("#sing-cloze-score"),
        clozeAccuracy: $("#sing-cloze-accuracy"),
        clozeStage: $("#sing-cloze-stage"),
        clozeSectionTag: $("#sing-cloze-section-tag"),
        clozeSpeakLineBtn: $("#sing-cloze-speak-line-btn"),
        clozePrevLine: $("#sing-cloze-prev-line"),
        clozePromptHanzi: $("#sing-cloze-prompt-hanzi"),
        clozeViCue: $("#sing-cloze-vi-cue"),
        clozeHintBtn: $("#sing-cloze-hint-btn"),
        clozeHints: $("#sing-cloze-hints"),
        clozeChoices: $("#sing-cloze-choices"),
        clozeTypeWrap: $("#sing-cloze-type-wrap"),
        clozeInput: $("#sing-cloze-input"),
        clozeSubmitBtn: $("#sing-cloze-submit-btn"),
        clozeFeedback: $("#sing-cloze-feedback"),
        clozeFeedbackMsg: $("#sing-cloze-feedback-msg"),
        clozeFeedbackDetail: $("#sing-cloze-feedback-detail"),
        clozeNextBtn: $("#sing-cloze-next-btn"),
        clozeSummary: $("#sing-cloze-summary"),
        clozeSummarySeal: $("#sing-cloze-summary-seal"),
        clozeSummarySealHanzi: $("#sing-cloze-summary-seal-hanzi"),
        clozeSummaryRank: $("#sing-cloze-summary-rank"),
        clozeSummaryTitle: $("#sing-cloze-summary-title"),
        clozeSummaryAccuracy: $("#sing-cloze-summary-accuracy"),
        clozeSummaryStreak: $("#sing-cloze-summary-streak"),
        clozeSummaryScore: $("#sing-cloze-summary-score"),
        clozeMissedList: $("#sing-cloze-missed-list"),
        clozeReviewBtn: $("#sing-cloze-review-btn"),
        clozeReplayBtn: $("#sing-cloze-replay-btn"),
        clozeBackLyricsBtn: $("#sing-cloze-back-lyrics-btn"),
    };

    /* ---------- Storage ---------- */

    function normalizeRate(value) {
        const num = Number(value);
        return ALLOWED_RATES.includes(num) ? num : 1;
    }

    function defaultStore() {
        return {
            lastSong: null,
            prefs: {
                showPinyin: true,
                showVi: true,
                showTips: true,
                autoScroll: true,
                ttsRate: 1,
                clozeInputMode: "choices",
            },
            songs: {},
        };
    }

    function loadStore() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultStore();
            const parsed = JSON.parse(raw);
            return {
                lastSong: typeof parsed.lastSong === "string" ? parsed.lastSong : null,
                prefs: {
                    showPinyin: parsed.prefs?.showPinyin !== false,
                    showVi: parsed.prefs?.showVi !== false,
                    showTips: parsed.prefs?.showTips !== false,
                    autoScroll: parsed.prefs?.autoScroll !== false,
                    ttsRate: normalizeRate(parsed.prefs?.ttsRate),
                    clozeInputMode: parsed.prefs?.clozeInputMode === "type" ? "type" : "choices",
                },
                songs: parsed.songs && typeof parsed.songs === "object" ? parsed.songs : {},
            };
        } catch {
            return defaultStore();
        }
    }

    function saveStore() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
        } catch {
            // Ignore quota/private mode errors.
        }
    }

    function getSongProgress(slug) {
        if (!slug) {
            return {
                masteredVocabIds: [],
                lastLineId: null,
                syncOffsetSec: 0,
                clozeBestAccuracy: null,
                clozeCompletions: 0,
            };
        }
        if (!state.store.songs[slug] || typeof state.store.songs[slug] !== "object") {
            state.store.songs[slug] = {
                masteredVocabIds: [],
                lastLineId: null,
                syncOffsetSec: 0,
                clozeBestAccuracy: null,
                clozeCompletions: 0,
            };
        }
        const rec = state.store.songs[slug];
        if (!Array.isArray(rec.masteredVocabIds)) rec.masteredVocabIds = [];
        if (typeof rec.syncOffsetSec !== "number" || !Number.isFinite(rec.syncOffsetSec)) {
            rec.syncOffsetSec = 0;
        }
        if (typeof rec.clozeCompletions !== "number") rec.clozeCompletions = 0;
        if (typeof rec.clozeBestAccuracy !== "number") rec.clozeBestAccuracy = null;
        return rec;
    }

    /* ---------- State ---------- */

    const state = {
        store: loadStore(),
        catalog: null,
        catalogPromise: null,
        songCache: new Map(),
        loadRequestId: 0,
        active: false,

        currentSlug: null,
        song: null,
        sectionById: new Map(),
        vocabById: new Map(),
        lineById: new Map(),
        lineIndexById: new Map(),
        lineTimings: [], // [{ startSec, endSec }]

        subView: "lyrics", // "lyrics" | "vocab" | "cloze"
        currentLineIndex: 0,
        selectedVocabId: null,
        mobileSheetOpen: false,

        // Playback (TTS or local audio)
        isPlaying: false,
        isPaused: false,
        finished: false,
        playScope: null, // "all" | "section" | "single" | "ab" | null
        playSectionId: null,
        playbackToken: 0,
        nextTimerId: null,

        // Looping
        loopLine: false,
        abStart: null,
        abEnd: null,
        abEnabled: false,

        // Local audio & LRC
        hasLocalAudio: false,
        audioObjectUrl: null,
        audioFilename: "",
        audioSeeking: false,
        lrcLoadedName: null,

        // Shadowing Recorder
        recorderSupported:
            typeof navigator !== "undefined" &&
            Boolean(navigator.mediaDevices?.getUserMedia) &&
            typeof MediaRecorder !== "undefined",
        mediaRecorder: null,
        mediaStream: null,
        recChunks: [],
        isRecording: false,
        recStartedAt: 0,
        recTimerId: null,
        recObjectUrl: null,
        recCompareToken: 0,

        // Vocab Explorer filters
        vocabSearchQuery: "",
        vocabCategoryFilter: "all",
        vocabSectionFilter: "all",
        vocabHskFilter: "all",
        vocabUnmasteredOnly: false,

        // Cloze Active Recall
        clozeScope: "all", // "all" | "chorus" | "unmastered"
        clozePool: [],
        clozeIndex: 0,
        clozePhase: "answering", // "answering" | "resolved" | "finished" | "empty"
        clozeIsReview: false,
        clozeHintsUsed: 0,
        clozeScore: 0,
        clozeWrongCount: 0,
        clozeStreak: 0,
        clozeBestStreak: 0,
        clozeMissed: [], // array of question objects
        clozeCurrentChoices: [],
        clozeIsComposing: false,
        clozeLastCompEndAt: 0,

        // Rendered line DOM cache
        lineElements: [],
        sectionPillElements: new Map(),
    };

    /* ---------- Bridge & Speech Helpers ---------- */

    function getBridge() {
        return window.GocTiengTrungApp || null;
    }

    function isSpeechSupported() {
        const bridge = getBridge();
        if (bridge && typeof bridge.speechSupported === "boolean") {
            return bridge.speechSupported;
        }
        return (
            typeof window !== "undefined" &&
            "speechSynthesis" in window &&
            typeof SpeechSynthesisUtterance === "function"
        );
    }

    function getZhVoice() {
        const bridge = getBridge();
        if (bridge?.getChineseVoice) {
            return bridge.getChineseVoice();
        }
        if (!isSpeechSupported()) return null;
        try {
            const voices = window.speechSynthesis.getVoices() || [];
            return (
                voices.find((v) => /^zh[-_]CN$/i.test(v.lang)) ||
                voices.find((v) => /^zh/i.test(v.lang)) ||
                null
            );
        } catch {
            return null;
        }
    }

    function cancelSpeech() {
        if (!isSpeechSupported()) return;
        try {
            window.speechSynthesis.cancel();
        } catch {
            // Ignore cancel errors.
        }
    }

    function speakSnippet(text, triggerEl = null) {
        if (!isSpeechSupported() || !text) return;
        const cleanText = String(text).replace(/[…·•]+/g, " ").trim();
        if (!cleanText) return;

        // If continuous TTS reading is running, pause it so utterances don't fight.
        if (state.isPlaying && !state.hasLocalAudio) {
            pausePlayback();
        }

        const rate = state.store.prefs.ttsRate;
        const bridge = getBridge();
        if (bridge?.speakChinese) {
            bridge.speakChinese(cleanText, triggerEl, { rate });
            return;
        }

        try {
            cancelSpeech();
            const utt = new SpeechSynthesisUtterance(cleanText);
            utt.lang = "zh-CN";
            utt.rate = rate;
            const voice = getZhVoice();
            if (voice) utt.voice = voice;
            if (triggerEl) {
                triggerEl.classList.add("is-speaking");
                const clear = () => triggerEl.classList.remove("is-speaking");
                utt.onend = clear;
                utt.onerror = clear;
            }
            window.speechSynthesis.speak(utt);
        } catch {
            triggerEl?.classList.remove("is-speaking");
        }
    }

    /* ---------- General Utilities ---------- */

    function setText(el, value) {
        if (el) el.textContent = value ?? "";
    }

    function setButtonText(btn, value) {
        if (!btn) return;
        const span = btn.querySelector("span");
        if (span) {
            span.textContent = value ?? "";
        } else {
            btn.textContent = value ?? "";
        }
    }

    function setHidden(el, hidden) {
        if (el) el.hidden = Boolean(hidden);
    }

    function shuffle(list) {
        const arr = [...list];
        for (let i = arr.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function formatClock(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
        const total = Math.floor(seconds);
        const mins = Math.floor(total / 60);
        const secs = total % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }

    function formatOffset(sec) {
        const rounded = Math.round((Number(sec) || 0) * 10) / 10;
        if (Math.abs(rounded) < 0.05) return "0.0s";
        return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)}s`;
    }

    function formatHanziTitle(titleHanzi) {
        if (!titleHanzi) return "";
        return titleHanzi.startsWith("《") ? titleHanzi : `《${titleHanzi}》`;
    }

    function normalizeSearchText(str) {
        return String(str || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/\s+/g, " ")
            .trim();
    }

    function normalizeHanziCompare(str) {
        return String(str || "")
            .replace(/[\s\u3000，,。.！!？?、；;：:「」『』“”"'《》()（）…\-—]/g, "")
            .trim();
    }

    function createSpeakerSvg() {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "16");
        svg.setAttribute("height", "16");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.9");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        const p1 = document.createElementNS(SVG_NS, "path");
        p1.setAttribute("d", "M11 5 6 9H2v6h4l5 4V5Z");
        const p2 = document.createElementNS(SVG_NS, "path");
        p2.setAttribute("d", "M15.5 8.5a5 5 0 0 1 0 7");
        svg.append(p1, p2);
        return svg;
    }

    function createMiniPlaySvg() {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "14");
        svg.setAttribute("height", "14");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("aria-hidden", "true");
        const path = document.createElementNS(SVG_NS, "path");
        path.setAttribute("d", "M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2Z");
        svg.append(path);
        return svg;
    }

    function createMiniStopSvg() {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "13");
        svg.setAttribute("height", "13");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("aria-hidden", "true");
        const rect = document.createElementNS(SVG_NS, "rect");
        rect.setAttribute("x", "6");
        rect.setAttribute("y", "6");
        rect.setAttribute("width", "12");
        rect.setAttribute("height", "12");
        rect.setAttribute("rx", "2");
        svg.append(rect);
        return svg;
    }

    function createExternalLinkSvg() {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "14");
        svg.setAttribute("height", "14");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "1.9");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");
        const p1 = document.createElementNS(SVG_NS, "path");
        p1.setAttribute("d", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6");
        const p2 = document.createElementNS(SVG_NS, "path");
        p2.setAttribute("d", "M15 3h6v6");
        const p3 = document.createElementNS(SVG_NS, "path");
        p3.setAttribute("d", "M10 14 21 3");
        svg.append(p1, p2, p3);
        return svg;
    }

    function isSafeExternalUrl(url) {
        if (typeof url !== "string") return false;
        try {
            const parsed = new URL(url);
            return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
            return false;
        }
    }

    /* ---------- Catalog & Song Data Fetching ---------- */

    async function ensureCatalog() {
        if (state.catalog) return state.catalog;
        if (state.catalogPromise) return state.catalogPromise;

        state.catalogPromise = (async () => {
            const res = await fetch(CATALOG_URL, { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (!Array.isArray(data.songs) || !data.songs.length) {
                throw new Error("Danh mục bài hát đang trống.");
            }
            state.catalog = data;
            updateGlobalSingBadge();
            return data;
        })();

        try {
            return await state.catalogPromise;
        } catch (err) {
            state.catalogPromise = null;
            throw err;
        }
    }

    async function fetchSongData(entry) {
        if (state.songCache.has(entry.slug)) {
            return state.songCache.get(entry.slug);
        }
        const url = entry.file || `datas/songs/${entry.slug}.json`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const song = await res.json();
        if (!Array.isArray(song.lines) || !song.lines.length || !Array.isArray(song.vocab)) {
            throw new Error("Dữ liệu bài hát chưa đầy đủ.");
        }
        state.songCache.set(entry.slug, song);
        return song;
    }

    function getMasteredSet(slug = state.currentSlug) {
        const rec = getSongProgress(slug);
        return new Set(rec.masteredVocabIds);
    }

    function updateGlobalSingBadge() {
        const bridge = getBridge();
        if (!bridge?.setSingTabBadge) return;
        const songs = state.catalog?.songs || [];
        if (state.song) {
            const validIds = new Set(state.song.vocab.map((v) => v.id));
            const mastered = getSongProgress(state.currentSlug).masteredVocabIds.filter((id) =>
                validIds.has(id)
            ).length;
            if (mastered > 0) {
                bridge.setSingTabBadge(`${mastered}/${state.song.vocab.length} từ`);
                return;
            }
        }
        if (songs.length > 0) {
            bridge.setSingTabBadge(`${songs.length} bài`);
        } else {
            bridge.setSingTabBadge("");
        }
    }

    /* ---------- Song Picker & Hero Rendering ---------- */

    function renderSongPicker() {
        const songs = state.catalog?.songs || [];
        setText(dom.catalogCount, `${songs.length} bài hát`);
        if (!dom.songPicker) return;

        const frag = document.createDocumentFragment();
        for (const entry of songs) {
            const isCurrent = entry.slug === state.currentSlug;
            const prog = getSongProgress(entry.slug);
            const totalVocab = Number(entry.vocabCount) || 0;
            const masteredCount = Math.min(totalVocab, prog.masteredVocabIds.length);

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sing-song-pill";
            btn.dataset.songSlug = entry.slug;
            if (entry.accentColor) {
                btn.style.setProperty("--song-accent", entry.accentColor);
            }
            if (isCurrent) {
                btn.classList.add("is-active");
                btn.setAttribute("aria-current", "true");
            }

            if (entry.cover) {
                const thumb = document.createElement("img");
                thumb.className = "sing-song-pill-thumb";
                thumb.src = `${SONG_IMAGE_BASE}/${entry.cover}`;
                thumb.alt = "";
                thumb.loading = "lazy";
                btn.append(thumb);
            }

            const body = document.createElement("span");
            body.className = "sing-song-pill-body";

            const top = document.createElement("span");
            top.className = "sing-song-pill-top";

            const hz = document.createElement("span");
            hz.className = "sing-song-pill-hanzi";
            hz.lang = "zh-CN";
            hz.textContent = formatHanziTitle(entry.titleHanzi);

            const titleSpan = document.createElement("span");
            titleSpan.className = "sing-song-pill-title";
            titleSpan.textContent = entry.title;

            top.append(hz, titleSpan);

            const sub = document.createElement("span");
            sub.className = "sing-song-pill-sub";
            sub.textContent =
                totalVocab > 0 && masteredCount > 0
                    ? `${entry.artist} · Thuộc ${masteredCount}/${totalVocab} từ`
                    : `${entry.artist}${totalVocab > 0 ? ` · ${totalVocab} từ` : ""}`;

            body.append(top, sub);
            btn.append(body);

            btn.addEventListener("click", () => {
                if (entry.slug !== state.currentSlug) {
                    loadSong(entry.slug, { updateUrl: true });
                }
            });

            frag.append(btn);
        }

        dom.songPicker.replaceChildren(frag);
    }

    function renderHero(song) {
        if (dom.coverImg) {
            dom.coverImg.src = song.cover ? `${SONG_IMAGE_BASE}/${song.cover}` : "";
            dom.coverImg.alt = `Ảnh bìa bài hát ${formatHanziTitle(song.titleHanzi)} (${song.title})`;
        }

        setText(dom.levelTag, song.level || "HSK 3–5");

        const tempoParts = [];
        if (song.bpm) tempoParts.push(`♩ ${song.bpm} BPM`);
        if (song.genre) tempoParts.push(song.genre);
        else if (song.mood) tempoParts.push(song.mood);
        setText(dom.tempoTag, tempoParts.join(" · "));
        setHidden(dom.tempoTag, tempoParts.length === 0);

        setText(dom.titleHanzi, formatHanziTitle(song.titleHanzi));
        setText(dom.titlePinyin, song.titlePinyin || "");
        setText(dom.titleVi, song.title || "");
        setText(dom.titleMeaning, song.titleMeaningVi || "");
        setHidden(dom.titleMeaning, !song.titleMeaningVi);

        const creditParts = [];
        if (song.artist) creditParts.push(`Trình bày: ${song.artist}`);
        const lyricist = song.credits?.lyricist;
        const composer = song.credits?.composer;
        if (lyricist && composer && lyricist === composer) {
            creditParts.push(`Lời & Nhạc: ${lyricist}`);
        } else {
            if (lyricist) creditParts.push(`Lời: ${lyricist}`);
            if (composer) creditParts.push(`Nhạc: ${composer}`);
        }
        if (song.credits?.arranger) creditParts.push(`Phối khí: ${song.credits.arranger}`);
        if (song.year) creditParts.push(`Năm ${song.year}`);
        setText(dom.credits, creditParts.join(" · "));
        setHidden(dom.credits, creditParts.length === 0);

        setText(dom.summaryVi, song.summaryVi || "");
        setHidden(dom.summaryVi, !song.summaryVi);

        // Alias note (e.g. 《海屿你》 vs 海岛你)
        if (song.aliasNote && (song.aliasNote.titleVi || song.aliasNote.bodyVi)) {
            setText(dom.aliasTitle, song.aliasNote.titleVi || "Lưu ý tên bài hát");
            setText(dom.aliasBody, song.aliasNote.bodyVi || "");
            setHidden(dom.aliasNote, false);
        } else {
            setHidden(dom.aliasNote, true);
        }

        // Reference links
        if (dom.refLinks) {
            const links = Array.isArray(song.referenceLinks)
                ? song.referenceLinks.filter((l) => l && l.label && isSafeExternalUrl(l.url))
                : [];
            const frag = document.createDocumentFragment();
            for (const link of links) {
                const a = document.createElement("a");
                a.className = "sing-ref-link";
                a.href = link.url;
                a.target = "_blank";
                a.rel = "noopener noreferrer";
                if (link.kind) a.dataset.kind = link.kind;
                const labelSpan = document.createElement("span");
                labelSpan.textContent = link.label;
                a.append(labelSpan, createExternalLinkSvg());
                frag.append(a);
            }
            dom.refLinks.replaceChildren(frag);
            setHidden(dom.refLinks, links.length === 0);
        }

        // Singing Guide Box
        if (dom.guideBox) {
            const guides = Array.isArray(song.singingGuideVi) ? song.singingGuideVi.filter(Boolean) : [];
            if (guides.length) {
                const frag = document.createDocumentFragment();
                const title = document.createElement("strong");
                title.className = "sing-guide-title";
                title.textContent = "Mẹo tập hát nhanh:";
                frag.append(title);
                const ul = document.createElement("ul");
                ul.className = "sing-guide-list";
                for (const tip of guides) {
                    const li = document.createElement("li");
                    li.textContent = tip;
                    ul.append(li);
                }
                frag.append(ul);
                dom.guideBox.replaceChildren(frag);
                setHidden(dom.guideBox, false);
            } else {
                dom.guideBox.replaceChildren();
                setHidden(dom.guideBox, true);
            }
        }

        updateMasteryIndicators();
    }

    function updateMasteryIndicators() {
        const song = state.song;
        if (!song) return;
        const total = song.vocab.length;
        const validIds = new Set(song.vocab.map((v) => v.id));
        const prog = getSongProgress(state.currentSlug);
        prog.masteredVocabIds = prog.masteredVocabIds.filter((id) => validIds.has(id));
        const mastered = prog.masteredVocabIds.length;

        setText(dom.masteryPill, `Đã thuộc ${mastered} / ${total} từ`);
        setText(dom.vocabCountBadge, String(total));
        setHidden(dom.vocabCountBadge, total === 0);

        setText(dom.vocabProgressText, `Đã thuộc ${mastered} / ${total} từ`);
        if (dom.vocabProgress) {
            dom.vocabProgress.max = Math.max(1, total);
            dom.vocabProgress.value = mastered;
        }

        updateGlobalSingBadge();
        renderSongPicker();
    }

    /* ---------- Token Highlighting & Lyric Sheet ---------- */

    function findNthOccurrence(haystack, needle, n) {
        if (!needle || n < 0) return -1;
        let from = 0;
        let found = -1;
        for (let count = 0; count <= n; count += 1) {
            found = haystack.indexOf(needle, from);
            if (found === -1) return -1;
            from = found + needle.length;
        }
        return found;
    }

    function overlapsAny(start, end, occupied) {
        for (const span of occupied) {
            if (start < span.end && end > span.start) return true;
        }
        return false;
    }

    function buildLyricHanziFragment(line, lineIndex) {
        const text = line.hanzi || "";
        const rawTokens = Array.isArray(line.tokens) ? line.tokens : [];
        const masteredSet = getMasteredSet();

        const validTokens = rawTokens.filter(
            (t) => t && typeof t.text === "string" && t.text.length > 0 && state.vocabById.has(t.vocabId)
        );

        const occupied = [];

        // Pass 1: explicit occurrence tokens first (longest first if tie)
        const explicitTokens = validTokens
            .filter((t) => Number.isInteger(t.occurrence) && t.occurrence >= 0)
            .sort((a, b) => b.text.length - a.text.length);

        for (const tok of explicitTokens) {
            const idx = findNthOccurrence(text, tok.text, tok.occurrence);
            if (idx !== -1 && !overlapsAny(idx, idx + tok.text.length, occupied)) {
                occupied.push({
                    start: idx,
                    end: idx + tok.text.length,
                    text: tok.text,
                    vocabId: tok.vocabId,
                });
            }
        }

        // Pass 2: remaining tokens, longest-first so longer idioms/phrases win over substrings
        const implicitTokens = validTokens
            .filter((t) => !(Number.isInteger(t.occurrence) && t.occurrence >= 0))
            .sort((a, b) => b.text.length - a.text.length);

        for (const tok of implicitTokens) {
            let searchFrom = 0;
            while (searchFrom < text.length) {
                const idx = text.indexOf(tok.text, searchFrom);
                if (idx === -1) break;
                const end = idx + tok.text.length;
                if (!overlapsAny(idx, end, occupied)) {
                    occupied.push({
                        start: idx,
                        end,
                        text: tok.text,
                        vocabId: tok.vocabId,
                    });
                    break;
                }
                searchFrom = idx + 1;
            }
        }

        occupied.sort((a, b) => a.start - b.start);

        const frag = document.createDocumentFragment();
        let cursor = 0;

        for (const span of occupied) {
            if (span.start > cursor) {
                frag.append(document.createTextNode(text.slice(cursor, span.start)));
            }
            const vocab = state.vocabById.get(span.vocabId);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sing-token";
            btn.dataset.vocabId = span.vocabId;
            btn.dataset.category = vocab?.category || "word";
            btn.lang = "zh-CN";
            btn.textContent = span.text;
            btn.title = vocab
                ? `${vocab.hanzi} (${vocab.pinyin}) — ${vocab.meaningVi}`
                : span.text;
            if (masteredSet.has(span.vocabId)) btn.classList.add("is-mastered");
            if (state.selectedVocabId === span.vocabId) btn.classList.add("is-selected");

            btn.addEventListener("click", (event) => {
                event.stopPropagation();
                selectLine(lineIndex, { scroll: false });
                inspectVocab(span.vocabId, { openMobileSheet: true });
            });
            frag.append(btn);
            cursor = span.end;
        }

        if (cursor < text.length) {
            frag.append(document.createTextNode(text.slice(cursor)));
        }

        return frag;
    }

    function renderSectionNav(song) {
        if (!dom.sectionNav) return;
        const frag = document.createDocumentFragment();
        const pillMap = new Map();

        for (const sec of song.sections) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sing-section-pill";
            btn.dataset.sectionId = sec.id;
            btn.dataset.sectionType = sec.type || "verse";
            btn.textContent = sec.label;
            if (sec.labelVi) btn.title = sec.labelVi;

            btn.addEventListener("click", () => {
                const firstIdx = song.lines.findIndex((l) => l.sectionId === sec.id);
                if (firstIdx !== -1) {
                    selectLine(firstIdx, { scroll: false });
                }
                const groupEl = dom.lyricsList?.querySelector(
                    `.sing-section-group[data-section-id="${CSS.escape(sec.id)}"]`
                );
                groupEl?.scrollIntoView?.({ behavior: "smooth", block: "start" });
            });

            pillMap.set(sec.id, btn);
            frag.append(btn);
        }

        state.sectionPillElements = pillMap;
        dom.sectionNav.replaceChildren(frag);
    }

    function renderLyricsSheet(song) {
        if (!dom.lyricsList) return;
        const masteredSet = getMasteredSet();
        const frag = document.createDocumentFragment();
        const lineElements = new Array(song.lines.length);

        // Group lines by sectionId preserving song.sections order (plus any orphan lines safely)
        const linesBySection = new Map();
        for (const sec of song.sections) {
            linesBySection.set(sec.id, []);
        }
        song.lines.forEach((line, idx) => {
            if (!linesBySection.has(line.sectionId)) {
                linesBySection.set(line.sectionId, []);
            }
            linesBySection.get(line.sectionId).push({ line, idx });
        });

        for (const sec of song.sections) {
            const entries = linesBySection.get(sec.id) || [];
            if (!entries.length) continue;

            const group = document.createElement("div");
            group.className = "sing-section-group";
            group.dataset.sectionId = sec.id;
            group.dataset.sectionType = sec.type || "verse";

            const head = document.createElement("header");
            head.className = "sing-section-head";

            const headLeft = document.createElement("div");
            headLeft.className = "sing-section-head-left";

            const badge = document.createElement("span");
            badge.className = "sing-section-badge";
            badge.dataset.sectionType = sec.type || "verse";
            badge.textContent = sec.label;

            const labelVi = document.createElement("strong");
            labelVi.className = "sing-section-label-vi";
            labelVi.textContent = sec.labelVi || SECTION_TYPE_LABELS[sec.type] || sec.label;

            headLeft.append(badge, labelVi);

            if (sec.emotionVi) {
                const emo = document.createElement("span");
                emo.className = "sing-section-emotion";
                emo.textContent = sec.emotionVi;
                headLeft.append(emo);
            }

            const secPlayBtn = document.createElement("button");
            secPlayBtn.type = "button";
            secPlayBtn.className = "sing-section-play-btn";
            secPlayBtn.dataset.action = "play-section";
            secPlayBtn.dataset.sectionId = sec.id;
            secPlayBtn.textContent = "▶ Đọc đoạn";
            secPlayBtn.addEventListener("click", () => playSection(sec.id));

            head.append(headLeft, secPlayBtn);
            group.append(head);

            for (const { line, idx } of entries) {
                const article = document.createElement("article");
                article.className = "sing-line";
                article.dataset.lineId = line.id;
                article.dataset.lineIndex = String(idx);
                article.dataset.sectionId = line.sectionId;

                const gutter = document.createElement("div");
                gutter.className = "sing-line-gutter";

                const playBtn = document.createElement("button");
                playBtn.type = "button";
                playBtn.className = "sing-line-play-btn";
                playBtn.dataset.action = "play-line";
                playBtn.dataset.lineIndex = String(idx);
                playBtn.setAttribute("aria-label", `Nghe câu ${idx + 1}`);
                playBtn.title = `Nghe câu ${idx + 1}`;
                playBtn.append(createMiniPlaySvg());
                playBtn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    handleLinePlayClick(idx);
                });

                const numSpan = document.createElement("span");
                numSpan.className = "sing-line-num";
                numSpan.textContent = String(idx + 1).padStart(2, "0");

                const abTag = document.createElement("span");
                abTag.className = "sing-ab-tag";
                abTag.hidden = true;

                gutter.append(playBtn, numSpan, abTag);

                const body = document.createElement("div");
                body.className = "sing-line-body";

                const hzDiv = document.createElement("div");
                hzDiv.className = "sing-line-hanzi";
                hzDiv.lang = "zh-CN";
                hzDiv.append(buildLyricHanziFragment(line, idx));

                const pyP = document.createElement("p");
                pyP.className = "sing-line-pinyin";
                pyP.lang = "zh-Latn-pinyin";
                pyP.textContent = line.pinyin || "";

                const viP = document.createElement("p");
                viP.className = "sing-line-vi";
                viP.textContent = line.meaningVi || "";

                body.append(hzDiv, pyP, viP);

                if (line.phrasing || line.singingTip) {
                    const tipP = document.createElement("p");
                    tipP.className = "sing-line-tip";

                    const tipTag = document.createElement("span");
                    tipTag.className = "sing-tip-tag";
                    tipTag.textContent = "Mẹo hát";
                    tipP.append(tipTag, document.createTextNode(" "));

                    if (line.phrasing) {
                        const phr = document.createElement("span");
                        phr.className = "sing-tip-phrasing";
                        phr.lang = "zh-CN";
                        phr.textContent = line.phrasing;
                        tipP.append(phr);
                    }
                    if (line.phrasing && line.singingTip) {
                        tipP.append(document.createTextNode(" · "));
                    }
                    if (line.singingTip) {
                        const tipText = document.createElement("span");
                        tipText.className = "sing-tip-text";
                        tipText.textContent = line.singingTip;
                        tipP.append(tipText);
                    }
                    body.append(tipP);
                }

                // Discontinuous grammar chips if line.grammarIds is non-empty
                const gIds = Array.isArray(line.grammarIds)
                    ? line.grammarIds.filter((id) => state.vocabById.has(id))
                    : [];
                if (gIds.length) {
                    const gRow = document.createElement("div");
                    gRow.className = "sing-line-grammar-row";
                    for (const gid of gIds) {
                        const gv = state.vocabById.get(gid);
                        const chip = document.createElement("button");
                        chip.type = "button";
                        chip.className = "sing-token sing-token-grammar-chip";
                        chip.dataset.vocabId = gid;
                        chip.dataset.category = gv.category || "grammar";
                        chip.textContent = `Cấu trúc: ${gv.hanzi}`;
                        if (masteredSet.has(gid)) chip.classList.add("is-mastered");
                        if (state.selectedVocabId === gid) chip.classList.add("is-selected");
                        chip.addEventListener("click", (event) => {
                            event.stopPropagation();
                            selectLine(idx, { scroll: false });
                            inspectVocab(gid, { openMobileSheet: true });
                        });
                        gRow.append(chip);
                    }
                    body.append(gRow);
                }

                const actions = document.createElement("div");
                actions.className = "sing-line-actions";

                const setABtn = document.createElement("button");
                setABtn.type = "button";
                setABtn.className = "sing-mini-ab-btn";
                setABtn.dataset.action = "set-a";
                setABtn.dataset.lineIndex = String(idx);
                setABtn.title = `Đặt câu ${idx + 1} làm mốc A`;
                setABtn.setAttribute("aria-label", `Đặt câu ${idx + 1} làm mốc A`);
                setABtn.textContent = "A";
                setABtn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    setAbPoint("a", idx);
                });

                const setBBtn = document.createElement("button");
                setBBtn.type = "button";
                setBBtn.className = "sing-mini-ab-btn";
                setBBtn.dataset.action = "set-b";
                setBBtn.dataset.lineIndex = String(idx);
                setBBtn.title = `Đặt câu ${idx + 1} làm mốc B`;
                setBBtn.setAttribute("aria-label", `Đặt câu ${idx + 1} làm mốc B`);
                setBBtn.textContent = "B";
                setBBtn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    setAbPoint("b", idx);
                });

                actions.append(setABtn, setBBtn);

                article.append(gutter, body, actions);
                article.addEventListener("click", () => {
                    if (state.hasLocalAudio && state.isPlaying) {
                        seekLocalAudioToLine(idx, { autoPlay: true });
                    } else if (state.isPlaying && !state.hasLocalAudio && idx !== state.currentLineIndex) {
                        playTtsLine(idx, state.playScope || "single");
                    } else {
                        selectLine(idx, { scroll: false });
                    }
                });

                lineElements[idx] = article;
                group.append(article);
            }

            frag.append(group);
        }

        state.lineElements = lineElements;
        dom.lyricsList.replaceChildren(frag);
        syncLyricDisplayToggles();
        syncLineVisualStates();
    }

    function syncLyricDisplayToggles() {
        const { showPinyin, showVi, showTips, autoScroll } = state.store.prefs;
        if (dom.lyricsCard) {
            dom.lyricsCard.classList.toggle("hide-pinyin", !showPinyin);
            dom.lyricsCard.classList.toggle("hide-vi", !showVi);
            dom.lyricsCard.classList.toggle("hide-tips", !showTips);
        }
        dom.togglePinyin?.setAttribute("aria-pressed", String(showPinyin));
        dom.toggleVi?.setAttribute("aria-pressed", String(showVi));
        dom.toggleTips?.setAttribute("aria-pressed", String(showTips));
        dom.toggleAutoscroll?.setAttribute("aria-pressed", String(autoScroll));
    }

    function syncLineVisualStates() {
        const song = state.song;
        if (!song) return;
        const activeLine = song.lines[state.currentLineIndex];
        const hasRange = state.abStart !== null && state.abEnd !== null;
        const rangeStart = hasRange ? Math.min(state.abStart, state.abEnd) : -1;
        const rangeEnd = hasRange ? Math.max(state.abStart, state.abEnd) : -1;

        state.lineElements.forEach((el, idx) => {
            if (!el) return;
            const isActive = idx === state.currentLineIndex;
            const isPlayingThis = isActive && state.isPlaying;
            const isStart = state.abStart === idx;
            const isEnd = state.abEnd === idx;
            const inRange = hasRange && idx >= rangeStart && idx <= rangeEnd;

            el.classList.toggle("is-active", isActive);
            el.classList.toggle("is-playing", isPlayingThis);
            el.classList.toggle("is-ab-start", isStart);
            el.classList.toggle("is-ab-end", isEnd);
            el.classList.toggle("is-in-ab-range", inRange);

            const playBtn = el.querySelector(".sing-line-play-btn");
            if (playBtn) {
                playBtn.classList.toggle("is-playing", isPlayingThis);
                playBtn.disabled = !state.hasLocalAudio && !isSpeechSupported();
                playBtn.setAttribute(
                    "aria-label",
                    isPlayingThis ? `Tạm dừng câu ${idx + 1}` : `Nghe câu ${idx + 1}`
                );
                playBtn.replaceChildren(isPlayingThis ? createMiniStopSvg() : createMiniPlaySvg());
            }

            const abTag = el.querySelector(".sing-ab-tag");
            if (abTag) {
                if (isStart && isEnd) {
                    abTag.textContent = "A–B";
                    abTag.hidden = false;
                } else if (isStart) {
                    abTag.textContent = "A";
                    abTag.hidden = false;
                } else if (isEnd) {
                    abTag.textContent = "B";
                    abTag.hidden = false;
                } else {
                    abTag.textContent = "";
                    abTag.hidden = true;
                }
            }

            const btnA = el.querySelector('.sing-mini-ab-btn[data-action="set-a"]');
            const btnB = el.querySelector('.sing-mini-ab-btn[data-action="set-b"]');
            if (btnA) {
                btnA.classList.toggle("is-active", isStart);
                btnA.setAttribute("aria-pressed", String(isStart));
            }
            if (btnB) {
                btnB.classList.toggle("is-active", isEnd);
                btnB.setAttribute("aria-pressed", String(isEnd));
            }
        });

        for (const [secId, pill] of state.sectionPillElements.entries()) {
            pill.classList.toggle("is-active", Boolean(activeLine && activeLine.sectionId === secId));
        }

        updateRecorderTarget();
    }

    function selectLine(index, { scroll = false, saveLast = true } = {}) {
        const lines = state.song?.lines || [];
        if (!lines.length) return;
        const clamped = Math.max(0, Math.min(lines.length - 1, index));
        state.currentLineIndex = clamped;
        state.finished = false;

        if (saveLast && state.currentSlug) {
            const prog = getSongProgress(state.currentSlug);
            prog.lastLineId = lines[clamped].id;
            saveStore();
        }

        if (!state.isPlaying) {
            setText(dom.liveText, `Câu ${clamped + 1} / ${lines.length} · ${lines[clamped].hanzi}`);
        }

        syncLineVisualStates();
        syncConsoleControls();

        if (scroll) {
            const el = state.lineElements[clamped];
            el?.scrollIntoView?.({ behavior: "smooth", block: "center" });
        }
    }

    /* ---------- Audio & TTS Playback Engine ---------- */

    function clearNextTimer() {
        if (state.nextTimerId) {
            clearTimeout(state.nextTimerId);
            state.nextTimerId = null;
        }
    }

    function getEffectiveTiming(index) {
        const timing = state.lineTimings[index];
        const offset = getSongProgress(state.currentSlug).syncOffsetSec || 0;
        if (!timing) return { startSec: 0, endSec: 0, valid: false };
        const startSec = Number.isFinite(timing.startSec) ? Math.max(0, timing.startSec + offset) : null;
        const endSec = Number.isFinite(timing.endSec) ? Math.max(0, timing.endSec + offset) : null;
        return {
            startSec: startSec ?? 0,
            endSec: endSec ?? (startSec !== null ? startSec + 4 : 0),
            valid: startSec !== null,
        };
    }

    function stopPlayback({ resetIndex = false, silent = false } = {}) {
        state.playbackToken += 1;
        state.recCompareToken += 1;
        clearNextTimer();
        cancelSpeech();

        if (dom.audioEl && state.hasLocalAudio) {
            try {
                dom.audioEl.pause();
                if (resetIndex) dom.audioEl.currentTime = 0;
            } catch {
                // Ignore audio errors.
            }
        }

        state.isPlaying = false;
        state.isPaused = false;
        state.playScope = null;
        state.playSectionId = null;

        if (resetIndex) {
            state.currentLineIndex = 0;
            state.finished = false;
        }

        if (!silent && state.song) {
            const total = state.song.lines.length;
            setText(dom.liveText, `Sẵn sàng · Câu ${state.currentLineIndex + 1} / ${total}`);
            syncLineVisualStates();
            syncConsoleControls();
        }
    }

    function pausePlayback() {
        state.playbackToken += 1;
        clearNextTimer();
        cancelSpeech();

        if (dom.audioEl && state.hasLocalAudio && !dom.audioEl.paused) {
            try {
                dom.audioEl.pause();
            } catch {
                // Ignore pause errors.
            }
        }

        state.isPlaying = false;
        state.isPaused = true;
        const total = state.song?.lines?.length || 0;
        setText(dom.liveText, `Tạm dừng · Câu ${state.currentLineIndex + 1} / ${total}`);
        syncLineVisualStates();
        syncConsoleControls();
    }

    function handleLinePlayClick(index) {
        if (state.isPlaying && state.currentLineIndex === index) {
            pausePlayback();
            return;
        }
        if (state.hasLocalAudio) {
            seekLocalAudioToLine(index, { autoPlay: true });
        } else {
            playTtsLine(index, "single");
        }
    }

    function playSection(sectionId) {
        const song = state.song;
        if (!song) return;
        const firstIdx = song.lines.findIndex((l) => l.sectionId === sectionId);
        if (firstIdx === -1) return;

        if (state.hasLocalAudio) {
            state.playScope = "section";
            state.playSectionId = sectionId;
            seekLocalAudioToLine(firstIdx, { autoPlay: true });
        } else {
            state.playSectionId = sectionId;
            playTtsLine(firstIdx, "section");
        }
    }

    function playTtsLine(index, scope = "single") {
        const lines = state.song?.lines || [];
        if (!lines.length || !isSpeechSupported()) return;

        const clamped = Math.max(0, Math.min(lines.length - 1, index));
        const line = lines[clamped];
        if (!line) return;

        const token = ++state.playbackToken;
        clearNextTimer();
        cancelSpeech();

        state.currentLineIndex = clamped;
        state.isPlaying = true;
        state.isPaused = false;
        state.finished = false;
        state.playScope = scope;
        if (scope === "section" && !state.playSectionId) {
            state.playSectionId = line.sectionId;
        }

        const rate = state.store.prefs.ttsRate;
        const secLabel = state.sectionById.get(line.sectionId)?.label || "";
        const modeTag = state.loopLine
            ? " · Lặp 1 câu"
            : scope === "ab" && state.abEnabled
                ? ` · Lặp A–B`
                : scope === "section" && secLabel
                    ? ` · ${secLabel}`
                    : "";
        setText(
            dom.liveText,
            `Đang đọc câu ${clamped + 1} / ${lines.length} (${rate}x${modeTag})…`
        );

        syncLineVisualStates();
        syncConsoleControls();

        if (state.store.prefs.autoScroll) {
            const el = state.lineElements[clamped];
            el?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
        }

        try {
            const utt = new SpeechSynthesisUtterance(line.hanzi);
            utt.lang = "zh-CN";
            utt.rate = rate;
            const voice = getZhVoice();
            if (voice) utt.voice = voice;

            utt.onend = () => {
                if (token !== state.playbackToken) return;

                // Single-line loop takes priority when enabled
                if (state.loopLine) {
                    state.nextTimerId = setTimeout(() => {
                        state.nextTimerId = null;
                        if (token !== state.playbackToken) return;
                        playTtsLine(clamped, scope);
                    }, 550);
                    return;
                }

                // A-B loop range
                if (
                    state.abEnabled &&
                    state.abStart !== null &&
                    state.abEnd !== null &&
                    scope !== "single"
                ) {
                    const start = Math.min(state.abStart, state.abEnd);
                    const end = Math.max(state.abStart, state.abEnd);
                    const nextIdx = clamped + 1 <= end ? clamped + 1 : start;
                    const delay = clamped + 1 <= end ? 380 : 700;
                    state.nextTimerId = setTimeout(() => {
                        state.nextTimerId = null;
                        if (token !== state.playbackToken) return;
                        playTtsLine(nextIdx, "ab");
                    }, delay);
                    return;
                }

                // Section sequential playback
                if (scope === "section") {
                    const nextLine = lines[clamped + 1];
                    if (nextLine && nextLine.sectionId === state.playSectionId) {
                        state.nextTimerId = setTimeout(() => {
                            state.nextTimerId = null;
                            if (token !== state.playbackToken) return;
                            playTtsLine(clamped + 1, "section");
                        }, 420);
                        return;
                    }
                    state.isPlaying = false;
                    state.isPaused = false;
                    state.playScope = null;
                    setText(
                        dom.liveText,
                        `✓ Đã đọc xong ${secLabel || "đoạn"} (tới câu ${clamped + 1})`
                    );
                    syncLineVisualStates();
                    syncConsoleControls();
                    return;
                }

                // Full song sequential playback
                if (scope === "all") {
                    if (clamped + 1 < lines.length) {
                        state.nextTimerId = setTimeout(() => {
                            state.nextTimerId = null;
                            if (token !== state.playbackToken) return;
                            playTtsLine(clamped + 1, "all");
                        }, 420);
                        return;
                    }
                    state.isPlaying = false;
                    state.isPaused = false;
                    state.finished = true;
                    state.playScope = null;
                    setText(dom.liveText, `✓ Đã đọc trọn ${lines.length} / ${lines.length} câu!`);
                    syncLineVisualStates();
                    syncConsoleControls();
                    return;
                }

                // Single line finished
                state.isPlaying = false;
                state.isPaused = false;
                state.playScope = null;
                setText(dom.liveText, `Đã đọc xong câu ${clamped + 1} / ${lines.length}`);
                syncLineVisualStates();
                syncConsoleControls();
            };

            utt.onerror = (event) => {
                if (token !== state.playbackToken) return;
                if (event?.error === "canceled" || event?.error === "interrupted") return;
                state.isPlaying = false;
                state.isPaused = false;
                state.playScope = null;
                setText(dom.liveText, "Không phát được giọng đọc câu này — bấm phát để thử lại.");
                syncLineVisualStates();
                syncConsoleControls();
            };

            window.speechSynthesis.speak(utt);
        } catch {
            if (token !== state.playbackToken) return;
            state.isPlaying = false;
            state.isPaused = false;
            state.playScope = null;
            setText(dom.liveText, "Trình duyệt chưa thể phát âm thanh lúc này.");
            syncLineVisualStates();
            syncConsoleControls();
        }
    }

    function seekLocalAudioToLine(index, { autoPlay = false } = {}) {
        if (!dom.audioEl || !state.hasLocalAudio || !state.song) return;
        const lines = state.song.lines;
        const clamped = Math.max(0, Math.min(lines.length - 1, index));
        state.currentLineIndex = clamped;
        const timing = getEffectiveTiming(clamped);
        if (timing.valid) {
            try {
                dom.audioEl.currentTime = timing.startSec;
            } catch {
                // Ignore seek before metadata ready.
            }
        }
        syncLineVisualStates();
        if (autoPlay) {
            playLocalAudio();
        } else {
            syncConsoleControls();
        }
    }

    function playLocalAudio() {
        if (!dom.audioEl || !state.hasLocalAudio) return;
        cancelSpeech();
        clearNextTimer();
        dom.audioEl.playbackRate = state.store.prefs.ttsRate;
        const playPromise = dom.audioEl.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {
                state.isPlaying = false;
                setText(dom.liveText, "Trình duyệt chặn phát tự động — hãy bấm Phát lại.");
                syncConsoleControls();
            });
        }
    }

    function setAbPoint(which, lineIndex) {
        const lines = state.song?.lines || [];
        if (!lines.length) return;
        const clamped = Math.max(0, Math.min(lines.length - 1, lineIndex));

        if (which === "a") {
            state.abStart = clamped;
            if (state.abEnd !== null && state.abEnd < state.abStart) {
                [state.abStart, state.abEnd] = [state.abEnd, state.abStart];
            }
        } else {
            state.abEnd = clamped;
            if (state.abStart !== null && state.abStart > state.abEnd) {
                [state.abStart, state.abEnd] = [state.abEnd, state.abStart];
            }
        }

        if (state.abStart !== null && state.abEnd !== null) {
            state.loopLine = false;
            state.abEnabled = true;
        }

        syncLineVisualStates();
        syncConsoleControls();
    }

    function toggleAbLoop() {
        const lines = state.song?.lines || [];
        if (!lines.length) return;

        if (state.abEnabled) {
            state.abEnabled = false;
            syncLineVisualStates();
            syncConsoleControls();
            return;
        }

        // Smart default: if A or B isn't set yet, pick the active line's entire section!
        if (state.abStart === null || state.abEnd === null) {
            const activeSectionId = lines[state.currentLineIndex]?.sectionId;
            let first = -1;
            let last = -1;
            lines.forEach((l, i) => {
                if (l.sectionId === activeSectionId) {
                    if (first === -1) first = i;
                    last = i;
                }
            });
            state.abStart = first !== -1 ? first : 0;
            state.abEnd = last !== -1 ? last : lines.length - 1;
        }

        state.loopLine = false;
        state.abEnabled = true;
        syncLineVisualStates();
        syncConsoleControls();
    }

    function clearAbLoop() {
        state.abStart = null;
        state.abEnd = null;
        state.abEnabled = false;
        syncLineVisualStates();
        syncConsoleControls();
    }

    function syncConsoleControls() {
        const lines = state.song?.lines || [];
        const total = lines.length;
        const rate = state.store.prefs.ttsRate;
        const canPlay = state.hasLocalAudio || isSpeechSupported();

        dom.console?.classList.toggle("is-playing", state.isPlaying);
        dom.soundwave?.classList.toggle("is-active", state.isPlaying);
        setText(dom.audioSourceBadge, state.hasLocalAudio ? "Nhạc gốc" : "Giọng đọc TTS");

        dom.speedBtns.forEach((btn) => {
            const btnRate = Number(btn.dataset.rate);
            btn.setAttribute("aria-pressed", String(btnRate === rate));
        });

        if (dom.playBtn) {
            dom.playBtn.disabled = !canPlay || total === 0;
            dom.playBtn.classList.toggle("is-playing", state.isPlaying);
            dom.playBtn.querySelector(".icon-play")?.toggleAttribute("hidden", state.isPlaying);
            dom.playBtn.querySelector(".icon-pause")?.toggleAttribute("hidden", !state.isPlaying);
        }

        const playLabelText = state.isPlaying
            ? "Tạm dừng"
            : state.isPaused
                ? "Tiếp tục"
                : state.hasLocalAudio
                    ? "Phát nhạc"
                    : state.abEnabled && state.abStart !== null && state.abEnd !== null
                        ? "Lặp đoạn A–B"
                        : "Đọc cả bài";
        setText(dom.playLabel, playLabelText);

        if (dom.stopBtn) {
            dom.stopBtn.disabled =
                !canPlay || (!state.isPlaying && !state.isPaused && state.currentLineIndex === 0);
        }
        if (dom.prevBtn) dom.prevBtn.disabled = total <= 1 || state.currentLineIndex <= 0;
        if (dom.nextBtn) dom.nextBtn.disabled = total <= 1 || state.currentLineIndex >= total - 1;
        if (dom.playSectionBtn) dom.playSectionBtn.disabled = !canPlay || total === 0;

        setHidden(dom.noSpeech, isSpeechSupported() || state.hasLocalAudio);

        // Loop & A-B states
        dom.loopLineBtn?.setAttribute("aria-pressed", String(state.loopLine));
        dom.abToggleBtn?.setAttribute("aria-pressed", String(state.abEnabled));
        const hasAnyAb = state.abStart !== null || state.abEnd !== null;
        setHidden(dom.abClearBtn, !hasAnyAb);

        if (state.abStart !== null && state.abEnd !== null) {
            const a = Math.min(state.abStart, state.abEnd) + 1;
            const b = Math.max(state.abStart, state.abEnd) + 1;
            setText(
                dom.abStatus,
                state.abEnabled ? `Đang lặp: Câu ${a} → Câu ${b}` : `Mốc A–B: Câu ${a} → Câu ${b} (Tắt)`
            );
        } else if (state.abStart !== null) {
            setText(dom.abStatus, `Mốc A: Câu ${state.abStart + 1} · Chưa đặt B`);
        } else if (state.abEnd !== null) {
            setText(dom.abStatus, `Chưa đặt A · Mốc B: Câu ${state.abEnd + 1}`);
        } else {
            setText(dom.abStatus, "A–B: Chưa chọn");
        }

        // Sync offset label
        const offset = getSongProgress(state.currentSlug).syncOffsetSec || 0;
        setText(dom.offsetValue, formatOffset(offset));
    }

    /* ---------- Local Audio & LRC Parser ---------- */

    function initDefaultTimings(song) {
        const lines = song.lines || [];
        const duration = Number(song.durationSec) || lines.length * 4.5;
        state.lineTimings = lines.map((line, i) => {
            const startSec = Number.isFinite(line.startSec) ? line.startSec : null;
            let endSec = Number.isFinite(line.endSec) ? line.endSec : null;
            if (startSec !== null && endSec === null) {
                const nextStart = lines[i + 1]?.startSec;
                endSec = Number.isFinite(nextStart) ? nextStart : Math.min(duration, startSec + 4.5);
            }
            return { startSec, endSec };
        });
        state.lrcLoadedName = null;
        setText(dom.lrcStatus, "Dùng mốc thời gian có sẵn");
    }

    function parseLrcText(rawText) {
        const lines = String(rawText || "").split(/\r?\n/);
        const entries = [];
        let lrcOffsetMs = 0;

        for (const rawLine of lines) {
            const offsetMatch = rawLine.match(/^\s*\[offset:\s*([+-]?\d+)\s*\]\s*$/i);
            if (offsetMatch) {
                lrcOffsetMs = Number.parseInt(offsetMatch[1], 10) || 0;
                continue;
            }

            const tagRegex = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
            const timestamps = [];
            let match;
            while ((match = tagRegex.exec(rawLine)) !== null) {
                const mins = Number.parseInt(match[1], 10);
                const secs = Number.parseInt(match[2], 10);
                const fracStr = match[3] || "0";
                const frac =
                    fracStr.length === 1
                        ? Number(fracStr) / 10
                        : fracStr.length === 2
                            ? Number(fracStr) / 100
                            : Number(fracStr) / 1000;
                timestamps.push(mins * 60 + secs + frac);
            }

            if (!timestamps.length) continue;
            const text = rawLine.replace(tagRegex, "").trim();
            if (!text) continue;
            // Skip pure metadata/credit lines if they only look like "作词：..."
            for (const time of timestamps) {
                entries.push({
                    timeSec: Math.max(0, time - lrcOffsetMs / 1000),
                    text,
                    norm: normalizeHanziCompare(text),
                });
            }
        }

        entries.sort((a, b) => a.timeSec - b.timeSec);
        return entries;
    }

    function applyLrcToCurrentSong(rawText, fileName) {
        const song = state.song;
        if (!song) return;
        const parsed = parseLrcText(rawText);
        if (!parsed.length) {
            setText(dom.lrcStatus, `Không tìm thấy mốc [mm:ss] hợp lệ trong "${fileName}".`);
            return;
        }

        const songLines = song.lines;
        const matchedStarts = new Array(songLines.length).fill(null);
        let searchIdx = 0;
        let matchedCount = 0;

        for (let i = 0; i < songLines.length; i += 1) {
            const targetNorm = normalizeHanziCompare(songLines[i].hanzi);
            if (!targetNorm) continue;

            // Search ahead in parsed LRC for matching lyric text
            let foundIdx = -1;
            for (let j = searchIdx; j < parsed.length; j += 1) {
                const cand = parsed[j].norm;
                if (!cand) continue;
                if (
                    cand === targetNorm ||
                    cand.includes(targetNorm) ||
                    (cand.length >= 4 && targetNorm.includes(cand))
                ) {
                    foundIdx = j;
                    break;
                }
            }
            if (foundIdx !== -1) {
                matchedStarts[i] = parsed[foundIdx].timeSec;
                searchIdx = foundIdx + 1;
                matchedCount += 1;
            }
        }

        // Fallback: if text matching matched very few lines (e.g. Traditional vs Simplified),
        // map sequentially from non-metadata LRC lines when counts are close.
        if (matchedCount < Math.min(4, Math.ceil(songLines.length * 0.25))) {
            const lyricEntries = parsed.filter(
                (e) => !/^(作词|作曲|编曲|制作人|演唱|词|曲|和声|混音|母带)\s*[:：]/.test(e.text)
            );
            const count = Math.min(songLines.length, lyricEntries.length);
            matchedCount = 0;
            for (let i = 0; i < count; i += 1) {
                matchedStarts[i] = lyricEntries[i].timeSec;
                matchedCount += 1;
            }
        }

        if (matchedCount === 0) {
            setText(dom.lrcStatus, `Tệp "${fileName}" không khớp lời bài hát hiện tại.`);
            return;
        }

        // Fill timing array, preserving existing timings where unmatched
        for (let i = 0; i < songLines.length; i += 1) {
            const start = matchedStarts[i] ?? state.lineTimings[i]?.startSec ?? null;
            let nextStart = null;
            for (let k = i + 1; k < songLines.length; k += 1) {
                const cand = matchedStarts[k] ?? state.lineTimings[k]?.startSec ?? null;
                if (cand !== null && (start === null || cand > start)) {
                    nextStart = cand;
                    break;
                }
            }
            const end = nextStart ?? (start !== null ? start + 4.5 : null);
            state.lineTimings[i] = { startSec: start, endSec: end };
        }

        state.lrcLoadedName = fileName;
        setText(
            dom.lrcStatus,
            `Đã khớp ${matchedCount} / ${songLines.length} câu từ "${fileName}"`
        );
    }

    function clearLocalAudio() {
        stopPlayback({ resetIndex: false, silent: true });
        if (dom.audioEl) {
            dom.audioEl.removeAttribute("src");
            try {
                dom.audioEl.load();
            } catch {
                // Ignore load errors.
            }
        }
        if (state.audioObjectUrl) {
            URL.revokeObjectURL(state.audioObjectUrl);
            state.audioObjectUrl = null;
        }
        state.hasLocalAudio = false;
        state.audioFilename = "";
        if (dom.audioFile) dom.audioFile.value = "";
        setText(dom.audioFilename, "Chưa chọn tệp nhạc");
        setHidden(dom.audioClearBtn, true);
        setHidden(dom.audioScrubberRow, true);
        setText(dom.audioTime, "00:00 / 00:00");
        if (dom.audioSeek) {
            dom.audioSeek.value = "0";
            dom.audioSeek.max = "100";
        }
        syncConsoleControls();
        syncLineVisualStates();
    }

    function handleLocalAudioTimeUpdate() {
        if (!dom.audioEl || !state.hasLocalAudio || !state.song) return;
        const cur = dom.audioEl.currentTime || 0;
        const dur = Number.isFinite(dom.audioEl.duration) ? dom.audioEl.duration : 0;

        if (!state.audioSeeking && dom.audioSeek && dur > 0) {
            dom.audioSeek.max = String(dur);
            dom.audioSeek.value = String(cur);
        }
        setText(dom.audioTime, `${formatClock(cur)} / ${formatClock(dur)}`);

        // Enforce single-line loop
        if (state.loopLine && !dom.audioEl.paused) {
            const t = getEffectiveTiming(state.currentLineIndex);
            if (t.valid && t.endSec > t.startSec + 0.3 && cur >= t.endSec) {
                dom.audioEl.currentTime = t.startSec;
                return;
            }
        }

        // Enforce A-B range loop
        if (
            state.abEnabled &&
            state.abStart !== null &&
            state.abEnd !== null &&
            !dom.audioEl.paused
        ) {
            const aIdx = Math.min(state.abStart, state.abEnd);
            const bIdx = Math.max(state.abStart, state.abEnd);
            const startT = getEffectiveTiming(aIdx);
            const endT = getEffectiveTiming(bIdx);
            if (startT.valid && endT.valid && endT.endSec > startT.startSec + 0.3 && cur >= endT.endSec) {
                dom.audioEl.currentTime = startT.startSec;
                return;
            }
        }

        // Synchronize active lyric line to current playback time
        const offset = getSongProgress(state.currentSlug).syncOffsetSec || 0;
        const songTime = cur - offset;
        let matchedIndex = -1;
        for (let i = 0; i < state.lineTimings.length; i += 1) {
            const timing = state.lineTimings[i];
            if (timing && Number.isFinite(timing.startSec) && songTime >= timing.startSec - 0.15) {
                matchedIndex = i;
            }
        }

        if (matchedIndex !== -1 && matchedIndex !== state.currentLineIndex) {
            state.currentLineIndex = matchedIndex;
            const total = state.song.lines.length;
            setText(
                dom.liveText,
                `Đang phát nhạc · Câu ${matchedIndex + 1} / ${total}`
            );
            syncLineVisualStates();
            if (state.store.prefs.autoScroll) {
                state.lineElements[matchedIndex]?.scrollIntoView?.({
                    behavior: "smooth",
                    block: "nearest",
                });
            }
        }
    }

    function adjustSyncOffset(deltaSec, reset = false) {
        if (!state.currentSlug) return;
        const prog = getSongProgress(state.currentSlug);
        const next = reset
            ? 0
            : Math.max(-30, Math.min(30, Math.round((prog.syncOffsetSec + deltaSec) * 10) / 10));
        prog.syncOffsetSec = next;
        saveStore();
        setText(dom.offsetValue, formatOffset(next));
    }

    /* ---------- Voice Shadowing Recorder (MediaRecorder API) ---------- */

    function updateRecorderTarget() {
        if (!dom.recTarget) return;
        const line = state.song?.lines?.[state.currentLineIndex];
        if (!line) {
            setText(dom.recTarget, "Chọn một câu hát để tập đọc & thu âm.");
            return;
        }
        dom.recTarget.replaceChildren();
        const prefix = document.createElement("span");
        prefix.className = "sing-rec-target-num";
        prefix.textContent = `Câu ${state.currentLineIndex + 1}: `;
        const hz = document.createElement("strong");
        hz.lang = "zh-CN";
        hz.textContent = line.hanzi;
        const py = document.createElement("span");
        py.className = "sing-rec-target-py";
        py.lang = "zh-Latn-pinyin";
        py.textContent = line.pinyin ? ` (${line.pinyin})` : "";
        dom.recTarget.append(prefix, hz, py);
    }

    function syncRecorderControls() {
        const hasRec = Boolean(state.recObjectUrl);
        dom.recToggleBtn?.classList.toggle("is-recording", state.isRecording);
        dom.recorderDetails?.classList.toggle("is-recording", state.isRecording);
        setText(dom.recToggleLabel, state.isRecording ? "Dừng thu" : "Thu âm");

        if (dom.recToggleBtn) {
            dom.recToggleBtn.disabled = !state.recorderSupported;
        }
        if (dom.recPlayBtn) dom.recPlayBtn.disabled = !hasRec || state.isRecording;
        if (dom.recCompareBtn) {
            dom.recCompareBtn.disabled = !hasRec || state.isRecording || !isSpeechSupported();
        }
        setHidden(dom.recClearBtn, !hasRec || state.isRecording);
        setHidden(dom.recAudio, !hasRec);
    }

    function stopMediaStreamTracks() {
        if (state.mediaStream) {
            for (const track of state.mediaStream.getTracks()) {
                try {
                    track.stop();
                } catch {
                    // Ignore track stop errors.
                }
            }
            state.mediaStream = null;
        }
    }

    function clearRecorderTimer() {
        if (state.recTimerId) {
            clearInterval(state.recTimerId);
            state.recTimerId = null;
        }
    }

    function stopRecording({ discard = false } = {}) {
        clearRecorderTimer();
        if (state.mediaRecorder && state.isRecording) {
            try {
                if (discard) {
                    state.mediaRecorder.ondataavailable = null;
                    state.mediaRecorder.onstop = null;
                }
                if (state.mediaRecorder.state !== "inactive") {
                    state.mediaRecorder.stop();
                }
            } catch {
                // Ignore stop errors.
            }
        }
        state.isRecording = false;
        if (discard) {
            state.mediaRecorder = null;
            stopMediaStreamTracks();
        }
        syncRecorderControls();
    }

    function clearRecording() {
        state.recCompareToken += 1;
        stopRecording({ discard: true });
        if (dom.recAudio) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore pause errors.
            }
            dom.recAudio.removeAttribute("src");
        }
        if (state.recObjectUrl) {
            URL.revokeObjectURL(state.recObjectUrl);
            state.recObjectUrl = null;
        }
        setText(
            dom.recStatus,
            state.recorderSupported
                ? "Bấm «Thu âm» để ghi lại giọng đọc/hát câu đang chọn."
                : "Trình duyệt hiện tại chưa hỗ trợ thu âm (MediaRecorder). Bạn vẫn có thể luyện nghe và hát theo giọng TTS."
        );
        syncRecorderControls();
    }

    async function startRecording() {
        if (!state.recorderSupported) {
            setText(
                dom.recStatus,
                "Trình duyệt hiện tại chưa hỗ trợ thu âm (MediaRecorder). Bạn vẫn có thể luyện đọc theo TTS."
            );
            syncRecorderControls();
            return;
        }

        // Stop any active playback so mic stays clean
        stopPlayback({ resetIndex: false, silent: false });
        if (dom.recAudio && !dom.recAudio.paused) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore pause errors.
            }
        }

        setText(dom.recStatus, "Đang xin quyền micro…");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            state.mediaStream = stream;

            const mimeCandidates = [
                "audio/webm;codecs=opus",
                "audio/webm",
                "audio/mp4",
                "audio/ogg;codecs=opus",
            ];
            let options = undefined;
            if (typeof MediaRecorder.isTypeSupported === "function") {
                const supported = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
                if (supported) options = { mimeType: supported };
            }

            const recorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);
            state.mediaRecorder = recorder;
            state.recChunks = [];
            state.isRecording = true;
            state.recStartedAt = Date.now();

            recorder.ondataavailable = (ev) => {
                if (ev.data && ev.data.size > 0) {
                    state.recChunks.push(ev.data);
                }
            };

            recorder.onstop = () => {
                clearRecorderTimer();
                state.isRecording = false;
                stopMediaStreamTracks();

                if (state.recChunks.length > 0) {
                    const blob = new Blob(state.recChunks, {
                        type: recorder.mimeType || "audio/webm",
                    });
                    if (state.recObjectUrl) {
                        URL.revokeObjectURL(state.recObjectUrl);
                    }
                    state.recObjectUrl = URL.createObjectURL(blob);
                    if (dom.recAudio) {
                        dom.recAudio.src = state.recObjectUrl;
                    }
                    const secs = Math.max(1, Math.round((Date.now() - state.recStartedAt) / 1000));
                    setText(
                        dom.recStatus,
                        `✓ Đã thu xong (${secs} giây) — bấm «Nghe lại» hoặc «So sánh: Mẫu → Bạn».`
                    );
                } else {
                    setText(dom.recStatus, "Chưa ghi nhận âm thanh — hãy thử bấm Thu âm lại.");
                }
                syncRecorderControls();
            };

            recorder.onerror = () => {
                clearRecorderTimer();
                state.isRecording = false;
                stopMediaStreamTracks();
                setText(dom.recStatus, "Có lỗi khi thu âm — hãy kiểm tra micro và thử lại.");
                syncRecorderControls();
            };

            recorder.start();
            setText(dom.recStatus, "● Đang thu âm… 00:00 (bấm «Dừng thu» khi đọc xong)");
            syncRecorderControls();

            clearRecorderTimer();
            state.recTimerId = setInterval(() => {
                if (!state.isRecording) return;
                const elapsed = Math.floor((Date.now() - state.recStartedAt) / 1000);
                setText(
                    dom.recStatus,
                    `● Đang thu âm… ${formatClock(elapsed)} (bấm «Dừng thu» khi đọc xong)`
                );
            }, 400);
        } catch (err) {
            state.isRecording = false;
            stopMediaStreamTracks();
            const name = err?.name || "";
            if (name === "NotAllowedError" || name === "PermissionDeniedError") {
                setText(
                    dom.recStatus,
                    "Bạn chưa cấp quyền micro. Hãy cho phép micro trên thanh địa chỉ trình duyệt để dùng tính năng thu âm."
                );
            } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
                setText(dom.recStatus, "Không tìm thấy micro trên thiết bị hiện tại.");
            } else {
                setText(
                    dom.recStatus,
                    "Không thể mở micro trên môi trường hiện tại (cần localhost hoặc HTTPS)."
                );
            }
            syncRecorderControls();
        }
    }

    function compareModelThenUser() {
        const line = state.song?.lines?.[state.currentLineIndex];
        if (!line || !state.recObjectUrl || !dom.recAudio) return;

        stopPlayback({ resetIndex: false, silent: true });
        const token = ++state.recCompareToken;

        if (!isSpeechSupported()) {
            dom.recAudio.currentTime = 0;
            dom.recAudio.play().catch(() => {});
            return;
        }

        setText(dom.recStatus, "1/2 Đang phát giọng mẫu TTS…");
        try {
            cancelSpeech();
            const utt = new SpeechSynthesisUtterance(line.hanzi);
            utt.lang = "zh-CN";
            utt.rate = state.store.prefs.ttsRate;
            const voice = getZhVoice();
            if (voice) utt.voice = voice;

            const playMine = () => {
                if (token !== state.recCompareToken) return;
                setText(dom.recStatus, "2/2 Đang phát lại bản thu của bạn…");
                dom.recAudio.currentTime = 0;
                dom.recAudio.play().catch(() => {
                    setText(dom.recStatus, "Bấm nút Play trên trình phát bên dưới để nghe bản thu.");
                });
            };
            utt.onend = () => setTimeout(playMine, 320);
            utt.onerror = playMine;
            window.speechSynthesis.speak(utt);
        } catch {
            dom.recAudio.currentTime = 0;
            dom.recAudio.play().catch(() => {});
        }
    }

    /* ---------- Vocab Inspector & Mastery Toggle ---------- */

    function toggleVocabMastered(vocabId) {
        if (!state.currentSlug || !state.vocabById.has(vocabId)) return;
        const prog = getSongProgress(state.currentSlug);
        const set = new Set(prog.masteredVocabIds);
        if (set.has(vocabId)) {
            set.delete(vocabId);
        } else {
            set.add(vocabId);
        }
        prog.masteredVocabIds = Array.from(set);
        saveStore();

        const isMastered = set.has(vocabId);

        // Update all lyric tokens referencing this vocabId
        $$(`.sing-token[data-vocab-id="${CSS.escape(vocabId)}"]`, dom.lyricsList || singPanel).forEach(
            (el) => el.classList.toggle("is-mastered", isMastered)
        );

        // Update Inspector if currently viewing this vocab
        if (state.selectedVocabId === vocabId) {
            syncInspectorMasteryButton(isMastered);
        }

        updateMasteryIndicators();
        renderVocabExplorer();
    }

    function syncInspectorMasteryButton(isMastered) {
        if (!dom.inspMasteredBtn) return;
        dom.inspMasteredBtn.setAttribute("aria-pressed", String(isMastered));
        dom.inspMasteredBtn.classList.toggle("is-mastered", isMastered);
        setText(dom.inspMasteredLabel, isMastered ? "Đã thuộc" : "Đánh dấu thuộc");
    }

    function openMobileInspectorSheet() {
        if (!dom.vocabInspector) return;
        state.mobileSheetOpen = true;
        dom.vocabInspector.classList.add("is-mobile-open");
        setHidden(dom.inspectorBackdrop, false);
        document.body.classList.add("sing-sheet-open");
    }

    function closeMobileInspectorSheet() {
        if (!state.mobileSheetOpen) return;
        state.mobileSheetOpen = false;
        dom.vocabInspector?.classList.remove("is-mobile-open");
        setHidden(dom.inspectorBackdrop, true);
        document.body.classList.remove("sing-sheet-open");
    }

    function inspectVocab(vocabId, { openMobileSheet = false } = {}) {
        const vocab = state.vocabById.get(vocabId);
        if (!vocab) {
            state.selectedVocabId = null;
            setHidden(dom.inspectorEmpty, false);
            setHidden(dom.inspectorBody, true);
            return;
        }

        state.selectedVocabId = vocabId;
        const isMastered = getMasteredSet().has(vocabId);

        // Sync .is-selected on lyric tokens
        $$(".sing-token.is-selected", dom.lyricsList || singPanel).forEach((el) =>
            el.classList.remove("is-selected")
        );
        $$(`.sing-token[data-vocab-id="${CSS.escape(vocabId)}"]`, dom.lyricsList || singPanel).forEach(
            (el) => el.classList.add("is-selected")
        );

        setHidden(dom.inspectorEmpty, true);
        setHidden(dom.inspectorBody, false);

        if (dom.inspCategory) {
            dom.inspCategory.textContent = vocab.pos || CATEGORY_LABELS[vocab.category] || "Từ vựng";
            dom.inspCategory.dataset.category = vocab.category || "word";
        }
        setText(dom.inspHsk, vocab.hsk || "");
        setHidden(dom.inspHsk, !vocab.hsk);

        syncInspectorMasteryButton(isMastered);

        setText(dom.inspHanzi, vocab.hanzi);
        setText(dom.inspPinyin, vocab.pinyin || "");
        setText(dom.inspHanviet, vocab.hanViet || "");
        const hvPill = dom.inspHanviet?.closest(".sing-hanviet-pill");
        setHidden(hvPill || dom.inspHanviet, !vocab.hanViet);

        setText(dom.inspMeaning, vocab.meaningVi || "");
        setText(dom.inspExplanation, vocab.explanationVi || "");

        setText(dom.inspToneNote, vocab.toneNoteVi || "");
        setHidden(dom.inspToneNote, !vocab.toneNoteVi);

        setHidden(dom.inspSpeakBtn, !isSpeechSupported());

        // Lyric citation jump button
        const firstLineId = Array.isArray(vocab.lineIds) ? vocab.lineIds[0] : null;
        const refLine = firstLineId ? state.lineById.get(firstLineId) : null;
        const refIdx = firstLineId ? state.lineIndexById.get(firstLineId) : -1;
        if (dom.inspLyricRef) {
            if (refLine && refIdx >= 0) {
                dom.inspLyricRef.textContent = `Câu ${refIdx + 1}: «${refLine.hanzi}»`;
                dom.inspLyricRef.dataset.lineIndex = String(refIdx);
                setHidden(dom.inspLyricRef, false);
            } else {
                setHidden(dom.inspLyricRef, true);
            }
        }

        // Daily example
        if (vocab.example && vocab.example.hanzi) {
            setText(dom.inspExHanzi, vocab.example.hanzi);
            setText(dom.inspExPinyin, vocab.example.pinyin || "");
            setText(dom.inspExMeaning, vocab.example.meaningVi || "");
            setHidden(dom.inspExSpeakBtn, !isSpeechSupported());
            setHidden(dom.inspExample, false);
        } else {
            setHidden(dom.inspExample, true);
        }

        if (openMobileSheet && window.innerWidth <= 960) {
            openMobileInspectorSheet();
        }
    }

    /* ---------- Sub-View 2: Vocab Explorer ---------- */

    function populateVocabSectionFilter(song) {
        if (!dom.vocabSectionFilter) return;
        const frag = document.createDocumentFragment();
        const allOpt = document.createElement("option");
        allOpt.value = "all";
        allOpt.textContent = "Tất cả đoạn";
        frag.append(allOpt);

        for (const sec of song.sections) {
            const opt = document.createElement("option");
            opt.value = sec.id;
            opt.textContent = sec.labelVi ? `${sec.label} · ${sec.labelVi}` : sec.label;
            frag.append(opt);
        }
        dom.vocabSectionFilter.replaceChildren(frag);
        dom.vocabSectionFilter.value = "all";
        state.vocabSectionFilter = "all";
    }

    function matchesHskFilter(hskValue, filterValue) {
        if (!filterValue || filterValue === "all") return true;
        const val = String(hskValue || "").trim();
        if (filterValue === "hsk1-3") {
            return val === "HSK 1" || val === "HSK 2" || val === "HSK 3";
        }
        if (filterValue === "HSK 6+") {
            return val === "HSK 6" || val === "Ngoài HSK";
        }
        return val === filterValue;
    }

    function renderVocabExplorer() {
        const song = state.song;
        if (!song || !dom.vocabGrid) return;

        const masteredSet = getMasteredSet();
        const q = normalizeSearchText(state.vocabSearchQuery);
        const catFilter = state.vocabCategoryFilter;
        const secFilter = state.vocabSectionFilter;
        const hskFilter = state.vocabHskFilter;
        const unmasteredOnly = state.vocabUnmasteredOnly;

        // Build map of sectionId -> Set of lineIds
        const sectionLineIds =
            secFilter !== "all"
                ? new Set(song.lines.filter((l) => l.sectionId === secFilter).map((l) => l.id))
                : null;

        const filtered = song.vocab.filter((v) => {
            if (catFilter !== "all" && v.category !== catFilter) return false;
            if (unmasteredOnly && masteredSet.has(v.id)) return false;
            if (!matchesHskFilter(v.hsk, hskFilter)) return false;
            if (sectionLineIds) {
                const inSec = Array.isArray(v.lineIds) && v.lineIds.some((lid) => sectionLineIds.has(lid));
                if (!inSec) return false;
            }
            if (q) {
                const haystack = normalizeSearchText(
                    `${v.hanzi} ${v.pinyin} ${v.hanViet} ${v.meaningVi} ${v.explanationVi || ""}`
                );
                const rawHit = v.hanzi.includes(state.vocabSearchQuery.trim());
                if (!rawHit && !haystack.includes(q)) return false;
            }
            return true;
        });

        setText(dom.vocabResultCount, `${filtered.length} mục`);
        setHidden(dom.vocabEmpty, filtered.length > 0);

        const frag = document.createDocumentFragment();
        const speechOk = isSpeechSupported();

        for (const v of filtered) {
            const isMastered = masteredSet.has(v.id);

            const card = document.createElement("article");
            card.className = "sing-vocab-card";
            card.dataset.vocabId = v.id;
            card.dataset.category = v.category || "word";
            if (isMastered) card.classList.add("is-mastered");

            // Card Top Badges + Mastery Toggle
            const top = document.createElement("div");
            top.className = "sing-vc-top";

            const badges = document.createElement("div");
            badges.className = "sing-vc-badges";

            const catBadge = document.createElement("span");
            catBadge.className = "sing-cat-badge";
            catBadge.dataset.category = v.category || "word";
            catBadge.textContent = v.pos || CATEGORY_LABELS[v.category] || "Từ vựng";
            badges.append(catBadge);

            if (v.hsk) {
                const hskBadge = document.createElement("span");
                hskBadge.className = "sing-hsk-badge";
                hskBadge.textContent = v.hsk;
                badges.append(hskBadge);
            }

            const masterBtn = document.createElement("button");
            masterBtn.type = "button";
            masterBtn.className = "sing-mastered-btn";
            masterBtn.setAttribute("aria-pressed", String(isMastered));
            if (isMastered) masterBtn.classList.add("is-mastered");
            masterBtn.textContent = isMastered ? "✓ Đã thuộc" : "Đánh dấu thuộc";
            masterBtn.addEventListener("click", () => toggleVocabMastered(v.id));

            top.append(badges, masterBtn);

            // Word Head (Hanzi + Speak + Pinyin + Hán Việt)
            const head = document.createElement("div");
            head.className = "sing-vc-word-row";

            const titleWrap = document.createElement("div");
            titleWrap.className = "sing-vc-word-main";

            const hz = document.createElement("h4");
            hz.className = "sing-vc-hanzi";
            hz.lang = "zh-CN";
            hz.textContent = v.hanzi;

            const reading = document.createElement("div");
            reading.className = "sing-vc-reading";

            const py = document.createElement("span");
            py.className = "sing-vc-pinyin";
            py.lang = "zh-Latn-pinyin";
            py.textContent = v.pinyin || "";
            reading.append(py);

            if (v.hanViet) {
                const hvPill = document.createElement("span");
                hvPill.className = "sing-hanviet-pill";
                hvPill.append(document.createTextNode("Hán Việt: "));
                const hvStrong = document.createElement("strong");
                hvStrong.textContent = v.hanViet;
                hvPill.append(hvStrong);
                reading.append(hvPill);
            }

            titleWrap.append(hz, reading);
            head.append(titleWrap);

            if (speechOk) {
                const speakBtn = document.createElement("button");
                speakBtn.type = "button";
                speakBtn.className = "match-speak-btn";
                speakBtn.title = `Nghe phát âm ${v.hanzi}`;
                speakBtn.setAttribute("aria-label", `Nghe phát âm ${v.hanzi}`);
                speakBtn.append(createSpeakerSvg());
                speakBtn.addEventListener("click", () => speakSnippet(v.hanzi, speakBtn));
                head.append(speakBtn);
            }

            // Meaning & Explanation
            const meaning = document.createElement("p");
            meaning.className = "sing-vc-meaning";
            meaning.textContent = v.meaningVi || "";

            const explain = document.createElement("p");
            explain.className = "sing-vc-explanation";
            explain.textContent = v.explanationVi || "";

            card.append(top, head, meaning, explain);

            if (v.toneNoteVi) {
                const toneP = document.createElement("p");
                toneP.className = "sing-vc-tone";
                toneP.textContent = `Phát âm: ${v.toneNoteVi}`;
                card.append(toneP);
            }

            // Example box
            if (v.example && v.example.hanzi) {
                const exBox = document.createElement("div");
                exBox.className = "sing-vc-example";

                const exRow = document.createElement("div");
                exRow.className = "sing-vc-ex-row";

                const exHz = document.createElement("p");
                exHz.className = "sing-vc-ex-hanzi";
                exHz.lang = "zh-CN";
                exHz.textContent = v.example.hanzi;
                exRow.append(exHz);

                if (speechOk) {
                    const exSpeak = document.createElement("button");
                    exSpeak.type = "button";
                    exSpeak.className = "match-speak-btn sing-ex-speak-btn";
                    exSpeak.title = "Nghe câu ví dụ";
                    exSpeak.setAttribute("aria-label", "Nghe câu ví dụ");
                    exSpeak.append(createSpeakerSvg());
                    exSpeak.addEventListener("click", () => speakSnippet(v.example.hanzi, exSpeak));
                    exRow.append(exSpeak);
                }

                const exPy = document.createElement("p");
                exPy.className = "sing-vc-ex-pinyin";
                exPy.lang = "zh-Latn-pinyin";
                exPy.textContent = v.example.pinyin || "";

                const exVi = document.createElement("p");
                exVi.className = "sing-vc-ex-meaning";
                exVi.textContent = v.example.meaningVi || "";

                exBox.append(exRow, exPy, exVi);
                card.append(exBox);
            }

            // Jump to lyric line footer
            const firstLineId = Array.isArray(v.lineIds) ? v.lineIds[0] : null;
            const refLine = firstLineId ? state.lineById.get(firstLineId) : null;
            const refIdx = firstLineId ? state.lineIndexById.get(firstLineId) : -1;
            if (refLine && refIdx >= 0) {
                const foot = document.createElement("div");
                foot.className = "sing-vc-foot";
                const jumpBtn = document.createElement("button");
                jumpBtn.type = "button";
                jumpBtn.className = "sing-vc-jump-btn";
                jumpBtn.textContent = `Xem trong câu ${refIdx + 1}: «${refLine.hanzi}» →`;
                jumpBtn.addEventListener("click", () => {
                    setSubView("lyrics");
                    selectLine(refIdx, { scroll: true });
                    inspectVocab(v.id, { openMobileSheet: false });
                });
                foot.append(jumpBtn);
                card.append(foot);
            }

            frag.append(card);
        }

        dom.vocabGrid.replaceChildren(frag);
    }

    /* ---------- Sub-View 3: Active Recall Cloze Practice ---------- */

    function buildClozeQuestions(scope = state.clozeScope) {
        const song = state.song;
        if (!song) return [];

        const masteredSet = getMasteredSet();
        const sectionTypeById = new Map(song.sections.map((s) => [s.id, s.type]));

        const collectCandidates = (filterFn) => {
            const seenVocab = new Set();
            const list = [];
            song.lines.forEach((line, lineIndex) => {
                const secType = sectionTypeById.get(line.sectionId) || "verse";
                if (!Array.isArray(line.tokens)) return;
                for (const tok of line.tokens) {
                    if (!tok?.text || !tok?.vocabId) continue;
                    if (seenVocab.has(tok.vocabId)) continue;
                    const vocab = state.vocabById.get(tok.vocabId);
                    if (!vocab) continue;
                    if (vocab.clozeEligible === false) continue;
                    if (vocab.hanzi.includes("…")) continue;
                    if (!line.hanzi.includes(tok.text)) continue;
                    if (!filterFn(line, vocab, secType)) continue;
                    seenVocab.add(tok.vocabId);
                    list.push({
                        line,
                        lineIndex,
                        tokenText: tok.text,
                        vocab,
                        section: state.sectionById.get(line.sectionId) || null,
                    });
                }
            });
            return list;
        };

        let pool = [];
        if (scope === "chorus") {
            pool = collectCandidates((_, __, secType) => secType === "chorus");
            if (pool.length < 4) {
                pool = collectCandidates(
                    (_, __, secType) => secType === "chorus" || secType === "pre-chorus"
                );
            }
        } else if (scope === "unmastered") {
            pool = collectCandidates((_, vocab) => !masteredSet.has(vocab.id));
        } else {
            pool = collectCandidates(() => true);
        }

        return shuffle(pool).slice(0, CLOZE_MAX_QUESTIONS);
    }

    function buildClozeChoices(question) {
        const song = state.song;
        if (!song) return [question.vocab];

        const target = question.vocab;
        const targetLen = Array.from(question.tokenText).length;

        const candidates = song.vocab.filter(
            (v) =>
                v.id !== target.id &&
                v.clozeEligible !== false &&
                !v.hanzi.includes("…") &&
                v.hanzi !== question.tokenText
        );

        // Prefer distractors with same category or similar length for pedagogical quality
        const sameCat = shuffle(
            candidates.filter(
                (v) => v.category === target.category && Math.abs(Array.from(v.hanzi).length - targetLen) <= 1
            )
        );
        const similarLen = shuffle(
            candidates.filter((v) => !sameCat.includes(v) && Math.abs(Array.from(v.hanzi).length - targetLen) <= 1)
        );
        const rest = shuffle(candidates.filter((v) => !sameCat.includes(v) && !similarLen.includes(v)));

        const distractors = [...sameCat, ...similarLen, ...rest].slice(0, 3);
        return shuffle([
            {
                vocabId: target.id,
                displayHanzi: question.tokenText,
                vocab: target,
            },
            ...distractors.map((v) => ({
                vocabId: v.id,
                displayHanzi: v.hanzi,
                vocab: v,
            })),
        ]);
    }

    function syncClozeControlButtons() {
        $$(".sing-cloze-scope-btn", dom.clozeScope || singPanel).forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.dataset.scope === state.clozeScope));
        });
        const inputMode = state.store.prefs.clozeInputMode;
        $$(".sing-cloze-mode-btn", dom.clozeMode || singPanel).forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.dataset.inputMode === inputMode));
        });
    }

    function updateClozeStats() {
        const total = state.clozePool.length;
        const answered =
            state.clozePhase === "finished"
                ? total
                : state.clozePhase === "resolved"
                    ? state.clozeIndex + 1
                    : state.clozeIndex;
        const attempts = state.clozeScore + state.clozeWrongCount;
        const acc = attempts > 0 ? Math.round((state.clozeScore / attempts) * 100) : 100;

        setText(
            dom.clozeProgressText,
            total === 0
                ? "0 / 0 câu"
                : state.clozePhase === "finished"
                    ? `Hoàn thành ${total} / ${total} câu`
                    : `Câu ${Math.min(state.clozeIndex + 1, total)} / ${total}`
        );
        if (dom.clozeProgress) {
            dom.clozeProgress.max = Math.max(1, total);
            dom.clozeProgress.value = answered;
        }
        setText(dom.clozeStreak, state.clozeStreak >= 2 ? `${state.clozeStreak}×` : String(state.clozeStreak));
        setText(dom.clozeScore, String(state.clozeScore));
        setText(dom.clozeAccuracy, `${acc}%`);
    }

    function startClozeSession({ customPool = null, isReview = false } = {}) {
        const pool = customPool ? shuffle(customPool) : buildClozeQuestions(state.clozeScope);
        state.clozePool = pool;
        state.clozeIndex = 0;
        state.clozeIsReview = isReview;
        state.clozeHintsUsed = 0;
        state.clozeScore = 0;
        state.clozeWrongCount = 0;
        state.clozeStreak = 0;
        state.clozeBestStreak = 0;
        state.clozeMissed = [];

        syncClozeControlButtons();

        if (!pool.length) {
            state.clozePhase = "empty";
            setHidden(dom.clozeStage, false);
            setHidden(dom.clozeSummary, true);
            setText(dom.clozeSectionTag, "Thông báo");
            setHidden(dom.clozePrevLine, true);
            if (dom.clozePromptHanzi) {
                dom.clozePromptHanzi.textContent =
                    state.clozeScope === "unmastered"
                        ? "Bạn đã đánh dấu thuộc toàn bộ từ điền lời của bài này!"
                        : "Chưa có câu hỏi phù hợp cho bộ lọc này.";
            }
            setText(dom.clozeViCue, "Hãy chọn phạm vi «Toàn bài» hoặc «Điệp khúc» để tiếp tục luyện.");
            setHidden(dom.clozeChoices, true);
            setHidden(dom.clozeTypeWrap, true);
            setHidden(dom.clozeHintBtn, true);
            setHidden(dom.clozeHints, true);
            setHidden(dom.clozeFeedback, true);
            setHidden(dom.clozeSpeakLineBtn, true);
            updateClozeStats();
            return;
        }

        state.clozePhase = "answering";
        setHidden(dom.clozeStage, false);
        setHidden(dom.clozeSummary, true);
        renderClozeQuestion();
    }

    function renderClozePrompt(question, revealedState = null) {
        if (!dom.clozePromptHanzi) return;
        const text = question.line.hanzi;
        const target = question.tokenText;
        const idx = text.indexOf(target);

        const frag = document.createDocumentFragment();
        if (idx === -1) {
            frag.append(document.createTextNode(text));
        } else {
            if (idx > 0) frag.append(document.createTextNode(text.slice(0, idx)));
            const blank = document.createElement("span");
            blank.className = "sing-cloze-blank";
            if (revealedState === "correct") {
                blank.classList.add("is-correct");
                blank.textContent = target;
            } else if (revealedState === "wrong") {
                blank.classList.add("is-wrong");
                blank.textContent = target;
            } else {
                blank.textContent = Array(Array.from(target).length).fill("＿").join("");
            }
            frag.append(blank);
            const after = text.slice(idx + target.length);
            if (after) frag.append(document.createTextNode(after));
        }
        dom.clozePromptHanzi.replaceChildren(frag);
    }

    function renderClozeHints() {
        const q = state.clozePool[state.clozeIndex];
        if (!q || state.clozeHintsUsed <= 0) {
            setHidden(dom.clozeHints, true);
            dom.clozeHints?.replaceChildren();
            return;
        }
        const frag = document.createDocumentFragment();

        const p1 = document.createElement("span");
        p1.className = "ask-hint-pill";
        const t1 = document.createElement("span");
        t1.className = "ask-hint-tag";
        t1.textContent = q.vocab.hanViet ? "Hán Việt" : "Loại từ";
        const v1 = document.createElement("strong");
        const charLen = Array.from(q.tokenText).length;
        const posLabel = q.vocab.pos || CATEGORY_LABELS[q.vocab.category] || "Từ vựng";
        v1.textContent = q.vocab.hanViet
            ? `${q.vocab.hanViet} · ${posLabel} (${charLen} chữ)`
            : `${posLabel} (${charLen} chữ)`;
        p1.append(t1, v1);
        frag.append(p1);

        if (state.clozeHintsUsed >= 2) {
            const p2 = document.createElement("span");
            p2.className = "ask-hint-pill";
            const t2 = document.createElement("span");
            t2.className = "ask-hint-tag";
            t2.textContent = "Pinyin";
            const v2 = document.createElement("span");
            v2.className = "ask-hint-val-py";
            v2.lang = "zh-Latn-pinyin";
            v2.textContent = q.vocab.pinyin;
            p2.append(t2, v2);
            frag.append(p2);
        }

        dom.clozeHints?.replaceChildren(frag);
        setHidden(dom.clozeHints, false);
    }

    function renderClozeQuestion() {
        const q = state.clozePool[state.clozeIndex];
        if (!q) return;

        state.clozePhase = "answering";
        state.clozeHintsUsed = 0;
        state.clozeCurrentChoices = buildClozeChoices(q);

        const sec = q.section;
        if (dom.clozeSectionTag) {
            dom.clozeSectionTag.textContent = sec
                ? `${sec.label}${sec.labelVi ? ` · ${sec.labelVi}` : ""}`
                : `Câu ${q.lineIndex + 1}`;
            dom.clozeSectionTag.dataset.sectionType = sec?.type || "verse";
        }

        setHidden(dom.clozeSpeakLineBtn, !isSpeechSupported());

        const prevLine = q.lineIndex > 0 ? state.song?.lines?.[q.lineIndex - 1] : null;
        if (prevLine && prevLine.sectionId === q.line.sectionId) {
            setText(dom.clozePrevLine, prevLine.hanzi);
            setHidden(dom.clozePrevLine, false);
        } else {
            setHidden(dom.clozePrevLine, true);
        }

        renderClozePrompt(q, null);
        setText(dom.clozeViCue, q.line.meaningVi || "");

        if (dom.clozeHintBtn) {
            dom.clozeHintBtn.hidden = false;
            dom.clozeHintBtn.disabled = false;
            setButtonText(dom.clozeHintBtn, "Gợi ý (0/2)");
        }
        renderClozeHints();

        setHidden(dom.clozeFeedback, true);
        dom.clozeFeedback?.classList.remove("is-correct", "is-wrong");

        const inputMode = state.store.prefs.clozeInputMode;
        if (inputMode === "choices") {
            setHidden(dom.clozeChoices, false);
            setHidden(dom.clozeTypeWrap, true);

            const frag = document.createDocumentFragment();
            for (const opt of state.clozeCurrentChoices) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "sing-cloze-choice-btn";
                btn.dataset.vocabId = opt.vocabId;
                const hzSpan = document.createElement("span");
                hzSpan.className = "sing-cloze-choice-hanzi";
                hzSpan.lang = "zh-CN";
                hzSpan.textContent = opt.displayHanzi;
                btn.append(hzSpan);
                btn.addEventListener("click", () => handleClozeChoice(opt, btn));
                frag.append(btn);
            }
            dom.clozeChoices?.replaceChildren(frag);
        } else {
            setHidden(dom.clozeChoices, true);
            setHidden(dom.clozeTypeWrap, false);
            if (dom.clozeInput) {
                dom.clozeInput.value = "";
                dom.clozeInput.disabled = false;
                dom.clozeInput.placeholder = `Nhập ${Array.from(q.tokenText).length} chữ Hán…`;
                if (window.innerWidth > 680) {
                    dom.clozeInput.focus();
                }
            }
            if (dom.clozeSubmitBtn) dom.clozeSubmitBtn.disabled = false;
        }

        updateClozeStats();
    }

    function resolveClozeQuestion(isCorrect, userAnswerText = "") {
        const q = state.clozePool[state.clozeIndex];
        if (!q || state.clozePhase !== "answering") return;

        state.clozePhase = "resolved";
        if (isCorrect) {
            state.clozeScore += 1;
            state.clozeStreak += 1;
            if (state.clozeStreak > state.clozeBestStreak) {
                state.clozeBestStreak = state.clozeStreak;
            }
        } else {
            state.clozeWrongCount += 1;
            state.clozeStreak = 0;
            state.clozeMissed.push(q);
        }

        renderClozePrompt(q, isCorrect ? "correct" : "wrong");

        if (dom.clozeHintBtn) dom.clozeHintBtn.disabled = true;
        if (dom.clozeInput) dom.clozeInput.disabled = true;
        if (dom.clozeSubmitBtn) dom.clozeSubmitBtn.disabled = true;

        if (dom.clozeFeedback) {
            dom.clozeFeedback.classList.remove("is-correct", "is-wrong");
            dom.clozeFeedback.classList.add(isCorrect ? "is-correct" : "is-wrong");
            setHidden(dom.clozeFeedback, false);
        }

        setText(
            dom.clozeFeedbackMsg,
            isCorrect
                ? state.clozeStreak >= 3
                    ? `✓ Chính xác! Chuỗi ${state.clozeStreak}× liên tiếp!`
                    : "✓ Chính xác! Bạn nhớ lời rất tốt."
                : userAnswerText
                    ? `✕ Chưa khớp («${userAnswerText}») — đáp án đúng là «${q.tokenText}».`
                    : `✕ Chưa khớp — đáp án đúng là «${q.tokenText}».`
        );

        const hvPart = q.vocab.hanViet ? ` · Hán Việt: ${q.vocab.hanViet}` : "";
        setText(
            dom.clozeFeedbackDetail,
            `${q.vocab.hanzi} (${q.vocab.pinyin}${hvPart}) — ${q.vocab.meaningVi}`
        );

        const isLast = state.clozeIndex + 1 >= state.clozePool.length;
        setButtonText(dom.clozeNextBtn, isLast ? "Xem kết quả" : "Câu tiếp theo →");

        updateClozeStats();
    }

    function handleClozeChoice(option, clickedBtn) {
        if (state.clozePhase !== "answering") return;
        const q = state.clozePool[state.clozeIndex];
        if (!q) return;

        const isCorrect = option.vocabId === q.vocab.id;
        $$(".sing-cloze-choice-btn", dom.clozeChoices || singPanel).forEach((btn) => {
            btn.disabled = true;
            const optVocab = state.vocabById.get(btn.dataset.vocabId);
            if (optVocab?.pinyin && !btn.querySelector(".sing-cloze-choice-sub")) {
                const sub = document.createElement("span");
                sub.className = "sing-cloze-choice-sub";
                sub.lang = "zh-Latn-pinyin";
                sub.textContent = optVocab.pinyin;
                btn.append(sub);
            }
            if (btn.dataset.vocabId === q.vocab.id) {
                btn.classList.add("is-correct");
            } else if (btn === clickedBtn && !isCorrect) {
                btn.classList.add("is-wrong");
            } else {
                btn.classList.add("is-dimmed");
            }
        });

        resolveClozeQuestion(isCorrect, option.displayHanzi);
    }

    function handleClozeTypeSubmit() {
        if (state.clozePhase !== "answering") return;
        const q = state.clozePool[state.clozeIndex];
        if (!q || !dom.clozeInput) return;

        const raw = dom.clozeInput.value.trim();
        const norm = normalizeHanziCompare(raw);
        if (!norm) {
            dom.clozeInput.focus();
            return;
        }

        const expectedToken = normalizeHanziCompare(q.tokenText);
        const expectedVocab = normalizeHanziCompare(q.vocab.hanzi);
        const isCorrect = norm === expectedToken || norm === expectedVocab;
        resolveClozeQuestion(isCorrect, raw);
    }

    function advanceClozeNext() {
        if (state.clozePhase !== "resolved") return;
        if (state.clozeIndex + 1 < state.clozePool.length) {
            state.clozeIndex += 1;
            renderClozeQuestion();
        } else {
            finishClozeSession();
        }
    }

    function finishClozeSession() {
        state.clozePhase = "finished";
        const total = state.clozePool.length;
        const accuracy = total > 0 ? Math.round((state.clozeScore / total) * 100) : 100;

        if (!state.clozeIsReview && state.currentSlug && total > 0) {
            const prog = getSongProgress(state.currentSlug);
            prog.clozeCompletions = (prog.clozeCompletions || 0) + 1;
            if (prog.clozeBestAccuracy === null || accuracy > prog.clozeBestAccuracy) {
                prog.clozeBestAccuracy = accuracy;
            }
            saveStore();
        }

        updateClozeStats();
        setHidden(dom.clozeStage, true);
        setHidden(dom.clozeSummary, false);

        dom.clozeSummarySeal?.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
        dom.clozeSummaryRank?.classList.remove("tier-perfect", "tier-good", "tier-keep-going");

        if (accuracy === 100) {
            dom.clozeSummarySeal?.classList.add("tier-perfect");
            dom.clozeSummaryRank?.classList.add("tier-perfect");
            setText(dom.clozeSummarySealHanzi, "知音");
            setText(dom.clozeSummaryRank, "Xuất sắc");
            setText(
                dom.clozeSummaryTitle,
                `Tuyệt vời! Bạn thuộc trọn lời ${formatHanziTitle(state.song?.titleHanzi || "")}!`
            );
        } else if (accuracy >= 80) {
            dom.clozeSummarySeal?.classList.add("tier-good");
            dom.clozeSummaryRank?.classList.add("tier-good");
            setText(dom.clozeSummarySealHanzi, "熟稔");
            setText(dom.clozeSummaryRank, "Thông thạo");
            setText(dom.clozeSummaryTitle, "Rất tốt! Chỉ còn vài từ cần khắc sâu thêm.");
        } else {
            dom.clozeSummarySeal?.classList.add("tier-keep-going");
            dom.clozeSummaryRank?.classList.add("tier-keep-going");
            setText(dom.clozeSummarySealHanzi, "精进");
            setText(dom.clozeSummaryRank, "Cố lên");
            setText(dom.clozeSummaryTitle, "Khởi đầu vững vàng — ôn lại các từ nhầm bên dưới nhé!");
        }

        setText(dom.clozeSummaryAccuracy, `${accuracy}%`);
        setText(dom.clozeSummaryStreak, `${state.clozeBestStreak}×`);
        setText(dom.clozeSummaryScore, `${state.clozeScore} / ${total}`);

        if (dom.clozeMissedList) {
            const frag = document.createDocumentFragment();
            if (state.clozeMissed.length === 0) {
                const p = document.createElement("p");
                p.className = "missed-perfect";
                p.textContent = "Không nhầm từ nào! Bạn có thể chuyển sang chế độ «Tự gõ Hán tự» để nâng độ khó.";
                frag.append(p);
                setHidden(dom.clozeReviewBtn, true);
            } else {
                const speechOk = isSpeechSupported();
                for (const item of state.clozeMissed) {
                    const row = document.createElement("div");
                    row.className = "missed-item";

                    const body = document.createElement("div");
                    body.className = "missed-item-body";

                    const top = document.createElement("div");
                    top.className = "missed-item-zh";
                    const hz = document.createElement("span");
                    hz.className = "missed-item-hanzi";
                    hz.lang = "zh-CN";
                    hz.textContent = item.vocab.hanzi;
                    const py = document.createElement("span");
                    py.className = "missed-item-pinyin";
                    py.lang = "zh-Latn-pinyin";
                    py.textContent = item.vocab.pinyin;
                    top.append(hz, py);
                    if (item.vocab.hanViet) {
                        const hv = document.createElement("span");
                        hv.className = "sing-hanviet-pill";
                        const hvStrong = document.createElement("strong");
                        hvStrong.textContent = item.vocab.hanViet;
                        hv.append(hvStrong);
                        top.append(hv);
                    }

                    const mean = document.createElement("div");
                    mean.className = "missed-item-meaning";
                    mean.textContent = `${item.vocab.meaningVi} · «${item.line.hanzi}»`;

                    body.append(top, mean);
                    row.append(body);

                    if (speechOk) {
                        const sp = document.createElement("button");
                        sp.type = "button";
                        sp.className = "match-speak-btn";
                        sp.setAttribute("aria-label", `Nghe từ ${item.vocab.hanzi}`);
                        sp.append(createSpeakerSvg());
                        sp.addEventListener("click", () => speakSnippet(item.vocab.hanzi, sp));
                        row.append(sp);
                    }

                    frag.append(row);
                }
                setHidden(dom.clozeReviewBtn, false);
                setButtonText(dom.clozeReviewBtn, `Ôn lại ${state.clozeMissed.length} từ hay nhầm`);
            }
            dom.clozeMissedList.replaceChildren(frag);
        }
    }

    /* ---------- Sub-View Switching ---------- */

    function setSubView(view) {
        const normalized = view === "vocab" ? "vocab" : view === "cloze" ? "cloze" : "lyrics";
        state.subView = normalized;

        if (normalized !== "lyrics") {
            closeMobileInspectorSheet();
        }

        const isLyrics = normalized === "lyrics";
        const isVocab = normalized === "vocab";
        const isCloze = normalized === "cloze";

        dom.subtabLyrics?.setAttribute("aria-selected", String(isLyrics));
        dom.subtabVocab?.setAttribute("aria-selected", String(isVocab));
        dom.subtabCloze?.setAttribute("aria-selected", String(isCloze));

        setHidden(dom.viewLyrics, !isLyrics);
        setHidden(dom.viewVocab, !isVocab);
        setHidden(dom.viewCloze, !isCloze);

        if (isVocab && state.song) {
            renderVocabExplorer();
        } else if (isCloze && state.song && (!state.clozePool.length || state.clozePhase === "empty")) {
            startClozeSession();
        }
    }

    /* ---------- Main Song Loader & Lifecycle ---------- */

    async function loadSong(slug, { updateUrl = true, replaceUrl = false } = {}) {
        const reqId = ++state.loadRequestId;
        stopPlayback({ resetIndex: false, silent: true });
        clearLocalAudio();
        clearRecording();
        closeMobileInspectorSheet();

        setHidden(dom.workspace, true);
        setText(dom.status, "Đang tải bài hát và kho từ vựng…");
        setHidden(dom.status, false);

        try {
            const catalog = await ensureCatalog();
            if (reqId !== state.loadRequestId) return;

            const entry =
                catalog.songs.find((s) => s.slug === slug) ||
                catalog.songs.find((s) => s.slug === state.store.lastSong) ||
                catalog.songs.find((s) => s.slug === catalog.defaultSong) ||
                catalog.songs[0];

            const song = await fetchSongData(entry);
            if (reqId !== state.loadRequestId) return;

            state.currentSlug = entry.slug;
            state.song = song;
            state.store.lastSong = entry.slug;
            saveStore();

            // Index lookup maps
            state.sectionById = new Map((song.sections || []).map((s) => [s.id, s]));
            state.vocabById = new Map((song.vocab || []).map((v) => [v.id, v]));
            state.lineById = new Map();
            state.lineIndexById = new Map();
            song.lines.forEach((line, idx) => {
                state.lineById.set(line.id, line);
                state.lineIndexById.set(line.id, idx);
            });

            initDefaultTimings(song);

            // Reset A-B & loop for the new song
            state.loopLine = false;
            state.abStart = null;
            state.abEnd = null;
            state.abEnabled = false;

            // Restore last line index
            const prog = getSongProgress(entry.slug);
            const savedIdx = prog.lastLineId ? state.lineIndexById.get(prog.lastLineId) : 0;
            state.currentLineIndex = Number.isInteger(savedIdx) && savedIdx >= 0 ? savedIdx : 0;

            // Reset vocab explorer filters
            state.vocabSearchQuery = "";
            state.vocabCategoryFilter = "all";
            state.vocabHskFilter = "all";
            state.vocabUnmasteredOnly = false;
            if (dom.vocabSearch) dom.vocabSearch.value = "";
            if (dom.vocabHskFilter) dom.vocabHskFilter.value = "all";
            dom.vocabUnmasteredOnly?.setAttribute("aria-pressed", "false");
            $$(".sing-filter-pill", dom.vocabCatFilters || singPanel).forEach((btn) => {
                btn.setAttribute("aria-pressed", String(btn.dataset.cat === "all"));
            });

            // Reset cloze pool so it regenerates for this song
            state.clozePool = [];
            state.clozeScope = "all";

            // Render UI
            renderSongPicker();
            renderHero(song);
            renderSectionNav(song);
            renderLyricsSheet(song);
            populateVocabSectionFilter(song);
            renderVocabExplorer();

            // Select first featured vocab in inspector (without opening mobile bottom sheet!)
            const firstVocabId =
                song.lines[state.currentLineIndex]?.tokens?.[0]?.vocabId || song.vocab[0]?.id || null;
            if (firstVocabId) {
                inspectVocab(firstVocabId, { openMobileSheet: false });
            } else {
                inspectVocab(null);
            }

            syncConsoleControls();
            syncRecorderControls();
            updateRecorderTarget();
            setText(
                dom.liveText,
                `Sẵn sàng · Câu ${state.currentLineIndex + 1} / ${song.lines.length}`
            );

            getBridge()?.updateSingHeader?.({
                titleVi: song.title,
                titleHanzi: song.titleHanzi,
                titlePinyin: song.titlePinyin,
                accentColor: song.accentColor || entry.accentColor || "#1E4E68",
                songSlug: entry.slug,
                updateUrl,
                replaceUrl,
            });

            setHidden(dom.status, true);
            setHidden(dom.workspace, false);
            setSubView(state.subView);
        } catch (err) {
            if (reqId !== state.loadRequestId) return;
            setHidden(dom.workspace, true);
            setText(
                dom.status,
                `Chưa tải được dữ liệu Luyện hát (${err?.message || "lỗi kết nối"}). Hãy chạy bằng mo-web.cmd và kiểm tra thư mục datas/songs/.`
            );
            setHidden(dom.status, false);
        }
    }

    async function onEnter({ songSlug } = {}) {
        state.active = true;
        const requested = songSlug || getBridge()?.getRequestedSongSlug?.() || null;

        if (state.song && (!requested || requested === state.currentSlug)) {
            getBridge()?.updateSingHeader?.({
                titleVi: state.song.title,
                titleHanzi: state.song.titleHanzi,
                titlePinyin: state.song.titlePinyin,
                accentColor: state.song.accentColor || "#1E4E68",
                songSlug: state.currentSlug,
                updateUrl: true,
                replaceUrl: true,
            });
            setHidden(dom.status, true);
            setHidden(dom.workspace, false);
            syncConsoleControls();
            syncRecorderControls();
            return;
        }

        await loadSong(requested, { updateUrl: true, replaceUrl: true });
    }

    function onLeave() {
        state.active = false;
        stopPlayback({ resetIndex: false, silent: true });
        stopRecording({ discard: true });
        if (dom.recAudio && !dom.recAudio.paused) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore pause errors.
            }
        }
        closeMobileInspectorSheet();
    }

    /* ---------- Event Wiring ---------- */

    // Sub-view tab switching
    dom.subtabLyrics?.addEventListener("click", () => setSubView("lyrics"));
    dom.subtabVocab?.addEventListener("click", () => setSubView("vocab"));
    dom.subtabCloze?.addEventListener("click", () => setSubView("cloze"));

    // Main Audio/TTS Console controls
    dom.playBtn?.addEventListener("click", () => {
        if (!state.song?.lines?.length) return;
        if (state.isPlaying) {
            pausePlayback();
            return;
        }
        if (state.hasLocalAudio) {
            if (
                state.abEnabled &&
                state.abStart !== null &&
                state.abEnd !== null
            ) {
                const aIdx = Math.min(state.abStart, state.abEnd);
                const bIdx = Math.max(state.abStart, state.abEnd);
                if (state.currentLineIndex < aIdx || state.currentLineIndex > bIdx) {
                    seekLocalAudioToLine(aIdx, { autoPlay: true });
                    return;
                }
            }
            playLocalAudio();
            return;
        }
        if (state.abEnabled && state.abStart !== null && state.abEnd !== null) {
            const aIdx = Math.min(state.abStart, state.abEnd);
            const bIdx = Math.max(state.abStart, state.abEnd);
            const startIdx =
                state.currentLineIndex >= aIdx && state.currentLineIndex <= bIdx
                    ? state.currentLineIndex
                    : aIdx;
            playTtsLine(startIdx, "ab");
        } else {
            const startIdx = state.finished ? 0 : state.currentLineIndex;
            playTtsLine(startIdx, "all");
        }
    });

    dom.stopBtn?.addEventListener("click", () => {
        stopPlayback({ resetIndex: true });
    });

    dom.prevBtn?.addEventListener("click", () => {
        const total = state.song?.lines?.length || 0;
        if (!total) return;
        const prevIdx = Math.max(0, state.currentLineIndex - 1);
        if (state.hasLocalAudio) {
            seekLocalAudioToLine(prevIdx, { autoPlay: state.isPlaying });
        } else if (state.isPlaying) {
            playTtsLine(prevIdx, state.playScope || "single");
        } else {
            selectLine(prevIdx, { scroll: true });
        }
    });

    dom.nextBtn?.addEventListener("click", () => {
        const total = state.song?.lines?.length || 0;
        if (!total) return;
        const nextIdx = Math.min(total - 1, state.currentLineIndex + 1);
        if (state.hasLocalAudio) {
            seekLocalAudioToLine(nextIdx, { autoPlay: state.isPlaying });
        } else if (state.isPlaying) {
            playTtsLine(nextIdx, state.playScope || "single");
        } else {
            selectLine(nextIdx, { scroll: true });
        }
    });

    dom.playSectionBtn?.addEventListener("click", () => {
        const line = state.song?.lines?.[state.currentLineIndex];
        if (!line) return;
        playSection(line.sectionId);
    });

    dom.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const rate = normalizeRate(btn.dataset.rate);
            if (state.store.prefs.ttsRate === rate) return;
            state.store.prefs.ttsRate = rate;
            saveStore();
            if (dom.audioEl && state.hasLocalAudio) {
                dom.audioEl.playbackRate = rate;
            }
            syncConsoleControls();
            if (state.isPlaying && !state.hasLocalAudio) {
                playTtsLine(state.currentLineIndex, state.playScope || "single");
            }
        });
    });

    // Loop & A-B buttons
    dom.loopLineBtn?.addEventListener("click", () => {
        state.loopLine = !state.loopLine;
        if (state.loopLine) {
            state.abEnabled = false;
        }
        syncLineVisualStates();
        syncConsoleControls();
    });

    dom.abSetABtn?.addEventListener("click", () => setAbPoint("a", state.currentLineIndex));
    dom.abSetBBtn?.addEventListener("click", () => setAbPoint("b", state.currentLineIndex));
    dom.abToggleBtn?.addEventListener("click", () => toggleAbLoop());
    dom.abClearBtn?.addEventListener("click", () => clearAbLoop());

    // Local Audio & LRC controls
    dom.audioFile?.addEventListener("change", () => {
        const file = dom.audioFile.files?.[0];
        if (!file || !dom.audioEl) return;

        stopPlayback({ resetIndex: false, silent: true });
        if (state.audioObjectUrl) {
            URL.revokeObjectURL(state.audioObjectUrl);
        }

        state.audioObjectUrl = URL.createObjectURL(file);
        state.hasLocalAudio = true;
        state.audioFilename = file.name;
        dom.audioEl.src = state.audioObjectUrl;
        dom.audioEl.playbackRate = state.store.prefs.ttsRate;
        dom.audioEl.load();

        setText(dom.audioFilename, file.name);
        setHidden(dom.audioClearBtn, false);
        setHidden(dom.audioScrubberRow, false);
        setText(dom.liveText, `Đã nạp nhạc gốc: ${file.name} — bấm Phát để hát theo!`);
        syncConsoleControls();
        syncLineVisualStates();
    });

    dom.audioClearBtn?.addEventListener("click", () => {
        clearLocalAudio();
        setText(dom.liveText, "Đã gỡ tệp nhạc gốc — quay lại chế độ giọng đọc TTS.");
    });

    dom.audioEl?.addEventListener("loadedmetadata", () => {
        const dur = Number.isFinite(dom.audioEl.duration) ? dom.audioEl.duration : 0;
        if (dom.audioSeek) {
            dom.audioSeek.max = String(Math.max(1, dur));
            dom.audioSeek.value = "0";
        }
        setText(dom.audioTime, `00:00 / ${formatClock(dur)}`);
    });

    dom.audioEl?.addEventListener("timeupdate", handleLocalAudioTimeUpdate);

    dom.audioEl?.addEventListener("play", () => {
        state.isPlaying = true;
        state.isPaused = false;
        state.finished = false;
        const total = state.song?.lines?.length || 0;
        setText(dom.liveText, `Đang phát nhạc · Câu ${state.currentLineIndex + 1} / ${total}`);
        syncLineVisualStates();
        syncConsoleControls();
    });

    dom.audioEl?.addEventListener("pause", () => {
        if (!state.hasLocalAudio) return;
        state.isPlaying = false;
        state.isPaused = !dom.audioEl.ended;
        syncLineVisualStates();
        syncConsoleControls();
    });

    dom.audioEl?.addEventListener("ended", () => {
        state.isPlaying = false;
        state.isPaused = false;
        state.finished = true;
        setText(dom.liveText, "✓ Đã phát hết bản nhạc!");
        syncLineVisualStates();
        syncConsoleControls();
    });

    dom.audioEl?.addEventListener("error", () => {
        if (!state.hasLocalAudio) return;
        state.isPlaying = false;
        setText(dom.liveText, "Không đọc được tệp âm thanh này — hãy thử tệp MP3/WAV/M4A khác.");
        syncConsoleControls();
    });

    dom.audioSeek?.addEventListener("pointerdown", () => {
        state.audioSeeking = true;
    });
    dom.audioSeek?.addEventListener("pointerup", () => {
        state.audioSeeking = false;
    });
    dom.audioSeek?.addEventListener("input", () => {
        if (!dom.audioEl || !state.hasLocalAudio) return;
        const val = Number(dom.audioSeek.value);
        if (Number.isFinite(val)) {
            dom.audioEl.currentTime = val;
            const dur = Number.isFinite(dom.audioEl.duration) ? dom.audioEl.duration : 0;
            setText(dom.audioTime, `${formatClock(val)} / ${formatClock(dur)}`);
        }
    });
    dom.audioSeek?.addEventListener("change", () => {
        state.audioSeeking = false;
    });

    dom.lrcFile?.addEventListener("change", async () => {
        const file = dom.lrcFile.files?.[0];
        if (!file) return;
        try {
            const text = await file.text();
            applyLrcToCurrentSong(text, file.name);
        } catch {
            setText(dom.lrcStatus, "Không đọc được tệp LRC này.");
        } finally {
            dom.lrcFile.value = "";
        }
    });

    dom.offsetDecBtn?.addEventListener("click", () => adjustSyncOffset(-0.5));
    dom.offsetIncBtn?.addEventListener("click", () => adjustSyncOffset(0.5));
    dom.offsetResetBtn?.addEventListener("click", () => adjustSyncOffset(0, true));

    // Voice Shadowing Recorder controls
    dom.recToggleBtn?.addEventListener("click", () => {
        if (state.isRecording) {
            stopRecording({ discard: false });
        } else {
            startRecording();
        }
    });

    dom.recPlayBtn?.addEventListener("click", () => {
        if (!dom.recAudio || !state.recObjectUrl) return;
        stopPlayback({ resetIndex: false, silent: true });
        dom.recAudio.currentTime = 0;
        dom.recAudio.play().catch(() => {});
    });

    dom.recCompareBtn?.addEventListener("click", () => compareModelThenUser());
    dom.recClearBtn?.addEventListener("click", () => clearRecording());

    // Lyric display toggles
    dom.togglePinyin?.addEventListener("click", () => {
        state.store.prefs.showPinyin = !state.store.prefs.showPinyin;
        saveStore();
        syncLyricDisplayToggles();
    });

    dom.toggleVi?.addEventListener("click", () => {
        state.store.prefs.showVi = !state.store.prefs.showVi;
        saveStore();
        syncLyricDisplayToggles();
    });

    dom.toggleTips?.addEventListener("click", () => {
        state.store.prefs.showTips = !state.store.prefs.showTips;
        saveStore();
        syncLyricDisplayToggles();
    });

    dom.toggleAutoscroll?.addEventListener("click", () => {
        state.store.prefs.autoScroll = !state.store.prefs.autoScroll;
        saveStore();
        syncLyricDisplayToggles();
    });

    // Vocab Inspector actions
    dom.inspectorCloseBtn?.addEventListener("click", () => closeMobileInspectorSheet());
    dom.inspectorBackdrop?.addEventListener("click", () => closeMobileInspectorSheet());

    dom.inspMasteredBtn?.addEventListener("click", () => {
        if (state.selectedVocabId) {
            toggleVocabMastered(state.selectedVocabId);
        }
    });

    dom.inspSpeakBtn?.addEventListener("click", () => {
        const vocab = state.vocabById.get(state.selectedVocabId);
        if (vocab) speakSnippet(vocab.hanzi, dom.inspSpeakBtn);
    });

    dom.inspExSpeakBtn?.addEventListener("click", () => {
        const vocab = state.vocabById.get(state.selectedVocabId);
        if (vocab?.example?.hanzi) speakSnippet(vocab.example.hanzi, dom.inspExSpeakBtn);
    });

    dom.inspLyricRef?.addEventListener("click", () => {
        const idx = Number.parseInt(dom.inspLyricRef.dataset.lineIndex || "", 10);
        if (Number.isInteger(idx) && idx >= 0) {
            closeMobileInspectorSheet();
            setSubView("lyrics");
            selectLine(idx, { scroll: true });
        }
    });

    // Sub-View 2: Vocab Explorer filters
    dom.vocabSearch?.addEventListener("input", () => {
        state.vocabSearchQuery = dom.vocabSearch.value || "";
        renderVocabExplorer();
    });

    dom.vocabCatFilters?.addEventListener("click", (event) => {
        const btn = event.target.closest(".sing-filter-pill");
        if (!btn || !btn.dataset.cat) return;
        state.vocabCategoryFilter = btn.dataset.cat;
        $$(".sing-filter-pill", dom.vocabCatFilters).forEach((el) => {
            el.setAttribute("aria-pressed", String(el === btn));
        });
        renderVocabExplorer();
    });

    dom.vocabSectionFilter?.addEventListener("change", () => {
        state.vocabSectionFilter = dom.vocabSectionFilter.value || "all";
        renderVocabExplorer();
    });

    dom.vocabHskFilter?.addEventListener("change", () => {
        state.vocabHskFilter = dom.vocabHskFilter.value || "all";
        renderVocabExplorer();
    });

    dom.vocabUnmasteredOnly?.addEventListener("click", () => {
        state.vocabUnmasteredOnly = !state.vocabUnmasteredOnly;
        dom.vocabUnmasteredOnly.setAttribute("aria-pressed", String(state.vocabUnmasteredOnly));
        renderVocabExplorer();
    });

    // Sub-View 3: Cloze Active Recall controls
    dom.clozeScope?.addEventListener("click", (event) => {
        const btn = event.target.closest(".sing-cloze-scope-btn");
        if (!btn || !btn.dataset.scope || btn.dataset.scope === state.clozeScope) return;
        state.clozeScope = btn.dataset.scope;
        startClozeSession();
    });

    dom.clozeMode?.addEventListener("click", (event) => {
        const btn = event.target.closest(".sing-cloze-mode-btn");
        if (!btn || !btn.dataset.inputMode) return;
        const nextMode = btn.dataset.inputMode === "type" ? "type" : "choices";
        if (state.store.prefs.clozeInputMode === nextMode) return;
        state.store.prefs.clozeInputMode = nextMode;
        saveStore();
        syncClozeControlButtons();
        if (state.clozePhase === "answering" && state.clozePool.length) {
            renderClozeQuestion();
        }
    });

    dom.clozeRestartBtn?.addEventListener("click", () => startClozeSession());

    dom.clozeSpeakLineBtn?.addEventListener("click", () => {
        const q = state.clozePool[state.clozeIndex];
        if (q?.line?.hanzi) speakSnippet(q.line.hanzi, dom.clozeSpeakLineBtn);
    });

    dom.clozeHintBtn?.addEventListener("click", () => {
        if (state.clozePhase !== "answering" || state.clozeHintsUsed >= 2) return;
        state.clozeHintsUsed += 1;
        if (dom.clozeHintBtn) {
            setButtonText(dom.clozeHintBtn, `Gợi ý (${state.clozeHintsUsed}/2)`);
            dom.clozeHintBtn.disabled = state.clozeHintsUsed >= 2;
        }
        renderClozeHints();
    });

    dom.clozeInput?.addEventListener("compositionstart", () => {
        state.clozeIsComposing = true;
    });
    dom.clozeInput?.addEventListener("compositionend", () => {
        state.clozeIsComposing = false;
        state.clozeLastCompEndAt = performance.now();
    });
    dom.clozeInput?.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        const justFinishedIme = performance.now() - state.clozeLastCompEndAt < 120;
        if (event.isComposing || state.clozeIsComposing || event.keyCode === 229 || justFinishedIme) {
            return;
        }
        event.preventDefault();
        if (state.clozePhase === "answering") {
            handleClozeTypeSubmit();
        } else if (state.clozePhase === "resolved") {
            advanceClozeNext();
        }
    });

    dom.clozeSubmitBtn?.addEventListener("click", () => handleClozeTypeSubmit());
    dom.clozeNextBtn?.addEventListener("click", () => advanceClozeNext());

    dom.clozeReviewBtn?.addEventListener("click", () => {
        if (!state.clozeMissed.length) return;
        startClozeSession({ customPool: [...state.clozeMissed], isReview: true });
    });

    dom.clozeReplayBtn?.addEventListener("click", () => startClozeSession());
    dom.clozeBackLyricsBtn?.addEventListener("click", () => setSubView("lyrics"));

    // Escape closes Mobile Vocab Inspector Sheet
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && state.mobileSheetOpen) {
            event.preventDefault();
            closeMobileInspectorSheet();
        }
    });

    // Public Bridge API
    window.GocTiengTrungSing = {
        onEnter,
        onLeave,
        loadSong,
        getState() {
            return {
                mounted: true,
                active: state.active,
                currentSlug: state.currentSlug,
                subView: state.subView,
                currentLineIndex: state.currentLineIndex,
                selectedVocabId: state.selectedVocabId,
                isPlaying: state.isPlaying,
                hasLocalAudio: state.hasLocalAudio,
                loopLine: state.loopLine,
                abStart: state.abStart,
                abEnd: state.abEnd,
                abEnabled: state.abEnabled,
                isRecording: state.isRecording,
                masteredCount: state.currentSlug
                    ? getSongProgress(state.currentSlug).masteredVocabIds.length
                    : 0,
                lineCount: state.song?.lines?.length || 0,
                vocabCount: state.song?.vocab?.length || 0,
            };
        },
    };

    // Initial recorder fallback state & lightweight badge prefetch
    syncRecorderControls();
    if (!state.recorderSupported) {
        setText(
            dom.recStatus,
            "Trình duyệt hiện tại chưa hỗ trợ thu âm (MediaRecorder). Bạn vẫn có thể luyện nghe và hát theo giọng TTS."
        );
    }

    if (location.protocol !== "file:") {
        if (getBridge()?.isSingMode?.()) {
            onEnter();
        } else {
            // Silently prefetch song catalog so the "Luyện hát" tab badge displays right away
            ensureCatalog().catch(() => {});
        }
    }
})();
