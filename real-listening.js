(() => {
    "use strict";

    const CATALOG_URL = "datas/real-listening/index.json";
    const IMAGE_BASE = "datas/real-listening/images";
    const STORAGE_KEY = "gocTiengTrung.realListening.v1";
    const SVG_NS = "http://www.w3.org/2000/svg";
    const ALLOWED_RATES = [0.75, 0.85, 1, 1.15];
    const REVEAL_ORDER = ["blind", "hanzi", "hanzi-pinyin", "full"];
    const SYNC_INTERVAL_MS = 120;
    const BOUNDARY_EPS = 0.08;
    const LOOP_PAUSE_MS = 600;
    const SEEK_SETTLE_MS = 400;
    const YT_TIMEOUT_MS = 10000;
    const CLOZE_MAX_ITEMS = 10;
    const DICTATION_MAX_ITEMS = 6;

    const GENRE_LABELS = {
        talkshow: "Talkshow",
        "street-interview": "Phỏng vấn đường phố",
        interview: "Phỏng vấn",
        "modern-drama": "Phim hiện đại",
        vlog: "Vlog đời sống",
        speech: "Chia sẻ / Diễn thuyết",
    };

    const SPEECH_RATE_LABELS = {
        slow: "Chậm rõ",
        natural: "Tự nhiên",
        fast: "Nhanh",
        "very-fast": "Rất nhanh",
    };

    const CATEGORY_LABELS = {
        colloquial: "Khẩu ngữ",
        filler: "Từ đệm",
        word: "Từ vựng",
        idiom: "Thành ngữ",
        grammar: "Mẫu câu",
    };

    const REGISTER_LABELS = {
        spoken: "Khẩu ngữ",
        neutral: "Trung tính",
        written: "Văn viết",
        internet: "Ngôn ngữ mạng",
    };

    const SKILL_LABELS = {
        gist: "Ý chính",
        detail: "Chi tiết",
        inference: "Suy luận",
        attitude: "Thái độ",
        colloquial: "Khẩu ngữ",
    };

    const LOOP_STEP_COPY = {
        1: {
            instruction:
                "Đừng nhìn chữ! Nghe trọn đoạn một lần rồi tự đánh giá mình bắt được bao nhiêu.",
            actionLabel: "▶ Nghe mù đoạn này",
        },
        2: {
            instruction:
                "Nghe lại chậm hơn và dò theo Hán tự + Pinyin. Chỗ nào nghe khác với chữ viết?",
            actionLabel: "▶ Nghe lại + xem chữ",
        },
        3: {
            instruction:
                "Đọc mẹo nghe: người bản xứ nuốt âm, nối âm hay dùng từ đệm ở đâu? Chạm từ gạch chân để tra.",
            actionLabel: "Mở ghi chú khẩu ngữ",
        },
        4: {
            instruction:
                "Nhại lại đúng tốc độ & ngữ điệu, rồi thử chép lại đoạn này không nhìn chữ.",
            actionLabel: "● Thu âm nhại giọng",
        },
    };

    /* ---------- Safe Early Stub & DOM Registry (§4.2) ---------- */

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const panel = $("#real-listen-panel");
    if (!panel) {
        window.GocTiengTrungRealListen = {
            onEnter() {},
            onLeave() {},
            pauseMedia() {},
            loadClip() {},
            getState() {
                return { initialized: false, active: false };
            },
        };
        return;
    }

    const dom = {
        panel,
        status: $("#rl-status"),
        workspace: $("#rl-workspace"),

        // Library & Hero
        libraryBar: $("#rl-library-bar"),
        catalogCount: $("#rl-catalog-count"),
        genreFilters: $("#rl-genre-filters"),
        clipPicker: $("#rl-clip-picker"),
        hero: $("#rl-hero"),
        thumbImg: $("#rl-thumb-img"),
        genreTag: $("#rl-genre-tag"),
        durationTag: $("#rl-duration-tag"),
        levelTag: $("#rl-level-tag"),
        rateTag: $("#rl-rate-tag"),
        topicTag: $("#rl-topic-tag"),
        progressPill: $("#rl-progress-pill"),
        titleHanzi: $("#rl-title-hanzi"),
        titlePinyin: $("#rl-title-pinyin"),
        titleVi: $("#rl-title-vi"),
        sourceLine: $("#rl-source-line"),
        sourceLink: $("#rl-source-link"),
        heroCollapseBtn: $("#rl-hero-collapse-btn"),
        heroDetails: $("#rl-hero-details"),
        contextSetting: $("#rl-context-setting"),
        contextSummary: $("#rl-context-summary"),
        speakerList: $("#rl-speaker-list"),
        prelistenTips: $("#rl-prelisten-tips"),
        prelistenVocab: $("#rl-prelisten-vocab"),
        hardsubNote: $("#rl-hardsub-note"),
        firstPassBtn: $("#rl-first-pass-btn"),

        // Stage, Caption & Transport
        stageCol: $("#rl-stage-col"),
        stageSticky: $("#rl-stage-sticky"),
        stage: $("#rl-stage"),
        sourceBadge: $("#rl-source-badge"),
        stagePinBtn: $("#rl-stage-pin-btn"),
        playerWrap: $("#rl-player-wrap"),
        ytPlayerHost: $("#rl-yt-player"),
        localVideo: $("#rl-local-video"),
        audioPoster: $("#rl-audio-poster"),
        ytLoading: $("#rl-yt-loading"),
        ytError: $("#rl-yt-error"),
        ytErrorMsg: $("#rl-yt-error-msg"),
        ytRetryBtn: $("#rl-yt-retry-btn"),
        ytOpenExternal: $("#rl-yt-open-external"),
        captionBar: $("#rl-caption-bar"),
        captionSpeaker: $("#rl-caption-speaker"),
        captionMask: $("#rl-caption-mask"),
        captionHanzi: $("#rl-caption-hanzi"),
        captionPinyin: $("#rl-caption-pinyin"),
        captionVi: $("#rl-caption-vi"),

        prevSegBtn: $("#rl-prev-seg-btn"),
        back3Btn: $("#rl-back3-btn"),
        playBtn: $("#rl-play-btn"),
        playLabel: $("#rl-play-label"),
        segPlayBtn: $("#rl-seg-play-btn"),
        nextSegBtn: $("#rl-next-seg-btn"),
        loopSegBtn: $("#rl-loop-seg-btn"),

        soundwave: $("#rl-soundwave"),
        liveText: $("#rl-live-text"),
        timeline: $("#rl-timeline"),
        timeCurrent: $("#rl-time-current"),
        timeTotal: $("#rl-time-total"),
        speedGroup: $("#rl-speed-group"),
        speedBtns: $$(".rl-speed-btn", panel),
        autopauseBtn: $("#rl-autopause-btn"),
        autoscrollBtn: $("#rl-autoscroll-btn"),
        ttsSegBtn: $("#rl-tts-seg-btn"),
        offsetDecBtn: $("#rl-offset-dec-btn"),
        offsetValue: $("#rl-offset-value"),
        offsetIncBtn: $("#rl-offset-inc-btn"),
        offsetResetBtn: $("#rl-offset-reset-btn"),

        mediaDetails: $("#rl-media-details"),
        ytCustomInput: $("#rl-yt-custom-input"),
        ytCustomLoadBtn: $("#rl-yt-custom-load-btn"),
        ytCustomResetBtn: $("#rl-yt-custom-reset-btn"),
        ytCustomStatus: $("#rl-yt-custom-status"),
        localFile: $("#rl-local-file"),
        localFilename: $("#rl-local-filename"),
        localClearBtn: $("#rl-local-clear-btn"),
        subFile: $("#rl-sub-file"),
        subStatus: $("#rl-sub-status"),

        // Focus Card (4-step loop)
        focusCard: $("#rl-focus-card"),
        focusIndex: $("#rl-focus-index"),
        focusSpeaker: $("#rl-focus-speaker"),
        focusTime: $("#rl-focus-time"),
        focusSpeedTag: $("#rl-focus-speed-tag"),
        loopSteps: $("#rl-loop-steps"),
        loopStepBtns: $$(".rl-loop-step", panel),
        loopInstruction: $("#rl-loop-instruction"),
        loopActionBtn: $("#rl-loop-action-btn"),
        loopActionLabel: $("#rl-loop-action-label"),
        loopNextBtn: $("#rl-loop-next-btn"),
        loopSkipBtn: $("#rl-loop-skip-btn"),
        ratingGroup: $("#rl-rating-group"),
        ratingBtns: $$(".rl-rating-btn", panel),
        peekBtn: $("#rl-peek-btn"),
        focusNote: $("#rl-focus-note"),
        focusNoteText: $("#rl-focus-note-text"),
        focusReductions: $("#rl-focus-reductions"),
        focusTokens: $("#rl-focus-tokens"),
        recorderDetails: $("#rl-recorder-details"),
        shadowMode: $("#rl-shadow-mode"),
        shadowModeBtns: $$(".rl-shadow-mode-btn", panel),
        recTarget: $("#rl-rec-target"),
        recToggleBtn: $("#rl-rec-toggle-btn"),
        recToggleLabel: $("#rl-rec-toggle-label"),
        recPlayBtn: $("#rl-rec-play-btn"),
        recCompareBtn: $("#rl-rec-compare-btn"),
        recClearBtn: $("#rl-rec-clear-btn"),
        recStatus: $("#rl-rec-status"),
        recAudio: $("#rl-rec-audio"),
        focusDict: $("#rl-focus-dict"),
        focusDictInput: $("#rl-focus-dict-input"),
        focusDictCheckBtn: $("#rl-focus-dict-check-btn"),
        focusDictResult: $("#rl-focus-dict-result"),
        segMasteredBtn: $("#rl-seg-mastered-btn"),

        // Sub-view Tabs & Segment List
        subtabs: $("#rl-subtabs"),
        subtabListen: $("#rl-subtab-listen"),
        subtabVocab: $("#rl-subtab-vocab"),
        subtabCheck: $("#rl-subtab-check"),
        vocabCountBadge: $("#rl-vocab-count-badge"),
        checkCountBadge: $("#rl-check-count-badge"),
        viewListen: $("#rl-view-listen"),
        viewVocab: $("#rl-view-vocab"),
        viewCheck: $("#rl-view-check"),
        revealGroup: $("#rl-reveal-group"),
        revealBtns: $$(".rl-reveal-btn", panel),
        notesToggle: $("#rl-notes-toggle"),
        resetPeeksBtn: $("#rl-reset-peeks-btn"),
        segmentList: $("#rl-segment-list"),

        // Sub-view 2: Glossary
        vocabProgressText: $("#rl-vocab-progress-text"),
        vocabProgress: $("#rl-vocab-progress"),
        vocabSearch: $("#rl-vocab-search"),
        vocabCatFilters: $("#rl-vocab-cat-filters"),
        vocabSegmentFilter: $("#rl-vocab-segment-filter"),
        vocabHskFilter: $("#rl-vocab-hsk-filter"),
        vocabUnmasteredOnly: $("#rl-vocab-unmastered-only"),
        vocabResultCount: $("#rl-vocab-result-count"),
        vocabGrid: $("#rl-vocab-grid"),
        vocabEmpty: $("#rl-vocab-empty"),

        // Sub-view 3: Check
        checkMode: $("#rl-check-mode"),
        checkModeBtns: $$(".rl-check-mode-btn", panel),
        checkRestartBtn: $("#rl-check-restart-btn"),
        checkProgressText: $("#rl-check-progress-text"),
        checkProgress: $("#rl-check-progress"),
        checkScore: $("#rl-check-score"),
        checkAccuracy: $("#rl-check-accuracy"),
        checkStage: $("#rl-check-stage"),
        checkReplayBtn: $("#rl-check-replay-btn"),
        quizBlock: $("#rl-quiz-block"),
        quizSkillTag: $("#rl-quiz-skill-tag"),
        quizPrompt: $("#rl-quiz-prompt"),
        quizPromptHanzi: $("#rl-quiz-prompt-hanzi"),
        quizOptions: $("#rl-quiz-options"),
        clozeBlock: $("#rl-cloze-block"),
        clozePrompt: $("#rl-cloze-prompt"),
        clozeViCue: $("#rl-cloze-vi-cue"),
        clozeHintBtn: $("#rl-cloze-hint-btn"),
        clozeHints: $("#rl-cloze-hints"),
        clozeChoices: $("#rl-cloze-choices"),
        dictBlock: $("#rl-dict-block"),
        dictInput: $("#rl-dict-input"),
        dictPinyinHintBtn: $("#rl-dict-pinyin-hint-btn"),
        dictPinyinHint: $("#rl-dict-pinyin-hint"),
        dictSubmitBtn: $("#rl-dict-submit-btn"),
        dictDiff: $("#rl-dict-diff"),
        checkFeedback: $("#rl-check-feedback"),
        checkFeedbackMsg: $("#rl-check-feedback-msg"),
        checkFeedbackDetail: $("#rl-check-feedback-detail"),
        checkFeedbackTranscript: $("#rl-check-feedback-transcript"),
        checkNextBtn: $("#rl-check-next-btn"),
        checkSummary: $("#rl-check-summary"),
        checkSummarySeal: $("#rl-check-summary-seal"),
        checkSummarySealHanzi: $("#rl-check-summary-seal-hanzi"),
        checkSummaryTitle: $("#rl-check-summary-title"),
        checkSummaryAccuracy: $("#rl-check-summary-accuracy"),
        checkSummaryReplays: $("#rl-check-summary-replays"),
        checkSummaryMissed: $("#rl-check-summary-missed"),
        checkSummaryRetryBtn: $("#rl-check-summary-retry-btn"),
        checkSummaryReplayBtn: $("#rl-check-summary-replay-btn"),
        checkSummaryBackBtn: $("#rl-check-summary-back-btn"),
        checkEmpty: $("#rl-check-empty"),

        // Inspector (floating desktop / bottom sheet mobile)
        inspectorBackdrop: $("#rl-inspector-backdrop"),
        vocabInspector: $("#rl-vocab-inspector"),
        inspectorCloseBtn: $("#rl-inspector-close-btn"),
        inspectorEmpty: $("#rl-inspector-empty"),
        inspectorBody: $("#rl-inspector-body"),
        inspCategory: $("#rl-insp-category"),
        inspHsk: $("#rl-insp-hsk"),
        inspRegister: $("#rl-insp-register"),
        inspMasteredBtn: $("#rl-insp-mastered-btn"),
        inspMasteredLabel: $("#rl-insp-mastered-label"),
        inspHanzi: $("#rl-insp-hanzi"),
        inspSpeakBtn: $("#rl-insp-speak-btn"),
        inspPinyin: $("#rl-insp-pinyin"),
        inspHanviet: $("#rl-insp-hanviet"),
        inspMeaning: $("#rl-insp-meaning"),
        inspExplanation: $("#rl-insp-explanation"),
        inspSpokenNote: $("#rl-insp-spoken-note"),
        inspToneNote: $("#rl-insp-tone-note"),
        inspSegmentRefs: $("#rl-insp-segment-refs"),
        inspExample: $("#rl-insp-example"),
        inspExHanzi: $("#rl-insp-ex-hanzi"),
        inspExPinyin: $("#rl-insp-ex-pinyin"),
        inspExMeaning: $("#rl-insp-ex-meaning"),
        inspExSpeakBtn: $("#rl-insp-ex-speak-btn"),
    };

    /* ---------- Storage (§5.4) ---------- */

    function normalizeRate(val) {
        const n = Number(val);
        return ALLOWED_RATES.includes(n) ? n : 1;
    }

    function normalizeReveal(val) {
        return REVEAL_ORDER.includes(val) ? val : "blind";
    }

    function defaultStore() {
        return {
            version: 1,
            lastClip: null,
            prefs: {
                revealLevel: "blind",
                showNotes: true,
                autoPause: true,
                autoScroll: true,
                autoAdvance: true,
                rate: 1,
                shadowMode: "after",
                heroCollapsed: false,
                stagePinned: true,
            },
            clips: {},
        };
    }

    function loadStore() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultStore();
            const parsed = JSON.parse(raw);
            return {
                version: 1,
                lastClip: typeof parsed.lastClip === "string" ? parsed.lastClip : null,
                prefs: {
                    revealLevel: normalizeReveal(parsed.prefs?.revealLevel),
                    showNotes: parsed.prefs?.showNotes !== false,
                    autoPause: parsed.prefs?.autoPause !== false,
                    autoScroll: parsed.prefs?.autoScroll !== false,
                    autoAdvance: parsed.prefs?.autoAdvance !== false,
                    rate: normalizeRate(parsed.prefs?.rate),
                    shadowMode: parsed.prefs?.shadowMode === "along" ? "along" : "after",
                    heroCollapsed: parsed.prefs?.heroCollapsed === true,
                    stagePinned: parsed.prefs?.stagePinned !== false,
                },
                clips: parsed.clips && typeof parsed.clips === "object" ? parsed.clips : {},
            };
        } catch {
            return defaultStore();
        }
    }

    function saveStore() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
        } catch {
            // Ignore quota / private browsing errors.
        }
    }

    function getClipProgress(slug) {
        if (!slug) {
            return {
                firstPassDone: false,
                lastSegmentId: null,
                syncOffsetSec: 0,
                masteredVocabIds: [],
                segments: {},
                check: {
                    quizBestAccuracy: null,
                    quizAttempts: 0,
                    clozeBestAccuracy: null,
                    dictationBestAccuracy: null,
                },
            };
        }
        if (!state.store.clips[slug] || typeof state.store.clips[slug] !== "object") {
            state.store.clips[slug] = {
                firstPassDone: false,
                lastSegmentId: null,
                syncOffsetSec: 0,
                masteredVocabIds: [],
                segments: {},
                check: {
                    quizBestAccuracy: null,
                    quizAttempts: 0,
                    clozeBestAccuracy: null,
                    dictationBestAccuracy: null,
                },
            };
        }
        const rec = state.store.clips[slug];
        if (typeof rec.firstPassDone !== "boolean") rec.firstPassDone = false;
        if (typeof rec.syncOffsetSec !== "number" || !Number.isFinite(rec.syncOffsetSec)) rec.syncOffsetSec = 0;
        if (!Array.isArray(rec.masteredVocabIds)) rec.masteredVocabIds = [];
        if (!rec.segments || typeof rec.segments !== "object") rec.segments = {};
        if (!rec.check || typeof rec.check !== "object") {
            rec.check = {
                quizBestAccuracy: null,
                quizAttempts: 0,
                clozeBestAccuracy: null,
                dictationBestAccuracy: null,
            };
        }
        return rec;
    }

    function getSegmentProgress(segId, slug = state.currentSlug) {
        const clipProg = getClipProgress(slug);
        if (!segId) {
            return { status: "new", step: 1, rating: null, peeks: 0, dictationBestPct: null };
        }
        if (!clipProg.segments[segId] || typeof clipProg.segments[segId] !== "object") {
            clipProg.segments[segId] = {
                status: "new",
                step: 1,
                rating: null,
                peeks: 0,
                dictationBestPct: null,
            };
        }
        const sp = clipProg.segments[segId];
        if (!["new", "learning", "mastered"].includes(sp.status)) sp.status = "new";
        if (![1, 2, 3, 4].includes(sp.step)) sp.step = 1;
        if (typeof sp.peeks !== "number") sp.peeks = 0;
        return sp;
    }

    /* ---------- State ---------- */

    const state = {
        store: loadStore(),
        initialized: false,
        active: false,
        catalog: null,
        catalogPromise: null,
        clipCache: new Map(),
        loadRequestId: 0,

        genreFilter: "all",
        currentSlug: null,
        clip: null,
        activeSegments: [], // Clip's segments OR custom SRT/VTT segments
        isCustomSubs: false,
        speakerById: new Map(),
        vocabById: new Map(),
        segmentById: new Map(),
        segmentIndexById: new Map(),

        subView: "listen", // "listen" | "vocab" | "check"
        activeSegmentIndex: 0,
        peekLevels: new Map(), // segId -> "hanzi" | "hanzi-pinyin" | "full"
        selectedVocabId: null,
        inspectorOpen: false,
        inspectorReturnEl: null,

        // Media source
        sourceType: "youtube", // "youtube" | "custom-youtube" | "local-video" | "local-audio"
        customYoutubeId: null,
        localObjectUrl: null,
        localFilename: "",

        // YouTube IFrame Player
        ytPlayer: null,
        ytReady: false,
        ytMountToken: 0,
        ytPlayerInstanceId: 0,
        ytCandidateIds: [],
        ytCandidateIndex: 0,
        ytCurrentVideoId: null,
        ytPendingAction: null,
        ytHasError: false,
        ytDuration: 0,

        // Playback & Sync (§5.3 #3)
        syncTimerId: null,
        loopTimerId: null,
        playGen: 0,
        isPlaying: false,
        isPaused: false,
        pausedAtBoundary: false,
        isFirstPass: false,
        loopSegment: false,
        playMode: "continuous", // "continuous" | "segment" | "checkReplay" | "shadowCompare"
        boundStartSec: null,
        boundEndSec: null,
        lastSeekAt: 0,
        currentTime: 0,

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
        recMaxStopTimerId: null,
        recUrlBySegId: new Map(), // segId -> objectURL
        recTargetSegId: null,

        // Glossary filters
        vocabSearch: "",
        vocabCat: "all",
        vocabSegFilter: "all",
        vocabHsk: "all",
        vocabUnmasteredOnly: false,

        // Check (Sub-view 3)
        checkMode: "quiz", // "quiz" | "cloze" | "dictation"
        checkPool: [],
        checkIndex: 0,
        checkPhase: "answering", // "answering" | "resolved" | "finished" | "empty"
        checkScore: 0,
        checkWrong: 0,
        checkReplays: 0,
        checkMissed: [],
        clozeHintsUsed: 0,
        clozeCurrentChoices: [],
        dictPinyinShown: false,
        checkIsComposing: false,
        checkLastCompEndAt: 0,
        focusDictIsComposing: false,
        focusDictLastCompEndAt: 0,

        // Cached dynamic DOM elements
        segmentElements: [],
        timelineElements: [],
        timelinePlayhead: null,
    };

    /* ---------- Bridge & Helper Functions ---------- */

    function getBridge() {
        return window.GocTiengTrungApp || null;
    }

    function isSpeechSupported() {
        const b = getBridge();
        if (b && typeof b.speechSupported === "boolean") return b.speechSupported;
        return (
            typeof window !== "undefined" &&
            "speechSynthesis" in window &&
            typeof SpeechSynthesisUtterance === "function"
        );
    }

    function cancelSpeech() {
        if (!isSpeechSupported()) return;
        try {
            window.speechSynthesis.cancel();
        } catch {
            // Ignore cancel errors.
        }
    }

    function speakStandardSlow(text, triggerEl = null, rate = 0.8) {
        if (!isSpeechSupported() || !text) return;
        const clean = String(text).replace(/[…·•]+/g, " ").trim();
        if (!clean) return;
        if (state.isPlaying) {
            pausePlaybackOnly();
        }
        const bridge = getBridge();
        if (bridge?.speakChinese) {
            bridge.speakChinese(clean, triggerEl, { rate });
            return;
        }
        try {
            cancelSpeech();
            const utt = new SpeechSynthesisUtterance(clean);
            utt.lang = "zh-CN";
            utt.rate = rate;
            const voice = bridge?.getChineseVoice?.();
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

    function setText(el, val) {
        if (el) el.textContent = val ?? "";
    }

    function setButtonText(btn, val) {
        if (!btn) return;
        const span = btn.querySelector("span:not([aria-hidden])") || btn.querySelector("span");
        if (span) span.textContent = val ?? "";
        else btn.textContent = val ?? "";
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

    function formatTimeShort(seconds) {
        if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
        const total = Math.floor(seconds);
        const mins = Math.floor(total / 60);
        const secs = total % 60;
        return `${mins}:${String(secs).padStart(2, "0")}`;
    }

    function formatOffset(sec) {
        const rounded = Math.round((Number(sec) || 0) * 10) / 10;
        if (Math.abs(rounded) < 0.05) return "0.0s";
        return `${rounded > 0 ? "+" : ""}${rounded.toFixed(1)}s`;
    }

    function normalizeSearch(str) {
        return String(str || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/gi, "d")
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim();
    }

    function toHalfWidth(str) {
        return Array.from(String(str || ""))
            .map((ch) => {
                const code = ch.charCodeAt(0);
                if (code >= 0xff01 && code <= 0xff5e) {
                    return String.fromCharCode(code - 0xfee0);
                }
                return ch;
            })
            .join("");
    }

    function normalizeDictation(str) {
        return toHalfWidth(str)
            .replace(/[\s\u3000\p{P}\p{S}]+/gu, "")
            .toLowerCase()
            .trim();
    }

    function countHanziChars(str) {
        return Array.from(normalizeDictation(str)).length;
    }

    function isSegmentDictationEligible(seg) {
        if (!seg || seg.dictation === false) return false;
        const len = countHanziChars(seg.hanzi);
        if (seg.dictation === true) return len >= 2;
        return len >= 4 && len <= 24;
    }

    function computeLcsDiff(inputRaw, targetRaw) {
        const a = Array.from(normalizeDictation(inputRaw));
        const b = Array.from(normalizeDictation(targetRaw));
        const m = a.length;
        const n = b.length;

        const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
        for (let i = m - 1; i >= 0; i -= 1) {
            for (let j = n - 1; j >= 0; j -= 1) {
                if (a[i] === b[j]) {
                    dp[i][j] = 1 + dp[i + 1][j + 1];
                } else {
                    dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
                }
            }
        }

        const lcsLen = dp[0][0];
        const denom = Math.max(n, m, 1);
        const pct = Math.round((100 * lcsLen) / denom);

        const diff = [];
        let i = 0;
        let j = 0;
        while (i < m && j < n) {
            if (a[i] === b[j]) {
                diff.push({ type: "ok", char: b[j] });
                i += 1;
                j += 1;
            } else if (dp[i + 1][j] >= dp[i][j + 1]) {
                diff.push({ type: "extra", char: a[i] });
                i += 1;
            } else {
                diff.push({ type: "miss", char: b[j] });
                j += 1;
            }
        }
        while (i < m) {
            diff.push({ type: "extra", char: a[i] });
            i += 1;
        }
        while (j < n) {
            diff.push({ type: "miss", char: b[j] });
            j += 1;
        }

        return { pct, lcsLen, diff };
    }

    function renderDiffFragment(diffTokens) {
        const frag = document.createDocumentFragment();
        for (const tok of diffTokens) {
            const span = document.createElement("span");
            span.className = `rl-diff-${tok.type}`;
            span.lang = "zh-CN";
            span.textContent = tok.char;
            span.title =
                tok.type === "ok"
                    ? "Đúng"
                    : tok.type === "miss"
                        ? "Thiếu chữ này"
                        : "Chữ dư / sai";
            frag.append(span);
        }
        return frag;
    }

    function parseYouTubeVideoId(raw) {
        if (typeof raw !== "string") return null;
        const trimmed = raw.trim();
        if (!trimmed) return null;
        if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
        try {
            const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
            const url = new URL(withProto);
            const host = url.hostname.toLowerCase().replace(/^www\./, "");
            if (host === "youtu.be") {
                const seg = url.pathname.split("/").filter(Boolean)[0] || "";
                return /^[A-Za-z0-9_-]{11}$/.test(seg) ? seg : null;
            }
            if (host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")) {
                const v = url.searchParams.get("v");
                if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
                const segs = url.pathname.split("/").filter(Boolean);
                if (segs.length >= 2 && ["embed", "shorts", "live", "v"].includes(segs[0])) {
                    return /^[A-Za-z0-9_-]{11}$/.test(segs[1]) ? segs[1] : null;
                }
            }
        } catch {
            return null;
        }
        return null;
    }

    function parseSrtOrVtt(rawText) {
        const clean = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
        const blocks = clean.split(/\n{2,}/);
        const timeRe = /(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})/;
        const toSec = (h, m, s, ms) =>
            (Number.parseInt(h || "0", 10) || 0) * 3600 +
            (Number.parseInt(m, 10) || 0) * 60 +
            (Number.parseInt(s, 10) || 0) +
            (Number.parseInt(ms, 10) || 0) / 1000;

        const segments = [];
        for (const block of blocks) {
            const lines = block
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean);
            if (!lines.length) continue;
            if (/^(WEBVTT|NOTE|STYLE|REGION)\b/i.test(lines[0])) continue;

            const timeLineIdx = lines.findIndex((l) => timeRe.test(l));
            if (timeLineIdx === -1) continue;
            const m = lines[timeLineIdx].match(timeRe);
            if (!m) continue;

            const startSec = Math.round(toSec(m[1], m[2], m[3], m[4]) * 100) / 100;
            const endSec = Math.round(toSec(m[5], m[6], m[7], m[8]) * 100) / 100;
            if (!(endSec > startSec)) continue;

            const text = lines
                .slice(timeLineIdx + 1)
                .join(" ")
                .replace(/<[^>]+>/g, "")
                .trim();
            if (!text) continue;

            const idx = segments.length;
            segments.push({
                id: `s${String(idx + 1).padStart(2, "0")}`,
                index: idx,
                speakerId: "custom",
                startSec,
                endSec,
                hanzi: text,
                pinyin: "",
                vietnamese: "",
                listeningNoteVi: "Phụ đề nạp từ tệp cục bộ.",
                tokens: [],
                grammarIds: [],
            });
        }
        return segments;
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
        svg.setAttribute("width", "13");
        svg.setAttribute("height", "13");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("aria-hidden", "true");
        const p = document.createElementNS(SVG_NS, "path");
        p.setAttribute("d", "M7 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7 5.2Z");
        svg.append(p);
        return svg;
    }

    function createMiniStopSvg() {
        const svg = document.createElementNS(SVG_NS, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("width", "12");
        svg.setAttribute("height", "12");
        svg.setAttribute("fill", "currentColor");
        svg.setAttribute("aria-hidden", "true");
        const r = document.createElementNS(SVG_NS, "rect");
        r.setAttribute("x", "6");
        r.setAttribute("y", "6");
        r.setAttribute("width", "12");
        r.setAttribute("height", "12");
        r.setAttribute("rx", "2");
        svg.append(r);
        return svg;
    }

    function buildMaskBarsFragment(hanziText) {
        const frag = document.createDocumentFragment();
        const chunks = String(hanziText || "")
            .split(/[，。？！、；：…,.?!;:\s]+/)
            .map((s) => s.trim())
            .filter(Boolean);
        const parts = chunks.length ? chunks : [String(hanziText || "……")];
        for (const chunk of parts) {
            const bar = document.createElement("span");
            bar.className = "rl-mask-bar";
            const len = Math.max(2, Math.min(18, Array.from(chunk).length));
            bar.style.setProperty("--chars", String(len));
            frag.append(bar);
        }
        return frag;
    }

    /* ---------- Timing & Reveal Level Logic ---------- */

    function getTotalOffsetSec() {
        const clipOffset =
            state.sourceType === "youtube" ? Number(state.clip?.media?.offsetSec) || 0 : 0;
        const userOffset = getClipProgress(state.currentSlug).syncOffsetSec || 0;
        return clipOffset + userOffset;
    }

    function getPlayerStart(seg) {
        if (!seg || !Number.isFinite(seg.startSec)) return 0;
        return Math.max(0, seg.startSec + getTotalOffsetSec());
    }

    function getPlayerEnd(seg) {
        if (!seg || !Number.isFinite(seg.endSec)) return getPlayerStart(seg) + 4;
        const start = getPlayerStart(seg);
        return Math.max(start + 0.4, seg.endSec + getTotalOffsetSec());
    }

    function getMediaDurationSec() {
        if (state.sourceType === "local-video" || state.sourceType === "local-audio") {
            const d = dom.localVideo?.duration;
            if (Number.isFinite(d) && d > 0) return d;
        }
        if (state.ytPlayer && state.ytReady) {
            try {
                const d = state.ytPlayer.getDuration();
                if (Number.isFinite(d) && d > 0) return d;
            } catch {
                // Fallback below.
            }
        }
        if (state.ytDuration > 0) return state.ytDuration;
        const clipDur = Number(state.clip?.media?.durationSec);
        if (Number.isFinite(clipDur) && clipDur > 0) return clipDur;
        const last = state.activeSegments[state.activeSegments.length - 1];
        return last ? last.endSec : 1;
    }

    function getCurrentMediaTime() {
        if (state.sourceType === "local-video" || state.sourceType === "local-audio") {
            const t = dom.localVideo?.currentTime;
            return Number.isFinite(t) ? t : 0;
        }
        if (state.ytPlayer && state.ytReady) {
            try {
                const t = state.ytPlayer.getCurrentTime();
                return Number.isFinite(t) ? t : 0;
            } catch {
                return 0;
            }
        }
        return state.currentTime || 0;
    }

    function getEffectiveLevel(segId) {
        const globalIdx = REVEAL_ORDER.indexOf(state.store.prefs.revealLevel);
        const peek = state.peekLevels.get(segId);
        const peekIdx = peek ? REVEAL_ORDER.indexOf(peek) : -1;
        return REVEAL_ORDER[Math.max(0, globalIdx, peekIdx)];
    }

    function getPeekLabelForLevel(effLevel, isPeeked) {
        if (effLevel === "blind") return "Hé chữ";
        if (effLevel === "hanzi") return "Hé pinyin";
        if (effLevel === "hanzi-pinyin") return "Hé nghĩa";
        return isPeeked ? "Ẩn lại" : "";
    }

    function advancePeekForSegment(segId) {
        const globalLevel = state.store.prefs.revealLevel;
        if (globalLevel === "full") return;
        const eff = getEffectiveLevel(segId);
        const effIdx = REVEAL_ORDER.indexOf(eff);
        const segProg = getSegmentProgress(segId);

        if (eff === "full") {
            state.peekLevels.delete(segId);
        } else {
            const nextLevel = REVEAL_ORDER[Math.min(REVEAL_ORDER.length - 1, effIdx + 1)];
            state.peekLevels.set(segId, nextLevel);
            segProg.peeks = (segProg.peeks || 0) + 1;
            if (segProg.status === "new") segProg.status = "learning";
            saveStore();
        }
        syncSegmentVisibility();
        renderFocusCard();
        renderCaptionBar();
    }

    /* ---------- Shared YouTube IFrame Player Engine (§5.2) ---------- */

    function isLocalSource() {
        return state.sourceType === "local-video" || state.sourceType === "local-audio";
    }

    function isYouTubeSource() {
        return state.sourceType === "youtube" || state.sourceType === "custom-youtube";
    }

    function applyYouTubeRate(rate) {
        if (!state.ytPlayer || !state.ytReady) return;
        try {
            const available =
                typeof state.ytPlayer.getAvailablePlaybackRates === "function"
                    ? state.ytPlayer.getAvailablePlaybackRates()
                    : [];
            state.ytPlayer.setPlaybackRate(rate);
            if (Array.isArray(available) && available.length > 0 && !available.includes(rate)) {
                const actual =
                    typeof state.ytPlayer.getPlaybackRate === "function"
                        ? state.ytPlayer.getPlaybackRate()
                        : rate;
                if (Math.abs(actual - rate) > 0.06) {
                    const closest = available.reduce(
                        (best, r) => (Math.abs(r - rate) < Math.abs(best - rate) ? r : best),
                        available[0]
                    );
                    state.ytPlayer.setPlaybackRate(closest);
                }
            }
        } catch {
            // Ignore rate errors before metadata loaded.
        }
    }

    function seekYouTubeSafe(targetSec, { autoPlay = false } = {}) {
        if (!state.ytPlayer || !state.ytReady) return;
        const safeSec = Math.max(0, Number.isFinite(targetSec) ? targetSec : 0);
        state.lastSeekAt = Date.now();
        applyYouTubeRate(state.store.prefs.rate);
        try {
            const pState =
                typeof state.ytPlayer.getPlayerState === "function"
                    ? state.ytPlayer.getPlayerState()
                    : -1;
            const isUnstartedCuedOrEnded =
                !Number.isFinite(pState) || pState === -1 || pState === 0 || pState === 5;

            if (autoPlay) {
                getBridge()?.pauseOtherMedia?.("real-listen");
                cancelSpeech();
            }

            if (autoPlay && isUnstartedCuedOrEnded && state.ytCurrentVideoId) {
                state.ytPlayer.loadVideoById({
                    videoId: state.ytCurrentVideoId,
                    startSeconds: safeSec,
                });
            } else if (!autoPlay && isUnstartedCuedOrEnded && state.ytCurrentVideoId) {
                state.ytPlayer.cueVideoById({
                    videoId: state.ytCurrentVideoId,
                    startSeconds: safeSec,
                });
            } else {
                state.ytPlayer.seekTo(safeSec, true);
                if (autoPlay && pState !== 1) {
                    state.ytPlayer.playVideo();
                }
            }
        } catch {
            // Ignore seek errors.
        }
    }

    function seekActiveMedia(targetSec, { autoPlay = false } = {}) {
        const safeSec = Math.max(0, Number.isFinite(targetSec) ? targetSec : 0);
        state.lastSeekAt = Date.now();
        state.currentTime = safeSec;
        updateTimelinePlayhead(safeSec);

        if (isLocalSource() && dom.localVideo) {
            try {
                dom.localVideo.currentTime = safeSec;
                dom.localVideo.playbackRate = state.store.prefs.rate;
                if (autoPlay) {
                    getBridge()?.pauseOtherMedia?.("real-listen");
                    cancelSpeech();
                    dom.localVideo.play().catch(() => {});
                }
            } catch {
                // Ignore seek before metadata.
            }
            return;
        }

        if (isYouTubeSource()) {
            if (state.ytPlayer && state.ytReady) {
                seekYouTubeSafe(safeSec, { autoPlay });
            } else {
                state.ytPendingAction = { type: "seek", timeSec: safeSec, autoPlay };
                if (state.ytHasError && state.ytCandidateIds.length) {
                    mountOrCueYouTubeVideo(state.ytCandidateIds, { autoPlay, seekSec: safeSec, forceReload: true });
                }
            }
        }
    }

    function ensureYouTubeMountElement() {
        if (!dom.playerWrap) return null;
        let el = document.getElementById("rl-yt-player");
        if (!el) {
            el = document.createElement("div");
            el.id = "rl-yt-player";
            el.className = "rl-yt-player";
            dom.playerWrap.prepend(el);
        }
        return el;
    }

    function isYouTubePlayerHealthy() {
        return Boolean(
            state.ytPlayer &&
            state.ytReady &&
            typeof state.ytPlayer.getPlayerState === "function" &&
            dom.playerWrap?.querySelector("iframe")
        );
    }

    function showYouTubeError(message, videoId = null) {
        state.ytHasError = true;
        state.isPlaying = false;
        stopSyncTimer();
        setHidden(dom.ytLoading, true);
        setText(dom.ytErrorMsg, message);
        if (dom.ytOpenExternal) {
            const id = videoId || state.ytCurrentVideoId || state.ytCandidateIds[0];
            dom.ytOpenExternal.href = id
                ? `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`
                : "https://www.youtube.com/";
        }
        setHidden(dom.ytError, false);
        setText(dom.liveText, "Không phát được video YouTube — thử lại hoặc nạp nguồn khác.");
        syncTransportControls();
    }

    function describeYouTubeErrorCode(code) {
        if (code === 101 || code === 150 || code === 153) {
            return "Video bị tắt quyền phát nhúng trên YouTube. Bạn có thể mở trực tiếp trên YouTube hoặc dán link YouTube / tệp cục bộ bên dưới.";
        }
        if (code === 100) return "Video YouTube không còn khả dụng hoặc ở chế độ riêng tư.";
        if (code === 2) return "Mã video YouTube không hợp lệ.";
        return "Không kết nối được trình phát YouTube (kiểm tra mạng hoặc trình chặn quảng cáo).";
    }

    function executeYouTubePendingAction() {
        const pending = state.ytPendingAction;
        state.ytPendingAction = null;
        if (!pending || !state.ytPlayer || !state.ytReady) return;
        applyYouTubeRate(state.store.prefs.rate);
        if (pending.type === "seek") {
            seekYouTubeSafe(pending.timeSec || 0, { autoPlay: Boolean(pending.autoPlay) });
        } else if (pending.type === "play") {
            getBridge()?.pauseOtherMedia?.("real-listen");
            cancelSpeech();
            try {
                state.ytPlayer.playVideo();
            } catch {
                // Ignore play errors.
            }
        }
    }

    async function mountOrCueYouTubeVideo(candidateIds, { autoPlay = false, seekSec = null, forceReload = false } = {}) {
        const cleanIds = (candidateIds || []).filter((id) => typeof id === "string" && id.trim().length > 0);
        if (!cleanIds.length) {
            showYouTubeError("Chưa có video YouTube hợp lệ cho clip này.");
            return;
        }

        const prevId = state.ytCurrentVideoId;
        const hadError = state.ytHasError;
        state.ytCandidateIds = cleanIds;
        state.ytCandidateIndex = 0;
        state.ytCurrentVideoId = cleanIds[0];
        state.ytHasError = false;
        state.ytDuration = Number(state.clip?.media?.durationSec) || 0;

        // Keep YouTube visible and local video hidden
        setHidden(dom.localVideo, true);
        setHidden(dom.audioPoster, true);
        const existingYtEl = document.getElementById("rl-yt-player");
        if (existingYtEl) existingYtEl.hidden = false;
        setHidden(dom.ytError, true);
        if (dom.ytOpenExternal) {
            dom.ytOpenExternal.href = `https://www.youtube.com/watch?v=${encodeURIComponent(cleanIds[0])}`;
        }

        if (isYouTubePlayerHealthy()) {
            setHidden(dom.ytLoading, true);
            const sameVideo = prevId === cleanIds[0] && !hadError && !forceReload;
            try {
                if (sameVideo) {
                    if (Number.isFinite(seekSec)) {
                        seekYouTubeSafe(seekSec, { autoPlay });
                    } else if (autoPlay) {
                        getBridge()?.pauseOtherMedia?.("real-listen");
                        state.ytPlayer.playVideo();
                    }
                } else {
                    const payload = {
                        videoId: cleanIds[0],
                        startSeconds: Number.isFinite(seekSec) ? Math.max(0, seekSec) : 0,
                    };
                    if (autoPlay) {
                        getBridge()?.pauseOtherMedia?.("real-listen");
                        state.ytPlayer.loadVideoById(payload);
                    } else {
                        state.ytPlayer.cueVideoById(payload);
                    }
                }
                applyYouTubeRate(state.store.prefs.rate);
                syncTransportControls();
                return;
            } catch {
                // Fall through to recreate player if detached.
            }
        }

        // Only mount YT.Player when panel & workspace are actually visible (§5.2 #3)
        if (dom.panel.hidden || dom.workspace?.hidden) return;

        const mountToken = ++state.ytMountToken;
        if (autoPlay || Number.isFinite(seekSec)) {
            state.ytPendingAction = Number.isFinite(seekSec)
                ? { type: "seek", timeSec: seekSec, autoPlay }
                : { type: "play" };
        }

        setHidden(dom.ytLoading, false);
        setText(dom.liveText, "Đang kết nối trình phát YouTube…");
        syncTransportControls();

        try {
            const bridge = getBridge();
            const YT = bridge?.loadYouTubeIframeAPI
                ? await bridge.loadYouTubeIframeAPI(YT_TIMEOUT_MS)
                : window.YT;
            if (!YT || typeof YT.Player !== "function") {
                throw new Error("Không tải được YouTube IFrame API.");
            }
            if (mountToken !== state.ytMountToken || !isYouTubeSource()) return;

            if (state.ytPlayer) {
                try {
                    state.ytPlayer.destroy();
                } catch {
                    // Ignore destroy errors.
                }
                state.ytPlayer = null;
                state.ytReady = false;
            }

            const mountEl = ensureYouTubeMountElement();
            if (!mountEl) return;
            mountEl.hidden = false;

            const instanceId = ++state.ytPlayerInstanceId;
            const playerVars = {
                autoplay: 0,
                controls: 1,
                rel: 0,
                modestbranding: 1,
                playsinline: 1,
                cc_load_policy: 0,
                iv_load_policy: 3,
                enablejsapi: 1,
            };
            if (location.protocol !== "file:" && location.origin && location.origin !== "null") {
                playerVars.origin = location.origin;
            }

            state.ytPlayer = new YT.Player(mountEl.id, {
                width: "100%",
                height: "100%",
                videoId: cleanIds[0],
                playerVars,
                events: {
                    onReady() {
                        if (instanceId !== state.ytPlayerInstanceId) return;
                        state.ytReady = true;
                        state.ytHasError = false;
                        setHidden(dom.ytLoading, true);
                        setHidden(dom.ytError, true);
                        applyYouTubeRate(state.store.prefs.rate);
                        try {
                            const d = state.ytPlayer.getDuration();
                            if (Number.isFinite(d) && d > 0) {
                                state.ytDuration = d;
                                setText(dom.timeTotal, formatTimeShort(d));
                            }
                        } catch {
                            // Ignore.
                        }
                        if (isYouTubeSource()) {
                            setText(dom.liveText, "Sẵn sàng · Bấm Phát clip hoặc chạm một đoạn để nghe mù.");
                            executeYouTubePendingAction();
                        }
                        syncTransportControls();
                    },
                    onStateChange(event) {
                        if (instanceId !== state.ytPlayerInstanceId || !isYouTubeSource()) return;
                        const YTState = window.YT?.PlayerState || {
                            ENDED: 0,
                            PLAYING: 1,
                            PAUSED: 2,
                            BUFFERING: 3,
                            CUED: 5,
                        };
                        const s = event.data;

                        if (s === YTState.PLAYING) {
                            getBridge()?.pauseOtherMedia?.("real-listen");
                            cancelSpeech();
                            state.isPlaying = true;
                            state.isPaused = false;
                            state.pausedAtBoundary = false;
                            state.ytHasError = false;
                            setHidden(dom.ytLoading, true);
                            setHidden(dom.ytError, true);
                            applyYouTubeRate(state.store.prefs.rate);
                            try {
                                const d = state.ytPlayer.getDuration();
                                if (Number.isFinite(d) && d > 0) {
                                    state.ytDuration = d;
                                    setText(dom.timeTotal, formatTimeShort(d));
                                }
                            } catch {
                                // Ignore.
                            }
                            const segNum = state.activeSegmentIndex + 1;
                            const total = state.activeSegments.length;
                            setText(
                                dom.liveText,
                                state.isFirstPass
                                    ? "Đang nghe lượt 1 toàn clip (không phụ đề)…"
                                    : `Đang phát · Đoạn ${segNum} / ${total}`
                            );
                            startSyncTimer();
                            syncTransportControls();
                            syncActiveSegmentClasses();
                        } else if (s === YTState.PAUSED) {
                            stopSyncTimer();
                            state.isPlaying = false;
                            state.isPaused = true;
                            if (!state.pausedAtBoundary) {
                                setText(
                                    dom.liveText,
                                    `Tạm dừng · Đoạn ${state.activeSegmentIndex + 1} / ${state.activeSegments.length}`
                                );
                            }
                            syncTransportControls();
                            syncActiveSegmentClasses();
                        } else if (s === YTState.ENDED) {
                            handleMediaEnded();
                        } else if (s === YTState.BUFFERING) {
                            setText(dom.liveText, "Đang đệm video YouTube…");
                        } else if (s === YTState.CUED) {
                            setHidden(dom.ytLoading, true);
                            state.isPlaying = false;
                            try {
                                const d = state.ytPlayer.getDuration();
                                if (Number.isFinite(d) && d > 0) {
                                    state.ytDuration = d;
                                    setText(dom.timeTotal, formatTimeShort(d));
                                }
                            } catch {
                                // Ignore.
                            }
                            syncTransportControls();
                        }
                    },
                    onError(event) {
                        if (instanceId !== state.ytPlayerInstanceId || !isYouTubeSource()) return;
                        const code = event?.data;
                        if (state.ytCandidateIndex + 1 < state.ytCandidateIds.length) {
                            state.ytCandidateIndex += 1;
                            const nextId = state.ytCandidateIds[state.ytCandidateIndex];
                            state.ytCurrentVideoId = nextId;
                            if (dom.ytOpenExternal) {
                                dom.ytOpenExternal.href = `https://www.youtube.com/watch?v=${encodeURIComponent(nextId)}`;
                            }
                            setText(dom.liveText, "Video chính bị hạn chế — đang tự chuyển bản dự phòng…");
                            try {
                                if (state.isPlaying || state.ytPendingAction) {
                                    state.ytPlayer.loadVideoById(nextId);
                                } else {
                                    state.ytPlayer.cueVideoById(nextId);
                                }
                                return;
                            } catch {
                                // Fall through to error alert.
                            }
                        }
                        showYouTubeError(describeYouTubeErrorCode(code), state.ytCurrentVideoId);
                    },
                },
            });
        } catch (err) {
            if (mountToken !== state.ytMountToken) return;
            showYouTubeError(err?.message || "Không thể kết nối YouTube lúc này.", cleanIds[0]);
        }
    }

    /* ---------- Real-Time 120ms Sync Loop & Boundary Logic (§5.3 #3) ---------- */

    function clearLoopTimer() {
        if (state.loopTimerId) {
            clearTimeout(state.loopTimerId);
            state.loopTimerId = null;
        }
    }

    function stopSyncTimer() {
        if (state.syncTimerId) {
            clearInterval(state.syncTimerId);
            state.syncTimerId = null;
        }
    }

    function pausePlaybackOnly() {
        state.playGen += 1;
        clearLoopTimer();
        stopSyncTimer();
        if (state.ytPlayer && state.ytReady) {
            try {
                state.ytPlayer.pauseVideo();
            } catch {
                // Ignore.
            }
        }
        if (dom.localVideo && !dom.localVideo.paused) {
            try {
                dom.localVideo.pause();
            } catch {
                // Ignore.
            }
        }
        state.isPlaying = false;
        state.isPaused = true;
        syncTransportControls();
        syncActiveSegmentClasses();
    }

    function handleMediaEnded() {
        stopSyncTimer();
        state.isPlaying = false;
        state.isPaused = false;
        state.pausedAtBoundary = false;

        if (state.loopSegment && state.playMode === "segment" && state.boundStartSec !== null) {
            const gen = ++state.playGen;
            clearLoopTimer();
            state.loopTimerId = setTimeout(() => {
                state.loopTimerId = null;
                if (gen !== state.playGen || !state.active) return;
                seekActiveMedia(state.boundStartSec, { autoPlay: true });
            }, LOOP_PAUSE_MS);
            return;
        }

        if (state.isFirstPass && state.currentSlug) {
            state.isFirstPass = false;
            const prog = getClipProgress(state.currentSlug);
            prog.firstPassDone = true;
            saveStore();
            syncFirstPassUi();
            setText(dom.liveText, "✓ Đã hoàn thành lượt nghe mù đầu tiên! Bây giờ hãy luyện từng đoạn nhé.");
        } else {
            setText(dom.liveText, "✓ Đã phát hết video!");
        }
        syncTransportControls();
        syncActiveSegmentClasses();
    }

    function updateTimelinePlayhead(curSec) {
        const dur = Math.max(1, getMediaDurationSec());
        const pct = Math.max(0, Math.min(100, (curSec / dur) * 100));
        setText(dom.timeCurrent, formatTimeShort(curSec));
        setText(dom.timeTotal, formatTimeShort(dur));
        if (state.timelinePlayhead) {
            state.timelinePlayhead.style.setProperty("--pos", `${pct.toFixed(2)}%`);
        }
    }

    function startSyncTimer() {
        stopSyncTimer();
        state.syncTimerId = setInterval(() => {
            if (!state.active || !state.isPlaying) {
                stopSyncTimer();
                return;
            }
            if (Date.now() - state.lastSeekAt < SEEK_SETTLE_MS) return;

            const cur = getCurrentMediaTime();
            state.currentTime = cur;
            updateTimelinePlayhead(cur);

            // Priority 1: Bounded playback (segment / loop / checkReplay / shadowCompare)
            if (state.boundEndSec !== null && cur >= state.boundEndSec - BOUNDARY_EPS) {
                if (state.loopSegment && state.playMode === "segment" && state.boundStartSec !== null) {
                    const gen = ++state.playGen;
                    const restartAt = state.boundStartSec;
                    pausePlaybackOnly();
                    state.playGen = gen;
                    setText(
                        dom.liveText,
                        `Lặp đoạn ${state.activeSegmentIndex + 1} · nghỉ nhẹ…`
                    );
                    clearLoopTimer();
                    state.loopTimerId = setTimeout(() => {
                        state.loopTimerId = null;
                        if (gen !== state.playGen || !state.active) return;
                        seekActiveMedia(restartAt, { autoPlay: true });
                    }, LOOP_PAUSE_MS);
                    return;
                }

                if (state.playMode === "shadowCompare") {
                    state.boundStartSec = null;
                    state.boundEndSec = null;
                    state.playMode = "continuous";
                    pausePlaybackOnly();
                    const compareGen = state.playGen;
                    clearLoopTimer();
                    state.loopTimerId = setTimeout(() => {
                        state.loopTimerId = null;
                        if (compareGen !== state.playGen || !state.active) return;
                        playCurrentSegRecording();
                    }, 250);
                    return;
                }

                // Single segment or check replay finished cleanly
                const wasSegment = state.playMode === "segment";
                state.boundStartSec = null;
                state.boundEndSec = null;
                pausePlaybackOnly();
                if (wasSegment) {
                    const activeSeg = state.activeSegments[state.activeSegmentIndex];
                    setText(
                        dom.liveText,
                        `Đã phát xong đoạn ${state.activeSegmentIndex + 1} / ${state.activeSegments.length}`
                    );
                    if (activeSeg) {
                        const sp = getSegmentProgress(activeSeg.id);
                        if (sp.status === "new") {
                            sp.status = "learning";
                            saveStore();
                            syncSegmentStatusUi(activeSeg.id);
                        }
                    }
                }
                return;
            }

            // Priority 2: Continuous playback + autoPause (except during first-pass)
            const activeSeg = state.activeSegments[state.activeSegmentIndex];
            if (
                state.playMode === "continuous" &&
                state.store.prefs.autoPause &&
                !state.isFirstPass &&
                activeSeg &&
                cur >= getPlayerEnd(activeSeg) - BOUNDARY_EPS
            ) {
                state.pausedAtBoundary = true;
                pausePlaybackOnly();
                const isLast = state.activeSegmentIndex + 1 >= state.activeSegments.length;
                setText(
                    dom.liveText,
                    isLast
                        ? `Đã dừng cuối đoạn ${state.activeSegmentIndex + 1} (đoạn cuối).`
                        : `Đã dừng cuối đoạn ${state.activeSegmentIndex + 1} — bấm Tiếp (Space hoặc →) để nghe đoạn ${state.activeSegmentIndex + 2}`
                );
                syncTransportControls();
                return;
            }

            // Priority 3: Continuous playback segment tracking
            if (state.playMode === "continuous") {
                const scriptTime = cur - getTotalOffsetSec();
                let matched = -1;
                for (let i = 0; i < state.activeSegments.length; i += 1) {
                    const s = state.activeSegments[i];
                    if (scriptTime >= s.startSec - 0.1) {
                        matched = i;
                    } else {
                        break;
                    }
                }
                if (matched !== -1 && matched !== state.activeSegmentIndex) {
                    selectSegment(matched, { scroll: state.store.prefs.autoScroll, keepPlayback: true });
                }
            }
        }, SYNC_INTERVAL_MS);
    }

    /* ---------- Segment Selection & Playback Actions ---------- */

    function selectSegment(index, { scroll = false, keepPlayback = false } = {}) {
        const segs = state.activeSegments;
        if (!segs.length) return;
        const clamped = Math.max(0, Math.min(segs.length - 1, index));
        state.activeSegmentIndex = clamped;
        const seg = segs[clamped];

        if (!keepPlayback) {
            state.pausedAtBoundary = false;
        }

        if (state.currentSlug && !state.isCustomSubs) {
            const prog = getClipProgress(state.currentSlug);
            prog.lastSegmentId = seg.id;
            saveStore();
        }

        syncActiveSegmentClasses();
        renderCaptionBar();
        renderFocusCard();
        syncTransportControls();

        if (scroll) {
            state.segmentElements[clamped]?.scrollIntoView?.({
                behavior: "smooth",
                block: "nearest",
            });
        }
    }

    function playSegmentAt(index, { bounded = true } = {}) {
        const segs = state.activeSegments;
        if (!segs.length) return;
        const clamped = Math.max(0, Math.min(segs.length - 1, index));
        const seg = segs[clamped];
        state.playGen += 1;
        clearLoopTimer();
        state.isFirstPass = false;
        state.pausedAtBoundary = false;
        state.activeSegmentIndex = clamped;

        const start = getPlayerStart(seg);
        const end = getPlayerEnd(seg);

        if (bounded) {
            state.playMode = "segment";
            state.boundStartSec = start;
            state.boundEndSec = end;
        } else {
            state.playMode = "continuous";
            state.boundStartSec = null;
            state.boundEndSec = null;
        }

        if (state.currentSlug && !state.isCustomSubs) {
            const prog = getClipProgress(state.currentSlug);
            prog.lastSegmentId = seg.id;
            const sp = getSegmentProgress(seg.id);
            if (sp.status === "new") sp.status = "learning";
            saveStore();
            syncSegmentStatusUi(seg.id);
        }

        syncActiveSegmentClasses();
        renderCaptionBar();
        renderFocusCard();
        syncTransportControls();
        seekActiveMedia(start, { autoPlay: true });
    }

    function playContinuousFromCurrent() {
        const segs = state.activeSegments;
        if (!segs.length) return;
        state.playGen += 1;
        clearLoopTimer();
        state.isFirstPass = false;
        state.playMode = "continuous";
        state.boundStartSec = null;
        state.boundEndSec = null;

        if (state.pausedAtBoundary) {
            state.pausedAtBoundary = false;
            if (state.activeSegmentIndex + 1 < segs.length) {
                const nextIdx = state.activeSegmentIndex + 1;
                selectSegment(nextIdx, { scroll: state.store.prefs.autoScroll, keepPlayback: true });
                seekActiveMedia(getPlayerStart(segs[nextIdx]), { autoPlay: true });
                return;
            }
        }

        if (isLocalSource() && dom.localVideo) {
            getBridge()?.pauseOtherMedia?.("real-listen");
            cancelSpeech();
            dom.localVideo.playbackRate = state.store.prefs.rate;
            dom.localVideo.play().catch(() => {});
            return;
        }

        if (isYouTubeSource()) {
            if (state.ytPlayer && state.ytReady) {
                getBridge()?.pauseOtherMedia?.("real-listen");
                cancelSpeech();
                applyYouTubeRate(state.store.prefs.rate);
                try {
                    const pState = state.ytPlayer.getPlayerState?.();
                    if (pState === 5 || pState === -1 || pState === 0) {
                        const seg = segs[state.activeSegmentIndex];
                        seekYouTubeSafe(seg ? getPlayerStart(seg) : 0, { autoPlay: true });
                    } else {
                        state.ytPlayer.playVideo();
                    }
                } catch {
                    // Ignore.
                }
            } else {
                state.ytPendingAction = { type: "play" };
                if (state.ytHasError && state.ytCandidateIds.length) {
                    mountOrCueYouTubeVideo(state.ytCandidateIds, { autoPlay: true, forceReload: true });
                }
            }
        }
    }

    function startFirstPassBlind() {
        state.playGen += 1;
        clearLoopTimer();
        state.peekLevels.clear();
        setGlobalReveal("blind");
        state.isFirstPass = true;
        state.pausedAtBoundary = false;
        state.playMode = "continuous";
        state.boundStartSec = null;
        state.boundEndSec = null;
        setSubView("listen");
        selectSegment(0, { scroll: false, keepPlayback: true });
        seekActiveMedia(0, { autoPlay: true });
    }

    function replaySegmentRange(segIds) {
        if (!Array.isArray(segIds) || !segIds.length) return;
        const matched = segIds
            .map((id) => state.segmentById.get(id))
            .filter(Boolean)
            .sort((a, b) => a.index - b.index);
        if (!matched.length) return;

        const first = matched[0];
        const last = matched[matched.length - 1];
        state.playGen += 1;
        clearLoopTimer();
        state.isFirstPass = false;
        state.pausedAtBoundary = false;
        state.playMode = "checkReplay";
        state.boundStartSec = getPlayerStart(first);
        state.boundEndSec = getPlayerEnd(last);
        state.activeSegmentIndex = first.index;
        syncActiveSegmentClasses();
        renderCaptionBar();
        seekActiveMedia(state.boundStartSec, { autoPlay: true });
    }

    /* ---------- Catalog, Library Bar & Hero Rendering ---------- */

    async function ensureCatalog() {
        if (state.catalog) return state.catalog;
        if (state.catalogPromise) return state.catalogPromise;

        state.catalogPromise = (async () => {
            const res = await fetch(CATALOG_URL, { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (!Array.isArray(data.clips) || !data.clips.length) {
                throw new Error("Danh mục video luyện nghe trống.");
            }
            state.catalog = data;
            getBridge()?.setRealListenTabBadge?.(String(data.clips.length));
            return data;
        })();

        try {
            return await state.catalogPromise;
        } catch (err) {
            state.catalogPromise = null;
            throw err;
        }
    }

    async function fetchClipData(entry) {
        if (state.clipCache.has(entry.slug)) {
            return state.clipCache.get(entry.slug);
        }
        const url = entry.file || `datas/real-listening/${entry.slug}.json`;
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const clip = await res.json();
        if (!Array.isArray(clip.segments) || !clip.segments.length) {
            throw new Error("Dữ liệu phân đoạn video chưa đầy đủ.");
        }
        state.clipCache.set(entry.slug, clip);
        return clip;
    }

    function getClipThumbnailUrl(obj) {
        if (obj?.thumbnail) {
            return `${IMAGE_BASE}/${obj.thumbnail}`;
        }
        const ytId = obj?.youtubeId || obj?.media?.youtubeId;
        return ytId ? `https://i.ytimg.com/vi/${encodeURIComponent(ytId)}/hqdefault.jpg` : "";
    }

    function renderLibraryBar() {
        const clips = state.catalog?.clips || [];
        setText(dom.catalogCount, `${clips.length} video`);

        // Genre filter chips (only shown when >= 2 distinct genres)
        const genres = Array.from(new Set(clips.map((c) => c.genre).filter(Boolean)));
        if (dom.genreFilters) {
            if (genres.length >= 2) {
                const gFrag = document.createDocumentFragment();
                const allBtn = document.createElement("button");
                allBtn.type = "button";
                allBtn.className = "rl-genre-chip";
                allBtn.dataset.genre = "all";
                allBtn.setAttribute("aria-pressed", String(state.genreFilter === "all"));
                allBtn.textContent = "Tất cả";
                allBtn.addEventListener("click", () => {
                    state.genreFilter = "all";
                    renderLibraryBar();
                });
                gFrag.append(allBtn);

                for (const g of genres) {
                    const b = document.createElement("button");
                    b.type = "button";
                    b.className = "rl-genre-chip";
                    b.dataset.genre = g;
                    b.setAttribute("aria-pressed", String(state.genreFilter === g));
                    b.textContent = GENRE_LABELS[g] || g;
                    b.addEventListener("click", () => {
                        state.genreFilter = g;
                        renderLibraryBar();
                    });
                    gFrag.append(b);
                }
                dom.genreFilters.replaceChildren(gFrag);
                setHidden(dom.genreFilters, false);
            } else {
                setHidden(dom.genreFilters, true);
            }
        }

        if (!dom.clipPicker) return;
        const visibleClips =
            state.genreFilter === "all"
                ? clips
                : clips.filter((c) => c.genre === state.genreFilter);

        const frag = document.createDocumentFragment();
        for (const entry of visibleClips) {
            const isCurrent = entry.slug === state.currentSlug;
            const prog = getClipProgress(entry.slug);
            const masteredSegs = Object.values(prog.segments || {}).filter(
                (s) => s?.status === "mastered"
            ).length;
            const totalSegs = Number(entry.segmentCount) || 0;

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "rl-clip-pill";
            btn.dataset.clipSlug = entry.slug;
            btn.setAttribute("aria-current", isCurrent ? "true" : "false");
            if (isCurrent) btn.classList.add("is-active");

            const thumb = document.createElement("img");
            thumb.className = "rl-clip-thumb";
            thumb.src = getClipThumbnailUrl(entry);
            thumb.alt = "";
            thumb.loading = "lazy";

            const body = document.createElement("span");
            body.className = "rl-clip-pill-body";

            const name = document.createElement("span");
            name.className = "rl-clip-name";
            name.lang = "zh-CN";
            name.textContent = entry.titleHanzi || entry.title;

            const meta = document.createElement("span");
            meta.className = "rl-clip-meta";
            const gLabel = entry.genreLabelVi || GENRE_LABELS[entry.genre] || "";
            meta.textContent = `${gLabel} · ${formatTimeShort(entry.durationSec)}`;

            const progSpan = document.createElement("span");
            progSpan.className = "rl-clip-progress";
            progSpan.textContent =
                totalSegs > 0 ? `${masteredSegs}/${totalSegs} đoạn` : entry.level || "";

            body.append(name, meta, progSpan);
            btn.append(thumb, body);

            btn.addEventListener("click", () => {
                if (entry.slug !== state.currentSlug) {
                    loadClip(entry.slug, { updateUrl: true });
                }
            });
            frag.append(btn);
        }
        dom.clipPicker.replaceChildren(frag);
    }

    function syncFirstPassUi() {
        const prog = getClipProgress(state.currentSlug);
        setButtonText(
            dom.firstPassBtn,
            prog.firstPassDone ? "↻ Nghe lại cả clip" : "▶ Nghe cả clip 1 lần (không phụ đề)"
        );
    }

    function syncHeroCollapseUi() {
        const collapsed = state.store.prefs.heroCollapsed;
        setHidden(dom.heroDetails, collapsed);
        dom.heroCollapseBtn?.setAttribute("aria-expanded", String(!collapsed));
        setButtonText(dom.heroCollapseBtn, collapsed ? "Xem bối cảnh" : "Thu gọn bối cảnh");
    }

    function updateClipProgressIndicators() {
        if (!state.clip) return;
        const prog = getClipProgress(state.currentSlug);
        const totalSegs = state.activeSegments.length;
        const masteredSegs = state.activeSegments.filter(
            (s) => prog.segments[s.id]?.status === "mastered"
        ).length;
        setText(dom.progressPill, `Đã nắm ${masteredSegs} / ${totalSegs} đoạn`);

        const totalVocab = (state.clip.vocab || []).length;
        const validVocabIds = new Set((state.clip.vocab || []).map((v) => v.id));
        prog.masteredVocabIds = prog.masteredVocabIds.filter((id) => validVocabIds.has(id));
        const masteredVocab = prog.masteredVocabIds.length;

        setText(dom.vocabCountBadge, String(totalVocab));
        setHidden(dom.vocabCountBadge, totalVocab === 0);
        setText(dom.vocabProgressText, `Đã thuộc ${masteredVocab} / ${totalVocab} mục`);
        if (dom.vocabProgress) {
            dom.vocabProgress.max = Math.max(1, totalVocab);
            dom.vocabProgress.value = masteredVocab;
        }

        const quizCount = (state.clip.quiz || []).length;
        setText(dom.checkCountBadge, String(quizCount));
        setHidden(dom.checkCountBadge, quizCount === 0);

        renderLibraryBar();
    }

    function renderHero(clip) {
        if (dom.thumbImg) {
            dom.thumbImg.src = getClipThumbnailUrl(clip);
            dom.thumbImg.alt = clip.title || clip.titleHanzi || "";
        }

        setText(dom.genreTag, clip.genreLabelVi || GENRE_LABELS[clip.genre] || clip.genre || "");
        setText(dom.durationTag, `⏱ ${formatTimeShort(clip.media?.durationSec)}`);
        setText(dom.levelTag, clip.level || "");
        const rateLabel = clip.speechRateLabelVi || SPEECH_RATE_LABELS[clip.speechRate] || "Tự nhiên";
        const cpsPart = clip.charsPerSec ? ` · ~${clip.charsPerSec} chữ/giây` : "";
        setText(dom.rateTag, `Tốc độ: ${rateLabel}${cpsPart}`);
        setText(dom.topicTag, clip.topicVi ? `Chủ đề: ${clip.topicVi}` : "");
        setHidden(dom.topicTag, !clip.topicVi);

        setText(dom.titleHanzi, clip.titleHanzi || "");
        setText(dom.titlePinyin, clip.titlePinyin || "");
        setText(dom.titleVi, clip.title || "");

        // Source line + external YouTube link
        if (dom.sourceLine) {
            const parts = [];
            if (clip.source?.channel) parts.push(`Nguồn: ${clip.source.channel}`);
            if (clip.source?.program) parts.push(clip.source.program);
            const prefixText = parts.join(" · ");
            // Preserve #rl-source-link inside #rl-source-line cleanly
            if (dom.sourceLink) {
                dom.sourceLink.href =
                    clip.source?.url || `https://www.youtube.com/watch?v=${encodeURIComponent(clip.media?.youtubeId || "")}`;
                dom.sourceLine.replaceChildren(
                    document.createTextNode(prefixText ? `${prefixText} · ` : ""),
                    dom.sourceLink
                );
            } else {
                setText(dom.sourceLine, prefixText);
            }
        }

        setText(dom.contextSetting, clip.context?.settingVi || "");
        setText(dom.contextSummary, clip.context?.summaryVi || "");

        // Speakers list
        if (dom.speakerList) {
            const frag = document.createDocumentFragment();
            for (const sp of clip.speakers || []) {
                const li = document.createElement("li");
                li.className = "rl-speaker-chip";
                li.dataset.speakerId = sp.id;
                li.dataset.speakerColor = sp.color || "porcelain";
                const hz = document.createElement("span");
                hz.lang = "zh-CN";
                hz.textContent = sp.name;
                const role = sp.roleVi ? ` (${sp.roleVi})` : "";
                li.append(hz, document.createTextNode(` · ${sp.nameVi}${role}`));
                frag.append(li);
            }
            dom.speakerList.replaceChildren(frag);
            setHidden(dom.speakerList, !(clip.speakers?.length));
        }

        // Pre-listen tips
        if (dom.prelistenTips) {
            const tips = Array.isArray(clip.context?.preListenTipsVi)
                ? clip.context.preListenTipsVi.filter(Boolean)
                : [];
            const frag = document.createDocumentFragment();
            for (const tip of tips) {
                const li = document.createElement("li");
                li.textContent = tip;
                frag.append(li);
            }
            dom.prelistenTips.replaceChildren(frag);
            setHidden(dom.prelistenTips, tips.length === 0);
        }

        // Pre-listen key vocab chips
        if (dom.prelistenVocab) {
            const preVocab = (clip.vocab || []).filter((v) => v.preListen === true);
            const frag = document.createDocumentFragment();
            for (const v of preVocab) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "rl-prelisten-chip";
                btn.dataset.vocabId = v.id;
                btn.dataset.category = v.category || "word";
                const hz = document.createElement("span");
                hz.lang = "zh-CN";
                hz.textContent = v.hanzi;
                const meaning = document.createElement("span");
                meaning.className = "rl-prelisten-meaning";
                meaning.textContent = ` · ${v.meaningVi}`;
                btn.append(hz, meaning);
                btn.addEventListener("click", () => openInspector(v.id, btn));
                frag.append(btn);
            }
            dom.prelistenVocab.replaceChildren(frag);
            setHidden(dom.prelistenVocab, preVocab.length === 0);
        }

        setHidden(dom.hardsubNote, !clip.media?.hasBurnedInSubtitles);
        setHidden(dom.mediaDetails, clip.media?.allowCustomMedia === false);

        syncFirstPassUi();
        syncHeroCollapseUi();
        updateClipProgressIndicators();
    }

    /* ---------- Token Mapping, Timeline, Caption Bar & Segment List ---------- */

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
        for (const s of occupied) {
            if (start < s.end && end > s.start) return true;
        }
        return false;
    }

    function buildSegmentHanziFragment(seg, { allowInspector = true } = {}) {
        const text = seg.hanzi || "";
        const rawTokens = Array.isArray(seg.tokens) ? seg.tokens : [];
        const masteredSet = new Set(getClipProgress(state.currentSlug).masteredVocabIds);
        const valid = rawTokens.filter(
            (t) => t && typeof t.text === "string" && t.text.length > 0 && state.vocabById.has(t.vocabId)
        );
        const occupied = [];

        const explicit = valid
            .filter((t) => Number.isInteger(t.occurrence) && t.occurrence >= 0)
            .sort((a, b) => b.text.length - a.text.length);
        for (const tok of explicit) {
            const idx = findNthOccurrence(text, tok.text, tok.occurrence);
            if (idx !== -1 && !overlapsAny(idx, idx + tok.text.length, occupied)) {
                occupied.push({ start: idx, end: idx + tok.text.length, text: tok.text, vocabId: tok.vocabId });
            }
        }

        const implicit = valid
            .filter((t) => !(Number.isInteger(t.occurrence) && t.occurrence >= 0))
            .sort((a, b) => b.text.length - a.text.length);
        for (const tok of implicit) {
            let from = 0;
            while (from < text.length) {
                const idx = text.indexOf(tok.text, from);
                if (idx === -1) break;
                const end = idx + tok.text.length;
                if (!overlapsAny(idx, end, occupied)) {
                    occupied.push({ start: idx, end, text: tok.text, vocabId: tok.vocabId });
                    break;
                }
                from = idx + 1;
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
            btn.className = "rl-token";
            btn.dataset.vocabId = span.vocabId;
            btn.dataset.category = vocab?.category || "word";
            btn.lang = "zh-CN";
            btn.textContent = span.text;
            btn.title = vocab ? `${vocab.hanzi} (${vocab.pinyin}) — ${vocab.meaningVi}` : span.text;
            if (masteredSet.has(span.vocabId)) btn.classList.add("is-mastered");
            if (state.selectedVocabId === span.vocabId && state.inspectorOpen) {
                btn.classList.add("is-selected");
            }
            if (allowInspector) {
                btn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    openInspector(span.vocabId, btn);
                });
            }
            frag.append(btn);
            cursor = span.end;
        }
        if (cursor < text.length) {
            frag.append(document.createTextNode(text.slice(cursor)));
        }
        return frag;
    }

    function renderTimeline() {
        if (!dom.timeline) return;
        const segs = state.activeSegments;
        const dur = Math.max(1, getMediaDurationSec());
        const frag = document.createDocumentFragment();
        const blocks = [];

        segs.forEach((seg, idx) => {
            const sp = state.speakerById.get(seg.speakerId);
            const segProg = getSegmentProgress(seg.id);
            const startPct = Math.max(0, Math.min(100, (seg.startSec / dur) * 100));
            const widthPct = Math.max(0.5, Math.min(100 - startPct, ((seg.endSec - seg.startSec) / dur) * 100));

            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "rl-timeline-seg";
            btn.dataset.segIndex = String(idx);
            btn.dataset.status = segProg.status;
            btn.dataset.speakerColor = sp?.color || "porcelain";
            btn.style.setProperty("--start", `${startPct.toFixed(2)}%`);
            btn.style.setProperty("--width", `${widthPct.toFixed(2)}%`);
            btn.setAttribute(
                "aria-label",
                `Đoạn ${idx + 1}, ${formatTimeShort(seg.startSec)} đến ${formatTimeShort(seg.endSec)}`
            );
            btn.title = `Đoạn ${idx + 1} (${formatTimeShort(seg.startSec)} – ${formatTimeShort(seg.endSec)})`;
            btn.addEventListener("click", () => playSegmentAt(idx, { bounded: true }));
            blocks.push(btn);
            frag.append(btn);
        });

        const playhead = document.createElement("span");
        playhead.id = "rl-timeline-playhead";
        playhead.className = "rl-timeline-playhead";
        playhead.style.setProperty("--pos", "0%");
        frag.append(playhead);

        state.timelineElements = blocks;
        state.timelinePlayhead = playhead;
        dom.timeline.replaceChildren(frag);
    }

    function renderCaptionBar() {
        if (!dom.captionBar) return;
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;

        // Force blind in Check sub-view (§2.6)
        const level = state.subView === "check" ? "blind" : getEffectiveLevel(seg.id);
        dom.captionBar.dataset.level = level;

        const sp = state.speakerById.get(seg.speakerId);
        const multiSpeaker = (state.clip?.speakers?.length || 0) > 1;
        if (dom.captionSpeaker) {
            if (multiSpeaker && sp) {
                dom.captionSpeaker.dataset.speakerColor = sp.color || "porcelain";
                dom.captionSpeaker.replaceChildren();
                const hz = document.createElement("span");
                hz.lang = "zh-CN";
                hz.textContent = sp.name;
                dom.captionSpeaker.append(hz, document.createTextNode(` · ${sp.nameVi}`));
                dom.captionSpeaker.hidden = false;
            } else {
                dom.captionSpeaker.hidden = true;
            }
        }

        dom.captionMask?.replaceChildren(buildMaskBarsFragment(seg.hanzi));
        dom.captionHanzi?.replaceChildren(buildSegmentHanziFragment(seg));
        setText(dom.captionPinyin, seg.pinyin || "");
        setText(dom.captionVi, seg.vietnamese || "");
    }

    function renderSegmentList() {
        if (!dom.segmentList) return;
        const segs = state.activeSegments;
        const multiSpeaker = (state.clip?.speakers?.length || 0) > 1;
        const speechOk = isSpeechSupported();
        const masteredVocabSet = new Set(getClipProgress(state.currentSlug).masteredVocabIds);
        const frag = document.createDocumentFragment();
        const elems = [];

        segs.forEach((seg, idx) => {
            const sp = state.speakerById.get(seg.speakerId);
            const segProg = getSegmentProgress(seg.id);
            const effLevel = getEffectiveLevel(seg.id);
            const durSec = Math.max(0.1, Math.round((seg.endSec - seg.startSec) * 10) / 10);

            const article = document.createElement("article");
            article.className = "rl-seg";
            article.id = `rl-seg-${seg.id}`;
            article.dataset.segId = seg.id;
            article.dataset.segIndex = String(idx);
            article.dataset.speakerId = seg.speakerId || "";
            article.dataset.speakerColor = sp?.color || "porcelain";
            article.dataset.level = effLevel;
            article.dataset.status = segProg.status;
            if (segProg.status === "mastered") article.classList.add("is-mastered");

            // Gutter
            const gutter = document.createElement("div");
            gutter.className = "rl-seg-gutter";

            const playBtn = document.createElement("button");
            playBtn.type = "button";
            playBtn.className = "rl-seg-play-btn";
            playBtn.dataset.action = "play-seg";
            playBtn.dataset.segIndex = String(idx);
            playBtn.setAttribute("aria-label", `Nghe đoạn ${idx + 1}`);
            playBtn.title = `Nghe đoạn ${idx + 1}`;
            playBtn.append(createMiniPlaySvg());
            playBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                if (state.isPlaying && state.activeSegmentIndex === idx) {
                    const cur = getCurrentMediaTime();
                    const pStart = getPlayerStart(seg);
                    const pEnd = getPlayerEnd(seg);
                    if (cur >= pStart - 1 && cur <= pEnd + 1) {
                        pausePlaybackOnly();
                        return;
                    }
                }
                playSegmentAt(idx, { bounded: true });
            });

            const numSpan = document.createElement("span");
            numSpan.className = "rl-seg-num";
            numSpan.textContent = String(idx + 1).padStart(2, "0");

            const timeSpan = document.createElement("span");
            timeSpan.className = "rl-seg-time";
            timeSpan.textContent = formatTimeShort(seg.startSec);

            gutter.append(playBtn, numSpan, timeSpan);

            // Body
            const body = document.createElement("div");
            body.className = "rl-seg-body";

            const head = document.createElement("header");
            head.className = "rl-seg-head";

            if (multiSpeaker && sp) {
                const spBadge = document.createElement("span");
                spBadge.className = "rl-speaker-badge";
                spBadge.dataset.speakerColor = sp.color || "porcelain";
                const spHz = document.createElement("span");
                spHz.lang = "zh-CN";
                spHz.textContent = sp.name;
                spBadge.append(spHz, document.createTextNode(` · ${sp.nameVi}`));
                head.append(spBadge);
            }

            const durSpan = document.createElement("span");
            durSpan.className = "rl-seg-dur";
            durSpan.textContent = `${durSec.toFixed(1)}s`;
            head.append(durSpan);

            const sealSpan = document.createElement("span");
            sealSpan.className = "rl-seg-status-seal";
            sealSpan.lang = "zh-CN";
            sealSpan.dataset.status = segProg.status;
            applyStatusSealContent(sealSpan, segProg.status);
            head.append(sealSpan);

            const maskDiv = document.createElement("div");
            maskDiv.className = "rl-seg-mask";
            maskDiv.setAttribute("aria-hidden", "true");
            maskDiv.append(buildMaskBarsFragment(seg.hanzi));

            const hzP = document.createElement("p");
            hzP.className = "rl-seg-hanzi";
            hzP.lang = "zh-CN";
            hzP.append(buildSegmentHanziFragment(seg));

            const pyP = document.createElement("p");
            pyP.className = "rl-seg-pinyin";
            pyP.lang = "zh-Latn-pinyin";
            pyP.textContent = seg.pinyin || "";

            const viP = document.createElement("p");
            viP.className = "rl-seg-vi";
            viP.textContent = seg.vietnamese || "";

            body.append(head, maskDiv, hzP, pyP, viP);

            if (seg.literalVi) {
                const litP = document.createElement("p");
                litP.className = "rl-seg-literal";
                const tag = document.createElement("span");
                tag.className = "rl-literal-tag";
                tag.textContent = "Nghĩa đen";
                litP.append(tag, document.createTextNode(` ${seg.literalVi}`));
                body.append(litP);
            }

            const gIds = Array.isArray(seg.grammarIds)
                ? seg.grammarIds.filter((id) => state.vocabById.has(id))
                : [];
            if (gIds.length) {
                const gRow = document.createElement("div");
                gRow.className = "rl-seg-grammar-row";
                for (const gid of gIds) {
                    const gv = state.vocabById.get(gid);
                    const chip = document.createElement("button");
                    chip.type = "button";
                    chip.className = "rl-token rl-token-grammar-chip";
                    chip.dataset.vocabId = gid;
                    chip.dataset.category = gv.category || "grammar";
                    chip.textContent = `Mẫu câu: ${gv.hanzi}`;
                    if (masteredVocabSet.has(gid)) chip.classList.add("is-mastered");
                    chip.addEventListener("click", (ev) => {
                        ev.stopPropagation();
                        openInspector(gid, chip);
                    });
                    gRow.append(chip);
                }
                body.append(gRow);
            }

            if (seg.listeningNoteVi) {
                const noteP = document.createElement("p");
                noteP.className = "rl-seg-note";
                const tag = document.createElement("span");
                tag.className = "rl-note-tag";
                tag.textContent = "Mẹo nghe";
                noteP.append(tag, document.createTextNode(` ${seg.listeningNoteVi}`));
                body.append(noteP);
            }

            // Actions: Peek + TTS 🔊
            const actions = document.createElement("div");
            actions.className = "rl-seg-actions";

            const peekBtn = document.createElement("button");
            peekBtn.type = "button";
            peekBtn.className = "rl-seg-peek-btn";
            peekBtn.dataset.action = "peek";
            peekBtn.dataset.segIndex = String(idx);
            peekBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                advancePeekForSegment(seg.id);
            });
            actions.append(peekBtn);

            if (speechOk) {
                const ttsBtn = document.createElement("button");
                ttsBtn.type = "button";
                ttsBtn.className = "rl-seg-tts-btn match-speak-btn";
                ttsBtn.dataset.action = "tts";
                ttsBtn.dataset.segIndex = String(idx);
                ttsBtn.setAttribute("aria-label", `Đọc chuẩn chậm đoạn ${idx + 1}`);
                ttsBtn.title = "Đọc chuẩn chậm bằng TTS (0.8x)";
                ttsBtn.append(createSpeakerSvg());
                ttsBtn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    selectSegment(idx, { scroll: false });
                    speakStandardSlow(seg.hanzi, ttsBtn, 0.8);
                });
                actions.append(ttsBtn);
            }

            article.append(gutter, body, actions);
            article.addEventListener("click", () => {
                playSegmentAt(idx, { bounded: true });
            });

            elems.push(article);
            frag.append(article);
        });

        state.segmentElements = elems;
        dom.segmentList.replaceChildren(frag);
        syncSegmentVisibility();
        syncActiveSegmentClasses();
    }

    function applyStatusSealContent(el, status) {
        if (!el) return;
        el.dataset.status = status;
        if (status === "mastered") {
            el.textContent = "通";
            el.setAttribute("aria-label", "Đã nắm");
            el.hidden = false;
        } else if (status === "learning") {
            el.textContent = "练";
            el.setAttribute("aria-label", "Đang luyện");
            el.hidden = false;
        } else {
            el.textContent = "";
            el.removeAttribute("aria-label");
            el.hidden = true;
        }
    }

    function syncSegmentStatusUi(segId) {
        const idx = state.segmentIndexById.get(segId);
        if (!Number.isInteger(idx)) return;
        const sp = getSegmentProgress(segId);
        const segEl = state.segmentElements[idx];
        if (segEl) {
            segEl.dataset.status = sp.status;
            segEl.classList.toggle("is-mastered", sp.status === "mastered");
            applyStatusSealContent(segEl.querySelector(".rl-seg-status-seal"), sp.status);
        }
        const tlEl = state.timelineElements[idx];
        if (tlEl) {
            tlEl.dataset.status = sp.status;
        }
        updateClipProgressIndicators();
    }

    function syncSegmentVisibility() {
        const globalLevel = state.store.prefs.revealLevel;
        if (dom.segmentList) {
            dom.segmentList.dataset.reveal = globalLevel;
            dom.segmentList.classList.toggle("hide-notes", !state.store.prefs.showNotes);
        }

        dom.revealBtns.forEach((btn) => {
            const isChecked = btn.dataset.reveal === globalLevel;
            btn.setAttribute("aria-checked", String(isChecked));
            btn.tabIndex = isChecked ? 0 : -1;
        });

        dom.notesToggle?.setAttribute("aria-pressed", String(state.store.prefs.showNotes));

        state.activeSegments.forEach((seg, idx) => {
            const el = state.segmentElements[idx];
            if (!el) return;
            const eff = getEffectiveLevel(seg.id);
            const isPeeked = state.peekLevels.has(seg.id) && eff !== globalLevel;
            el.dataset.level = eff;
            el.classList.toggle("is-peeked", isPeeked);

            const peekBtn = el.querySelector(".rl-seg-peek-btn");
            if (peekBtn) {
                if (globalLevel === "full") {
                    peekBtn.hidden = true;
                } else {
                    const lbl = getPeekLabelForLevel(eff, isPeeked);
                    peekBtn.textContent = lbl;
                    peekBtn.setAttribute("aria-label", `${lbl} đoạn ${idx + 1}`);
                    peekBtn.hidden = !lbl;
                }
            }
        });
    }

    function syncActiveSegmentClasses() {
        state.segmentElements.forEach((el, idx) => {
            if (!el) return;
            const isActive = idx === state.activeSegmentIndex;
            const isPlayingThis = isActive && state.isPlaying;
            el.classList.toggle("is-active", isActive);
            el.classList.toggle("is-playing", isPlayingThis);
            el.classList.toggle("is-looping", isActive && state.loopSegment);
            if (isActive) el.setAttribute("aria-current", "true");
            else el.removeAttribute("aria-current");

            const playBtn = el.querySelector(".rl-seg-play-btn");
            if (playBtn) {
                playBtn.replaceChildren(isPlayingThis ? createMiniStopSvg() : createMiniPlaySvg());
            }
        });

        state.timelineElements.forEach((el, idx) => {
            el?.classList.toggle("is-active", idx === state.activeSegmentIndex);
        });
    }

    function setGlobalReveal(level) {
        const normalized = normalizeReveal(level);
        state.store.prefs.revealLevel = normalized;
        saveStore();
        syncSegmentVisibility();
        renderCaptionBar();
        renderFocusCard();
    }

    /* ---------- Focus Card (4-Step Loop + Shadowing + Mini Dictation) ---------- */

    function setActiveSegmentStep(step) {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;
        const clamped = Math.max(1, Math.min(4, Number(step) || 1));
        const sp = getSegmentProgress(seg.id);
        sp.step = clamped;
        if (sp.status === "new") sp.status = "learning";
        saveStore();

        if (clamped === 1) {
            state.peekLevels.delete(seg.id);
        } else if (clamped === 2) {
            if (REVEAL_ORDER.indexOf(getEffectiveLevel(seg.id)) < 2) {
                state.peekLevels.set(seg.id, "hanzi-pinyin");
            }
        } else if (clamped === 3) {
            state.peekLevels.set(seg.id, "full");
        }

        syncSegmentStatusUi(seg.id);
        syncSegmentVisibility();
        renderCaptionBar();
        renderFocusCard();
    }

    function renderFocusCard() {
        if (!dom.focusCard) return;
        setHidden(dom.focusCard, state.subView !== "listen");
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;

        const sp = getSegmentProgress(seg.id);
        const step = sp.step || 1;
        const eff = getEffectiveLevel(seg.id);
        const speaker = state.speakerById.get(seg.speakerId);
        const multiSpeaker = (state.clip?.speakers?.length || 0) > 1;
        const durSec = Math.max(0.1, Math.round((seg.endSec - seg.startSec) * 10) / 10);

        dom.focusCard.dataset.step = String(step);
        dom.focusCard.dataset.level = eff;

        setText(dom.focusIndex, `Đoạn ${state.activeSegmentIndex + 1} / ${state.activeSegments.length}`);
        if (dom.focusSpeaker) {
            if (multiSpeaker && speaker) {
                dom.focusSpeaker.dataset.speakerColor = speaker.color || "porcelain";
                dom.focusSpeaker.textContent = `${speaker.name} · ${speaker.nameVi}`;
                dom.focusSpeaker.hidden = false;
            } else {
                dom.focusSpeaker.hidden = true;
            }
        }
        setText(
            dom.focusTime,
            `${formatTimeShort(seg.startSec)} – ${formatTimeShort(seg.endSec)} · ${durSec.toFixed(1)}s`
        );
        if (dom.focusSpeedTag) {
            if (seg.speedTag === "fast") {
                dom.focusSpeedTag.textContent = "Nói nhanh";
                dom.focusSpeedTag.hidden = false;
            } else if (seg.speedTag === "slow") {
                dom.focusSpeedTag.textContent = "Rõ chậm";
                dom.focusSpeedTag.hidden = false;
            } else {
                dom.focusSpeedTag.hidden = true;
            }
        }

        // 4-step stepper pills
        dom.loopStepBtns.forEach((btn) => {
            const sNum = Number(btn.dataset.step);
            const isCur = sNum === step;
            const isDone = sNum < step || sp.status === "mastered";
            btn.classList.toggle("is-current", isCur);
            btn.classList.toggle("is-done", isDone && !isCur);
            if (isCur) btn.setAttribute("aria-current", "step");
            else btn.removeAttribute("aria-current");
        });

        const copy = LOOP_STEP_COPY[step] || LOOP_STEP_COPY[1];
        setText(dom.loopInstruction, copy.instruction);
        setText(dom.loopActionLabel, copy.actionLabel);
        setHidden(dom.loopNextBtn, step >= 4);

        // Self-rating on Step 1
        setHidden(dom.ratingGroup, step !== 1);
        dom.ratingBtns.forEach((btn) => {
            btn.setAttribute("aria-pressed", String(Number(btn.dataset.rating) === sp.rating));
        });
        setHidden(dom.loopSkipBtn, !(step === 1 && sp.rating === 3));

        // Focus peek button
        if (dom.peekBtn) {
            const globalLevel = state.store.prefs.revealLevel;
            const isPeeked = state.peekLevels.has(seg.id) && eff !== globalLevel;
            if (globalLevel === "full") {
                dom.peekBtn.hidden = true;
            } else {
                const lbl = getPeekLabelForLevel(eff, isPeeked);
                dom.peekBtn.textContent = lbl;
                dom.peekBtn.hidden = !lbl;
            }
        }

        // Listening Note + Reductions (visible on step >= 3 or eff === "full")
        const showNotesHere = (step >= 3 || eff === "full") && Boolean(seg.listeningNoteVi);
        setHidden(dom.focusNote, !showNotesHere);
        if (showNotesHere) {
            setText(dom.focusNoteText, seg.listeningNoteVi);
            if (dom.focusReductions) {
                const reds = Array.isArray(seg.reductions) ? seg.reductions : [];
                const rFrag = document.createDocumentFragment();
                for (const r of reds) {
                    const chip = document.createElement("span");
                    chip.className = "rl-reduction-chip";
                    chip.title = r.noteVi || "";
                    chip.textContent = `Viết: ${r.text} (${r.standardPinyin}) · Nghe thành: ${r.heardAs}`;
                    rFrag.append(chip);
                }
                dom.focusReductions.replaceChildren(rFrag);
                setHidden(dom.focusReductions, reds.length === 0);
            }
        }

        // Focus Token Chips (visible on step >= 3 or eff === "full")
        if (dom.focusTokens) {
            const showToks = step >= 3 || eff === "full";
            const seen = new Set();
            const tokIds = [];
            for (const t of seg.tokens || []) {
                if (t.vocabId && state.vocabById.has(t.vocabId) && !seen.has(t.vocabId)) {
                    seen.add(t.vocabId);
                    tokIds.push(t.vocabId);
                }
            }
            for (const gid of seg.grammarIds || []) {
                if (state.vocabById.has(gid) && !seen.has(gid)) {
                    seen.add(gid);
                    tokIds.push(gid);
                }
            }

            if (showToks && tokIds.length) {
                const masteredSet = new Set(getClipProgress(state.currentSlug).masteredVocabIds);
                const tFrag = document.createDocumentFragment();
                for (const vid of tokIds) {
                    const v = state.vocabById.get(vid);
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "rl-token rl-token-chip";
                    btn.dataset.vocabId = vid;
                    btn.dataset.category = v.category || "word";
                    btn.lang = "zh-CN";
                    btn.textContent = v.hanzi;
                    btn.title = `${v.pinyin} — ${v.meaningVi}`;
                    if (masteredSet.has(vid)) btn.classList.add("is-mastered");
                    btn.addEventListener("click", () => openInspector(vid, btn));
                    tFrag.append(btn);
                }
                dom.focusTokens.replaceChildren(tFrag);
                setHidden(dom.focusTokens, false);
            } else {
                setHidden(dom.focusTokens, true);
            }
        }

        // Mini dictation box on Step 4
        const dictEligible = step === 4 && isSegmentDictationEligible(seg);
        setHidden(dom.focusDict, !dictEligible);
        if (dictEligible && dom.focusDictInput && dom.focusDictInput.dataset.segId !== seg.id) {
            dom.focusDictInput.dataset.segId = seg.id;
            dom.focusDictInput.value = "";
            setHidden(dom.focusDictResult, true);
        }

        // Mastered toggle button
        const isMastered = sp.status === "mastered";
        if (dom.segMasteredBtn) {
            dom.segMasteredBtn.setAttribute("aria-pressed", String(isMastered));
            dom.segMasteredBtn.classList.toggle("is-mastered", isMastered);
            setButtonText(dom.segMasteredBtn, isMastered ? "✓ Đã nắm" : "Đã nắm đoạn này");
        }

        // Update Shadowing target & playback buttons for this segment
        updateRecorderUiForActiveSegment();
    }

    function runFocusStepAction() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;
        const step = getSegmentProgress(seg.id).step || 1;

        if (step === 1) {
            state.peekLevels.delete(seg.id);
            syncSegmentVisibility();
            renderCaptionBar();
            playSegmentAt(state.activeSegmentIndex, { bounded: true });
        } else if (step === 2) {
            if (state.store.prefs.rate > 0.85) {
                setPlaybackRate(0.85);
            }
            if (REVEAL_ORDER.indexOf(getEffectiveLevel(seg.id)) < 2) {
                state.peekLevels.set(seg.id, "hanzi-pinyin");
                syncSegmentVisibility();
                renderCaptionBar();
            }
            playSegmentAt(state.activeSegmentIndex, { bounded: true });
        } else if (step === 3) {
            state.peekLevels.set(seg.id, "full");
            syncSegmentVisibility();
            renderCaptionBar();
            renderFocusCard();
            const priorityTok = (seg.tokens || []).find((t) => {
                const v = state.vocabById.get(t.vocabId);
                return v && (v.category === "filler" || v.category === "colloquial");
            });
            const fallbackTok = (seg.tokens || [])[0];
            const vid = priorityTok?.vocabId || fallbackTok?.vocabId || (seg.grammarIds || [])[0];
            if (vid) openInspector(vid, dom.loopActionBtn);
        } else if (step === 4) {
            if (dom.recorderDetails) dom.recorderDetails.open = true;
            if (state.isRecording) {
                stopRecording({ discard: false });
            } else {
                startRecording();
            }
        }
    }

    function checkFocusMiniDictation() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg || !dom.focusDictInput || !dom.focusDictResult) return;
        const val = dom.focusDictInput.value.trim();
        if (!val) {
            dom.focusDictInput.focus();
            return;
        }
        const { pct, diff } = computeLcsDiff(val, seg.hanzi);
        const sp = getSegmentProgress(seg.id);
        if (sp.dictationBestPct === null || pct > sp.dictationBestPct) {
            sp.dictationBestPct = pct;
        }
        if (sp.status === "new") sp.status = "learning";
        saveStore();

        const frag = document.createDocumentFragment();
        const header = document.createElement("p");
        header.className = pct >= 90 ? "rl-dict-score is-correct" : "rl-dict-score is-wrong";
        header.textContent =
            pct >= 90
                ? `✓ Chuẩn xác ${pct}%!`
                : pct >= 60
                    ? `Khá tốt (${pct}%) — xem chữ thiếu/dư bên dưới nhé:`
                    : `Khớp ${pct}% — nghe lại và đối chiếu từng chữ:`;
        const diffBox = document.createElement("div");
        diffBox.className = "rl-dict-diff-inline";
        diffBox.append(renderDiffFragment(diff));

        const orig = document.createElement("p");
        orig.className = "rl-dict-orig";
        orig.lang = "zh-CN";
        orig.textContent = `Bản gốc: ${seg.hanzi}`;

        frag.append(header, diffBox, orig);
        dom.focusDictResult.replaceChildren(frag);
        setHidden(dom.focusDictResult, false);
    }

    /* ---------- Transport & Controls Sync ---------- */

    function setPlaybackRate(rate) {
        const normalized = normalizeRate(rate);
        state.store.prefs.rate = normalized;
        saveStore();
        if (isLocalSource() && dom.localVideo) {
            dom.localVideo.playbackRate = normalized;
        } else if (isYouTubeSource()) {
            applyYouTubeRate(normalized);
        }
        syncTransportControls();
    }

    function syncTransportControls() {
        const segs = state.activeSegments;
        const total = segs.length;
        const rate = state.store.prefs.rate;

        dom.stage?.classList.toggle("is-playing", state.isPlaying);
        dom.stage?.classList.toggle("is-paused-at-boundary", state.pausedAtBoundary);
        dom.stage?.classList.toggle("is-custom-source", state.sourceType !== "youtube");
        dom.soundwave?.classList.toggle("is-active", state.isPlaying);

        const badgeText =
            state.sourceType === "custom-youtube"
                ? "YouTube tùy chọn"
                : isLocalSource()
                    ? "Tệp cục bộ"
                    : "YouTube";
        setText(dom.sourceBadge, badgeText);

        if (dom.playBtn) {
            dom.playBtn.classList.toggle("is-playing", state.isPlaying);
            dom.playBtn.querySelector(".icon-play")?.toggleAttribute("hidden", state.isPlaying);
            dom.playBtn.querySelector(".icon-pause")?.toggleAttribute("hidden", !state.isPlaying);
        }
        const playLbl = state.isPlaying
            ? "Tạm dừng"
            : state.pausedAtBoundary && state.activeSegmentIndex + 1 < total
                ? "Tiếp đoạn sau"
                : "Phát clip";
        setText(dom.playLabel, playLbl);

        if (dom.prevSegBtn) dom.prevSegBtn.disabled = total <= 1 || state.activeSegmentIndex <= 0;
        if (dom.nextSegBtn) dom.nextSegBtn.disabled = total <= 1 || state.activeSegmentIndex >= total - 1;

        dom.loopSegBtn?.setAttribute("aria-pressed", String(state.loopSegment));
        dom.loopSegBtn?.classList.toggle("is-looping", state.loopSegment);

        dom.speedBtns.forEach((btn) => {
            const active = Number(btn.dataset.rate) === rate;
            btn.setAttribute("aria-pressed", String(active));
            btn.classList.toggle("is-active", active);
        });

        dom.autopauseBtn?.setAttribute("aria-pressed", String(state.store.prefs.autoPause));
        dom.autoscrollBtn?.setAttribute("aria-pressed", String(state.store.prefs.autoScroll));
        setHidden(dom.ttsSegBtn, !isSpeechSupported());

        const offset = getClipProgress(state.currentSlug).syncOffsetSec || 0;
        setText(dom.offsetValue, formatOffset(offset));

        // Mobile stage pin toggle
        const pinned = state.store.prefs.stagePinned;
        dom.stagePinBtn?.setAttribute("aria-pressed", String(pinned));
        dom.stageSticky?.classList.toggle("is-unpinned", !pinned);
    }

    /* ---------- Shadowing Recorder (§2.9) ---------- */

    function updateRecorderUiForActiveSegment() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        const segId = seg?.id || null;
        const eff = segId ? getEffectiveLevel(segId) : "blind";
        const durSec = seg ? Math.max(0.1, Math.round((seg.endSec - seg.startSec) * 10) / 10) : 0;

        if (dom.recTarget && seg) {
            if (eff === "blind") {
                setText(dom.recTarget, `Đoạn ${state.activeSegmentIndex + 1} · ${durSec.toFixed(1)}s`);
            } else {
                dom.recTarget.replaceChildren();
                const hz = document.createElement("strong");
                hz.lang = "zh-CN";
                hz.textContent = seg.hanzi;
                dom.recTarget.append(hz);
                if (seg.pinyin) {
                    const py = document.createElement("span");
                    py.lang = "zh-Latn-pinyin";
                    py.textContent = ` (${seg.pinyin})`;
                    dom.recTarget.append(py);
                }
            }
        }

        const url = segId ? state.recUrlBySegId.get(segId) : null;
        if (dom.recAudio) {
            if (url && dom.recAudio.src !== url) {
                dom.recAudio.src = url;
            } else if (!url) {
                dom.recAudio.removeAttribute("src");
            }
            setHidden(dom.recAudio, !url);
        }

        dom.shadowModeBtns.forEach((btn) => {
            btn.setAttribute("aria-pressed", String(btn.dataset.shadowMode === state.store.prefs.shadowMode));
        });

        dom.recToggleBtn?.classList.toggle("is-recording", state.isRecording);
        dom.recorderDetails?.classList.toggle("is-recording", state.isRecording);
        setText(dom.recToggleLabel, state.isRecording ? "Dừng thu" : "Thu âm");
        if (dom.recToggleBtn) dom.recToggleBtn.disabled = !state.recorderSupported;
        if (dom.recPlayBtn) dom.recPlayBtn.disabled = !url || state.isRecording;
        if (dom.recCompareBtn) dom.recCompareBtn.disabled = !url || state.isRecording;
        setHidden(dom.recClearBtn, !url || state.isRecording);
    }

    function stopMediaStreamTracks() {
        if (state.mediaStream) {
            for (const track of state.mediaStream.getTracks()) {
                try {
                    track.stop();
                } catch {
                    // Ignore.
                }
            }
            state.mediaStream = null;
        }
    }

    function clearRecorderTimers() {
        if (state.recTimerId) {
            clearInterval(state.recTimerId);
            state.recTimerId = null;
        }
        if (state.recMaxStopTimerId) {
            clearTimeout(state.recMaxStopTimerId);
            state.recMaxStopTimerId = null;
        }
    }

    function stopRecording({ discard = false } = {}) {
        clearRecorderTimers();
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
                // Ignore.
            }
        }
        state.isRecording = false;
        if (discard) {
            state.mediaRecorder = null;
            stopMediaStreamTracks();
        }
        updateRecorderUiForActiveSegment();
    }

    function revokeAllRecordings() {
        stopRecording({ discard: true });
        if (dom.recAudio && !dom.recAudio.paused) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore.
            }
        }
        for (const url of state.recUrlBySegId.values()) {
            try {
                URL.revokeObjectURL(url);
            } catch {
                // Ignore.
            }
        }
        state.recUrlBySegId.clear();
        updateRecorderUiForActiveSegment();
    }

    async function startRecording() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;

        if (!state.recorderSupported) {
            setText(
                dom.recStatus,
                "Trình duyệt này chưa hỗ trợ thu âm. Bạn vẫn có thể nhại theo video và dùng 🔊 để so phát âm."
            );
            updateRecorderUiForActiveSegment();
            return;
        }
        if (location.protocol === "file:") {
            setText(dom.recStatus, "Hãy mở ứng dụng qua mo-web.cmd (localhost) để dùng tính năng thu âm.");
            return;
        }

        const alongMode = state.store.prefs.shadowMode === "along";
        if (!alongMode) {
            pausePlaybackOnly();
        }
        cancelSpeech();
        if (dom.recAudio && !dom.recAudio.paused) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore.
            }
        }

        setText(dom.recStatus, "Đang xin quyền micro…");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            if (!state.active) {
                for (const track of stream.getTracks()) {
                    try {
                        track.stop();
                    } catch {
                        // Ignore.
                    }
                }
                return;
            }
            state.mediaStream = stream;

            const mimes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
            let options;
            if (typeof MediaRecorder.isTypeSupported === "function") {
                const ok = mimes.find((m) => MediaRecorder.isTypeSupported(m));
                if (ok) options = { mimeType: ok };
            }

            const recorder = options ? new MediaRecorder(stream, options) : new MediaRecorder(stream);
            state.mediaRecorder = recorder;
            state.recChunks = [];
            state.recTargetSegId = seg.id;
            state.isRecording = true;
            state.recStartedAt = Date.now();

            recorder.ondataavailable = (ev) => {
                if (ev.data && ev.data.size > 0) state.recChunks.push(ev.data);
            };

            recorder.onstop = () => {
                clearRecorderTimers();
                state.isRecording = false;
                stopMediaStreamTracks();

                if (state.recChunks.length > 0 && state.recTargetSegId) {
                    const blob = new Blob(state.recChunks, { type: recorder.mimeType || "audio/webm" });
                    const prevUrl = state.recUrlBySegId.get(state.recTargetSegId);
                    if (prevUrl) URL.revokeObjectURL(prevUrl);
                    const nextUrl = URL.createObjectURL(blob);
                    state.recUrlBySegId.set(state.recTargetSegId, nextUrl);
                    const secs = Math.max(1, Math.round((Date.now() - state.recStartedAt) / 1000));
                    setText(
                        dom.recStatus,
                        `✓ Đã thu xong (${secs}s) — bấm «Nghe lại» hoặc «So sánh: Gốc → Bạn».`
                    );
                } else {
                    setText(dom.recStatus, "Chưa ghi nhận âm thanh — hãy thử bấm Thu âm lại.");
                }
                updateRecorderUiForActiveSegment();
            };

            recorder.onerror = () => {
                clearRecorderTimers();
                state.isRecording = false;
                stopMediaStreamTracks();
                setText(dom.recStatus, "Có lỗi khi thu âm — hãy kiểm tra micro và thử lại.");
                updateRecorderUiForActiveSegment();
            };

            recorder.start();
            if (alongMode) {
                playSegmentAt(state.activeSegmentIndex, { bounded: true });
            }

            const maxMs = Math.max(8000, Math.round((seg.endSec - seg.startSec) * 2500));
            state.recMaxStopTimerId = setTimeout(() => {
                if (state.isRecording) stopRecording({ discard: false });
            }, maxMs);

            const warn = alongMode ? " (Nên đeo tai nghe để tiếng video không lọt vào micro.)" : "";
            setText(dom.recStatus, `● Đang thu âm… 0:00${warn}`);
            updateRecorderUiForActiveSegment();

            state.recTimerId = setInterval(() => {
                if (!state.isRecording) return;
                const elapsed = Math.floor((Date.now() - state.recStartedAt) / 1000);
                setText(dom.recStatus, `● Đang thu âm… ${formatTimeShort(elapsed)}${warn}`);
            }, 400);
        } catch (err) {
            state.isRecording = false;
            stopMediaStreamTracks();
            const name = err?.name || "";
            if (name === "NotAllowedError" || name === "PermissionDeniedError") {
                setText(
                    dom.recStatus,
                    "Bạn chưa cho phép dùng micro. Hãy bật quyền micro cho trang này rồi thử lại."
                );
            } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
                setText(dom.recStatus, "Không tìm thấy micro trên thiết bị.");
            } else {
                setText(dom.recStatus, "Không mở được micro trên môi trường hiện tại.");
            }
            updateRecorderUiForActiveSegment();
        }
    }

    function playCurrentSegRecording() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        const url = seg ? state.recUrlBySegId.get(seg.id) : null;
        if (!url || !dom.recAudio) return;
        dom.recAudio.src = url;
        dom.recAudio.currentTime = 0;
        setText(dom.recStatus, "2/2 Đang phát lại bản thu giọng của bạn…");
        dom.recAudio.play().catch(() => {});
    }

    function compareOriginalThenUser() {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg || !state.recUrlBySegId.has(seg.id)) return;

        if ((isYouTubeSource() && state.ytReady && !state.ytHasError) || isLocalSource()) {
            state.playGen += 1;
            clearLoopTimer();
            state.playMode = "shadowCompare";
            state.boundStartSec = getPlayerStart(seg);
            state.boundEndSec = getPlayerEnd(seg);
            setText(dom.recStatus, "1/2 Đang phát đoạn gốc trên video…");
            seekActiveMedia(state.boundStartSec, { autoPlay: true });
            return;
        }

        if (isSpeechSupported()) {
            const gen = ++state.playGen;
            setText(dom.recStatus, "1/2 Đang phát giọng mẫu TTS…");
            try {
                cancelSpeech();
                const utt = new SpeechSynthesisUtterance(seg.hanzi);
                utt.lang = "zh-CN";
                utt.rate = 0.85;
                const v = getBridge()?.getChineseVoice?.();
                if (v) utt.voice = v;
                const done = () => {
                    if (gen !== state.playGen) return;
                    playCurrentSegRecording();
                };
                utt.onend = () => setTimeout(done, 250);
                utt.onerror = done;
                window.speechSynthesis.speak(utt);
                return;
            } catch {
                // Fallback directly to user recording.
            }
        }
        playCurrentSegRecording();
    }

    /* ---------- Vocab Inspector (Floating Desktop / Bottom Sheet Mobile) ---------- */

    function toggleVocabMastered(vocabId) {
        if (!state.currentSlug || !state.vocabById.has(vocabId)) return;
        const prog = getClipProgress(state.currentSlug);
        const set = new Set(prog.masteredVocabIds);
        if (set.has(vocabId)) set.delete(vocabId);
        else set.add(vocabId);
        prog.masteredVocabIds = Array.from(set);
        saveStore();

        const isMastered = set.has(vocabId);
        $$(`.rl-token[data-vocab-id="${CSS.escape(vocabId)}"]`, panel).forEach((el) =>
            el.classList.toggle("is-mastered", isMastered)
        );
        if (state.selectedVocabId === vocabId && dom.inspMasteredBtn) {
            dom.inspMasteredBtn.setAttribute("aria-pressed", String(isMastered));
            dom.inspMasteredBtn.classList.toggle("is-mastered", isMastered);
            setText(dom.inspMasteredLabel, isMastered ? "✓ Đã thuộc" : "Đã thuộc");
        }
        updateClipProgressIndicators();
        renderVocabGlossary();
    }

    function openInspector(vocabId, triggerEl = null) {
        const vocab = state.vocabById.get(vocabId);
        if (!vocab || !dom.vocabInspector) return;

        state.selectedVocabId = vocabId;
        state.inspectorOpen = true;
        state.inspectorReturnEl = triggerEl || document.activeElement;

        $$(".rl-token.is-selected", panel).forEach((el) => el.classList.remove("is-selected"));
        $$(`.rl-token[data-vocab-id="${CSS.escape(vocabId)}"]`, panel).forEach((el) =>
            el.classList.add("is-selected")
        );

        const isMastered = getClipProgress(state.currentSlug).masteredVocabIds.includes(vocabId);

        setHidden(dom.inspectorEmpty, true);
        setHidden(dom.inspectorBody, false);

        if (dom.inspCategory) {
            dom.inspCategory.textContent = CATEGORY_LABELS[vocab.category] || vocab.pos || "Từ vựng";
            dom.inspCategory.dataset.category = vocab.category || "word";
        }
        setText(dom.inspHsk, vocab.hsk || "");
        setHidden(dom.inspHsk, !vocab.hsk);

        const regKey =
            vocab.register ||
            (vocab.category === "filler" || vocab.category === "colloquial" ? "spoken" : "neutral");
        setText(dom.inspRegister, REGISTER_LABELS[regKey] || regKey);
        setHidden(dom.inspRegister, !regKey);

        if (dom.inspMasteredBtn) {
            dom.inspMasteredBtn.setAttribute("aria-pressed", String(isMastered));
            dom.inspMasteredBtn.classList.toggle("is-mastered", isMastered);
            setText(dom.inspMasteredLabel, isMastered ? "✓ Đã thuộc" : "Đã thuộc");
        }

        setText(dom.inspHanzi, vocab.hanzi);
        setText(dom.inspPinyin, vocab.pinyin || "");
        if (dom.inspHanviet) {
            const hvParent = dom.inspHanviet.closest(".rl-hanviet-pill");
            if (hvParent && hvParent !== dom.inspHanviet) {
                setText(dom.inspHanviet, vocab.hanViet || "");
                setHidden(hvParent, !vocab.hanViet);
            } else {
                setText(dom.inspHanviet, vocab.hanViet ? `Hán Việt: ${vocab.hanViet}` : "");
                setHidden(dom.inspHanviet, !vocab.hanViet);
            }
        }
        setText(dom.inspMeaning, vocab.meaningVi || "");
        setText(dom.inspExplanation, vocab.explanationVi || "");

        setText(dom.inspSpokenNote, vocab.spokenNoteVi || "");
        setHidden(dom.inspSpokenNote, !vocab.spokenNoteVi);

        setText(dom.inspToneNote, vocab.toneNoteVi || "");
        setHidden(dom.inspToneNote, !vocab.toneNoteVi);

        setHidden(dom.inspSpeakBtn, !isSpeechSupported());

        // Segment jump refs
        if (dom.inspSegmentRefs) {
            const frag = document.createDocumentFragment();
            for (const sid of vocab.segmentIds || []) {
                const idx = state.segmentIndexById.get(sid);
                if (!Number.isInteger(idx)) continue;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "rl-jump-seg-btn";
                btn.dataset.action = "jump-segment";
                btn.dataset.segId = sid;
                btn.textContent = `▶ Đoạn ${idx + 1}`;
                btn.addEventListener("click", () => {
                    closeInspector({ restoreFocus: false });
                    setSubView("listen");
                    playSegmentAt(idx, { bounded: true });
                    state.segmentElements[idx]?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
                });
                frag.append(btn);
            }
            dom.inspSegmentRefs.replaceChildren(frag);
            setHidden(dom.inspSegmentRefs, !(vocab.segmentIds?.length));
        }

        if (vocab.example?.hanzi) {
            setText(dom.inspExHanzi, vocab.example.hanzi);
            setText(dom.inspExPinyin, vocab.example.pinyin || "");
            setText(dom.inspExMeaning, vocab.example.meaningVi || "");
            setHidden(dom.inspExSpeakBtn, !isSpeechSupported());
            setHidden(dom.inspExample, false);
        } else {
            setHidden(dom.inspExample, true);
        }

        dom.vocabInspector.hidden = false;
        requestAnimationFrame(() => dom.vocabInspector.classList.add("is-open"));

        if (window.innerWidth <= 960) {
            setHidden(dom.inspectorBackdrop, false);
            document.body.classList.add("rl-sheet-open");
        }
    }

    function closeInspector({ restoreFocus = true } = {}) {
        if (!state.inspectorOpen) return;
        state.inspectorOpen = false;
        dom.vocabInspector?.classList.remove("is-open");
        if (dom.vocabInspector) dom.vocabInspector.hidden = true;
        setHidden(dom.inspectorBackdrop, true);
        document.body.classList.remove("rl-sheet-open");
        $$(".rl-token.is-selected", panel).forEach((el) => el.classList.remove("is-selected"));
        if (restoreFocus && state.inspectorReturnEl instanceof HTMLElement && dom.panel.contains(state.inspectorReturnEl)) {
            state.inspectorReturnEl.focus();
        }
        state.inspectorReturnEl = null;
    }

    /* ---------- Sub-View 2: Glossary (§2.10) ---------- */

    function populateGlossaryControls(clip) {
        if (dom.vocabSegmentFilter) {
            const frag = document.createDocumentFragment();
            const allOpt = document.createElement("option");
            allOpt.value = "all";
            allOpt.textContent = "Tất cả đoạn";
            frag.append(allOpt);
            for (const seg of clip.segments || []) {
                const sp = state.speakerById.get(seg.speakerId);
                const opt = document.createElement("option");
                opt.value = seg.id;
                opt.textContent = sp
                    ? `Đoạn ${seg.index + 1} · ${sp.name}`
                    : `Đoạn ${seg.index + 1}`;
                frag.append(opt);
            }
            dom.vocabSegmentFilter.replaceChildren(frag);
            dom.vocabSegmentFilter.value = "all";
            state.vocabSegFilter = "all";
        }

        if (dom.vocabCatFilters) {
            const vocab = clip.vocab || [];
            const cats = ["all", "colloquial", "filler", "word", "idiom", "grammar"];
            const frag = document.createDocumentFragment();
            for (const c of cats) {
                const count = c === "all" ? vocab.length : vocab.filter((v) => v.category === c).length;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "rl-filter-pill";
                btn.dataset.cat = c;
                if (c !== "all") btn.dataset.category = c;
                btn.setAttribute("aria-pressed", String(state.vocabCat === c));
                const lbl = c === "all" ? "Tất cả" : CATEGORY_LABELS[c];
                btn.textContent = `${lbl} (${count})`;
                btn.addEventListener("click", () => {
                    state.vocabCat = c;
                    $$(".rl-filter-pill", dom.vocabCatFilters).forEach((el) =>
                        el.setAttribute("aria-pressed", String(el.dataset.cat === c))
                    );
                    renderVocabGlossary();
                });
                frag.append(btn);
            }
            dom.vocabCatFilters.replaceChildren(frag);
        }
    }

    function matchesHsk(hsk, filter) {
        if (!filter || filter === "all") return true;
        const val = String(hsk || "").trim();
        if (filter === "hsk1-3") return val === "HSK 1" || val === "HSK 2" || val === "HSK 3";
        if (filter === "HSK 6+") return val === "HSK 6" || val === "Ngoài HSK";
        return val === filter;
    }

    function renderVocabGlossary() {
        if (!state.clip || !dom.vocabGrid) return;
        const masteredSet = new Set(getClipProgress(state.currentSlug).masteredVocabIds);
        const q = normalizeSearch(state.vocabSearch);
        const rawQ = state.vocabSearch.trim();
        const speechOk = isSpeechSupported();

        const filtered = (state.clip.vocab || []).filter((v) => {
            if (state.vocabCat !== "all" && v.category !== state.vocabCat) return false;
            if (state.vocabUnmasteredOnly && masteredSet.has(v.id)) return false;
            if (!matchesHsk(v.hsk, state.vocabHsk)) return false;
            if (state.vocabSegFilter !== "all") {
                if (!(v.segmentIds || []).includes(state.vocabSegFilter)) return false;
            }
            if (q) {
                const hay = normalizeSearch(`${v.hanzi} ${v.pinyin} ${v.hanViet} ${v.meaningVi} ${v.explanationVi || ""}`);
                if (!v.hanzi.includes(rawQ) && !hay.includes(q)) return false;
            }
            return true;
        });

        setText(dom.vocabResultCount, `${filtered.length} mục`);
        setHidden(dom.vocabEmpty, filtered.length > 0);

        const frag = document.createDocumentFragment();
        for (const v of filtered) {
            const isMastered = masteredSet.has(v.id);
            const card = document.createElement("article");
            card.className = "rl-vocab-card";
            card.dataset.vocabId = v.id;
            card.dataset.category = v.category || "word";
            if (isMastered) card.classList.add("is-mastered");

            const top = document.createElement("div");
            top.className = "rl-vc-top";

            const tags = document.createElement("div");
            tags.className = "rl-vc-tags";
            const catTag = document.createElement("span");
            catTag.className = "rl-cat-tag";
            catTag.dataset.category = v.category || "word";
            catTag.textContent = CATEGORY_LABELS[v.category] || "Từ vựng";
            tags.append(catTag);

            if (v.hsk) {
                const hskTag = document.createElement("span");
                hskTag.className = "rl-hsk-tag";
                hskTag.textContent = v.hsk;
                tags.append(hskTag);
            }
            const regKey = v.register || (v.category === "filler" || v.category === "colloquial" ? "spoken" : "neutral");
            const regTag = document.createElement("span");
            regTag.className = "rl-register-tag";
            regTag.textContent = REGISTER_LABELS[regKey] || regKey;
            tags.append(regTag);

            const masterBtn = document.createElement("button");
            masterBtn.type = "button";
            masterBtn.className = "rl-vocab-master-btn";
            masterBtn.dataset.action = "toggle-master";
            masterBtn.setAttribute("aria-pressed", String(isMastered));
            if (isMastered) masterBtn.classList.add("is-mastered");
            masterBtn.textContent = isMastered ? "✓ Đã thuộc" : "Đã thuộc";
            masterBtn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                toggleVocabMastered(v.id);
            });

            top.append(tags, masterBtn);

            const head = document.createElement("div");
            head.className = "rl-vc-head";
            const titles = document.createElement("div");
            titles.className = "rl-vc-titles";

            const hz = document.createElement("h4");
            hz.className = "rl-vocab-hanzi";
            hz.lang = "zh-CN";
            hz.textContent = v.hanzi;

            const reading = document.createElement("div");
            reading.className = "rl-vc-reading";
            const py = document.createElement("span");
            py.className = "rl-vocab-pinyin";
            py.lang = "zh-Latn-pinyin";
            py.textContent = v.pinyin || "";
            reading.append(py);
            if (v.hanViet) {
                const hv = document.createElement("span");
                hv.className = "rl-vocab-hanviet";
                hv.textContent = `Hán Việt: ${v.hanViet}`;
                reading.append(hv);
            }
            titles.append(hz, reading);
            head.append(titles);

            if (speechOk) {
                const spBtn = document.createElement("button");
                spBtn.type = "button";
                spBtn.className = "rl-vocab-speak-btn match-speak-btn";
                spBtn.dataset.action = "speak-vocab";
                spBtn.setAttribute("aria-label", `Nghe từ ${v.hanzi}`);
                spBtn.append(createSpeakerSvg());
                spBtn.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    speakStandardSlow(v.hanzi, spBtn, 0.8);
                });
                head.append(spBtn);
            }

            const meaning = document.createElement("p");
            meaning.className = "rl-vocab-meaning";
            meaning.textContent = v.meaningVi || "";

            const expl = document.createElement("p");
            expl.className = "rl-vocab-expl";
            expl.textContent = v.explanationVi || "";

            const foot = document.createElement("div");
            foot.className = "rl-vc-foot";
            for (const sid of (v.segmentIds || []).slice(0, 3)) {
                const idx = state.segmentIndexById.get(sid);
                if (!Number.isInteger(idx)) continue;
                const jump = document.createElement("button");
                jump.type = "button";
                jump.className = "rl-jump-seg-btn";
                jump.dataset.action = "jump-segment";
                jump.dataset.segId = sid;
                jump.textContent = `▶ Đoạn ${idx + 1}`;
                jump.addEventListener("click", (ev) => {
                    ev.stopPropagation();
                    setSubView("listen");
                    playSegmentAt(idx, { bounded: true });
                    state.segmentElements[idx]?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
                });
                foot.append(jump);
            }

            card.append(top, head, meaning, expl, foot);
            card.addEventListener("click", () => openInspector(v.id, card));
            frag.append(card);
        }

        dom.vocabGrid.replaceChildren(frag);
    }

    /* ---------- Sub-View 3: Check (Quiz / Cloze / Dictation — §2.11) ---------- */

    function buildCheckPool(mode) {
        if (!state.clip) return [];
        if (mode === "quiz") {
            return state.isCustomSubs ? [] : [...(state.clip.quiz || [])];
        }
        if (mode === "cloze") {
            if (state.isCustomSubs) return [];
            const seenVocab = new Set();
            const priority = [];
            const others = [];
            for (const seg of state.activeSegments) {
                for (const tok of seg.tokens || []) {
                    if (!tok?.text || !tok?.vocabId || seenVocab.has(tok.vocabId)) continue;
                    const v = state.vocabById.get(tok.vocabId);
                    if (!v || v.clozeEligible === false || v.hanzi.includes("…")) continue;
                    if (!seg.hanzi.includes(tok.text)) continue;
                    seenVocab.add(tok.vocabId);
                    const item = { seg, token: tok, vocab: v, segmentIds: [seg.id] };
                    if (["filler", "colloquial", "idiom"].includes(v.category)) {
                        priority.push(item);
                    } else {
                        others.push(item);
                    }
                }
            }
            const combined = [...shuffle(priority), ...shuffle(others)];
            return combined.slice(0, CLOZE_MAX_ITEMS);
        }
        if (mode === "dictation") {
            return state.activeSegments
                .filter(isSegmentDictationEligible)
                .slice(0, DICTATION_MAX_ITEMS)
                .map((seg) => ({ seg, segmentIds: [seg.id] }));
        }
        return [];
    }

    function syncCheckModeButtons() {
        const clozeEligibleCount = (state.clip?.vocab || []).filter(
            (v) => v.clozeEligible !== false && !v.hanzi.includes("…")
        ).length;
        dom.checkModeBtns.forEach((btn) => {
            const m = btn.dataset.checkMode;
            btn.setAttribute("aria-pressed", String(m === state.checkMode));
            if (m === "cloze") {
                btn.hidden = state.isCustomSubs || clozeEligibleCount < 4;
            }
        });
    }

    function updateCheckStats() {
        const total = state.checkPool.length;
        const done =
            state.checkPhase === "finished"
                ? total
                : state.checkPhase === "resolved"
                    ? state.checkIndex + 1
                    : state.checkIndex;
        const attempts = state.checkScore + state.checkWrong;
        const acc = attempts > 0 ? Math.round((state.checkScore / attempts) * 100) : 100;

        setText(
            dom.checkProgressText,
            total === 0
                ? "0 / 0 câu"
                : state.checkPhase === "finished"
                    ? `Hoàn thành ${total} / ${total}`
                    : `Câu ${Math.min(state.checkIndex + 1, total)} / ${total}`
        );
        if (dom.checkProgress) {
            dom.checkProgress.max = Math.max(1, total);
            dom.checkProgress.value = done;
        }
        setText(dom.checkScore, String(state.checkScore));
        setText(dom.checkAccuracy, `${acc}%`);
    }

    function startCheckSession(mode = state.checkMode) {
        if (state.isPlaying) pausePlaybackOnly();
        state.checkMode = mode;
        state.checkPool = buildCheckPool(mode);
        state.checkIndex = 0;
        state.checkScore = 0;
        state.checkWrong = 0;
        state.checkReplays = 0;
        state.checkMissed = [];
        syncCheckModeButtons();

        if (!state.checkPool.length) {
            state.checkPhase = "empty";
            setHidden(dom.checkStage, true);
            setHidden(dom.checkSummary, true);
            setHidden(dom.checkEmpty, false);
            updateCheckStats();
            return;
        }

        state.checkPhase = "answering";
        setHidden(dom.checkEmpty, true);
        setHidden(dom.checkSummary, true);
        setHidden(dom.checkStage, false);
        renderCheckItem();
    }

    function renderCheckItem() {
        const item = state.checkPool[state.checkIndex];
        if (!item) return;

        state.checkPhase = "answering";
        state.clozeHintsUsed = 0;
        state.dictPinyinShown = false;

        setHidden(dom.checkFeedback, true);
        dom.checkFeedback?.classList.remove("is-correct", "is-wrong");

        const isQuiz = state.checkMode === "quiz";
        const isCloze = state.checkMode === "cloze";
        const isDict = state.checkMode === "dictation";

        setHidden(dom.quizBlock, !isQuiz);
        setHidden(dom.clozeBlock, !isCloze);
        setHidden(dom.dictBlock, !isDict);

        if (isQuiz) {
            setText(dom.quizSkillTag, SKILL_LABELS[item.skill] || item.skill || "Nghe hiểu");
            setText(dom.quizPrompt, item.promptVi || "");
            setText(dom.quizPromptHanzi, item.promptHanzi || "");
            setHidden(dom.quizPromptHanzi, !item.promptHanzi);

            if (dom.quizOptions) {
                dom.quizOptions.dataset.quizType = item.type || "single-choice";
                const frag = document.createDocumentFragment();
                for (const opt of item.options || []) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "rl-quiz-option";
                    btn.dataset.optionId = opt.id;
                    const vi = document.createElement("span");
                    vi.className = "rl-quiz-opt-vi";
                    vi.textContent = opt.textVi;
                    btn.append(vi);
                    if (opt.textHanzi) {
                        const hz = document.createElement("span");
                        hz.className = "rl-quiz-opt-hanzi";
                        hz.lang = "zh-CN";
                        hz.textContent = opt.textHanzi;
                        btn.append(hz);
                    }
                    btn.addEventListener("click", () => handleQuizAnswer(item, opt, btn));
                    frag.append(btn);
                }
                dom.quizOptions.replaceChildren(frag);
            }
        } else if (isCloze) {
            const { seg, token, vocab } = item;
            const occ = Number.isInteger(token.occurrence) ? token.occurrence : 0;
            const pos = findNthOccurrence(seg.hanzi, token.text, occ);

            if (dom.clozePrompt) {
                const frag = document.createDocumentFragment();
                if (pos === -1) {
                    frag.append(document.createTextNode(seg.hanzi));
                } else {
                    if (pos > 0) frag.append(document.createTextNode(seg.hanzi.slice(0, pos)));
                    const blank = document.createElement("span");
                    blank.className = "rl-cloze-blank";
                    blank.textContent = Array(Array.from(token.text).length).fill("＿").join("");
                    frag.append(blank);
                    const tail = seg.hanzi.slice(pos + token.text.length);
                    if (tail) frag.append(document.createTextNode(tail));
                }
                dom.clozePrompt.replaceChildren(frag);
            }

            setText(dom.clozeViCue, seg.vietnamese || "");
            if (dom.clozeHintBtn) {
                dom.clozeHintBtn.disabled = false;
                setButtonText(dom.clozeHintBtn, "Gợi ý (0/2)");
            }
            setHidden(dom.clozeHints, true);
            dom.clozeHints?.replaceChildren();

            // Build 4 choices preferring same category
            const candidates = (state.clip?.vocab || []).filter(
                (v) => v.id !== vocab.id && v.clozeEligible !== false && !v.hanzi.includes("…") && v.hanzi !== token.text
            );
            const sameCat = shuffle(candidates.filter((v) => v.category === vocab.category));
            const rest = shuffle(candidates.filter((v) => v.category !== vocab.category));
            const distractors = [...sameCat, ...rest].slice(0, 3);
            state.clozeCurrentChoices = shuffle([
                { vocabId: vocab.id, hanzi: token.text, vocab },
                ...distractors.map((v) => ({ vocabId: v.id, hanzi: v.hanzi, vocab: v })),
            ]);

            if (dom.clozeChoices) {
                const frag = document.createDocumentFragment();
                for (const opt of state.clozeCurrentChoices) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "rl-cloze-choice";
                    btn.dataset.vocabId = opt.vocabId;
                    btn.lang = "zh-CN";
                    btn.textContent = opt.hanzi;
                    btn.addEventListener("click", () => handleClozeAnswer(item, opt, btn));
                    frag.append(btn);
                }
                dom.clozeChoices.replaceChildren(frag);
            }
        } else if (isDict) {
            if (dom.dictInput) {
                dom.dictInput.value = "";
                dom.dictInput.disabled = false;
                dom.dictInput.placeholder = `Nghe đoạn ${item.seg.index + 1} rồi gõ lại chữ Hán…`;
            }
            if (dom.dictSubmitBtn) dom.dictSubmitBtn.disabled = false;
            if (dom.dictPinyinHintBtn) {
                dom.dictPinyinHintBtn.disabled = !item.seg.pinyin;
                dom.dictPinyinHintBtn.hidden = !item.seg.pinyin;
            }
            setHidden(dom.dictPinyinHint, true);
            setText(dom.dictPinyinHint, item.seg.pinyin || "");
            setHidden(dom.dictDiff, true);
            dom.dictDiff?.replaceChildren();
        }

        updateCheckStats();
    }

    function showCheckFeedback(isCorrect, msg, detail, segIds) {
        state.checkPhase = "resolved";
        if (isCorrect) state.checkScore += 1;
        else {
            state.checkWrong += 1;
            state.checkMissed.push(state.checkPool[state.checkIndex]);
        }

        if (dom.checkFeedback) {
            dom.checkFeedback.classList.remove("is-correct", "is-wrong");
            dom.checkFeedback.classList.add(isCorrect ? "is-correct" : "is-wrong");
            setHidden(dom.checkFeedback, false);
        }
        setText(dom.checkFeedbackMsg, msg);
        setText(dom.checkFeedbackDetail, detail);

        if (dom.checkFeedbackTranscript) {
            const frag = document.createDocumentFragment();
            let count = 0;
            for (const sid of segIds || []) {
                const seg = state.segmentById.get(sid);
                if (!seg) continue;
                count += 1;
                const box = document.createElement("div");
                box.className = "rl-fb-seg";
                const hz = document.createElement("p");
                hz.className = "rl-fb-hanzi";
                hz.lang = "zh-CN";
                hz.textContent = `Đoạn ${seg.index + 1}: ${seg.hanzi}`;
                const py = document.createElement("p");
                py.className = "rl-fb-pinyin";
                py.lang = "zh-Latn-pinyin";
                py.textContent = seg.pinyin || "";
                const vi = document.createElement("p");
                vi.className = "rl-fb-vi";
                vi.textContent = seg.vietnamese || "";
                box.append(hz, py, vi);
                frag.append(box);
            }
            dom.checkFeedbackTranscript.replaceChildren(frag);
            setHidden(dom.checkFeedbackTranscript, count === 0);
        }

        const isLast = state.checkIndex + 1 >= state.checkPool.length;
        setButtonText(dom.checkNextBtn, isLast ? "Xem kết quả" : "Câu tiếp theo →");
        updateCheckStats();
    }

    function handleQuizAnswer(item, opt, clickedBtn) {
        if (state.checkPhase !== "answering") return;
        const isCorrect = opt.id === item.answerId;
        $$(".rl-quiz-option", dom.quizOptions || panel).forEach((btn) => {
            btn.disabled = true;
            if (btn.dataset.optionId === item.answerId) btn.classList.add("is-correct");
            else if (btn === clickedBtn && !isCorrect) btn.classList.add("is-wrong");
        });
        showCheckFeedback(
            isCorrect,
            isCorrect ? "✓ Chính xác!" : "✕ Chưa đúng — xem lại đoạn gốc bên dưới nhé!",
            item.explanationVi || "",
            item.segmentIds
        );
    }

    function handleClozeAnswer(item, opt, clickedBtn) {
        if (state.checkPhase !== "answering") return;
        const isCorrect = opt.vocabId === item.vocab.id;
        $$(".rl-cloze-choice", dom.clozeChoices || panel).forEach((btn) => {
            btn.disabled = true;
            if (btn.dataset.vocabId === item.vocab.id) btn.classList.add("is-correct");
            else if (btn === clickedBtn && !isCorrect) btn.classList.add("is-wrong");
        });

        const blank = dom.clozePrompt?.querySelector(".rl-cloze-blank");
        if (blank) {
            blank.textContent = item.token.text;
            blank.classList.add(isCorrect ? "is-correct" : "is-wrong");
        }
        if (dom.clozeHintBtn) dom.clozeHintBtn.disabled = true;

        const hv = item.vocab.hanViet ? ` · Hán Việt: ${item.vocab.hanViet}` : "";
        showCheckFeedback(
            isCorrect,
            isCorrect ? "✓ Chính xác!" : `✕ Đáp án đúng là «${item.token.text}».`,
            `${item.vocab.hanzi} (${item.vocab.pinyin}${hv}) — ${item.vocab.meaningVi}`,
            item.segmentIds
        );
    }

    function handleDictationSubmit() {
        if (state.checkPhase !== "answering" || state.checkMode !== "dictation") return;
        const item = state.checkPool[state.checkIndex];
        if (!item || !dom.dictInput) return;
        const val = dom.dictInput.value.trim();
        if (!val) {
            dom.dictInput.focus();
            return;
        }
        const { pct, diff } = computeLcsDiff(val, item.seg.hanzi);
        const isCorrect = pct >= 90;

        dom.dictInput.disabled = true;
        if (dom.dictSubmitBtn) dom.dictSubmitBtn.disabled = true;
        if (dom.dictPinyinHintBtn) dom.dictPinyinHintBtn.disabled = true;

        if (dom.dictDiff) {
            dom.dictDiff.replaceChildren(renderDiffFragment(diff));
            setHidden(dom.dictDiff, false);
        }

        const sp = getSegmentProgress(item.seg.id);
        if (sp.dictationBestPct === null || pct > sp.dictationBestPct) {
            sp.dictationBestPct = pct;
            saveStore();
        }

        const hintNote = state.dictPinyinShown ? " (có dùng gợi ý Pinyin)" : "";
        const msg =
            pct >= 90
                ? `✓ Xuất sắc! Khớp ${pct}%${hintNote}.`
                : pct >= 60
                    ? `Gần đúng rồi (${pct}%${hintNote}) — đối chiếu các chữ gạch chân đỏ!`
                    : `Khớp ${pct}%${hintNote} — hãy nghe lại đoạn gốc và luyện thêm nhé!`;

        showCheckFeedback(isCorrect, msg, item.seg.listeningNoteVi || "", item.segmentIds);
    }

    function advanceCheckNext() {
        if (state.checkPhase !== "resolved") return;
        if (state.isPlaying) pausePlaybackOnly();
        if (state.checkIndex + 1 < state.checkPool.length) {
            state.checkIndex += 1;
            renderCheckItem();
        } else {
            finishCheckSession();
        }
    }

    function finishCheckSession() {
        state.checkPhase = "finished";
        const total = state.checkPool.length;
        const acc = total > 0 ? Math.round((state.checkScore / total) * 100) : 100;

        if (state.currentSlug && total > 0 && !state.isCustomSubs) {
            const prog = getClipProgress(state.currentSlug);
            if (state.checkMode === "quiz") {
                prog.check.quizAttempts = (prog.check.quizAttempts || 0) + 1;
                if (prog.check.quizBestAccuracy === null || acc > prog.check.quizBestAccuracy) {
                    prog.check.quizBestAccuracy = acc;
                }
            } else if (state.checkMode === "cloze") {
                if (prog.check.clozeBestAccuracy === null || acc > prog.check.clozeBestAccuracy) {
                    prog.check.clozeBestAccuracy = acc;
                }
            } else if (state.checkMode === "dictation") {
                if (prog.check.dictationBestAccuracy === null || acc > prog.check.dictationBestAccuracy) {
                    prog.check.dictationBestAccuracy = acc;
                }
            }
            saveStore();
        }

        updateCheckStats();
        setHidden(dom.checkStage, true);
        setHidden(dom.checkSummary, false);

        dom.checkSummarySeal?.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
        if (acc >= 90) {
            dom.checkSummarySeal?.classList.add("tier-perfect");
            setText(dom.checkSummarySealHanzi, "耳聪");
            setText(dom.checkSummaryTitle, "Tai thính! Bạn nghe bắt ý & khẩu ngữ rất sắc!");
        } else if (acc >= 70) {
            dom.checkSummarySeal?.classList.add("tier-good");
            setText(dom.checkSummarySealHanzi, "渐通");
            setText(dom.checkSummaryTitle, "Dần thông! Nghe lại vài đoạn sai bên dưới để chắc tay hơn.");
        } else {
            dom.checkSummarySeal?.classList.add("tier-keep-going");
            setText(dom.checkSummarySealHanzi, "再听");
            setText(dom.checkSummaryTitle, "Nghe lại nhé — lặp từng đoạn và chú ý từ đệm khẩu ngữ!");
        }

        setText(dom.checkSummaryAccuracy, `${acc}% (${state.checkScore}/${total})`);
        setText(dom.checkSummaryReplays, `${state.checkReplays} lần`);

        if (dom.checkSummaryMissed) {
            const frag = document.createDocumentFragment();
            if (!state.checkMissed.length) {
                const p = document.createElement("p");
                p.className = "missed-perfect";
                p.textContent = "Không sai câu nào! Hãy bấm «Nghe lại cả clip không phụ đề» để tận hưởng độ tiến bộ.";
                frag.append(p);
            } else {
                for (const m of state.checkMissed) {
                    const row = document.createElement("div");
                    row.className = "rl-missed-row";
                    const text = document.createElement("span");
                    text.className = "rl-missed-text";
                    text.textContent =
                        state.checkMode === "quiz"
                            ? m.promptVi
                            : state.checkMode === "cloze"
                                ? `${m.vocab.hanzi} (${m.vocab.pinyin}) — ${m.vocab.meaningVi}`
                                : `Đoạn ${m.seg.index + 1}: ${m.seg.hanzi}`;
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "rl-jump-seg-btn";
                    btn.textContent = "▶ Nghe lại đoạn";
                    btn.addEventListener("click", () => replaySegmentRange(m.segmentIds));
                    row.append(text, btn);
                    frag.append(row);
                }
            }
            dom.checkSummaryMissed.replaceChildren(frag);
        }
    }

    /* ---------- Custom Source & Local Video/Audio + SRT/VTT (§5.3 #5) ---------- */

    function clearLocalMedia({ restoreOriginal = false } = {}) {
        if (isLocalSource()) pausePlaybackOnly();
        if (dom.localVideo) {
            dom.localVideo.removeAttribute("src");
            dom.localVideo.classList.remove("is-audio-only");
            try {
                dom.localVideo.load();
            } catch {
                // Ignore.
            }
        }
        setHidden(dom.localVideo, true);
        setHidden(dom.audioPoster, true);
        if (state.localObjectUrl) {
            URL.revokeObjectURL(state.localObjectUrl);
            state.localObjectUrl = null;
        }
        state.localFilename = "";
        if (dom.localFile) dom.localFile.value = "";
        setText(dom.localFilename, "Chưa chọn tệp");
        setHidden(dom.localClearBtn, true);

        if (restoreOriginal && state.clip) {
            restoreClipSegmentsAndSource();
        }
    }

    function restoreClipSegmentsAndSource() {
        if (!state.clip) return;
        state.sourceType = "youtube";
        state.customYoutubeId = null;
        state.isCustomSubs = false;
        setActiveSegments(state.clip.segments || []);
        setHidden(dom.ytCustomResetBtn, true);
        setText(dom.ytCustomStatus, "");
        setText(dom.subStatus, "Dùng phân đoạn có sẵn");
        if (dom.ytCustomInput) dom.ytCustomInput.value = "";
        const ids = [
            state.clip.media.youtubeId,
            ...(Array.isArray(state.clip.media.fallbackYoutubeIds) ? state.clip.media.fallbackYoutubeIds : []),
        ];
        mountOrCueYouTubeVideo(ids, { autoPlay: false, forceReload: false });
        syncTransportControls();
    }

    function setActiveSegments(segments) {
        state.activeSegments = segments;
        state.segmentById = new Map();
        state.segmentIndexById = new Map();
        segments.forEach((s, i) => {
            s.index = i;
            state.segmentById.set(s.id, s);
            state.segmentIndexById.set(s.id, i);
        });
        state.activeSegmentIndex = Math.min(state.activeSegmentIndex, Math.max(0, segments.length - 1));
        renderTimeline();
        renderSegmentList();
        renderCaptionBar();
        renderFocusCard();
        updateClipProgressIndicators();
    }

    /* ---------- Sub-View Switching ---------- */

    function setSubView(view) {
        const normalized = view === "vocab" ? "vocab" : view === "check" ? "check" : "listen";
        state.subView = normalized;
        dom.panel.dataset.rlView = normalized;

        if (normalized === "check") {
            pausePlaybackOnly();
            closeInspector({ restoreFocus: false });
        }

        const isListen = normalized === "listen";
        const isVocab = normalized === "vocab";
        const isCheck = normalized === "check";

        dom.subtabListen?.setAttribute("aria-selected", String(isListen));
        dom.subtabVocab?.setAttribute("aria-selected", String(isVocab));
        dom.subtabCheck?.setAttribute("aria-selected", String(isCheck));

        setHidden(dom.viewListen, !isListen);
        setHidden(dom.viewVocab, !isVocab);
        setHidden(dom.viewCheck, !isCheck);
        setHidden(dom.focusCard, !isListen);

        renderCaptionBar();

        if (isVocab && state.clip) {
            renderVocabGlossary();
        } else if (isCheck && state.clip && (!state.checkPool.length || state.checkPhase === "empty")) {
            startCheckSession(state.checkMode);
        }
    }

    /* ---------- Main Clip Loader & Lifecycle (§5.1 B) ---------- */

    async function loadClip(slug, { updateUrl = true, replaceUrl = false, segId = null } = {}) {
        const reqId = ++state.loadRequestId;
        pauseMedia();
        clearLocalMedia({ restoreOriginal: false });
        revokeAllRecordings();
        closeInspector({ restoreFocus: false });

        setHidden(dom.workspace, true);
        setText(dom.status, "Đang tải video luyện nghe thực chiến…");
        setHidden(dom.status, false);

        try {
            const catalog = await ensureCatalog();
            if (reqId !== state.loadRequestId) return;

            const entry =
                catalog.clips.find((c) => c.slug === slug) ||
                catalog.clips.find((c) => c.slug === state.store.lastClip) ||
                catalog.clips.find((c) => c.slug === catalog.defaultClip) ||
                catalog.clips[0];

            const clip = await fetchClipData(entry);
            if (reqId !== state.loadRequestId) return;

            state.initialized = true;
            state.currentSlug = entry.slug;
            state.clip = clip;
            state.store.lastClip = entry.slug;
            state.sourceType = "youtube";
            state.customYoutubeId = null;
            state.isCustomSubs = false;
            state.peekLevels.clear();
            state.loopSegment = false;
            state.isFirstPass = false;
            state.pausedAtBoundary = false;

            state.speakerById = new Map((clip.speakers || []).map((s) => [s.id, s]));
            state.vocabById = new Map((clip.vocab || []).map((v) => [v.id, v]));

            const prog = getClipProgress(entry.slug);
            // Auto-collapse hero on mobile if firstPassDone (§2.5)
            if (window.innerWidth <= 680 && prog.firstPassDone) {
                state.store.prefs.heroCollapsed = true;
            }
            saveStore();

            // Reset glossary & check states
            state.vocabSearch = "";
            state.vocabCat = "all";
            state.vocabHsk = "all";
            state.vocabUnmasteredOnly = false;
            if (dom.vocabSearch) dom.vocabSearch.value = "";
            if (dom.vocabHskFilter) dom.vocabHskFilter.value = "all";
            dom.vocabUnmasteredOnly?.setAttribute("aria-pressed", "false");
            state.checkPool = [];
            state.checkMode = "quiz";

            // Render DOM
            renderLibraryBar();
            renderHero(clip);
            setActiveSegments(clip.segments || []);
            populateGlossaryControls(clip);
            renderVocabGlossary();

            // Target segment from &seg= or lastSegmentId
            const targetSegId = segId || prog.lastSegmentId;
            const targetIdx = targetSegId ? state.segmentIndexById.get(targetSegId) : 0;
            state.activeSegmentIndex = Number.isInteger(targetIdx) && targetIdx >= 0 ? targetIdx : 0;
            syncActiveSegmentClasses();
            renderCaptionBar();
            renderFocusCard();
            updateTimelinePlayhead(0);

            // Unhide workspace BEFORE mounting YouTube IFrame (§5.2 #3)
            setHidden(dom.status, true);
            setHidden(dom.workspace, false);
            setSubView(state.subView);
            syncTransportControls();

            const ytIds = [
                clip.media.youtubeId,
                ...(Array.isArray(clip.media.fallbackYoutubeIds) ? clip.media.fallbackYoutubeIds : []),
            ];
            mountOrCueYouTubeVideo(ytIds, { autoPlay: false });

            getBridge()?.updateRealListenHeader?.({
                titleVi: clip.title,
                titleHanzi: clip.titleHanzi,
                titlePinyin: clip.titlePinyin,
                accentColor: clip.accentColor || entry.accentColor || "#1F6E58",
                clipSlug: entry.slug,
                updateUrl,
                replaceUrl,
            });
        } catch (err) {
            if (reqId !== state.loadRequestId) return;
            setHidden(dom.workspace, true);
            setText(
                dom.status,
                `Chưa tải được dữ liệu Nghe thực chiến (${err?.message || "lỗi kết nối"}). Hãy chạy bằng mo-web.cmd và kiểm tra thư mục datas/real-listening/.`
            );
            setHidden(dom.status, false);
        }
    }

    async function onEnter({ clipSlug, segId } = {}) {
        state.active = true;
        const requestedClip = clipSlug || getBridge()?.getRequestedClipSlug?.() || null;
        const requestedSeg = segId || getBridge()?.getRequestedSegmentId?.() || null;

        if (state.clip && (!requestedClip || requestedClip === state.currentSlug)) {
            setHidden(dom.status, true);
            setHidden(dom.workspace, false);

            if (requestedSeg && state.segmentIndexById.has(requestedSeg)) {
                selectSegment(state.segmentIndexById.get(requestedSeg), { scroll: true });
            }

            if (isYouTubeSource() && !isYouTubePlayerHealthy() && state.ytCandidateIds.length) {
                mountOrCueYouTubeVideo(state.ytCandidateIds, { autoPlay: false, forceReload: true });
            }

            getBridge()?.updateRealListenHeader?.({
                titleVi: state.clip.title,
                titleHanzi: state.clip.titleHanzi,
                titlePinyin: state.clip.titlePinyin,
                accentColor: state.clip.accentColor || "#1F6E58",
                clipSlug: state.currentSlug,
                updateUrl: true,
                replaceUrl: true,
            });
            syncTransportControls();
            updateRecorderUiForActiveSegment();
            return;
        }

        await loadClip(requestedClip, {
            updateUrl: true,
            replaceUrl: true,
            segId: requestedSeg,
        });
    }

    function pauseMedia() {
        state.playGen += 1;
        clearLoopTimer();
        stopSyncTimer();
        cancelSpeech();

        if (state.ytPlayer && state.ytReady) {
            try {
                state.ytPlayer.pauseVideo();
            } catch {
                // Ignore.
            }
        }
        if (dom.localVideo && !dom.localVideo.paused) {
            try {
                dom.localVideo.pause();
            } catch {
                // Ignore.
            }
        }
        if (dom.recAudio && !dom.recAudio.paused) {
            try {
                dom.recAudio.pause();
            } catch {
                // Ignore.
            }
        }
        stopRecording({ discard: true });
        state.isPlaying = false;
        state.isPaused = false;
        syncTransportControls();
        syncActiveSegmentClasses();
    }

    function onLeave() {
        state.active = false;
        pauseMedia();
        closeInspector({ restoreFocus: false });
    }

    /* ---------- Event Wiring ---------- */

    // Hero controls
    dom.heroCollapseBtn?.addEventListener("click", () => {
        state.store.prefs.heroCollapsed = !state.store.prefs.heroCollapsed;
        saveStore();
        syncHeroCollapseUi();
    });

    dom.firstPassBtn?.addEventListener("click", () => startFirstPassBlind());

    dom.stagePinBtn?.addEventListener("click", () => {
        state.store.prefs.stagePinned = !state.store.prefs.stagePinned;
        saveStore();
        syncTransportControls();
    });

    // Sub-view tabs
    dom.subtabListen?.addEventListener("click", () => setSubView("listen"));
    dom.subtabVocab?.addEventListener("click", () => setSubView("vocab"));
    dom.subtabCheck?.addEventListener("click", () => setSubView("check"));

    // Transport buttons
    dom.playBtn?.addEventListener("click", () => {
        if (state.isPlaying) pausePlaybackOnly();
        else playContinuousFromCurrent();
    });

    dom.segPlayBtn?.addEventListener("click", () => {
        playSegmentAt(state.activeSegmentIndex, { bounded: true });
    });

    dom.prevSegBtn?.addEventListener("click", () => {
        const prev = Math.max(0, state.activeSegmentIndex - 1);
        if (state.isPlaying) playSegmentAt(prev, { bounded: state.playMode === "segment" });
        else selectSegment(prev, { scroll: true });
    });

    dom.nextSegBtn?.addEventListener("click", () => {
        const next = Math.min(state.activeSegments.length - 1, state.activeSegmentIndex + 1);
        if (state.isPlaying) playSegmentAt(next, { bounded: state.playMode === "segment" });
        else selectSegment(next, { scroll: true });
    });

    dom.back3Btn?.addEventListener("click", () => {
        const target = Math.max(0, getCurrentMediaTime() - 3);
        seekActiveMedia(target, { autoPlay: state.isPlaying });
    });

    dom.loopSegBtn?.addEventListener("click", () => {
        state.loopSegment = !state.loopSegment;
        syncTransportControls();
        syncActiveSegmentClasses();
    });

    dom.speedBtns.forEach((btn) => {
        btn.addEventListener("click", () => setPlaybackRate(btn.dataset.rate));
    });

    dom.autopauseBtn?.addEventListener("click", () => {
        state.store.prefs.autoPause = !state.store.prefs.autoPause;
        saveStore();
        syncTransportControls();
    });

    dom.autoscrollBtn?.addEventListener("click", () => {
        state.store.prefs.autoScroll = !state.store.prefs.autoScroll;
        saveStore();
        syncTransportControls();
    });

    dom.ttsSegBtn?.addEventListener("click", () => {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (seg) speakStandardSlow(seg.hanzi, dom.ttsSegBtn, 0.8);
    });

    // Offset strip (§5.3 #2, clamped -15..+15s)
    function adjustOffset(delta, reset = false) {
        if (!state.currentSlug) return;
        const prog = getClipProgress(state.currentSlug);
        prog.syncOffsetSec = reset
            ? 0
            : Math.max(-15, Math.min(15, Math.round((prog.syncOffsetSec + delta) * 10) / 10));
        saveStore();
        syncTransportControls();
    }
    dom.offsetDecBtn?.addEventListener("click", () => adjustOffset(-0.5));
    dom.offsetIncBtn?.addEventListener("click", () => adjustOffset(0.5));
    dom.offsetResetBtn?.addEventListener("click", () => adjustOffset(0, true));

    // YouTube error retry
    dom.ytRetryBtn?.addEventListener("click", () => {
        if (state.ytCandidateIds.length) {
            mountOrCueYouTubeVideo(state.ytCandidateIds, { autoPlay: false, forceReload: true });
        }
    });

    // Custom YouTube URL & local media/subtitles
    function loadCustomYoutube() {
        const id = parseYouTubeVideoId(dom.ytCustomInput?.value || "");
        if (!id) {
            setText(dom.ytCustomStatus, "Link/ID chưa hợp lệ (cần dạng youtube.com/watch?v=..., youtu.be/... hoặc mã 11 ký tự).");
            return;
        }
        clearLocalMedia({ restoreOriginal: false });
        state.sourceType = "custom-youtube";
        state.customYoutubeId = id;
        setHidden(dom.ytCustomResetBtn, false);
        setText(dom.ytCustomStatus, `✓ Đã nạp video tùy chọn (ID: ${id})`);
        mountOrCueYouTubeVideo([id], { autoPlay: true, forceReload: true });
        syncTransportControls();
    }
    dom.ytCustomLoadBtn?.addEventListener("click", loadCustomYoutube);
    dom.ytCustomInput?.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") {
            ev.preventDefault();
            loadCustomYoutube();
        }
    });
    dom.ytCustomResetBtn?.addEventListener("click", () => restoreClipSegmentsAndSource());

    dom.localFile?.addEventListener("change", () => {
        const file = dom.localFile.files?.[0];
        if (!file || !dom.localVideo) return;
        pausePlaybackOnly();
        clearLocalMedia({ restoreOriginal: false });

        const isAudio =
            (file.type && file.type.startsWith("audio/")) ||
            /\.(mp3|m4a|wav|ogg)$/i.test(file.name);
        state.localObjectUrl = URL.createObjectURL(file);
        state.localFilename = file.name;
        state.sourceType = isAudio ? "local-audio" : "local-video";

        const ytEl = document.getElementById("rl-yt-player");
        if (ytEl) ytEl.hidden = true;
        setHidden(dom.ytLoading, true);
        setHidden(dom.ytError, true);

        dom.localVideo.src = state.localObjectUrl;
        dom.localVideo.playbackRate = state.store.prefs.rate;
        dom.localVideo.classList.toggle("is-audio-only", isAudio);
        setHidden(dom.localVideo, false);
        setHidden(dom.audioPoster, !isAudio);
        dom.localVideo.load();

        setText(dom.localFilename, file.name);
        setHidden(dom.localClearBtn, false);
        setText(dom.liveText, `Đã nạp tệp cục bộ: ${file.name} — bấm Phát clip!`);
        syncTransportControls();
    });

    dom.localClearBtn?.addEventListener("click", () => clearLocalMedia({ restoreOriginal: true }));

    dom.localVideo?.addEventListener("loadedmetadata", () => {
        if (!isLocalSource()) return;
        renderTimeline();
        updateTimelinePlayhead(0);
    });
    dom.localVideo?.addEventListener("play", () => {
        if (!isLocalSource()) return;
        getBridge()?.pauseOtherMedia?.("real-listen");
        cancelSpeech();
        state.isPlaying = true;
        state.isPaused = false;
        state.pausedAtBoundary = false;
        startSyncTimer();
        syncTransportControls();
        syncActiveSegmentClasses();
    });
    dom.localVideo?.addEventListener("pause", () => {
        if (!isLocalSource()) return;
        stopSyncTimer();
        state.isPlaying = false;
        state.isPaused = !dom.localVideo.ended;
        syncTransportControls();
        syncActiveSegmentClasses();
    });
    dom.localVideo?.addEventListener("ended", () => {
        if (isLocalSource()) handleMediaEnded();
    });

    dom.subFile?.addEventListener("change", async () => {
        const file = dom.subFile.files?.[0];
        if (!file) return;
        try {
            const parsed = parseSrtOrVtt(await file.text());
            if (!parsed.length) {
                setText(dom.subStatus, `Không tìm thấy mốc thời gian SRT/VTT hợp lệ trong "${file.name}".`);
                return;
            }
            state.isCustomSubs = true;
            setActiveSegments(parsed);
            setText(dom.subStatus, `Đã nạp ${parsed.length} dòng phụ đề từ "${file.name}"`);
        } catch {
            setText(dom.subStatus, "Không đọc được tệp phụ đề này.");
        } finally {
            dom.subFile.value = "";
        }
    });

    // Reveal radiogroup + roving arrows (§4.2 D)
    dom.revealBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => setGlobalReveal(btn.dataset.reveal));
        btn.addEventListener("keydown", (ev) => {
            if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
            ev.preventDefault();
            ev.stopPropagation();
            const dir = ev.key === "ArrowRight" ? 1 : -1;
            const nextBtn = dom.revealBtns[(idx + dir + dom.revealBtns.length) % dom.revealBtns.length];
            if (nextBtn) {
                nextBtn.focus();
                setGlobalReveal(nextBtn.dataset.reveal);
            }
        });
    });

    dom.notesToggle?.addEventListener("click", () => {
        state.store.prefs.showNotes = !state.store.prefs.showNotes;
        saveStore();
        syncSegmentVisibility();
    });

    dom.resetPeeksBtn?.addEventListener("click", () => {
        state.peekLevels.clear();
        syncSegmentVisibility();
        renderCaptionBar();
        renderFocusCard();
    });

    // Focus Card (4-step loop + mini dictation + mastery)
    dom.loopStepBtns.forEach((btn) => {
        btn.addEventListener("click", () => setActiveSegmentStep(Number(btn.dataset.step)));
    });
    dom.loopActionBtn?.addEventListener("click", () => runFocusStepAction());
    dom.loopNextBtn?.addEventListener("click", () => {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;
        const curStep = getSegmentProgress(seg.id).step || 1;
        setActiveSegmentStep(Math.min(4, curStep + 1));
    });
    dom.loopSkipBtn?.addEventListener("click", () => setActiveSegmentStep(4));

    dom.ratingBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const seg = state.activeSegments[state.activeSegmentIndex];
            if (!seg) return;
            const sp = getSegmentProgress(seg.id);
            sp.rating = Number(btn.dataset.rating);
            if (sp.status === "new") sp.status = "learning";
            saveStore();
            syncSegmentStatusUi(seg.id);
            renderFocusCard();
        });
    });

    dom.peekBtn?.addEventListener("click", () => {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (seg) advancePeekForSegment(seg.id);
    });

    dom.segMasteredBtn?.addEventListener("click", () => {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;
        const sp = getSegmentProgress(seg.id);
        const nowMastered = sp.status !== "mastered";
        sp.status = nowMastered ? "mastered" : "learning";
        saveStore();
        syncSegmentStatusUi(seg.id);
        renderFocusCard();

        if (nowMastered && state.store.prefs.autoAdvance && state.activeSegmentIndex + 1 < state.activeSegments.length) {
            const nextIdx = state.activeSegmentIndex + 1;
            const nextSeg = state.activeSegments[nextIdx];
            if (nextSeg) {
                const nextSp = getSegmentProgress(nextSeg.id);
                if (nextSp.status === "new") nextSp.step = 1;
                saveStore();
            }
            selectSegment(nextIdx, { scroll: true });
        }
    });

    // Focus mini dictation (IME-safe)
    dom.focusDictInput?.addEventListener("compositionstart", () => {
        state.focusDictIsComposing = true;
    });
    dom.focusDictInput?.addEventListener("compositionend", () => {
        state.focusDictIsComposing = false;
        state.focusDictLastCompEndAt = performance.now();
    });
    dom.focusDictInput?.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter") return;
        if (ev.isComposing || state.focusDictIsComposing || ev.keyCode === 229 || performance.now() - state.focusDictLastCompEndAt < 120) {
            return;
        }
        ev.preventDefault();
        checkFocusMiniDictation();
    });
    dom.focusDictCheckBtn?.addEventListener("click", () => checkFocusMiniDictation());

    // Shadowing recorder events
    dom.shadowModeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            state.store.prefs.shadowMode = btn.dataset.shadowMode === "along" ? "along" : "after";
            saveStore();
            updateRecorderUiForActiveSegment();
        });
    });
    dom.recToggleBtn?.addEventListener("click", () => {
        if (state.isRecording) stopRecording({ discard: false });
        else startRecording();
    });
    dom.recPlayBtn?.addEventListener("click", () => {
        pausePlaybackOnly();
        playCurrentSegRecording();
    });
    dom.recCompareBtn?.addEventListener("click", () => compareOriginalThenUser());
    dom.recClearBtn?.addEventListener("click", () => {
        const seg = state.activeSegments[state.activeSegmentIndex];
        if (!seg) return;
        const old = state.recUrlBySegId.get(seg.id);
        if (old) URL.revokeObjectURL(old);
        state.recUrlBySegId.delete(seg.id);
        setText(dom.recStatus, "Đã xóa bản thu của đoạn này.");
        updateRecorderUiForActiveSegment();
    });

    // Inspector events
    dom.inspectorCloseBtn?.addEventListener("click", () => closeInspector());
    dom.inspectorBackdrop?.addEventListener("click", () => closeInspector());
    dom.inspMasteredBtn?.addEventListener("click", () => {
        if (state.selectedVocabId) toggleVocabMastered(state.selectedVocabId);
    });
    dom.inspSpeakBtn?.addEventListener("click", () => {
        const v = state.vocabById.get(state.selectedVocabId);
        if (v) speakStandardSlow(v.hanzi, dom.inspSpeakBtn, 0.8);
    });
    dom.inspExSpeakBtn?.addEventListener("click", () => {
        const v = state.vocabById.get(state.selectedVocabId);
        if (v?.example?.hanzi) speakStandardSlow(v.example.hanzi, dom.inspExSpeakBtn, 0.85);
    });

    // Glossary filter events
    dom.vocabSearch?.addEventListener("input", () => {
        state.vocabSearch = dom.vocabSearch.value || "";
        renderVocabGlossary();
    });
    dom.vocabSegmentFilter?.addEventListener("change", () => {
        state.vocabSegFilter = dom.vocabSegmentFilter.value || "all";
        renderVocabGlossary();
    });
    dom.vocabHskFilter?.addEventListener("change", () => {
        state.vocabHsk = dom.vocabHskFilter.value || "all";
        renderVocabGlossary();
    });
    dom.vocabUnmasteredOnly?.addEventListener("click", () => {
        state.vocabUnmasteredOnly = !state.vocabUnmasteredOnly;
        dom.vocabUnmasteredOnly.setAttribute("aria-pressed", String(state.vocabUnmasteredOnly));
        renderVocabGlossary();
    });

    // Check (Sub-view 3) events
    dom.checkModeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            const m = btn.dataset.checkMode;
            if (m && m !== state.checkMode) startCheckSession(m);
        });
    });
    dom.checkRestartBtn?.addEventListener("click", () => startCheckSession(state.checkMode));
    dom.checkReplayBtn?.addEventListener("click", () => {
        const item = state.checkPool[state.checkIndex];
        if (!item?.segmentIds?.length) return;
        state.checkReplays += 1;
        replaySegmentRange(item.segmentIds);
    });

    dom.clozeHintBtn?.addEventListener("click", () => {
        if (state.checkPhase !== "answering" || state.checkMode !== "cloze" || state.clozeHintsUsed >= 2) return;
        const item = state.checkPool[state.checkIndex];
        if (!item) return;
        state.clozeHintsUsed += 1;
        setButtonText(dom.clozeHintBtn, `Gợi ý (${state.clozeHintsUsed}/2)`);
        dom.clozeHintBtn.disabled = state.clozeHintsUsed >= 2;

        const frag = document.createDocumentFragment();
        const p1 = document.createElement("span");
        p1.className = "ask-hint-pill";
        const t1 = document.createElement("span");
        t1.className = "ask-hint-tag";
        t1.textContent = "Hán Việt";
        const v1 = document.createElement("strong");
        v1.textContent = `${item.vocab.hanViet || "—"} · ${CATEGORY_LABELS[item.vocab.category] || "Từ vựng"}`;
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
            v2.textContent = item.vocab.pinyin;
            p2.append(t2, v2);
            frag.append(p2);
        }
        dom.clozeHints?.replaceChildren(frag);
        setHidden(dom.clozeHints, false);
    });

    dom.dictPinyinHintBtn?.addEventListener("click", () => {
        state.dictPinyinShown = true;
        setHidden(dom.dictPinyinHint, false);
        if (dom.dictPinyinHintBtn) dom.dictPinyinHintBtn.disabled = true;
    });
    dom.dictInput?.addEventListener("compositionstart", () => {
        state.checkIsComposing = true;
    });
    dom.dictInput?.addEventListener("compositionend", () => {
        state.checkIsComposing = false;
        state.checkLastCompEndAt = performance.now();
    });
    dom.dictInput?.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter" || ev.shiftKey) return;
        if (ev.isComposing || state.checkIsComposing || ev.keyCode === 229 || performance.now() - state.checkLastCompEndAt < 120) {
            return;
        }
        ev.preventDefault();
        if (state.checkPhase === "answering") handleDictationSubmit();
        else if (state.checkPhase === "resolved") advanceCheckNext();
    });
    dom.dictSubmitBtn?.addEventListener("click", () => handleDictationSubmit());
    dom.checkNextBtn?.addEventListener("click", () => advanceCheckNext());

    dom.checkSummaryRetryBtn?.addEventListener("click", () => startCheckSession(state.checkMode));
    dom.checkSummaryReplayBtn?.addEventListener("click", () => startFirstPassBlind());
    dom.checkSummaryBackBtn?.addEventListener("click", () => setSubView("listen"));

    // Keyboard Shortcuts (§2.8)
    document.addEventListener("keydown", (ev) => {
        if (!state.active) return;
        if (ev.key === "Escape" && state.inspectorOpen) {
            ev.preventDefault();
            closeInspector();
            return;
        }
        if (document.body.classList.contains("modal-open")) return;
        const target = ev.target;
        if (
            target instanceof HTMLElement &&
            (target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.tagName === "SELECT" ||
                target.isContentEditable)
        ) {
            return;
        }
        if (ev.ctrlKey || ev.metaKey || ev.altKey) return;

        if (ev.key === " ") {
            ev.preventDefault();
            if (state.isPlaying) pausePlaybackOnly();
            else playContinuousFromCurrent();
        } else if (ev.key === "ArrowLeft" && state.subView === "listen") {
            ev.preventDefault();
            const prev = Math.max(0, state.activeSegmentIndex - 1);
            if (state.isPlaying) playSegmentAt(prev, { bounded: state.playMode === "segment" });
            else selectSegment(prev, { scroll: true });
        } else if (ev.key === "ArrowRight" && state.subView === "listen") {
            ev.preventDefault();
            const next = Math.min(state.activeSegments.length - 1, state.activeSegmentIndex + 1);
            if (state.isPlaying) playSegmentAt(next, { bounded: state.playMode === "segment" });
            else selectSegment(next, { scroll: true });
        } else if (ev.key === "r" || ev.key === "R") {
            ev.preventDefault();
            state.loopSegment = !state.loopSegment;
            syncTransportControls();
            syncActiveSegmentClasses();
        } else if (ev.key === "b" || ev.key === "B") {
            ev.preventDefault();
            seekActiveMedia(Math.max(0, getCurrentMediaTime() - 3), { autoPlay: state.isPlaying });
        } else if ((ev.key === "h" || ev.key === "H") && state.subView === "listen") {
            ev.preventDefault();
            const seg = state.activeSegments[state.activeSegmentIndex];
            if (seg) advancePeekForSegment(seg.id);
        } else if (["1", "2", "3", "4"].includes(ev.key) && state.subView === "listen") {
            ev.preventDefault();
            setGlobalReveal(REVEAL_ORDER[Number(ev.key) - 1]);
        }
    });

    /* ---------- Public Bridge API (§5.1 B) ---------- */

    window.GocTiengTrungRealListen = {
        onEnter,
        onLeave,
        pauseMedia,
        loadClip,
        getState() {
            let ytPlayerState = null;
            if (state.ytPlayer && state.ytReady) {
                try {
                    ytPlayerState = state.ytPlayer.getPlayerState();
                } catch {
                    // Ignore.
                }
            }
            const seg = state.activeSegments[state.activeSegmentIndex];
            const prog = getClipProgress(state.currentSlug);
            const masteredSegmentCount = state.activeSegments.filter(
                (s) => prog.segments[s.id]?.status === "mastered"
            ).length;
            return {
                initialized: state.initialized,
                active: state.active,
                clipSlug: state.currentSlug,
                activeSegmentIndex: state.activeSegmentIndex,
                activeSegmentId: seg?.id || null,
                revealLevel: state.store.prefs.revealLevel,
                subView: state.subView,
                sourceType: state.sourceType,
                isPlaying: state.isPlaying,
                ytReady: state.ytReady,
                ytHasError: state.ytHasError,
                ytCurrentVideoId: state.ytCurrentVideoId,
                ytPlayerState,
                durationSec: getMediaDurationSec(),
                currentTime: getCurrentMediaTime(),
                loopSegment: state.loopSegment,
                autoPause: state.store.prefs.autoPause,
                rate: state.store.prefs.rate,
                masteredSegmentCount,
                masteredVocabCount: prog.masteredVocabIds.length,
                segmentCount: state.activeSegments.length,
                vocabCount: state.clip?.vocab?.length || 0,
                quizCount: state.clip?.quiz?.length || 0,
            };
        },
    };

    // Initial recorder fallback & lightweight catalog prefetch for tab badge (§5.3 #1)
    if (!state.recorderSupported) {
        setText(
            dom.recStatus,
            "Trình duyệt này chưa hỗ trợ thu âm. Bạn vẫn có thể nhại theo video và dùng 🔊 để so phát âm."
        );
    }

    if (location.protocol !== "file:") {
        if (getBridge()?.isRealListenMode?.()) {
            onEnter();
        } else {
            ensureCatalog().catch(() => {});
        }
    }
})();
