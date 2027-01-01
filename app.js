const CATALOG_URL = "datas/index.json";
const LEGACY_DATA_URL = "data/data.json";
const STORAGE_KEY = "gocTiengTrung.progress.v1";
const SVG_NS = "http://www.w3.org/2000/svg";
const QUIZ_VISIBLE_PAIRS = 5;
const ALLOWED_LISTEN_RATES = [0.5, 0.75, 1];

const TOPIC_PIGMENTS = {
    "goc-hoc-tap": "#1E4E68",
    "room": "#8C5332",
    "phong-khach": "#7A4E6D",
    "nha-bep": "#C73E2B",
    "phong-tam": "#3D5A80",
    "quan-tra-sua": "#B86D29",
    "nha-hang": "#B5432A",
    "sieu-thi": "#2B6B7A",
    "cua-hang-quan-ao": "#A64B63",
    "cong-vien": "#1F6E58",
    "duong-pho": "#9E4738",
    "van-phong": "#4B5D52",
    "benh-vien": "#2C7873",
    "san-bay": "#36558F",
};

const FALLBACK_PIGMENTS = [
    "#1E4E68",
    "#C73E2B",
    "#1F6E58",
    "#B86D29",
    "#8C5332",
    "#2B6B7A",
    "#3D5A80",
    "#9E4738",
    "#7A4E6D",
    "#A64B63",
    "#B5432A",
    "#2C7873",
    "#36558F",
    "#4B5D52",
];

const HANZI_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

const dom = {
    overallProgressPill: document.querySelector("#overall-progress-pill"),
    overallProgressText: document.querySelector("#overall-progress-text"),
    lessonMenuSection: document.querySelector("#lesson-menu-section"),
    lessonMenu: document.querySelector("#lesson-menu"),
    lessonMenuSummary: document.querySelector("#lesson-menu-summary"),
    ribbonPrevBtn: document.querySelector("#ribbon-prev-btn"),
    ribbonNextBtn: document.querySelector("#ribbon-next-btn"),
    openHandbookBtn: document.querySelector("#open-handbook-btn"),
    openHandbookLabel: document.querySelector("#open-handbook-label"),
    handbookCountBadge: document.querySelector("#handbook-count-badge"),
    topicIndexSeal: document.querySelector("#topic-index-seal"),
    modeEyebrow: document.querySelector("#mode-eyebrow"),
    roomTitle: document.querySelector("#room-title"),
    roomTitleReading: document.querySelector("#room-title-reading"),
    roomTitleHanzi: document.querySelector("#room-title-hanzi"),
    roomTitlePinyin: document.querySelector("#room-title-pinyin"),
    introText: document.querySelector("#intro-text"),
    modeSwitcher: document.querySelector("#mode-switcher"),
    tabLearn: document.querySelector("#tab-learn"),
    tabListen: document.querySelector("#tab-listen"),
    listenTabBadge: document.querySelector("#listen-tab-badge"),
    tabQuiz: document.querySelector("#tab-quiz"),
    quizTabCount: document.querySelector("#quiz-tab-count"),
    tabAsk: document.querySelector("#tab-ask"),
    askTabBadge: document.querySelector("#ask-tab-badge"),
    tabSing: document.querySelector("#tab-sing"),
    singTabBadge: document.querySelector("#sing-tab-badge"),
    singPanel: document.querySelector("#sing-panel"),
    tabRealListen: document.querySelector("#tab-real-listen"),
    realListenTabBadge: document.querySelector("#real-listen-tab-badge"),
    realListenPanel: document.querySelector("#real-listen-panel"),
    status: document.querySelector("#load-status"),
    fileFallback: document.querySelector("#file-fallback"),
    fileInput: document.querySelector("#room-file"),

    // Mode 1: Learn
    lessonPanel: document.querySelector("#lesson"),
    scene: document.querySelector("#room-scene"),
    roomScroll: document.querySelector("#room-scroll"),
    roomCaption: document.querySelector("#room-caption-text"),
    hintUnvisitedBtn: document.querySelector("#hint-unvisited-btn"),
    toggleWordlistBtn: document.querySelector("#toggle-wordlist-btn"),
    toggleWordlistLabel: document.querySelector("#toggle-wordlist-label"),
    vocabDrawer: document.querySelector("#vocab-drawer"),
    vocabGrid: document.querySelector("#vocab-grid"),
    wordCardWatermark: document.querySelector("#word-card-watermark"),
    prevWordBtn: document.querySelector("#prev-word-btn"),
    nextWordBtn: document.querySelector("#next-word-btn"),
    wordIndexPill: document.querySelector("#word-index-pill"),
    wordImage: document.querySelector("#word-image"),
    speakWordBtn: document.querySelector("#speak-word-btn"),
    wordHanzi: document.querySelector("#word-hanzi"),
    wordQuantifier: document.querySelector("#word-quantifier"),
    wordNoun: document.querySelector("#word-noun"),
    wordPinyin: document.querySelector("#word-pinyin"),
    wordMeaning: document.querySelector("#word-meaning"),
    wordBaseRow: document.querySelector("#word-base-row"),
    wordBaseHanzi: document.querySelector("#word-base-hanzi"),
    wordBasePinyin: document.querySelector("#word-base-pinyin"),
    wordBaseMeaning: document.querySelector("#word-base-meaning"),
    wordProgress: document.querySelector("#word-progress"),
    progressCount: document.querySelector("#progress-count"),
    startQuizCta: document.querySelector("#start-quiz-cta"),

    // Mode 2: Listen
    listenPanel: document.querySelector("#listen-panel"),
    listenStatus: document.querySelector("#listen-status"),
    listenWorkspace: document.querySelector("#listen-workspace"),
    listenLevelTag: document.querySelector("#listen-level-tag"),
    listenDoneBadge: document.querySelector("#listen-done-badge"),
    listenStoryTitle: document.querySelector("#listen-story-title"),
    listenStoryReading: document.querySelector("#listen-story-reading"),
    listenStoryHanzi: document.querySelector("#listen-story-hanzi"),
    listenStoryPinyin: document.querySelector("#listen-story-pinyin"),
    listenContextVi: document.querySelector("#listen-context-vi"),
    listenSceneCard: document.querySelector(".listen-scene-card"),
    listenFocusCounter: document.querySelector("#listen-focus-counter"),
    listenScene: document.querySelector("#listen-scene"),
    listenFocusTray: document.querySelector("#listen-focus-tray"),
    listenSoundwave: document.querySelector("#listen-soundwave"),
    listenLiveText: document.querySelector("#listen-live-text"),
    listenSpeedBtns: Array.from(document.querySelectorAll(".speed-btn")),
    listenPrevBtn: document.querySelector("#listen-prev-btn"),
    listenPlayAllBtn: document.querySelector("#listen-play-all-btn"),
    listenPlayAllLabel: document.querySelector("#listen-play-all-label"),
    listenStopBtn: document.querySelector("#listen-stop-btn"),
    listenNextBtn: document.querySelector("#listen-next-btn"),
    listenLoopBtn: document.querySelector("#listen-loop-btn"),
    listenProgress: document.querySelector("#listen-progress"),
    listenHeardCount: document.querySelector("#listen-heard-count"),
    listenNoSpeech: document.querySelector("#listen-no-speech"),
    listenSentenceCountPill: document.querySelector("#listen-sentence-count-pill"),
    listenToggleHanziBtn: document.querySelector("#listen-toggle-hanzi"),
    listenTogglePinyinBtn: document.querySelector("#listen-toggle-pinyin"),
    listenToggleMeaningBtn: document.querySelector("#listen-toggle-meaning"),
    listenBlindBtn: document.querySelector("#listen-blind-btn"),
    listenBlindLabel: document.querySelector("#listen-blind-label"),
    listenSentences: document.querySelector("#listen-sentences"),
    listenToQuizCta: document.querySelector("#listen-to-quiz-cta"),

    // Mode 3: Quiz
    quizPanel: document.querySelector("#quiz-panel"),
    quizFormatWordBtn: document.querySelector("#quiz-format-word"),
    quizFormatPhraseBtn: document.querySelector("#quiz-format-phrase"),
    quizTogglePinyinBtn: document.querySelector("#quiz-toggle-pinyin"),
    quizTogglePinyinLabel: document.querySelector("#quiz-toggle-pinyin-label"),
    quizToggleAudioBtn: document.querySelector("#quiz-toggle-audio"),
    quizToggleAudioLabel: document.querySelector("#quiz-toggle-audio-label"),
    quizReviewBadge: document.querySelector("#quiz-review-badge"),
    quizRestartBtn: document.querySelector("#quiz-restart-btn"),
    quizProgressText: document.querySelector("#quiz-progress-text"),
    quizQueueText: document.querySelector("#quiz-queue-text"),
    quizProgress: document.querySelector("#quiz-progress"),
    quizStreakPill: document.querySelector("#quiz-streak-pill"),
    quizStreak: document.querySelector("#quiz-streak"),
    quizAccuracy: document.querySelector("#quiz-accuracy"),
    quizMistakes: document.querySelector("#quiz-mistakes"),
    quizTimer: document.querySelector("#quiz-timer"),
    quizFeedback: document.querySelector("#quiz-feedback"),
    quizBoard: document.querySelector("#quiz-board"),
    quizColZhLabel: document.querySelector("#quiz-col-zh-label"),
    quizColLeft: document.querySelector("#quiz-col-left"),
    quizColRight: document.querySelector("#quiz-col-right"),
    quizSummary: document.querySelector("#quiz-summary"),
    summarySeal: document.querySelector("#summary-seal"),
    summarySealHanzi: document.querySelector("#summary-seal-hanzi"),
    summaryRankLabel: document.querySelector("#summary-rank-label"),
    summaryTitle: document.querySelector("#summary-title"),
    summarySubtitle: document.querySelector("#summary-subtitle"),
    summaryAccuracy: document.querySelector("#summary-accuracy"),
    summaryAccuracyDetail: document.querySelector("#summary-accuracy-detail"),
    summaryStreak: document.querySelector("#summary-streak"),
    summaryStreakDetail: document.querySelector("#summary-streak-detail"),
    summaryTime: document.querySelector("#summary-time"),
    summaryTimeDetail: document.querySelector("#summary-time-detail"),
    summaryBest: document.querySelector("#summary-best"),
    summaryBestDetail: document.querySelector("#summary-best-detail"),
    summaryMissedTitle: document.querySelector("#summary-missed-title"),
    summaryMissedCount: document.querySelector("#summary-missed-count"),
    summaryMissedList: document.querySelector("#summary-missed-list"),
    summaryReviewMissedBtn: document.querySelector("#summary-review-missed-btn"),
    summaryReplayBtn: document.querySelector("#summary-replay-btn"),
    summaryBackLearnBtn: document.querySelector("#summary-back-learn-btn"),
    summaryNextLessonBtn: document.querySelector("#summary-next-lesson-btn"),
    summaryNextLessonLabel: document.querySelector("#summary-next-lesson-label"),

    // Mode 4: Q&A Hanzi Input (这是什么？)
    askPanel: document.querySelector("#ask-panel"),
    askFormatWordBtn: document.querySelector("#ask-format-word"),
    askFormatPhraseBtn: document.querySelector("#ask-format-phrase"),
    askToggleBankBtn: document.querySelector("#ask-toggle-bank"),
    askToggleBankLabel: document.querySelector("#ask-toggle-bank-label"),
    askToggleAudioBtn: document.querySelector("#ask-toggle-audio"),
    askToggleAudioLabel: document.querySelector("#ask-toggle-audio-label"),
    askReviewBadge: document.querySelector("#ask-review-badge"),
    askRestartBtn: document.querySelector("#ask-restart-btn"),
    askProgressText: document.querySelector("#ask-progress-text"),
    askRemainingText: document.querySelector("#ask-remaining-text"),
    askProgress: document.querySelector("#ask-progress"),
    askStreakPill: document.querySelector("#ask-streak-pill"),
    askStreak: document.querySelector("#ask-streak"),
    askCleanCount: document.querySelector("#ask-clean-count"),
    askAccuracy: document.querySelector("#ask-accuracy"),
    askStage: document.querySelector("#ask-stage"),
    askTopicChip: document.querySelector("#ask-topic-chip"),
    askToggleSceneBtn: document.querySelector("#ask-toggle-scene-btn"),
    askToggleSceneLabel: document.querySelector("#ask-toggle-scene-label"),
    askObjectStage: document.querySelector("#ask-object-stage"),
    askItemImage: document.querySelector("#ask-item-image"),
    askContextSceneWrap: document.querySelector("#ask-context-scene-wrap"),
    askContextScene: document.querySelector("#ask-context-scene"),
    askLengthPill: document.querySelector("#ask-length-pill"),
    askSpeakQuestionBtn: document.querySelector("#ask-speak-question-btn"),
    askHintsArea: document.querySelector("#ask-hints-area"),
    askAnswerCard: document.querySelector("#ask-answer-card"),
    askInput: document.querySelector("#ask-input"),
    askSubmitBtn: document.querySelector("#ask-submit-btn"),
    askSubmitLabel: document.querySelector("#ask-submit-label"),
    askHintBtn: document.querySelector("#ask-hint-btn"),
    askHintLabel: document.querySelector("#ask-hint-label"),
    askRevealBtn: document.querySelector("#ask-reveal-btn"),
    askCharBank: document.querySelector("#ask-char-bank"),
    askBankBackspaceBtn: document.querySelector("#ask-bank-backspace-btn"),
    askBankClearBtn: document.querySelector("#ask-bank-clear-btn"),
    askBankTiles: document.querySelector("#ask-bank-tiles"),
    askFeedbackBox: document.querySelector("#ask-feedback-box"),
    askFeedbackMessage: document.querySelector("#ask-feedback-message"),
    askSpeakAnswerBtn: document.querySelector("#ask-speak-answer-btn"),
    askDiffRow: document.querySelector("#ask-diff-row"),
    askModelAnswer: document.querySelector("#ask-model-answer"),
    askModelZh: document.querySelector("#ask-model-zh"),
    askModelPy: document.querySelector("#ask-model-py"),
    askModelVi: document.querySelector("#ask-model-vi"),
    askSummary: document.querySelector("#ask-summary"),
    askSummarySeal: document.querySelector("#ask-summary-seal"),
    askSummarySealHanzi: document.querySelector("#ask-summary-seal-hanzi"),
    askSummaryRankLabel: document.querySelector("#ask-summary-rank-label"),
    askSummaryTitle: document.querySelector("#ask-summary-title"),
    askSummarySubtitle: document.querySelector("#ask-summary-subtitle"),
    askSummaryAccuracy: document.querySelector("#ask-summary-accuracy"),
    askSummaryAccuracyDetail: document.querySelector("#ask-summary-accuracy-detail"),
    askSummaryStreak: document.querySelector("#ask-summary-streak"),
    askSummaryStreakDetail: document.querySelector("#ask-summary-streak-detail"),
    askSummaryClean: document.querySelector("#ask-summary-clean"),
    askSummaryCleanDetail: document.querySelector("#ask-summary-clean-detail"),
    askSummaryBest: document.querySelector("#ask-summary-best"),
    askSummaryBestDetail: document.querySelector("#ask-summary-best-detail"),
    askSummaryMissedTitle: document.querySelector("#ask-summary-missed-title"),
    askSummaryMissedCount: document.querySelector("#ask-summary-missed-count"),
    askSummaryMissedList: document.querySelector("#ask-summary-missed-list"),
    askSummaryReviewBtn: document.querySelector("#ask-summary-review-btn"),
    askSummaryReplayBtn: document.querySelector("#ask-summary-replay-btn"),
    askSummaryBackLearnBtn: document.querySelector("#ask-summary-back-learn-btn"),
    askSummaryNextLessonBtn: document.querySelector("#ask-summary-next-lesson-btn"),
    askSummaryNextLessonLabel: document.querySelector("#ask-summary-next-lesson-label"),

    // Topic Handbook Modal
    topicsModal: document.querySelector("#topics-modal"),
    handbookBackdrop: document.querySelector("#handbook-backdrop"),
    closeHandbookBtn: document.querySelector("#close-handbook-btn"),
    handbookModalTitle: document.querySelector("#handbook-modal-title"),
    handbookOverviewStats: document.querySelector("#handbook-overview-stats"),
    handbookTestedStats: document.querySelector("#handbook-tested-stats"),
    handbookTotalProgress: document.querySelector("#handbook-total-progress"),
    handbookGrid: document.querySelector("#handbook-grid"),
};

const appState = {
    catalog: null,
    lessonCache: new Map(),
    listeningCache: new Map(),
    currentSlug: null,
    currentImageBase: "data/images",
    currentRoom: null,
    currentMode: "learn", // "learn" | "listen" | "quiz" | "ask" | "sing" | "real-listen"
    currentSongSlug: null,
    pendingSongSlug: null,
    singHeaderMeta: null,
    currentClipSlug: null,
    pendingClipSlug: null,
    pendingSegmentId: null,
    realListenHeaderMeta: null,
    selectedItemIndex: 0,
    sceneButtons: [],
    vocabChips: [],
    wordlistOpen: false,
    modalOpen: false,
    modalReturnFocusEl: null,
    store: loadStore(),
};

const listenState = {
    slug: null,
    data: null,
    loadRequestId: 0,
    currentIndex: 0,
    isPlaying: false,
    isPaused: false,
    finished: false,
    playMode: null, // "all" | "single" | null
    loopSingle: false,
    playbackToken: 0,
    nextTimerId: null,
    heardIds: new Set(),
    revealedIds: new Set(),
    sceneButtonsById: new Map(),
};

const quizState = {
    runId: 0,
    uidCounter: 1,
    pool: [],
    queue: [],
    isReviewSubset: false,
    leftSlots: [],
    rightSlots: [],
    selectedLeftUid: null,
    selectedRightUid: null,
    matchedCount: 0,
    wrongAttempts: 0,
    streak: 0,
    bestStreak: 0,
    mistakesById: new Map(),
    startedAt: null,
    accumulatedMs: 0,
    elapsedMs: 0,
    lastResult: null,
    finished: false,
    timerId: null,
    wrongTimerId: null,
    pendingTimers: new Set(),
};

const askState = {
    slug: null,
    pool: [],
    currentIndex: 0,
    isReviewSubset: false,
    phase: "answering", // "answering" | "resolved" | "finished"
    hintsUsed: 0,
    currentWrongTries: 0,
    currentForceBank: false,
    currentBankChars: [],
    showSceneContext: false,
    sceneButtonsById: new Map(),
    sceneSlugRendered: null,
    selfSolvedCount: 0,
    cleanSolvedCount: 0,
    totalWrongAttempts: 0,
    streak: 0,
    bestStreak: 0,
    reviewRecords: new Map(), // itemId -> { item, wrongTries, hintsUsed, revealed }
    lastResult: null,
    isComposing: false,
    lastCompositionEndAt: 0,
};

/* ---------- Storage ---------- */

function normalizeListenRate(value) {
    const num = Number(value);
    return ALLOWED_LISTEN_RATES.includes(num) ? num : 1;
}

function defaultStore() {
    return {
        lastLesson: null,
        lessons: {},
        prefs: {
            quizFormat: "word",
            showPinyin: true,
            autoSpeak: true,
            listenRate: 1,
            listenShowHanzi: true,
            listenShowPinyin: true,
            listenShowMeaning: true,
            askFormat: "word",
            askShowBank: false,
            askAutoSpeak: true,
        },
    };
}

function loadStore() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultStore();
        const parsed = JSON.parse(raw);
        return {
            lastLesson: typeof parsed.lastLesson === "string" ? parsed.lastLesson : null,
            lessons: parsed.lessons && typeof parsed.lessons === "object" ? parsed.lessons : {},
            prefs: {
                quizFormat: parsed.prefs?.quizFormat === "phrase" ? "phrase" : "word",
                showPinyin: parsed.prefs?.showPinyin !== false,
                autoSpeak: parsed.prefs?.autoSpeak !== false,
                listenRate: normalizeListenRate(parsed.prefs?.listenRate),
                listenShowHanzi: parsed.prefs?.listenShowHanzi !== false,
                listenShowPinyin: parsed.prefs?.listenShowPinyin !== false,
                listenShowMeaning: parsed.prefs?.listenShowMeaning !== false,
                askFormat: parsed.prefs?.askFormat === "phrase" ? "phrase" : "word",
                askShowBank: parsed.prefs?.askShowBank === true,
                askAutoSpeak: parsed.prefs?.askAutoSpeak !== false,
            },
        };
    } catch {
        return defaultStore();
    }
}

function saveStore() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState.store));
    } catch {
        // Ignore storage quota or private mode errors.
    }
}

function getLessonProgress(slug) {
    if (!slug) {
        return {
            visited: [],
            quizBestAccuracy: null,
            quizBestTimeMs: null,
            quizCompletions: 0,
            listenCompleted: false,
            listenCompletions: 0,
            askBestAccuracy: null,
            askCompletions: 0,
        };
    }
    if (!appState.store.lessons[slug]) {
        appState.store.lessons[slug] = {
            visited: [],
            quizBestAccuracy: null,
            quizBestTimeMs: null,
            quizCompletions: 0,
            listenCompleted: false,
            listenCompletions: 0,
            askBestAccuracy: null,
            askCompletions: 0,
        };
    }
    const record = appState.store.lessons[slug];
    if (!Array.isArray(record.visited)) record.visited = [];
    if (typeof record.listenCompleted !== "boolean") record.listenCompleted = false;
    if (typeof record.listenCompletions !== "number") record.listenCompletions = 0;
    if (typeof record.askBestAccuracy !== "number") record.askBestAccuracy = null;
    if (typeof record.askCompletions !== "number") record.askCompletions = 0;
    return record;
}

/* ---------- Web Speech API (zh-CN) ---------- */

const speechSupported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance === "function";

let cachedZhVoice = null;

function pickChineseVoice() {
    if (!speechSupported) return null;
    try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || !voices.length) return null;
        return (
            voices.find((v) => /^zh[-_]CN$/i.test(v.lang)) ||
            voices.find((v) => /^zh/i.test(v.lang)) ||
            null
        );
    } catch {
        return null;
    }
}

if (speechSupported) {
    cachedZhVoice = pickChineseVoice();
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
        cachedZhVoice = pickChineseVoice();
    });
} else {
    dom.speakWordBtn.hidden = true;
    dom.quizToggleAudioBtn.hidden = true;
    dom.askToggleAudioBtn.hidden = true;
    dom.askSpeakQuestionBtn.hidden = true;
}

function speakChinese(text, triggerEl = null, { rate = 0.88 } = {}) {
    if (!speechSupported || !text) return;
    try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "zh-CN";
        utterance.rate = rate;
        if (!cachedZhVoice) cachedZhVoice = pickChineseVoice();
        if (cachedZhVoice) utterance.voice = cachedZhVoice;

        if (triggerEl) {
            triggerEl.classList.add("is-speaking");
            const clear = () => triggerEl.classList.remove("is-speaking");
            utterance.onend = clear;
            utterance.onerror = clear;
        }
        window.speechSynthesis.speak(utterance);
    } catch {
        triggerEl?.classList.remove("is-speaking");
    }
}

/* ---------- Helpers ---------- */

function getTopicColor(slug, index = 0) {
    return TOPIC_PIGMENTS[slug] || FALLBACK_PIGMENTS[index % FALLBACK_PIGMENTS.length];
}

function getHanziNumeral(index) {
    const n = index + 1;
    if (!Number.isInteger(n) || n <= 0) return String(n);
    if (n < 10) return HANZI_DIGITS[n];
    if (n === 10) return "十";
    if (n < 20) return `十${HANZI_DIGITS[n - 10]}`;
    if (n < 100) {
        const tens = Math.floor(n / 10);
        const ones = n % 10;
        return `${HANZI_DIGITS[tens]}十${ones ? HANZI_DIGITS[ones] : ""}`;
    }
    return String(n);
}

function imagePath(fileName, base = appState.currentImageBase) {
    return `${base}/${fileName}`;
}

function percent(value, total) {
    return `${(value / total) * 100}%`;
}

function hasQuantifier(item) {
    return Boolean(
        item?.quantity?.hanzi &&
        item?.quantity?.pinyin &&
        item?.classifier?.hanzi &&
        item?.classifier?.pinyin
    );
}

function getPhraseParts(item) {
    if (hasQuantifier(item)) {
        const quantifier = `${item.quantity.hanzi}${item.classifier.hanzi}`;
        return {
            quantifier,
            noun: item.hanzi,
            fullHanzi: `${quantifier}${item.hanzi}`,
            pinyin: `${item.quantity.pinyin} ${item.classifier.pinyin} ${item.pinyin}`,
            meaning: item.phraseMeaning ?? item.meaning,
        };
    }
    return {
        quantifier: "",
        noun: item.hanzi,
        fullHanzi: item.hanzi,
        pinyin: item.pinyin,
        meaning: item.meaning,
    };
}

function getQuizDisplay(item, format = appState.store.prefs.quizFormat) {
    if (format === "phrase" && hasQuantifier(item)) {
        const phrase = getPhraseParts(item);
        return {
            meaning: phrase.meaning,
            quantifier: phrase.quantifier,
            noun: phrase.noun,
            fullHanzi: phrase.fullHanzi,
            pinyin: phrase.pinyin,
        };
    }
    return {
        meaning: item.meaning,
        quantifier: "",
        noun: item.hanzi,
        fullHanzi: item.hanzi,
        pinyin: item.pinyin,
    };
}

function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function createSpeakerSvg() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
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

/* ---------- URL Routing ---------- */

function isStandaloneMode(mode = appState.currentMode) {
    return mode === "sing" || mode === "real-listen";
}

function readRouteFromUrl() {
    const params = new URLSearchParams(location.search);
    let lesson = params.get("lesson");
    let mode = params.get("mode");

    if (!lesson && location.hash) {
        const hash = location.hash.replace(/^#/, "").trim();
        if (hash.startsWith("lesson=")) {
            lesson = decodeURIComponent(hash.slice("lesson=".length));
        } else if (hash) {
            lesson = decodeURIComponent(hash);
        }
    }

    return {
        lesson: lesson || null,
        song: params.get("song") || null,
        clip: params.get("clip") || null,
        seg: params.get("seg") || null,
        mode:
            mode === "quiz"
                ? "quiz"
                : mode === "listen"
                    ? "listen"
                    : mode === "ask" || mode === "write"
                        ? "ask"
                        : mode === "sing"
                            ? "sing"
                            : mode === "real-listen"
                                ? "real-listen"
                                : "learn",
    };
}

function syncUrl(slug, mode, replace = false, extra = {}) {
    if (location.protocol === "file:" || !slug) return;
    try {
        const url = new URL(location.href);
        url.searchParams.set("lesson", slug);
        if (
            mode === "quiz" ||
            mode === "listen" ||
            mode === "ask" ||
            mode === "sing" ||
            mode === "real-listen"
        ) {
            url.searchParams.set("mode", mode);
        } else {
            url.searchParams.delete("mode");
        }
        const songSlug = extra.songSlug ?? appState.currentSongSlug;
        if (mode === "sing" && songSlug) {
            url.searchParams.set("song", songSlug);
        } else {
            url.searchParams.delete("song");
        }
        const clipSlug = extra.clipSlug ?? appState.currentClipSlug;
        if (mode === "real-listen" && clipSlug) {
            url.searchParams.set("clip", clipSlug);
        } else {
            url.searchParams.delete("clip");
        }
        url.searchParams.delete("seg");
        url.hash = "";
        const method = replace ? "replaceState" : "pushState";
        history[method](
            {
                lesson: slug,
                mode,
                song: mode === "sing" ? songSlug : null,
                clip: mode === "real-listen" ? clipSlug : null,
            },
            "",
            url.toString()
        );
    } catch {
        // Ignore history restrictions.
    }
}

/* ---------- Catalog, Smart Topic Ribbon & Handbook Modal ---------- */

function computeOverallStats() {
    const lessons = appState.catalog?.lessons || [];
    let totalWords = 0;
    let totalVisited = 0;
    let testedLessons = 0;
    let listenedLessons = 0;

    for (const meta of lessons) {
        const count = Number(meta.count) || 0;
        totalWords += count;
        const progress = getLessonProgress(meta.slug);
        totalVisited += Math.min(count, progress.visited.length);
        if (typeof progress.quizBestAccuracy === "number") {
            testedLessons += 1;
        }
        if (progress.listenCompleted) {
            listenedLessons += 1;
        }
    }

    return {
        lessonCount: lessons.length,
        totalWords,
        totalVisited,
        testedLessons,
        listenedLessons,
    };
}

function updateOverallProgress() {
    const lessons = appState.catalog?.lessons;
    if (!lessons?.length) {
        dom.overallProgressText.textContent = "Danh từ tiếng Trung";
        dom.lessonMenuSummary.textContent = "";
        return;
    }

    const stats = computeOverallStats();
    dom.overallProgressText.textContent = `Đã xem ${stats.totalVisited} / ${stats.totalWords} từ`;
    dom.lessonMenuSummary.textContent = `${stats.lessonCount} chủ đề · ${stats.totalWords} từ`;
    dom.handbookCountBadge.textContent = String(stats.lessonCount);
    dom.openHandbookLabel.textContent = `Tất cả ${stats.lessonCount} chủ đề`;
    dom.handbookModalTitle.textContent = `Tất cả ${stats.lessonCount} chủ đề`;

    dom.handbookOverviewStats.textContent = `Đã khám phá ${stats.totalVisited} / ${stats.totalWords} từ vựng`;
    dom.handbookTestedStats.textContent =
        stats.listenedLessons > 0
            ? `Đã nghe ${stats.listenedLessons}/${stats.lessonCount} · Test ${stats.testedLessons}/${stats.lessonCount}`
            : `Đã hoàn thành test ${stats.testedLessons} / ${stats.lessonCount} chủ đề`;
    dom.handbookTotalProgress.max = Math.max(1, stats.totalWords);
    dom.handbookTotalProgress.value = stats.totalVisited;
}

function updateRibbonArrowStates() {
    const el = dom.lessonMenu;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    dom.ribbonPrevBtn.disabled = el.scrollLeft <= 2;
    dom.ribbonNextBtn.disabled = el.scrollLeft >= maxScroll - 2;
}

function renderLessonMenu() {
    const lessons = appState.catalog?.lessons;
    if (!Array.isArray(lessons) || !lessons.length) {
        dom.lessonMenuSection.hidden = true;
        return;
    }

    const fragment = document.createDocumentFragment();
    lessons.forEach((meta, idx) => {
        const progress = getLessonProgress(meta.slug);
        const total = Number(meta.count) || 0;
        const visitedCount = Math.min(total, progress.visited.length);
        const ratio = total > 0 ? Math.round((visitedCount / total) * 100) : 0;
        const isCurrent = meta.slug === appState.currentSlug;
        const pigment = getTopicColor(meta.slug, idx);

        if (isCurrent && !isStandaloneMode()) {
            document.documentElement.style.setProperty("--topic-accent", pigment);
            dom.topicIndexSeal.textContent = getHanziNumeral(idx);
        }

        const button = document.createElement("button");
        button.type = "button";
        button.className = "lesson-tab";
        button.dataset.slug = meta.slug;
        button.style.setProperty("--topic-color", pigment);
        if (isCurrent) {
            button.setAttribute("aria-current", "page");
        }

        const thumb = document.createElement("span");
        thumb.className = "lesson-tab-thumb";
        thumb.setAttribute("aria-hidden", "true");
        const img = document.createElement("img");
        img.src = `${meta.path}/images/${meta.preview}`;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);

        const body = document.createElement("span");
        body.className = "lesson-tab-body";

        const titleRow = document.createElement("span");
        titleRow.className = "lesson-tab-title-row";
        const title = document.createElement("span");
        title.className = "lesson-tab-title";
        title.textContent = meta.title;
        titleRow.append(title);

        if (progress.listenCompleted) {
            const listenDot = document.createElement("span");
            listenDot.className = "lesson-tab-listen-dot";
            listenDot.title = "Đã hoàn thành bài luyện nghe";
            listenDot.textContent = "♪";
            titleRow.append(listenDot);
        }

        if (typeof progress.quizBestAccuracy === "number") {
            const badge = document.createElement("span");
            badge.className = "lesson-tab-quiz-badge";
            badge.title = `Kết quả test tốt nhất: ${progress.quizBestAccuracy}%`;
            badge.textContent = `✓${progress.quizBestAccuracy}%`;
            titleRow.append(badge);
        }

        const reading = document.createElement("span");
        reading.className = "lesson-tab-reading";
        const hanzi = document.createElement("span");
        hanzi.className = "lesson-tab-hanzi";
        hanzi.lang = "zh-CN";
        hanzi.textContent = meta.titleHanzi || "";
        const progressMini = document.createElement("span");
        progressMini.className = "lesson-tab-progress-mini";
        progressMini.textContent = `${visitedCount}/${total}`;
        reading.append(hanzi, progressMini);

        const bar = document.createElement("span");
        bar.className = "lesson-tab-bar";
        bar.setAttribute("aria-hidden", "true");
        const fill = document.createElement("span");
        fill.className = "lesson-tab-bar-fill";
        fill.style.width = `${ratio}%`;
        bar.append(fill);

        body.append(titleRow, reading);
        button.append(thumb, body, bar);

        button.addEventListener("click", () => {
            const targetMode = isStandaloneMode() ? "learn" : appState.currentMode;
            if (meta.slug !== appState.currentSlug || isStandaloneMode()) {
                selectLesson(meta.slug, targetMode, { updateUrl: true });
            }
        });

        fragment.append(button);
    });

    dom.lessonMenu.replaceChildren(fragment);
    dom.lessonMenuSection.hidden = isStandaloneMode();
    updateOverallProgress();
    renderHandbookGrid();
    requestAnimationFrame(updateRibbonArrowStates);
}

function renderHandbookGrid() {
    const lessons = appState.catalog?.lessons;
    if (!Array.isArray(lessons) || !lessons.length) return;

    const fragment = document.createDocumentFragment();
    lessons.forEach((meta, idx) => {
        const progress = getLessonProgress(meta.slug);
        const total = Number(meta.count) || 0;
        const visitedCount = Math.min(total, progress.visited.length);
        const ratio = total > 0 ? Math.round((visitedCount / total) * 100) : 0;
        const isCurrent = meta.slug === appState.currentSlug;
        const pigment = getTopicColor(meta.slug, idx);

        const card = document.createElement("button");
        card.type = "button";
        card.className = "handbook-card";
        card.dataset.slug = meta.slug;
        card.style.setProperty("--topic-color", pigment);
        if (isCurrent) {
            card.setAttribute("aria-current", "page");
        }

        const top = document.createElement("div");
        top.className = "handbook-card-top";

        const thumb = document.createElement("span");
        thumb.className = "handbook-card-thumb";
        thumb.setAttribute("aria-hidden", "true");
        const img = document.createElement("img");
        img.src = `${meta.path}/images/${meta.preview}`;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);

        const titles = document.createElement("div");
        titles.className = "handbook-card-titles";

        const headRow = document.createElement("div");
        headRow.className = "handbook-card-head-row";
        const title = document.createElement("span");
        title.className = "handbook-card-title";
        title.textContent = meta.title;
        const num = document.createElement("span");
        num.className = "handbook-card-num";
        num.lang = "zh-CN";
        num.textContent = getHanziNumeral(idx);
        headRow.append(title, num);

        const reading = document.createElement("div");
        reading.className = "handbook-card-reading";
        const hz = document.createElement("span");
        hz.className = "handbook-card-hanzi";
        hz.lang = "zh-CN";
        hz.textContent = meta.titleHanzi || "";
        const py = document.createElement("span");
        py.className = "handbook-card-pinyin";
        py.lang = "zh-Latn-pinyin";
        py.textContent = meta.titlePinyin || "";
        reading.append(hz, py);

        titles.append(headRow, reading);
        top.append(thumb, titles);

        const foot = document.createElement("div");
        foot.className = "handbook-card-foot";

        const metaRow = document.createElement("div");
        metaRow.className = "handbook-card-meta";
        const wordsStat = document.createElement("span");
        wordsStat.textContent =
            visitedCount > 0
                ? `Đã xem ${visitedCount} / ${total} từ`
                : `${total} từ · Chưa học`;

        const badges = document.createElement("span");
        badges.className = "handbook-card-badges";
        if (progress.listenCompleted) {
            const listenBadge = document.createElement("span");
            listenBadge.className = "handbook-badge-listen";
            listenBadge.textContent = "♪ Đã nghe";
            badges.append(listenBadge);
        }
        if (typeof progress.quizBestAccuracy === "number") {
            const score = document.createElement("span");
            score.className = "handbook-badge-score";
            score.textContent = `✓ ${progress.quizBestAccuracy}%`;
            badges.append(score);
        }
        if (typeof progress.askBestAccuracy === "number") {
            const askScore = document.createElement("span");
            askScore.className = "handbook-badge-ask";
            askScore.title = `Kỷ lục 这是什么？: ${progress.askBestAccuracy}%`;
            askScore.textContent = `写 ${progress.askBestAccuracy}%`;
            badges.append(askScore);
        }
        if (isCurrent) {
            const cur = document.createElement("span");
            cur.className = "handbook-badge-active";
            cur.textContent = "Đang mở";
            badges.append(cur);
        }

        metaRow.append(wordsStat, badges);

        const bar = document.createElement("span");
        bar.className = "handbook-card-bar";
        bar.setAttribute("aria-hidden", "true");
        const fill = document.createElement("span");
        fill.className = "handbook-card-bar-fill";
        fill.style.width = `${ratio}%`;
        bar.append(fill);

        foot.append(metaRow, bar);
        card.append(top, foot);

        card.addEventListener("click", () => {
            closeHandbookModal({ restoreFocus: false });
            const targetMode = isStandaloneMode() ? "learn" : appState.currentMode;
            if (meta.slug !== appState.currentSlug) {
                selectLesson(meta.slug, targetMode, { updateUrl: true });
            } else if (isStandaloneMode()) {
                setMode("learn", { updateUrl: true });
            }
        });

        fragment.append(card);
    });

    dom.handbookGrid.replaceChildren(fragment);
}

function openHandbookModal(triggerEl = null) {
    if (!appState.catalog?.lessons?.length) return;
    appState.modalReturnFocusEl = triggerEl || document.activeElement;
    appState.modalOpen = true;
    updateOverallProgress();
    renderHandbookGrid();
    dom.topicsModal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => {
        const activeCard = dom.handbookGrid.querySelector('.handbook-card[aria-current="page"]');
        activeCard?.scrollIntoView?.({ block: "nearest" });
        dom.closeHandbookBtn.focus();
    });
}

function closeHandbookModal({ restoreFocus = true } = {}) {
    if (!appState.modalOpen) return;
    appState.modalOpen = false;
    dom.topicsModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (restoreFocus && appState.modalReturnFocusEl instanceof HTMLElement) {
        appState.modalReturnFocusEl.focus();
    }
    appState.modalReturnFocusEl = null;
}

function updateActiveLessonTabProgress() {
    updateOverallProgress();
    if (!appState.catalog?.lessons?.length) return;
    renderLessonMenu();
}

/* ---------- Mode Switching ---------- */

function restoreTopicHeader() {
    const room = appState.currentRoom;
    if (room) {
        dom.roomTitle.textContent = room.title;
        dom.roomTitleHanzi.textContent = room.titleHanzi ?? "";
        dom.roomTitlePinyin.textContent = room.titlePinyin ?? "";
        dom.roomTitleReading.hidden = !dom.roomTitleHanzi.textContent;
    }
    const lessons = appState.catalog?.lessons || [];
    const idx = lessons.findIndex((l) => l.slug === appState.currentSlug);
    if (idx !== -1) {
        const pigment = getTopicColor(appState.currentSlug, idx);
        document.documentElement.style.setProperty("--topic-accent", pigment);
        dom.topicIndexSeal.textContent = getHanziNumeral(idx);
    }
}

function applySingHeader(meta = null) {
    dom.topicIndexSeal.textContent = "歌";
    dom.modeEyebrow.textContent = "Luyện hát tiếng Trung qua ca khúc";
    dom.roomTitle.textContent = "Luyện hát tiếng Trung";
    dom.introText.textContent =
        "Hát theo nhạc thật đồng bộ từng câu, bấm 🔊 nghe đọc phát âm, chạm từ gạch chân xem Hán Việt & giải thích, lặp đoạn A–B và luyện điền lời.";

    const headerMeta = meta || appState.singHeaderMeta;
    if (headerMeta) {
        const rawHanzi = headerMeta.titleHanzi || "";
        const formattedHanzi = rawHanzi
            ? rawHanzi.startsWith("《")
                ? rawHanzi
                : `《${rawHanzi}》`
            : "";
        dom.roomTitleHanzi.textContent = formattedHanzi;
        dom.roomTitlePinyin.textContent = headerMeta.titlePinyin || "";
        dom.roomTitleReading.hidden = !formattedHanzi;
        if (headerMeta.accentColor) {
            document.documentElement.style.setProperty("--topic-accent", headerMeta.accentColor);
        }
    } else {
        dom.roomTitleHanzi.textContent = "";
        dom.roomTitlePinyin.textContent = "";
        dom.roomTitleReading.hidden = true;
    }
}

function applyRealListenHeader(meta = null) {
    dom.topicIndexSeal.textContent = "实";
    dom.modeEyebrow.textContent = "Luyện nghe thực chiến · Tiếng Trung đời thực";
    dom.roomTitle.textContent = "Nghe thực chiến";
    dom.introText.textContent =
        "Nghe video thật 1–2 phút theo từng đoạn: nghe mù → soát chữ → hiểu khẩu ngữ → nhại giọng & chép chính tả.";

    const headerMeta = meta || appState.realListenHeaderMeta;
    if (headerMeta) {
        const hanzi = headerMeta.titleHanzi || "";
        dom.roomTitleHanzi.textContent = hanzi;
        dom.roomTitlePinyin.textContent = headerMeta.titlePinyin || "";
        dom.roomTitleReading.hidden = !hanzi;
        document.documentElement.style.setProperty(
            "--topic-accent",
            headerMeta.accentColor || "#1F6E58"
        );
    } else {
        dom.roomTitleHanzi.textContent = "";
        dom.roomTitlePinyin.textContent = "";
        dom.roomTitleReading.hidden = true;
        document.documentElement.style.setProperty("--topic-accent", "#1F6E58");
    }
}

function setMode(
    mode,
    { updateUrl = true, resetQuiz = false, resetAsk = false, songSlug = null, clipSlug = null, segId = null } = {}
) {
    const normalized =
        mode === "quiz"
            ? "quiz"
            : mode === "listen"
                ? "listen"
                : mode === "ask" || mode === "write"
                    ? "ask"
                    : mode === "sing" && dom.singPanel
                        ? "sing"
                        : mode === "real-listen" && dom.realListenPanel
                            ? "real-listen"
                            : "learn";
    const prevMode = appState.currentMode;
    appState.currentMode = normalized;

    const isLearn = normalized === "learn";
    const isListen = normalized === "listen";
    const isQuiz = normalized === "quiz";
    const isAsk = normalized === "ask";
    const isSing = normalized === "sing";
    const isRealListen = normalized === "real-listen";

    // Strict teardown order BEFORE hiding old panel (§5.1 C #6)
    if (prevMode === "listen" && !isListen) {
        stopListeningPlayback({ resetIndex: false });
    }
    if (prevMode === "sing" && !isSing) {
        window.GocTiengTrungSing?.onLeave?.();
    }
    if (prevMode === "real-listen" && !isRealListen) {
        window.GocTiengTrungRealListen?.onLeave?.();
    }
    if (prevMode !== normalized && speechSupported) {
        try {
            window.speechSynthesis.cancel();
        } catch {
            // Ignore speech cancel errors.
        }
    }

    document.body.classList.toggle("is-sing-mode", isSing);
    document.body.classList.toggle("is-real-listen-mode", isRealListen);
    if (dom.lessonMenuSection) {
        dom.lessonMenuSection.hidden = isSing || isRealListen || !(appState.catalog?.lessons?.length);
    }

    if (isStandaloneMode(prevMode) && !isSing && !isRealListen) {
        restoreTopicHeader();
    }

    dom.tabLearn.setAttribute("aria-selected", String(isLearn));
    dom.tabListen.setAttribute("aria-selected", String(isListen));
    dom.tabQuiz.setAttribute("aria-selected", String(isQuiz));
    dom.tabAsk.setAttribute("aria-selected", String(isAsk));
    dom.tabSing?.setAttribute("aria-selected", String(isSing));
    dom.tabRealListen?.setAttribute("aria-selected", String(isRealListen));
    dom.lessonPanel.hidden = !isLearn;
    dom.listenPanel.hidden = !isListen;
    dom.quizPanel.hidden = !isQuiz;
    dom.askPanel.hidden = !isAsk;
    if (dom.singPanel) {
        dom.singPanel.hidden = !isSing;
    }
    if (dom.realListenPanel) {
        dom.realListenPanel.hidden = !isRealListen;
    }

    if (isSing) {
        stopQuizTimer();
        stopListeningPlayback({ resetIndex: false });
        if (songSlug) {
            appState.pendingSongSlug = songSlug;
        }
        applySingHeader();
        if (updateUrl && appState.currentSlug) {
            syncUrl(appState.currentSlug, normalized, false, {
                songSlug: appState.currentSongSlug || songSlug,
                clipSlug: null,
            });
        }
        window.GocTiengTrungSing?.onEnter?.({
            songSlug: songSlug || appState.currentSongSlug || undefined,
        });
    } else if (isRealListen) {
        stopQuizTimer();
        stopListeningPlayback({ resetIndex: false });
        if (clipSlug) {
            appState.pendingClipSlug = clipSlug;
        }
        if (segId) {
            appState.pendingSegmentId = segId;
        }
        applyRealListenHeader();
        if (updateUrl && appState.currentSlug) {
            syncUrl(appState.currentSlug, normalized, false, {
                songSlug: null,
                clipSlug: appState.currentClipSlug || clipSlug,
            });
        }
        window.GocTiengTrungRealListen?.onEnter?.({
            clipSlug: clipSlug || appState.currentClipSlug || undefined,
            segId: segId || undefined,
        });
    } else if (isQuiz) {
        dom.modeEyebrow.textContent = "Kiểm tra ghép cặp từ";
        dom.introText.textContent =
            "Ghép đúng 5 cặp Nghĩa tiếng Việt ↔ Chữ Hán để nạp thêm từ mới cho tới hết bài.";
        if (resetQuiz || !quizState.pool.length) {
            startQuiz(appState.currentRoom.items, false);
        } else if (!quizState.finished && quizState.accumulatedMs > 0) {
            startQuizTimer();
        }
    } else if (isListen) {
        stopQuizTimer();
        dom.modeEyebrow.textContent = "Luyện nghe câu chuyện theo tranh";
        dom.introText.textContent =
            "Nghe từng câu hoặc cả bài ở 3 tốc độ (0.5x · 0.75x · 1x), tranh tự làm nổi bật đồ vật tương ứng.";
        ensureListeningLoadedForCurrentLesson();
    } else if (isAsk) {
        stopQuizTimer();
        dom.modeEyebrow.textContent = "Hỏi đáp nhập Hán tự · 这是什么？";
        dom.introText.textContent =
            "Nhìn hình đồ vật và nhập chữ Hán vào mẫu câu «这是 ___ 。» để rèn nhớ mặt chữ.";
        if (resetAsk || askState.slug !== appState.currentSlug || !askState.pool.length) {
            startAskSession(appState.currentRoom.items, false);
        } else {
            syncAskControlStates();
            if (askState.phase === "answering" && window.innerWidth > 680) {
                dom.askInput.focus();
            }
        }
    } else {
        stopQuizTimer();
        dom.modeEyebrow.textContent = "Học qua hình ảnh";
        dom.introText.textContent =
            "Bấm trực tiếp vào từng vật trong tranh để xem số lượng, lượng từ, chữ Hán, Pinyin và nghe phát âm.";
    }

    if (!isSing && !isRealListen && updateUrl && appState.currentSlug) {
        syncUrl(appState.currentSlug, normalized, false, { songSlug: null, clipSlug: null });
    }
    updateDocumentTitle();
}

function updateDocumentTitle() {
    if (appState.currentMode === "sing") {
        const songHanzi = appState.singHeaderMeta?.titleHanzi;
        const formatted = songHanzi
            ? songHanzi.startsWith("《")
                ? songHanzi
                : `《${songHanzi}》`
            : "Luyện hát tiếng Trung";
        document.title = `Luyện hát: ${formatted} · Góc tiếng Trung`;
        return;
    }
    if (appState.currentMode === "real-listen") {
        const clipHanzi = appState.realListenHeaderMeta?.titleHanzi || "Nghe thực chiến";
        document.title = `Nghe thực chiến: ${clipHanzi} · Góc tiếng Trung`;
        return;
    }
    if (!appState.currentRoom) return;
    const prefix =
        appState.currentMode === "quiz"
            ? "Test ghép cặp: "
            : appState.currentMode === "listen"
                ? "Luyện nghe: "
                : appState.currentMode === "ask"
                    ? "这是什么？: "
                    : "";
    document.title = `${prefix}${appState.currentRoom.title} · Góc tiếng Trung`;
}

/* ---------- Mode 1: Visual Learn ---------- */

function renderRoom(room, { slug, imageBase }) {
    const { width, height, background, items } = room;
    if (!(width > 0 && height > 0 && background && Array.isArray(items) && items.length)) {
        throw new Error("Dữ liệu chủ đề chưa đầy đủ.");
    }

    appState.currentRoom = room;
    appState.currentSlug = slug;
    appState.currentImageBase = imageBase;

    const validIds = new Set(items.map((item) => item.id));
    const progressRecord = getLessonProgress(slug);
    progressRecord.visited = progressRecord.visited.filter((id) => validIds.has(id));
    const visitedSet = new Set(progressRecord.visited);

    dom.wordProgress.max = items.length;
    dom.quizTabCount.textContent = `${items.length} từ`;
    dom.toggleWordlistLabel.textContent = `Danh sách ${items.length} từ`;

    const backdrop = document.createElement("img");
    backdrop.className = "room-background";
    backdrop.src = imagePath(background, imageBase);
    backdrop.alt = "";
    backdrop.draggable = false;

    const buttons = items.map((item, idx) => {
        const { x, y, width: itemWidth, height: itemHeight } = item;
        const button = document.createElement("button");
        button.className = "room-object";
        button.type = "button";
        button.dataset.item = item.id;
        button.setAttribute("aria-label", `${item.meaning} (${item.hanzi})`);
        button.setAttribute("aria-pressed", "false");
        button.style.left = percent(x, width);
        button.style.top = percent(y, height);
        button.style.width = percent(itemWidth, width);
        button.style.height = percent(itemHeight, height);

        const image = document.createElement("img");
        image.src = imagePath(item.image, imageBase);
        image.alt = "";
        image.draggable = false;

        const hitArea = document.createElementNS(SVG_NS, "svg");
        hitArea.classList.add("object-hit-area");
        hitArea.setAttribute("viewBox", `0 0 ${itemWidth} ${itemHeight}`);
        hitArea.setAttribute("aria-hidden", "true");

        const shape = document.createElementNS(SVG_NS, "path");
        shape.setAttribute("d", item.hitArea || `M0 0H${itemWidth}V${itemHeight}H0Z`);
        hitArea.append(shape);

        button.append(image, hitArea);
        button.addEventListener("click", () => selectLearnItem(idx, { markVisited: true }));
        return button;
    });

    appState.sceneButtons = buttons;
    dom.scene.style.setProperty("--scene-ratio", `${width} / ${height}`);
    dom.scene.replaceChildren(backdrop, ...buttons);

    // Render Vocab Drawer chips
    const chips = items.map((item, idx) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "vocab-chip";
        if (visitedSet.has(item.id)) chip.classList.add("is-visited");

        const thumb = document.createElement("img");
        thumb.className = "vocab-chip-img";
        thumb.src = imagePath(item.image, imageBase);
        thumb.alt = "";
        thumb.loading = "lazy";

        const info = document.createElement("span");
        info.className = "vocab-chip-info";

        const top = document.createElement("span");
        top.className = "vocab-chip-top";
        const hz = document.createElement("span");
        hz.className = "vocab-chip-hanzi";
        hz.lang = "zh-CN";
        hz.textContent = item.hanzi;
        const py = document.createElement("span");
        py.className = "vocab-chip-pinyin";
        py.lang = "zh-Latn-pinyin";
        py.textContent = item.pinyin;
        top.append(hz, py);

        const meaning = document.createElement("span");
        meaning.className = "vocab-chip-meaning";
        meaning.textContent = item.meaning;

        info.append(top, meaning);

        const dot = document.createElement("span");
        dot.className = "vocab-chip-dot";
        dot.setAttribute("aria-hidden", "true");

        chip.append(thumb, info, dot);
        chip.addEventListener("click", () => {
            selectLearnItem(idx, { markVisited: true, scrollToObject: true, pulseHint: true });
            speakChinese(getPhraseParts(item).fullHanzi);
            dom.roomScroll.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
        });
        return chip;
    });

    appState.vocabChips = chips;
    dom.vocabGrid.replaceChildren(...chips);

    dom.roomTitle.textContent = room.title;
    dom.roomTitleHanzi.textContent = room.titleHanzi ?? "";
    dom.roomTitlePinyin.textContent = room.titlePinyin ?? "";
    dom.roomTitleReading.hidden = !dom.roomTitleHanzi.textContent;

    const startingIndex = Math.max(0, items.findIndex((item) => item.id === room.initialItem));
    selectLearnItem(startingIndex, { markVisited: true, forceUpdate: true });

    dom.status.hidden = true;
    dom.fileFallback.hidden = true;
    dom.modeSwitcher.hidden = false;
    updateDocumentTitle();
}

function selectLearnItem(index, { markVisited = true, scrollToObject = false, pulseHint = false, forceUpdate = false } = {}) {
    const room = appState.currentRoom;
    if (!room) return;
    const items = room.items;
    const safeIndex = ((index % items.length) + items.length) % items.length;
    if (!forceUpdate && safeIndex === appState.selectedItemIndex && appState.sceneButtons[safeIndex]?.getAttribute("aria-pressed") === "true") {
        if (pulseHint) triggerSceneHintPulse(appState.sceneButtons[safeIndex]);
        return;
    }

    const prevBtn = appState.sceneButtons[appState.selectedItemIndex];
    prevBtn?.setAttribute("aria-pressed", "false");
    appState.vocabChips[appState.selectedItemIndex]?.classList.remove("is-active");

    appState.selectedItemIndex = safeIndex;
    const item = items[safeIndex];
    const button = appState.sceneButtons[safeIndex];
    button?.setAttribute("aria-pressed", "true");
    appState.vocabChips[safeIndex]?.classList.add("is-active");

    dom.wordIndexPill.textContent = `${safeIndex + 1} / ${items.length}`;
    dom.wordImage.src = imagePath(item.image);
    dom.wordImage.alt = item.meaning;

    const phrase = getPhraseParts(item);
    dom.wordQuantifier.textContent = phrase.quantifier;
    dom.wordNoun.textContent = phrase.noun;
    dom.wordHanzi.style.setProperty("--word-length", Array.from(phrase.fullHanzi).length);
    dom.wordPinyin.textContent = phrase.pinyin;
    dom.wordMeaning.textContent = phrase.meaning;

    if (dom.wordCardWatermark) {
        const firstChar = Array.from(item.hanzi || "")[0] || "词";
        dom.wordCardWatermark.textContent = firstChar;
    }

    if (hasQuantifier(item)) {
        dom.wordBaseHanzi.textContent = item.hanzi;
        dom.wordBasePinyin.textContent = item.pinyin;
        dom.wordBaseMeaning.textContent = item.meaning;
        dom.wordBaseRow.hidden = false;
    } else {
        dom.wordBaseRow.hidden = true;
    }

    const progressRecord = getLessonProgress(appState.currentSlug);
    const visitedSet = new Set(progressRecord.visited);
    let newlyAdded = false;
    if (markVisited && !visitedSet.has(item.id)) {
        visitedSet.add(item.id);
        progressRecord.visited = Array.from(visitedSet);
        saveStore();
        newlyAdded = true;
    }

    appState.vocabChips[safeIndex]?.classList.toggle("is-visited", visitedSet.has(item.id));
    dom.wordProgress.value = visitedSet.size;
    dom.progressCount.textContent = `${visitedSet.size} / ${items.length}`;

    const remainingUnvisited = items.length - visitedSet.size;
    dom.hintUnvisitedBtn.disabled = remainingUnvisited === 0;
    dom.hintUnvisitedBtn.querySelector("span").textContent =
        remainingUnvisited === 0
            ? "Đã xem hết!"
            : `Gợi ý chưa xem (${remainingUnvisited})`;

    if (newlyAdded) {
        updateActiveLessonTabProgress();
    }

    if (scrollToObject && button) {
        const targetLeft = button.offsetLeft - dom.roomScroll.clientWidth / 2 + button.offsetWidth / 2;
        dom.roomScroll.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }
    if (pulseHint && button) {
        triggerSceneHintPulse(button);
    }
}

function triggerSceneHintPulse(button) {
    button.classList.remove("is-hinted");
    void button.offsetWidth;
    button.classList.add("is-hinted");
}

/* ---------- Mode 2: Listening Studio Engine ---------- */

function createMiniPlaySvg() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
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

function clearListenNextTimer() {
    if (listenState.nextTimerId) {
        clearTimeout(listenState.nextTimerId);
        listenState.nextTimerId = null;
    }
}

function stopListeningPlayback({ resetIndex = false, silentStatus = false } = {}) {
    listenState.playbackToken += 1;
    clearListenNextTimer();
    if (speechSupported) {
        try {
            window.speechSynthesis.cancel();
        } catch {
            // Ignore speech cancel errors.
        }
    }
    listenState.isPlaying = false;
    listenState.isPaused = false;
    listenState.playMode = null;
    if (resetIndex) {
        listenState.currentIndex = 0;
        listenState.finished = false;
    }
    if (!silentStatus && listenState.data) {
        const total = listenState.data.sentences.length;
        dom.listenLiveText.textContent = `Sẵn sàng · Câu ${listenState.currentIndex + 1} / ${total}`;
        updateListenSpotlight();
        renderListenSentences();
        syncListenControls();
    }
}

function pauseListening() {
    if (!listenState.isPlaying) return;
    listenState.playbackToken += 1;
    clearListenNextTimer();
    if (speechSupported) {
        try {
            window.speechSynthesis.cancel();
        } catch {
            // Ignore speech cancel errors.
        }
    }
    listenState.isPlaying = false;
    listenState.isPaused = true;
    const total = listenState.data?.sentences?.length || 0;
    dom.listenLiveText.textContent = `Tạm dừng · Câu ${listenState.currentIndex + 1} / ${total}`;
    renderListenSentences();
    syncListenControls();
}

function updateListenTabBadge() {
    const slug = appState.currentSlug;
    if (!slug) {
        dom.listenTabBadge.hidden = true;
        return;
    }
    const progress = getLessonProgress(slug);
    const cached = appState.listeningCache.get(slug);
    const sentenceCount = cached?.sentences?.length;

    if (progress.listenCompleted && sentenceCount) {
        dom.listenTabBadge.textContent = `✓ ${sentenceCount} câu`;
        dom.listenTabBadge.hidden = false;
    } else if (progress.listenCompleted) {
        dom.listenTabBadge.textContent = "✓";
        dom.listenTabBadge.hidden = false;
    } else if (sentenceCount) {
        dom.listenTabBadge.textContent = `${sentenceCount} câu`;
        dom.listenTabBadge.hidden = false;
    } else {
        dom.listenTabBadge.hidden = true;
    }
}

function markListeningCompleted({ incrementRuns = false } = {}) {
    const slug = appState.currentSlug;
    if (!slug) return;
    const record = getLessonProgress(slug);
    const wasCompleted = record.listenCompleted;
    record.listenCompleted = true;
    if (incrementRuns) {
        record.listenCompletions = (record.listenCompletions || 0) + 1;
    }
    if (!wasCompleted || incrementRuns) {
        saveStore();
        updateActiveLessonTabProgress();
    }
    dom.listenDoneBadge.hidden = false;
    updateListenTabBadge();
}

function renderListenScene(room, imageBase) {
    const { width, height, background, items } = room;
    const backdrop = document.createElement("img");
    backdrop.className = "room-background";
    backdrop.src = imagePath(background, imageBase);
    backdrop.alt = "";
    backdrop.draggable = false;

    const btnMap = new Map();
    const buttons = items.map((item) => {
        const { x, y, width: itemWidth, height: itemHeight } = item;
        const button = document.createElement("button");
        button.className = "listen-object";
        button.type = "button";
        button.dataset.item = item.id;
        button.setAttribute("aria-label", `Nghe từ ${item.meaning} (${item.hanzi})`);
        button.style.left = percent(x, width);
        button.style.top = percent(y, height);
        button.style.width = percent(itemWidth, width);
        button.style.height = percent(itemHeight, height);

        const image = document.createElement("img");
        image.src = imagePath(item.image, imageBase);
        image.alt = "";
        image.draggable = false;

        const hitArea = document.createElementNS(SVG_NS, "svg");
        hitArea.classList.add("object-hit-area");
        hitArea.setAttribute("viewBox", `0 0 ${itemWidth} ${itemHeight}`);
        hitArea.setAttribute("aria-hidden", "true");

        const shape = document.createElementNS(SVG_NS, "path");
        shape.setAttribute("d", item.hitArea || `M0 0H${itemWidth}V${itemHeight}H0Z`);
        hitArea.append(shape);

        button.append(image, hitArea);
        button.addEventListener("click", () => speakListenWord(item.id));
        btnMap.set(item.id, button);
        return button;
    });

    listenState.sceneButtonsById = btnMap;
    dom.listenScene.style.setProperty("--scene-ratio", `${width} / ${height}`);
    dom.listenScene.replaceChildren(backdrop, ...buttons);
}

function pulseListenSceneObject(itemId) {
    const btn = listenState.sceneButtonsById.get(itemId);
    if (!btn) return;
    btn.classList.remove("is-word-pulse");
    void btn.offsetWidth;
    btn.classList.add("is-word-pulse");
}

function speakListenWord(itemId, triggerEl = null) {
    const room = appState.currentRoom;
    if (!room) return;
    const item = room.items.find((it) => it.id === itemId);
    if (!item) return;

    // Pause any active story sentence so single-word pronunciation never overlaps.
    if (listenState.isPlaying) {
        pauseListening();
    }

    pulseListenSceneObject(itemId);
    const rate = appState.store.prefs.listenRate;
    const isRevealed =
        listenState.data?.sentences?.[listenState.currentIndex] &&
        listenState.revealedIds.has(listenState.data.sentences[listenState.currentIndex].id);
    const showHz = appState.store.prefs.listenShowHanzi || isRevealed;
    const showPy = appState.store.prefs.listenShowPinyin || isRevealed;
    const showMean = appState.store.prefs.listenShowMeaning || isRevealed;

    const previewParts = [];
    if (showHz) previewParts.push(item.hanzi);
    if (showPy) previewParts.push(`(${item.pinyin})`);
    if (showMean) previewParts.push(`— ${item.meaning}`);
    dom.listenLiveText.textContent = previewParts.length
        ? `Đang đọc từ: ${previewParts.join(" ")}`
        : "Đang đọc từ vựng trong tranh…";

    speakChinese(item.hanzi, triggerEl, { rate });
}

function isAnyListenScaffoldHidden() {
    const { listenShowHanzi, listenShowPinyin, listenShowMeaning } = appState.store.prefs;
    return !(listenShowHanzi && listenShowPinyin && listenShowMeaning);
}

function isSentenceLayerVisible(sentenceId, layer) {
    if (listenState.revealedIds.has(sentenceId)) return true;
    const prefs = appState.store.prefs;
    if (layer === "hanzi") return prefs.listenShowHanzi;
    if (layer === "pinyin") return prefs.listenShowPinyin;
    if (layer === "meaning") return prefs.listenShowMeaning;
    return true;
}

function updateListenSpotlight() {
    const data = listenState.data;
    const room = appState.currentRoom;
    if (!data || !room) return;

    const sentences = data.sentences || [];
    const activeSentence = sentences[listenState.currentIndex];
    const focusIds = Array.isArray(activeSentence?.focusItems) ? activeSentence.focusItems : [];
    const focusSet = new Set(focusIds);

    dom.listenFocusCounter.textContent = `Câu ${listenState.currentIndex + 1} / ${sentences.length}`;
    dom.listenScene.classList.toggle("has-spotlight", focusSet.size > 0);
    dom.listenSceneCard?.classList.toggle("is-speaking", listenState.isPlaying);

    for (const [id, btn] of listenState.sceneButtonsById.entries()) {
        btn.classList.toggle("is-spotlight", focusSet.has(id));
    }

    // Update focus vocabulary chips below the spotlight scene (respecting scaffolds!)
    const itemById = new Map(room.items.map((it) => [it.id, it]));
    const frag = document.createDocumentFragment();
    const sentenceId = activeSentence?.id || "";
    const showHz = isSentenceLayerVisible(sentenceId, "hanzi");
    const showPy = isSentenceLayerVisible(sentenceId, "pinyin");
    const showMean = isSentenceLayerVisible(sentenceId, "meaning");
    const allHidden = !showHz && !showPy && !showMean;

    let added = 0;
    for (const id of focusIds) {
        const item = itemById.get(id);
        if (!item) continue;
        added += 1;

        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "focus-vocab-chip";
        chip.dataset.itemId = id;
        chip.setAttribute("aria-label", `Nghe từ ${item.hanzi}`);
        chip.append(createSpeakerSvg());

        if (allHidden) {
            const masked = document.createElement("span");
            masked.className = "focus-chip-meaning";
            masked.textContent = `Từ #${added} (bấm nghe)`;
            chip.append(masked);
        } else {
            if (showHz) {
                const hz = document.createElement("span");
                hz.className = "focus-chip-hanzi";
                hz.lang = "zh-CN";
                hz.textContent = item.hanzi;
                chip.append(hz);
            }
            if (showPy) {
                const py = document.createElement("span");
                py.className = "focus-chip-pinyin";
                py.lang = "zh-Latn-pinyin";
                py.textContent = item.pinyin;
                chip.append(py);
            }
            if (showMean) {
                const mean = document.createElement("span");
                mean.className = "focus-chip-meaning";
                mean.textContent = item.meaning;
                chip.append(mean);
            }
        }

        chip.addEventListener("click", () => speakListenWord(id, chip));
        frag.append(chip);
    }

    if (added === 0) {
        const empty = document.createElement("span");
        empty.className = "focus-tray-empty";
        empty.textContent = "Câu dẫn chuyện — bấm vào đồ vật bất kỳ trong tranh để nghe phát âm.";
        frag.append(empty);
    }

    dom.listenFocusTray.replaceChildren(frag);
}

function buildHighlightedHanziFragment(sentence, itemById) {
    const text = sentence.hanzi || "";
    const focusItems = Array.isArray(sentence.focusItems) ? sentence.focusItems : [];
    const keywords = Array.isArray(sentence.keywords) ? sentence.keywords : [];

    // Pair keywords with itemIds, deduplicate, and sort LONGEST-FIRST so substrings never steal longer terms.
    const pairByKeyword = new Map();
    focusItems.forEach((itemId, idx) => {
        const kw = keywords[idx] || itemById.get(itemId)?.hanzi || "";
        if (kw && !pairByKeyword.has(kw)) {
            pairByKeyword.set(kw, { keyword: kw, itemId });
        }
    });

    const entries = Array.from(pairByKeyword.values()).sort(
        (a, b) => b.keyword.length - a.keyword.length
    );

    const frag = document.createDocumentFragment();
    if (!entries.length) {
        frag.append(document.createTextNode(text));
        return frag;
    }

    let pos = 0;
    let plainBuffer = "";

    const flushPlain = () => {
        if (plainBuffer) {
            frag.append(document.createTextNode(plainBuffer));
            plainBuffer = "";
        }
    };

    while (pos < text.length) {
        let matchedEntry = null;
        for (const entry of entries) {
            if (text.startsWith(entry.keyword, pos)) {
                matchedEntry = entry;
                break;
            }
        }

        if (matchedEntry) {
            flushPlain();
            const tokenBtn = document.createElement("button");
            tokenBtn.type = "button";
            tokenBtn.className = "kw-token";
            tokenBtn.dataset.itemId = matchedEntry.itemId;
            tokenBtn.lang = "zh-CN";
            tokenBtn.title = `Nghe phát âm từ ${matchedEntry.keyword}`;
            tokenBtn.setAttribute("aria-label", `Nghe từ ${matchedEntry.keyword}`);
            tokenBtn.textContent = matchedEntry.keyword;
            tokenBtn.addEventListener("click", (event) => {
                event.stopPropagation();
                speakListenWord(matchedEntry.itemId, tokenBtn);
            });
            frag.append(tokenBtn);
            pos += matchedEntry.keyword.length;
        } else {
            plainBuffer += text[pos];
            pos += 1;
        }
    }

    flushPlain();
    return frag;
}

function renderListenSentences() {
    const data = listenState.data;
    const room = appState.currentRoom;
    if (!data || !room) return;

    const sentences = data.sentences || [];
    const itemById = new Map(room.items.map((it) => [it.id, it]));
    const anyHiddenGlobally = isAnyListenScaffoldHidden();

    const frag = document.createDocumentFragment();
    sentences.forEach((sentence, idx) => {
        const isActive = idx === listenState.currentIndex;
        const isPlayingThis = isActive && listenState.isPlaying;
        const isHeard = listenState.heardIds.has(sentence.id);
        const isPeeked = listenState.revealedIds.has(sentence.id);

        const showHz = isSentenceLayerVisible(sentence.id, "hanzi");
        const showPy = isSentenceLayerVisible(sentence.id, "pinyin");
        const showMean = isSentenceLayerVisible(sentence.id, "meaning");
        const allHidden = !showHz && !showPy && !showMean;

        const card = document.createElement("div");
        card.className = "sentence-card";
        card.setAttribute("role", "listitem");
        card.dataset.index = String(idx);
        card.dataset.sentenceId = sentence.id;
        if (isActive) card.classList.add("is-active");
        if (isPlayingThis) card.classList.add("is-playing");
        if (isHeard) card.classList.add("is-heard");

        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "sentence-play-btn";
        playBtn.disabled = !speechSupported;
        playBtn.setAttribute(
            "aria-label",
            isPlayingThis ? `Dừng câu ${idx + 1}` : `Nghe câu ${idx + 1}`
        );
        playBtn.title = isPlayingThis ? `Dừng câu ${idx + 1}` : `Nghe câu ${idx + 1}`;
        playBtn.append(isPlayingThis ? createMiniStopSvg() : createMiniPlaySvg());
        playBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            if (isPlayingThis) {
                pauseListening();
            } else {
                speakListeningSentence(idx, "single");
            }
        });

        const body = document.createElement("div");
        body.className = "sentence-body";

        const metaRow = document.createElement("div");
        metaRow.className = "sentence-meta-row";

        const numGroup = document.createElement("span");
        numGroup.className = "sentence-num-group";
        const num = document.createElement("span");
        num.className = "sentence-num";
        num.textContent = `CÂU ${String(idx + 1).padStart(2, "0")}`;
        const heardCheck = document.createElement("span");
        heardCheck.className = "sentence-heard-check";
        heardCheck.textContent = "✓ Đã nghe";
        numGroup.append(num, heardCheck);
        metaRow.append(numGroup);

        if (anyHiddenGlobally) {
            const peekBtn = document.createElement("button");
            peekBtn.type = "button";
            peekBtn.className = "sentence-peek-btn";
            peekBtn.setAttribute("aria-pressed", String(isPeeked));
            peekBtn.textContent = isPeeked ? "Ẩn lại" : "Hé lộ câu này";
            peekBtn.addEventListener("click", (event) => {
                event.stopPropagation();
                if (listenState.revealedIds.has(sentence.id)) {
                    listenState.revealedIds.delete(sentence.id);
                } else {
                    listenState.revealedIds.add(sentence.id);
                }
                renderListenSentences();
                if (idx === listenState.currentIndex) {
                    updateListenSpotlight();
                }
            });
            metaRow.append(peekBtn);
        }

        body.append(metaRow);

        if (allHidden) {
            const placeholder = document.createElement("p");
            placeholder.className = "sentence-blind-placeholder";
            placeholder.textContent = "Đang ẩn chữ — bấm nút phát bên trái để nghe, rồi bấm «Hé lộ câu này» để tự kiểm tra.";
            body.append(placeholder);
        } else {
            if (showHz) {
                const hzP = document.createElement("p");
                hzP.className = "sentence-hanzi";
                hzP.lang = "zh-CN";
                hzP.append(buildHighlightedHanziFragment(sentence, itemById));
                body.append(hzP);
            }
            if (showPy) {
                const pyP = document.createElement("p");
                pyP.className = "sentence-pinyin";
                pyP.lang = "zh-Latn-pinyin";
                pyP.textContent = sentence.pinyin || "";
                body.append(pyP);
            }
            if (showMean) {
                const meanP = document.createElement("p");
                meanP.className = "sentence-meaning";
                meanP.textContent = sentence.meaning || "";
                body.append(meanP);
            }
        }

        card.append(playBtn, body);
        card.addEventListener("click", () => {
            if (listenState.isPlaying && idx !== listenState.currentIndex) {
                speakListeningSentence(idx, listenState.playMode || "single");
            } else {
                selectListenSentence(idx);
            }
        });

        frag.append(card);
    });

    dom.listenSentences.replaceChildren(frag);
}

function syncListenControls() {
    const sentences = listenState.data?.sentences || [];
    const total = sentences.length;
    const rate = appState.store.prefs.listenRate;
    const { listenShowHanzi, listenShowPinyin, listenShowMeaning } = appState.store.prefs;
    const allHidden = !listenShowHanzi && !listenShowPinyin && !listenShowMeaning;

    dom.listenSpeedBtns.forEach((btn) => {
        const btnRate = Number(btn.dataset.rate);
        btn.setAttribute("aria-pressed", String(btnRate === rate));
    });

    dom.listenSoundwave.classList.toggle("is-active", listenState.isPlaying);
    dom.listenSceneCard?.classList.toggle("is-speaking", listenState.isPlaying);

    dom.listenPlayAllBtn.disabled = !speechSupported || total === 0;
    dom.listenPlayAllBtn.classList.toggle("is-playing", listenState.isPlaying);
    dom.listenPlayAllBtn.querySelector(".icon-play")?.toggleAttribute("hidden", listenState.isPlaying);
    dom.listenPlayAllBtn.querySelector(".icon-pause")?.toggleAttribute("hidden", !listenState.isPlaying);
    dom.listenPlayAllLabel.textContent = listenState.isPlaying
        ? "Tạm dừng"
        : listenState.isPaused
            ? "Tiếp tục nghe"
            : "Nghe cả bài";

    dom.listenStopBtn.disabled = !speechSupported || (!listenState.isPlaying && !listenState.isPaused && listenState.currentIndex === 0);
    dom.listenPrevBtn.disabled = total <= 1 || listenState.currentIndex <= 0;
    dom.listenNextBtn.disabled = total <= 1 || listenState.currentIndex >= total - 1;
    dom.listenLoopBtn.setAttribute("aria-pressed", String(listenState.loopSingle));

    dom.listenProgress.max = Math.max(1, total);
    const heard = listenState.heardIds.size;
    dom.listenProgress.value = listenState.isPlaying ? Math.max(heard, listenState.currentIndex + 1) : heard;
    dom.listenHeardCount.textContent = `${heard} / ${total} câu`;

    dom.listenToggleHanziBtn.setAttribute("aria-pressed", String(listenShowHanzi));
    dom.listenTogglePinyinBtn.setAttribute("aria-pressed", String(listenShowPinyin));
    dom.listenToggleMeaningBtn.setAttribute("aria-pressed", String(listenShowMeaning));
    dom.listenBlindBtn.classList.toggle("is-blind-active", allHidden);
    dom.listenBlindLabel.textContent = allHidden ? "Hiện tất cả" : "Nghe chay";

    dom.listenNoSpeech.hidden = speechSupported;
}

function selectListenSentence(index, { scroll = false } = {}) {
    const sentences = listenState.data?.sentences || [];
    if (!sentences.length) return;
    const clamped = Math.max(0, Math.min(sentences.length - 1, index));
    listenState.currentIndex = clamped;
    listenState.finished = false;
    if (!listenState.isPlaying) {
        dom.listenLiveText.textContent = `Đang chọn câu ${clamped + 1} / ${sentences.length}`;
    }
    updateListenSpotlight();
    renderListenSentences();
    syncListenControls();

    if (scroll) {
        const card = dom.listenSentences.querySelector(`.sentence-card[data-index="${clamped}"]`);
        card?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    }
}

function speakListeningSentence(index, mode = "single") {
    const sentences = listenState.data?.sentences || [];
    if (!sentences.length || !speechSupported) return;
    const clamped = Math.max(0, Math.min(sentences.length - 1, index));
    const sentence = sentences[clamped];
    if (!sentence) return;

    const token = ++listenState.playbackToken;
    clearListenNextTimer();
    try {
        window.speechSynthesis.cancel();
    } catch {
        // Ignore cancel errors.
    }

    listenState.currentIndex = clamped;
    listenState.isPlaying = true;
    listenState.isPaused = false;
    listenState.finished = false;
    listenState.playMode = mode;

    const rate = appState.store.prefs.listenRate;
    const loopSuffix = listenState.loopSingle ? " · Lặp câu" : "";
    dom.listenLiveText.textContent = `Đang đọc câu ${clamped + 1} / ${sentences.length} (${rate}x${loopSuffix})…`;

    updateListenSpotlight();
    renderListenSentences();
    syncListenControls();

    if (window.innerWidth > 900 || clamped > 0) {
        const activeCard = dom.listenSentences.querySelector(`.sentence-card[data-index="${clamped}"]`);
        activeCard?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
    }

    try {
        const utterance = new SpeechSynthesisUtterance(sentence.hanzi);
        utterance.lang = "zh-CN";
        utterance.rate = rate;
        if (!cachedZhVoice) cachedZhVoice = pickChineseVoice();
        if (cachedZhVoice) utterance.voice = cachedZhVoice;

        utterance.onend = () => {
            if (token !== listenState.playbackToken) return;
            listenState.heardIds.add(sentence.id);
            if (listenState.heardIds.size >= sentences.length) {
                markListeningCompleted({ incrementRuns: false });
            }

            if (listenState.loopSingle) {
                listenState.nextTimerId = setTimeout(() => {
                    listenState.nextTimerId = null;
                    if (token !== listenState.playbackToken) return;
                    speakListeningSentence(clamped, mode);
                }, 650);
                renderListenSentences();
                syncListenControls();
                return;
            }

            if (listenState.playMode === "all") {
                if (clamped + 1 < sentences.length) {
                    renderListenSentences();
                    syncListenControls();
                    listenState.nextTimerId = setTimeout(() => {
                        listenState.nextTimerId = null;
                        if (token !== listenState.playbackToken) return;
                        speakListeningSentence(clamped + 1, "all");
                    }, 480);
                    return;
                }
                // Completed full story!
                listenState.isPlaying = false;
                listenState.isPaused = false;
                listenState.finished = true;
                listenState.playMode = null;
                markListeningCompleted({ incrementRuns: true });
                dom.listenLiveText.textContent = `✓ Đã nghe trọn ${sentences.length} / ${sentences.length} câu!`;
                renderListenSentences();
                syncListenControls();
                return;
            }

            // Single-sentence finish
            listenState.isPlaying = false;
            listenState.isPaused = false;
            listenState.playMode = null;
            dom.listenLiveText.textContent = `Đã đọc xong câu ${clamped + 1} / ${sentences.length}`;
            renderListenSentences();
            syncListenControls();
        };

        utterance.onerror = (event) => {
            if (token !== listenState.playbackToken) return;
            if (event?.error === "canceled" || event?.error === "interrupted") return;
            listenState.isPlaying = false;
            listenState.isPaused = false;
            listenState.playMode = null;
            dom.listenLiveText.textContent = "Không phát được âm thanh câu này — bấm phát để thử lại.";
            renderListenSentences();
            syncListenControls();
        };

        window.speechSynthesis.speak(utterance);
    } catch {
        if (token !== listenState.playbackToken) return;
        listenState.isPlaying = false;
        listenState.isPaused = false;
        listenState.playMode = null;
        dom.listenLiveText.textContent = "Trình duyệt chưa thể phát âm thanh lúc này.";
        renderListenSentences();
        syncListenControls();
    }
}

async function fetchListeningData(meta) {
    if (appState.listeningCache.has(meta.slug)) {
        return appState.listeningCache.get(meta.slug);
    }
    const response = await fetch(`${meta.path}/listening.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.sentences) || !data.sentences.length) {
        throw new Error("Dữ liệu bài nghe trống.");
    }
    appState.listeningCache.set(meta.slug, data);
    return data;
}

function renderListeningStudio(data) {
    const room = appState.currentRoom;
    if (!room || !data) return;

    listenState.slug = appState.currentSlug;
    listenState.data = data;
    listenState.currentIndex = 0;
    listenState.isPlaying = false;
    listenState.isPaused = false;
    listenState.finished = false;
    listenState.playMode = null;
    listenState.heardIds = new Set();
    listenState.revealedIds = new Set();

    const progress = getLessonProgress(appState.currentSlug);
    dom.listenLevelTag.textContent = data.level || "HSK 1-3";
    dom.listenDoneBadge.hidden = !progress.listenCompleted;
    dom.listenStoryTitle.textContent = data.title || room.title;
    dom.listenStoryHanzi.textContent = data.titleHanzi || room.titleHanzi || "";
    dom.listenStoryPinyin.textContent = data.titlePinyin || room.titlePinyin || "";
    dom.listenStoryReading.hidden = !dom.listenStoryHanzi.textContent;
    dom.listenContextVi.textContent = data.contextVi || "";
    dom.listenContextVi.hidden = !data.contextVi;

    const total = data.sentences.length;
    dom.listenSentenceCountPill.textContent = `${total} câu`;
    dom.listenLiveText.textContent = `Sẵn sàng · Câu 1 / ${total}`;

    renderListenScene(room, appState.currentImageBase);
    updateListenSpotlight();
    renderListenSentences();
    syncListenControls();
    updateListenTabBadge();

    dom.listenStatus.hidden = true;
    dom.listenWorkspace.hidden = false;
}

async function ensureListeningLoadedForCurrentLesson() {
    const slug = appState.currentSlug;
    const meta = appState.catalog?.lessons?.find((l) => l.slug === slug);

    if (!meta) {
        dom.listenWorkspace.hidden = true;
        dom.listenStatus.textContent = "Bài luyện nghe chỉ khả dụng khi mở đầy đủ danh mục trong datas/.";
        dom.listenStatus.hidden = false;
        return;
    }

    if (listenState.slug === slug && listenState.data) {
        dom.listenStatus.hidden = true;
        dom.listenWorkspace.hidden = false;
        syncListenControls();
        return;
    }

    const reqId = ++listenState.loadRequestId;
    dom.listenWorkspace.hidden = true;
    dom.listenStatus.textContent = `Đang tải bài luyện nghe "${meta.title}"…`;
    dom.listenStatus.hidden = false;

    try {
        const data = await fetchListeningData(meta);
        if (reqId !== listenState.loadRequestId || appState.currentSlug !== slug) return;
        renderListeningStudio(data);
    } catch {
        if (reqId !== listenState.loadRequestId || appState.currentSlug !== slug) return;
        dom.listenWorkspace.hidden = true;
        dom.listenStatus.textContent = `Chưa có bài luyện nghe cho chủ đề "${meta.title}". Hãy kiểm tra tệp ${meta.path}/listening.json.`;
        dom.listenStatus.hidden = false;
    }
}

/* ---------- Mode 3: Matching Quiz Engine ---------- */

function clearAllQuizTimers() {
    stopQuizTimer();
    if (quizState.wrongTimerId) {
        clearTimeout(quizState.wrongTimerId);
        quizState.wrongTimerId = null;
    }
    for (const id of quizState.pendingTimers) {
        clearTimeout(id);
    }
    quizState.pendingTimers.clear();
}

function stopQuizTimer() {
    if (quizState.startedAt && !quizState.finished) {
        quizState.accumulatedMs += Date.now() - quizState.startedAt;
        quizState.elapsedMs = quizState.accumulatedMs;
        quizState.startedAt = null;
    }
    if (quizState.timerId) {
        clearInterval(quizState.timerId);
        quizState.timerId = null;
    }
}

function getCurrentQuizElapsedMs() {
    return quizState.accumulatedMs + (quizState.startedAt ? Date.now() - quizState.startedAt : 0);
}

function startQuizTimer() {
    if (quizState.startedAt || quizState.finished) return;
    quizState.startedAt = Date.now();
    dom.quizTimer.textContent = formatDuration(getCurrentQuizElapsedMs());
    quizState.timerId = setInterval(() => {
        if (!quizState.startedAt || quizState.finished) return;
        quizState.elapsedMs = getCurrentQuizElapsedMs();
        dom.quizTimer.textContent = formatDuration(quizState.elapsedMs);
    }, 250);
}

function scheduleQuizTimeout(callback, delayMs) {
    const runId = quizState.runId;
    const id = setTimeout(() => {
        quizState.pendingTimers.delete(id);
        if (quizState.runId !== runId) return;
        callback();
    }, delayMs);
    quizState.pendingTimers.add(id);
    return id;
}

function makeSlot(item, entering = false) {
    return {
        uid: quizState.uidCounter++,
        item,
        state: "active", // "active" | "matched" | "cleared" | "wrong"
        entering,
    };
}

function buildIndependentOrder(leftItems) {
    if (leftItems.length <= 1) return [...leftItems];
    let best = shuffle(leftItems);
    for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidate = shuffle(leftItems);
        const sameRowCount = candidate.reduce((acc, item, i) => acc + (item.id === leftItems[i].id ? 1 : 0), 0);
        if (sameRowCount <= 1) return candidate;
        best = candidate;
    }
    return best;
}

function startQuiz(items, isReviewSubset = false) {
    clearAllQuizTimers();
    quizState.runId += 1;
    quizState.isReviewSubset = isReviewSubset;

    const ordered = shuffle(items);
    quizState.pool = ordered;
    const initialCount = Math.min(QUIZ_VISIBLE_PAIRS, ordered.length);
    const initialBatch = ordered.slice(0, initialCount);
    quizState.queue = ordered.slice(initialCount);

    const leftOrder = shuffle(initialBatch);
    const rightOrder = buildIndependentOrder(leftOrder);

    quizState.leftSlots = leftOrder.map((item) => makeSlot(item, true));
    quizState.rightSlots = rightOrder.map((item) => makeSlot(item, true));
    quizState.selectedLeftUid = null;
    quizState.selectedRightUid = null;
    quizState.matchedCount = 0;
    quizState.wrongAttempts = 0;
    quizState.streak = 0;
    quizState.bestStreak = 0;
    quizState.mistakesById = new Map();
    quizState.startedAt = null;
    quizState.accumulatedMs = 0;
    quizState.elapsedMs = 0;
    quizState.lastResult = null;
    quizState.finished = false;

    dom.quizReviewBadge.hidden = !isReviewSubset;
    dom.quizBoard.hidden = false;
    dom.quizSummary.hidden = true;
    dom.quizTimer.textContent = "00:00";

    setQuizFeedback(
        "neutral",
        "Chọn 1 nghĩa tiếng Việt ở cột trái và 1 thẻ tiếng Trung tương ứng ở cột phải."
    );
    syncQuizControlStates();
    updateQuizStats();
    renderQuizBoard();
}

function syncQuizControlStates() {
    const { quizFormat, showPinyin, autoSpeak } = appState.store.prefs;
    const isPhrase = quizFormat === "phrase";
    dom.quizFormatWordBtn.setAttribute("aria-pressed", String(!isPhrase));
    dom.quizFormatPhraseBtn.setAttribute("aria-pressed", String(isPhrase));

    dom.quizTogglePinyinBtn.setAttribute("aria-pressed", String(showPinyin));
    dom.quizTogglePinyinLabel.textContent = showPinyin ? "Hiện Pinyin" : "Ẩn Pinyin (Thử thách)";
    dom.quizColZhLabel.textContent = showPinyin ? "Chữ Hán & Pinyin" : "Chữ Hán (Ẩn Pinyin)";

    if (speechSupported) {
        dom.quizToggleAudioBtn.setAttribute("aria-pressed", String(autoSpeak));
        dom.quizToggleAudioLabel.textContent = autoSpeak ? "Đọc khi đúng: Bật" : "Đọc khi đúng: Tắt";
    }
}

function setQuizFeedback(tone, textOrNodes) {
    dom.quizFeedback.classList.remove("is-ok", "is-err");
    if (tone === "ok") dom.quizFeedback.classList.add("is-ok");
    if (tone === "err") dom.quizFeedback.classList.add("is-err");

    if (typeof textOrNodes === "string") {
        dom.quizFeedback.textContent = textOrNodes;
    } else {
        dom.quizFeedback.replaceChildren(...textOrNodes);
    }
}

function updateQuizStats({ popStreak = false } = {}) {
    const total = quizState.pool.length;
    const matched = quizState.matchedCount;
    const attempts = matched + quizState.wrongAttempts;
    const accuracy = attempts > 0 ? Math.round((matched / attempts) * 100) : 100;

    dom.quizProgress.max = Math.max(1, total);
    dom.quizProgress.value = matched;
    dom.quizProgressText.textContent = `Đã ghép ${matched} / ${total} cặp`;
    dom.quizQueueText.textContent =
        quizState.queue.length > 0
            ? `Còn ${quizState.queue.length} từ chờ nạp`
            : matched < total
                ? "Đợt từ cuối cùng"
                : "Hoàn thành!";

    dom.quizStreak.textContent = quizState.streak >= 2 ? `${quizState.streak}×` : String(quizState.streak);
    dom.quizStreakPill.classList.toggle("is-hot", quizState.streak >= 2);
    if (popStreak && quizState.streak >= 2) {
        dom.quizStreakPill.classList.remove("is-pop");
        void dom.quizStreakPill.offsetWidth;
        dom.quizStreakPill.classList.add("is-pop");
    }

    dom.quizAccuracy.textContent = `${accuracy}%`;
    dom.quizMistakes.textContent = String(quizState.wrongAttempts);
}

function renderQuizBoard() {
    const showPinyin = appState.store.prefs.showPinyin;
    const format = appState.store.prefs.quizFormat;

    const leftFrag = document.createDocumentFragment();
    for (const slot of quizState.leftSlots) {
        leftFrag.append(createMatchCardElement("left", slot, format, showPinyin));
    }

    const rightFrag = document.createDocumentFragment();
    for (const slot of quizState.rightSlots) {
        rightFrag.append(createMatchCardElement("right", slot, format, showPinyin));
    }

    dom.quizColLeft.replaceChildren(leftFrag);
    dom.quizColRight.replaceChildren(rightFrag);

    // Clear one-shot entering flag so subsequent clicks do not replay enter animation.
    for (const slot of quizState.leftSlots) slot.entering = false;
    for (const slot of quizState.rightSlots) slot.entering = false;
}

function createMatchCardElement(side, slot, format, showPinyin) {
    const display = getQuizDisplay(slot.item, format);
    const isSelected =
        side === "left"
            ? quizState.selectedLeftUid === slot.uid
            : quizState.selectedRightUid === slot.uid;

    const wrap = document.createElement("div");
    wrap.className = "match-card";
    wrap.dataset.side = side;
    wrap.dataset.uid = String(slot.uid);
    wrap.dataset.itemId = slot.item.id;
    wrap.dataset.state = slot.state;

    if (isSelected) wrap.classList.add("is-selected");
    if (slot.state === "matched") wrap.classList.add("is-matched");
    if (slot.state === "cleared") wrap.classList.add("is-cleared");
    if (slot.state === "wrong") wrap.classList.add("is-wrong");
    if (slot.entering) wrap.classList.add("is-entering");

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "match-card-trigger";
    trigger.disabled = slot.state === "matched" || slot.state === "cleared";
    trigger.setAttribute("aria-pressed", String(isSelected));

    const main = document.createElement("span");
    main.className = "match-card-main";

    if (side === "left") {
        const vi = document.createElement("span");
        vi.className = "match-card-vi";
        vi.textContent = display.meaning;
        main.append(vi);
        trigger.setAttribute("aria-label", `Nghĩa tiếng Việt: ${display.meaning}`);
    } else {
        const hz = document.createElement("span");
        hz.className = "match-card-hanzi";
        hz.lang = "zh-CN";
        if (display.quantifier) {
            const qSpan = document.createElement("span");
            qSpan.className = "match-card-quantifier";
            qSpan.textContent = display.quantifier;
            const nSpan = document.createElement("span");
            nSpan.textContent = display.noun;
            hz.append(qSpan, nSpan);
        } else {
            hz.textContent = display.noun;
        }

        const py = document.createElement("span");
        py.className = "match-card-pinyin";
        py.lang = "zh-Latn-pinyin";
        py.textContent = display.pinyin;
        if (!showPinyin) py.classList.add("is-hidden-pinyin");

        main.append(hz, py);
        trigger.setAttribute(
            "aria-label",
            showPinyin
                ? `Tiếng Trung: ${display.fullHanzi}, phiên âm ${display.pinyin}`
                : `Tiếng Trung: ${display.fullHanzi}`
        );
    }

    const stateIcon = document.createElement("span");
    stateIcon.className = "match-state-icon";
    stateIcon.setAttribute("aria-hidden", "true");
    if (slot.state === "matched" || slot.state === "cleared") {
        stateIcon.textContent = "✓";
    } else if (slot.state === "wrong") {
        stateIcon.textContent = "✕";
    } else if (isSelected) {
        stateIcon.textContent = "•";
    }

    trigger.append(main, stateIcon);
    trigger.addEventListener("click", () => handleQuizCardClick(side, slot.uid));
    wrap.append(trigger);

    if (side === "right" && speechSupported) {
        const audioCol = document.createElement("div");
        audioCol.className = "match-card-audio-col";

        const speakBtn = document.createElement("button");
        speakBtn.type = "button";
        speakBtn.className = "match-speak-btn";
        speakBtn.title = `Nghe phát âm ${display.fullHanzi}`;
        speakBtn.setAttribute("aria-label", `Nghe phát âm ${display.fullHanzi}`);
        speakBtn.disabled = slot.state === "cleared";
        speakBtn.append(createSpeakerSvg());
        speakBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            speakChinese(display.fullHanzi, speakBtn);
        });

        audioCol.append(speakBtn);
        wrap.append(audioCol);
    }

    return wrap;
}

function clearActiveWrongState() {
    if (quizState.wrongTimerId) {
        clearTimeout(quizState.wrongTimerId);
        quizState.wrongTimerId = null;
    }
    let changed = false;
    for (const slot of quizState.leftSlots) {
        if (slot.state === "wrong") {
            slot.state = "active";
            changed = true;
        }
    }
    for (const slot of quizState.rightSlots) {
        if (slot.state === "wrong") {
            slot.state = "active";
            changed = true;
        }
    }
    return changed;
}

function handleQuizCardClick(side, uid) {
    if (quizState.finished) return;

    // Immediately dismiss any lingering wrong flash so rapid clicking never jams.
    clearActiveWrongState();

    const slots = side === "left" ? quizState.leftSlots : quizState.rightSlots;
    const slot = slots.find((s) => s.uid === uid);
    if (!slot || slot.state !== "active") return;

    startQuizTimer();

    if (side === "left") {
        if (quizState.selectedLeftUid === uid) {
            quizState.selectedLeftUid = null;
            setQuizFeedback("neutral", "Đã bỏ chọn. Hãy chọn 1 cặp nghĩa tiếng Việt và tiếng Trung.");
            renderQuizBoard();
            return;
        }
        quizState.selectedLeftUid = uid;
    } else {
        if (quizState.selectedRightUid === uid) {
            quizState.selectedRightUid = null;
            setQuizFeedback("neutral", "Đã bỏ chọn. Hãy chọn 1 cặp nghĩa tiếng Việt và tiếng Trung.");
            renderQuizBoard();
            return;
        }
        quizState.selectedRightUid = uid;
    }

    // If only one side selected, show gentle guidance.
    if (!quizState.selectedLeftUid || !quizState.selectedRightUid) {
        const display = getQuizDisplay(slot.item);
        if (side === "left") {
            setQuizFeedback("neutral", `Đang chọn "${display.meaning}" — hãy chọn thẻ tiếng Trung tương ứng ở cột phải.`);
        } else {
            const label = appState.store.prefs.showPinyin
                ? `${display.fullHanzi} (${display.pinyin})`
                : display.fullHanzi;
            setQuizFeedback("neutral", `Đang chọn "${label}" — hãy chọn nghĩa tiếng Việt tương ứng ở cột trái.`);
        }
        renderQuizBoard();
        return;
    }

    // Both sides selected -> evaluate pair!
    const leftSlot = quizState.leftSlots.find((s) => s.uid === quizState.selectedLeftUid);
    const rightSlot = quizState.rightSlots.find((s) => s.uid === quizState.selectedRightUid);
    quizState.selectedLeftUid = null;
    quizState.selectedRightUid = null;

    if (!leftSlot || !rightSlot || leftSlot.state !== "active" || rightSlot.state !== "active") {
        renderQuizBoard();
        return;
    }

    if (leftSlot.item.id === rightSlot.item.id) {
        handleCorrectPair(leftSlot, rightSlot);
    } else {
        handleWrongPair(leftSlot, rightSlot);
    }
}

function handleCorrectPair(leftSlot, rightSlot) {
    const display = getQuizDisplay(leftSlot.item);
    quizState.matchedCount += 1;
    quizState.streak += 1;
    if (quizState.streak > quizState.bestStreak) {
        quizState.bestStreak = quizState.streak;
    }
    leftSlot.state = "matched";
    rightSlot.state = "matched";

    const comboTag = quizState.streak >= 3 ? ` · Chuỗi ${quizState.streak}×!` : "";
    const okPrefix = document.createTextNode("✓ Chính xác! ");
    const hzSpan = document.createElement("span");
    hzSpan.className = "quiz-feedback-hanzi";
    hzSpan.lang = "zh-CN";
    hzSpan.textContent = display.fullHanzi;
    const rest = document.createTextNode(` (${display.pinyin}) — ${display.meaning}${comboTag}`);
    setQuizFeedback("ok", [okPrefix, hzSpan, rest]);

    if (speechSupported && appState.store.prefs.autoSpeak) {
        speakChinese(display.fullHanzi);
    }

    updateQuizStats({ popStreak: true });
    renderQuizBoard();

    const leftUid = leftSlot.uid;
    const rightUid = rightSlot.uid;

    scheduleQuizTimeout(() => {
        const lSlot = quizState.leftSlots.find((s) => s.uid === leftUid);
        const rSlot = quizState.rightSlots.find((s) => s.uid === rightUid);
        if (lSlot && lSlot.state === "matched") lSlot.state = "cleared";
        if (rSlot && rSlot.state === "matched") rSlot.state = "cleared";
        resolveClearedSlots();
    }, 280);
}

function handleWrongPair(leftSlot, rightSlot) {
    quizState.wrongAttempts += 1;
    quizState.streak = 0;
    leftSlot.state = "wrong";
    rightSlot.state = "wrong";

    quizState.mistakesById.set(
        leftSlot.item.id,
        (quizState.mistakesById.get(leftSlot.item.id) || 0) + 1
    );
    quizState.mistakesById.set(
        rightSlot.item.id,
        (quizState.mistakesById.get(rightSlot.item.id) || 0) + 1
    );

    setQuizFeedback("err", "✕ Chưa khớp — hãy đọc lại chữ Hán / Pinyin và thử lại nhé!");
    updateQuizStats();
    renderQuizBoard();

    const runId = quizState.runId;
    quizState.wrongTimerId = setTimeout(() => {
        quizState.wrongTimerId = null;
        if (quizState.runId !== runId) return;
        if (clearActiveWrongState()) {
            renderQuizBoard();
        }
    }, 520);
}

function resolveClearedSlots() {
    const clearedLeftIndices = [];
    const clearedRightIndices = [];
    quizState.leftSlots.forEach((slot, idx) => {
        if (slot.state === "cleared") clearedLeftIndices.push(idx);
    });
    quizState.rightSlots.forEach((slot, idx) => {
        if (slot.state === "cleared") clearedRightIndices.push(idx);
    });

    const pairCount = Math.min(clearedLeftIndices.length, clearedRightIndices.length);

    if (quizState.queue.length === 0) {
        // Queue exhausted: remove cleared cards so visible count shrinks 5 -> 4 -> 3 -> 2 -> 1 -> 0.
        if (pairCount > 0) {
            quizState.leftSlots = quizState.leftSlots.filter((s) => s.state !== "cleared");
            quizState.rightSlots = quizState.rightSlots.filter((s) => s.state !== "cleared");
        }
        updateQuizStats();
        if (quizState.leftSlots.length === 0 && quizState.rightSlots.length === 0) {
            finishQuiz();
            return;
        }
        renderQuizBoard();
        return;
    }

    // Batch refill in pairs of 2 (cross-refill) to prevent visual-position guessing.
    if (pairCount >= 2) {
        const [l1, l2] = clearedLeftIndices;
        const [r1, r2] = clearedRightIndices;

        if (quizState.queue.length >= 2) {
            const pair = [quizState.queue.shift(), quizState.queue.shift()];
            const leftAssigned = shuffle(pair);
            let rightAssigned = shuffle(pair);

            // Prevent trivial identical row mirror when both cleared slots align on same rows.
            if (l1 === r1 && l2 === r2 && leftAssigned[0].id === rightAssigned[0].id && Math.random() < 0.75) {
                rightAssigned = [rightAssigned[1], rightAssigned[0]];
            }

            quizState.leftSlots[l1] = makeSlot(leftAssigned[0], true);
            quizState.leftSlots[l2] = makeSlot(leftAssigned[1], true);
            quizState.rightSlots[r1] = makeSlot(rightAssigned[0], true);
            quizState.rightSlots[r2] = makeSlot(rightAssigned[1], true);
        } else {
            // Exactly 1 odd word left in queue: insert into 1 slot, collapse the 2nd cleared slot,
            // and gently swap the new Chinese card with 1 active unselected card so it's never a giveaway.
            const lastWord = quizState.queue.shift();
            const newLeft = makeSlot(lastWord, true);
            const newRight = makeSlot(lastWord, true);

            quizState.leftSlots[l1] = newLeft;
            quizState.leftSlots.splice(l2, 1);

            quizState.rightSlots[r1] = newRight;
            quizState.rightSlots.splice(r2, 1);

            const insertedRightIndex = quizState.rightSlots.indexOf(newRight);
            const swapCandidates = [];
            quizState.rightSlots.forEach((slot, idx) => {
                if (
                    idx !== insertedRightIndex &&
                    slot.state === "active" &&
                    slot.uid !== quizState.selectedRightUid
                ) {
                    swapCandidates.push(idx);
                }
            });
            if (swapCandidates.length > 0) {
                const swapIdx = swapCandidates[Math.floor(Math.random() * swapCandidates.length)];
                quizState.rightSlots[swapIdx].entering = true;
                [quizState.rightSlots[insertedRightIndex], quizState.rightSlots[swapIdx]] = [
                    quizState.rightSlots[swapIdx],
                    quizState.rightSlots[insertedRightIndex],
                ];
            }
        }

        updateQuizStats();
        renderQuizBoard();
        return;
    }

    // Defensive fallback: if 1 slot is cleared and no other active/matched cards remain while queue still has items.
    const hasActiveOrMatched = quizState.leftSlots.some(
        (s) => s.state === "active" || s.state === "matched"
    );
    if (pairCount === 1 && !hasActiveOrMatched && quizState.queue.length > 0) {
        const nextWord = quizState.queue.shift();
        quizState.leftSlots[clearedLeftIndices[0]] = makeSlot(nextWord, true);
        quizState.rightSlots[clearedRightIndices[0]] = makeSlot(nextWord, true);
    }

    updateQuizStats();
    renderQuizBoard();
}

function finishQuiz() {
    if (quizState.finished) {
        renderSummaryView();
        return;
    }
    stopQuizTimer();
    quizState.finished = true;
    quizState.elapsedMs = quizState.accumulatedMs;
    dom.quizTimer.textContent = formatDuration(quizState.elapsedMs);

    const total = quizState.pool.length;
    const attempts = total + quizState.wrongAttempts;
    const accuracy = attempts > 0 ? Math.round((total / attempts) * 100) : 100;

    // Persist record only for full-lesson quiz runs.
    const progressRecord = getLessonProgress(appState.currentSlug);
    let isNewRecord = false;
    if (!quizState.isReviewSubset) {
        progressRecord.quizCompletions = (progressRecord.quizCompletions || 0) + 1;
        if (progressRecord.quizBestAccuracy === null || accuracy > progressRecord.quizBestAccuracy) {
            progressRecord.quizBestAccuracy = accuracy;
            progressRecord.quizBestTimeMs = quizState.elapsedMs;
            isNewRecord = true;
        } else if (
            accuracy === progressRecord.quizBestAccuracy &&
            (progressRecord.quizBestTimeMs === null || quizState.elapsedMs < progressRecord.quizBestTimeMs)
        ) {
            progressRecord.quizBestTimeMs = quizState.elapsedMs;
            isNewRecord = true;
        }
        saveStore();
        updateActiveLessonTabProgress();
    }

    quizState.lastResult = { total, accuracy, bestStreak: quizState.bestStreak, isNewRecord };
    renderSummaryView();
}

function renderSummaryView() {
    const result = quizState.lastResult;
    if (!result) return;
    const { total, accuracy, bestStreak, isNewRecord } = result;
    const progressRecord = getLessonProgress(appState.currentSlug);

    dom.quizBoard.hidden = true;
    dom.quizSummary.hidden = false;

    const room = appState.currentRoom;
    dom.summaryTitle.textContent = quizState.isReviewSubset
        ? "Đã ôn xong các từ hay nhầm!"
        : `Hoàn thành chủ đề ${room.title}!`;

    // Cinnabar Stamp Evaluation
    dom.summarySeal.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
    dom.summaryRankLabel.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
    if (accuracy === 100) {
        dom.summarySeal.classList.add("tier-perfect");
        dom.summaryRankLabel.classList.add("tier-perfect");
        dom.summarySealHanzi.textContent = "精通";
        dom.summaryRankLabel.textContent = "Xuất sắc";
        dom.summarySubtitle.textContent = "Xuất sắc! Bạn đã ghép chính xác toàn bộ từ vựng ngay trong lần đầu tiên.";
    } else if (accuracy >= 85) {
        dom.summarySeal.classList.add("tier-good");
        dom.summaryRankLabel.classList.add("tier-good");
        dom.summarySealHanzi.textContent = "熟稔";
        dom.summaryRankLabel.textContent = "Thông thạo";
        dom.summarySubtitle.textContent = "Rất tốt! Chỉ cần ôn nhẹ vài từ bị nhầm bên dưới là bạn sẽ nhớ rất vững.";
    } else {
        dom.summarySeal.classList.add("tier-keep-going");
        dom.summaryRankLabel.classList.add("tier-keep-going");
        dom.summarySealHanzi.textContent = "精进";
        dom.summaryRankLabel.textContent = "Cố lên";
        dom.summarySubtitle.textContent = "Khởi đầu vững vàng! Hãy nghe lại các từ hay nhầm rồi bấm Ôn lại để khắc sâu trí nhớ nhé.";
    }

    dom.summaryAccuracy.textContent = `${accuracy}%`;
    dom.summaryAccuracyDetail.textContent = `${total} cặp đúng · ${quizState.wrongAttempts} lần nhầm`;
    dom.summaryStreak.textContent = `${bestStreak}×`;
    dom.summaryStreakDetail.textContent =
        bestStreak >= total && quizState.wrongAttempts === 0 && total > 0
            ? "Chuỗi liền mạch trọn bài!"
            : "Cặp đúng liên tiếp cao nhất";
    dom.summaryTime.textContent = formatDuration(quizState.elapsedMs);
    dom.summaryTimeDetail.textContent = total > 0
        ? `~${Math.max(1, Math.round(quizState.elapsedMs / 1000 / total))} giây / cặp`
        : "";

    const bestAcc = progressRecord.quizBestAccuracy ?? accuracy;
    dom.summaryBest.textContent = `${bestAcc}%`;
    dom.summaryBestDetail.textContent = quizState.isReviewSubset
        ? "Chế độ ôn tập bổ trợ"
        : isNewRecord
            ? "Kỷ lục mới của bài này!"
            : `Đã hoàn thành ${progressRecord.quizCompletions} lần`;

    // Missed words list
    const itemById = new Map(room.items.map((it) => [it.id, it]));
    const missedEntries = Array.from(quizState.mistakesById.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([id, count]) => ({ item: itemById.get(id), count }))
        .filter((entry) => Boolean(entry.item));

    if (missedEntries.length === 0) {
        dom.summaryMissedTitle.textContent = "Độ ghi nhớ tuyệt đối";
        dom.summaryMissedCount.textContent = "0 từ nhầm";
        const perfect = document.createElement("p");
        perfect.className = "missed-perfect";
        perfect.textContent = "Không có từ nào bị nhầm — bạn đã sẵn sàng chuyển sang chủ đề tiếp theo hoặc bật chế độ Ẩn Pinyin để thử thách!";
        dom.summaryMissedList.replaceChildren(perfect);
        dom.summaryReviewMissedBtn.hidden = true;
    } else {
        dom.summaryMissedTitle.textContent = "Từ hay nhầm cần ôn lại";
        dom.summaryMissedCount.textContent = `${missedEntries.length} từ`;
        const frag = document.createDocumentFragment();
        const format = appState.store.prefs.quizFormat;

        for (const { item, count } of missedEntries) {
            const display = getQuizDisplay(item, format);
            const row = document.createElement("div");
            row.className = "missed-item";

            const img = document.createElement("img");
            img.className = "missed-item-img";
            img.src = imagePath(item.image);
            img.alt = "";

            const body = document.createElement("div");
            body.className = "missed-item-body";

            const zhLine = document.createElement("div");
            zhLine.className = "missed-item-zh";
            const hz = document.createElement("span");
            hz.className = "missed-item-hanzi";
            hz.lang = "zh-CN";
            hz.textContent = display.fullHanzi;
            const py = document.createElement("span");
            py.className = "missed-item-pinyin";
            py.lang = "zh-Latn-pinyin";
            py.textContent = display.pinyin;
            const badge = document.createElement("span");
            badge.className = "missed-item-count";
            badge.textContent = `Nhầm ${count} lần`;
            zhLine.append(hz, py, badge);

            const meaning = document.createElement("div");
            meaning.className = "missed-item-meaning";
            meaning.textContent = display.meaning;

            body.append(zhLine, meaning);
            row.append(img, body);

            if (speechSupported) {
                const speakBtn = document.createElement("button");
                speakBtn.type = "button";
                speakBtn.className = "match-speak-btn";
                speakBtn.setAttribute("aria-label", `Nghe phát âm ${display.fullHanzi}`);
                speakBtn.append(createSpeakerSvg());
                speakBtn.addEventListener("click", () => speakChinese(display.fullHanzi, speakBtn));
                row.append(speakBtn);
            }

            frag.append(row);
        }

        dom.summaryMissedList.replaceChildren(frag);
        dom.summaryReviewMissedBtn.hidden = false;
        dom.summaryReviewMissedBtn.querySelector("span").textContent = `Ôn lại ${missedEntries.length} từ hay nhầm`;
        dom.summaryReviewMissedBtn.onclick = () => {
            const reviewItems = missedEntries.map((e) => e.item);
            if (reviewItems.length < 2) {
                const extras = shuffle(room.items.filter((it) => !reviewItems.includes(it)));
                reviewItems.push(...extras.slice(0, Math.min(2, extras.length)));
            }
            startQuiz(reviewItems, true);
        };
    }

    // Next lesson CTA
    const nextMeta = getNextLessonMeta();
    if (nextMeta) {
        dom.summaryNextLessonBtn.hidden = false;
        dom.summaryNextLessonLabel.textContent = `Bài tiếp: ${nextMeta.title} →`;
        dom.summaryNextLessonBtn.onclick = () => {
            selectLesson(nextMeta.slug, "learn", { updateUrl: true });
        };
    } else {
        dom.summaryNextLessonBtn.hidden = true;
    }

    setQuizFeedback("ok", `✓ Hoàn thành ${total} / ${total} cặp với độ chính xác ${accuracy}%!`);
}

function getNextLessonMeta() {
    const lessons = appState.catalog?.lessons;
    if (!Array.isArray(lessons) || lessons.length < 2) return null;
    const currentIdx = lessons.findIndex((l) => l.slug === appState.currentSlug);
    if (currentIdx === -1) return lessons[0];
    return lessons[(currentIdx + 1) % lessons.length];
}

/* ---------- Mode 4: Q&A Hanzi Input Engine (这是什么？) ---------- */

function toHalfWidthAscii(str) {
    return Array.from(str)
        .map((ch) => {
            const code = ch.charCodeAt(0);
            if (code >= 0xff01 && code <= 0xff5e) {
                return String.fromCharCode(code - 0xfee0);
            }
            return ch;
        })
        .join("");
}

function normalizeChineseAnswer(raw) {
    if (typeof raw !== "string") return "";
    let s = toHalfWidthAscii(raw);
    // Strip all whitespace including full-width space \u3000
    s = s.replace(/[\s\u3000]+/g, "");
    // Strip leading/trailing Chinese & ASCII punctuation
    s = s.replace(/^[。\.！!？?，,、；;：:「」『』“”"']+|[。\.！!？?，,、；;：:「」『』“”"']+$/g, "");
    // Gracefully strip "这是" if learner typed the full sentence "这是电饭锅。"
    if (s.startsWith("这是") && s.length > 2) {
        s = s.slice(2);
    }
    // Normalize Latin letters (T恤 / U盘) to uppercase
    s = s.replace(/[a-z]/g, (c) => c.toUpperCase());
    return s;
}

function computeCharDiff(actualStr, expectedStr) {
    const a = Array.from(actualStr);
    const b = Array.from(expectedStr);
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

    const result = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
        if (a[i] === b[j]) {
            result.push({ type: "ok", char: a[i] });
            i += 1;
            j += 1;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
            result.push({ type: "err", char: a[i] });
            i += 1;
        } else {
            result.push({ type: "miss", char: "_" });
            j += 1;
        }
    }
    while (i < m) {
        result.push({ type: "err", char: a[i] });
        i += 1;
    }
    while (j < n) {
        result.push({ type: "miss", char: "_" });
        j += 1;
    }
    return result;
}

function formatVietnameseSentenceTail(phraseMeaning) {
    if (!phraseMeaning) return "";
    const trimmed = phraseMeaning.trim();
    if (!trimmed) return "";
    // Preserve acronyms like "USB..." while lowercasing regular Vietnamese capitals ("Một chiếc..." -> "một chiếc...")
    const first = trimmed[0];
    const second = trimmed[1] || "";
    const isAcronym = first === first.toUpperCase() && second && second === second.toUpperCase() && /[A-Z]/.test(second);
    const body = isAcronym ? trimmed : first.toLowerCase() + trimmed.slice(1);
    return `Đây là ${body}.`;
}

function updateAskTabBadge() {
    const slug = appState.currentSlug;
    if (!slug) {
        dom.askTabBadge.hidden = true;
        return;
    }
    const progress = getLessonProgress(slug);
    if (typeof progress.askBestAccuracy === "number") {
        dom.askTabBadge.textContent = `✓${progress.askBestAccuracy}%`;
        dom.askTabBadge.hidden = false;
    } else {
        dom.askTabBadge.hidden = true;
    }
}

function getAskTarget(item, format = appState.store.prefs.askFormat) {
    const display = getQuizDisplay(item, format);
    return {
        display,
        expectedText: display.fullHanzi,
        normalizedExpected: normalizeChineseAnswer(display.fullHanzi),
        normalizedBase: normalizeChineseAnswer(item.hanzi),
        normalizedPhrase: hasQuantifier(item)
            ? normalizeChineseAnswer(getPhraseParts(item).fullHanzi)
            : normalizeChineseAnswer(item.hanzi),
        charCount: Array.from(display.fullHanzi).length,
    };
}

function renderAskContextScene(room, imageBase) {
    const { width, height, background, items } = room;
    const backdrop = document.createElement("img");
    backdrop.className = "room-background";
    backdrop.src = imagePath(background, imageBase);
    backdrop.alt = "";
    backdrop.draggable = false;

    const btnMap = new Map();
    const nodes = items.map((item) => {
        const { x, y, width: itemWidth, height: itemHeight } = item;
        const el = document.createElement("div");
        el.className = "listen-object";
        el.dataset.item = item.id;
        el.style.left = percent(x, width);
        el.style.top = percent(y, height);
        el.style.width = percent(itemWidth, width);
        el.style.height = percent(itemHeight, height);

        const img = document.createElement("img");
        img.src = imagePath(item.image, imageBase);
        img.alt = "";
        img.draggable = false;
        el.append(img);
        btnMap.set(item.id, el);
        return el;
    });

    askState.sceneButtonsById = btnMap;
    askState.sceneSlugRendered = appState.currentSlug;
    dom.askContextScene.style.setProperty("--scene-ratio", `${width} / ${height}`);
    dom.askContextScene.replaceChildren(backdrop, ...nodes);
}

function syncAskScenePreviewVisibility() {
    const showScene = askState.showSceneContext;
    dom.askObjectStage.hidden = showScene;
    dom.askContextSceneWrap.hidden = !showScene;
    dom.askToggleSceneBtn.setAttribute("aria-pressed", String(showScene));
    dom.askToggleSceneLabel.textContent = showScene ? "Xem cận cảnh" : "Trong tranh";

    if (showScene && appState.currentRoom) {
        if (askState.sceneSlugRendered !== appState.currentSlug) {
            renderAskContextScene(appState.currentRoom, appState.currentImageBase);
        }
        const item = askState.pool[askState.currentIndex];
        for (const [id, el] of askState.sceneButtonsById.entries()) {
            el.classList.toggle("is-spotlight", Boolean(item && id === item.id));
        }
    }
}

function buildAskCharBank(item, expectedText) {
    const targetChars = Array.from(expectedText);
    const uniqueSet = new Set(targetChars);
    const distractors = [];
    const roomItems = appState.currentRoom?.items || [];
    const format = appState.store.prefs.askFormat;

    for (const other of shuffle(roomItems)) {
        if (other.id === item.id) continue;
        const source = format === "phrase" && hasQuantifier(other)
            ? getPhraseParts(other).fullHanzi
            : other.hanzi;
        for (const ch of Array.from(source)) {
            if (!uniqueSet.has(ch) && !distractors.includes(ch)) {
                distractors.push(ch);
            }
        }
    }

    const desiredSize = Math.min(10, Math.max(8, uniqueSet.size + 4));
    const neededDistractors = Math.max(0, desiredSize - uniqueSet.size);
    const chosen = [...uniqueSet, ...shuffle(distractors).slice(0, neededDistractors)];
    return shuffle(chosen);
}

function renderAskCharBank() {
    const visible =
        askState.phase === "answering" &&
        (appState.store.prefs.askShowBank || askState.currentForceBank);
    dom.askCharBank.hidden = !visible;
    if (!visible) return;

    const disabled = askState.phase !== "answering";
    dom.askBankBackspaceBtn.disabled = disabled;
    dom.askBankClearBtn.disabled = disabled;

    const frag = document.createDocumentFragment();
    for (const ch of askState.currentBankChars) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "bank-tile";
        btn.lang = "zh-CN";
        btn.textContent = ch;
        btn.disabled = disabled;
        btn.setAttribute("aria-label", `Điền chữ ${ch}`);
        btn.addEventListener("click", () => {
            if (askState.phase !== "answering") return;
            dom.askInput.value += ch;
            dom.askAnswerCard.classList.remove("is-wrong", "is-partial");
            if (window.innerWidth > 680) {
                dom.askInput.focus();
            }
        });
        frag.append(btn);
    }
    dom.askBankTiles.replaceChildren(frag);
}

function renderAskHints() {
    const item = askState.pool[askState.currentIndex];
    if (!item || askState.hintsUsed <= 0) {
        dom.askHintsArea.hidden = true;
        dom.askHintsArea.replaceChildren();
        return;
    }

    const target = getAskTarget(item);
    const frag = document.createDocumentFragment();

    // Tier 1: Vietnamese meaning
    const h1 = document.createElement("span");
    h1.className = "ask-hint-pill";
    const t1 = document.createElement("span");
    t1.className = "ask-hint-tag";
    t1.textContent = "Nghĩa";
    const v1 = document.createElement("strong");
    v1.textContent = target.display.meaning;
    h1.append(t1, v1);
    frag.append(h1);

    // Tier 2: Full Pinyin
    if (askState.hintsUsed >= 2) {
        const h2 = document.createElement("span");
        h2.className = "ask-hint-pill";
        const t2 = document.createElement("span");
        t2.className = "ask-hint-tag";
        t2.textContent = "Pinyin";
        const v2 = document.createElement("span");
        v2.className = "ask-hint-val-py";
        v2.lang = "zh-Latn-pinyin";
        v2.textContent = target.display.pinyin;
        h2.append(t2, v2);
        frag.append(h2);
    }

    // Tier 3: First character mask (or open bank for 1-char nouns)
    if (askState.hintsUsed >= 3) {
        const chars = Array.from(target.expectedText);
        const h3 = document.createElement("span");
        h3.className = "ask-hint-pill";
        const t3 = document.createElement("span");
        t3.className = "ask-hint-tag";
        t3.textContent = "Mở đầu";
        const v3 = document.createElement("span");
        if (chars.length <= 1) {
            v3.textContent = "Từ 1 chữ — chọn trong Khay ghép chữ bên dưới!";
        } else {
            v3.className = "ask-hint-val-hz";
            v3.lang = "zh-CN";
            v3.textContent = `${chars[0]} ${Array(chars.length - 1).fill("_").join(" ")}`;
        }
        h3.append(t3, v3);
        frag.append(h3);
    }

    dom.askHintsArea.replaceChildren(frag);
    dom.askHintsArea.hidden = false;
}

function syncAskControlStates() {
    const { askFormat, askShowBank, askAutoSpeak } = appState.store.prefs;
    const isPhrase = askFormat === "phrase";
    dom.askFormatWordBtn.setAttribute("aria-pressed", String(!isPhrase));
    dom.askFormatPhraseBtn.setAttribute("aria-pressed", String(isPhrase));

    dom.askToggleBankBtn.setAttribute("aria-pressed", String(askShowBank));
    dom.askToggleBankLabel.textContent = askShowBank ? "Khay ghép chữ: Bật" : "Khay ghép chữ";

    if (speechSupported) {
        dom.askToggleAudioBtn.setAttribute("aria-pressed", String(askAutoSpeak));
        dom.askToggleAudioLabel.textContent = askAutoSpeak ? "Tự đọc đáp án: Bật" : "Tự đọc đáp án: Tắt";
    }
}

function updateAskStats({ popStreak = false } = {}) {
    const total = askState.pool.length;
    const completed = askState.phase === "finished"
        ? total
        : askState.phase === "resolved"
            ? askState.currentIndex + 1
            : askState.currentIndex;
    const attempts = completed + askState.totalWrongAttempts;
    const accuracy = attempts > 0 ? Math.round((askState.selfSolvedCount / attempts) * 100) : 100;

    dom.askProgress.max = Math.max(1, total);
    dom.askProgress.value = completed;
    dom.askProgressText.textContent =
        askState.phase === "finished"
            ? `Đã hoàn thành ${total} / ${total} câu`
            : `Câu ${Math.min(askState.currentIndex + 1, total)} / ${total}`;
    const remaining = Math.max(0, total - completed);
    dom.askRemainingText.textContent = remaining > 0 ? `Còn ${remaining} câu` : "Hoàn thành!";

    dom.askStreak.textContent = askState.streak >= 2 ? `${askState.streak}×` : String(askState.streak);
    dom.askStreakPill.classList.toggle("is-hot", askState.streak >= 2);
    if (popStreak && askState.streak >= 2) {
        dom.askStreakPill.classList.remove("is-pop");
        void dom.askStreakPill.offsetWidth;
        dom.askStreakPill.classList.add("is-pop");
    }

    dom.askCleanCount.textContent = String(askState.cleanSolvedCount);
    dom.askAccuracy.textContent = `${Math.max(0, Math.min(100, accuracy))}%`;
}

function startAskSession(items, isReviewSubset = false) {
    askState.slug = appState.currentSlug;
    askState.pool = shuffle(items);
    askState.currentIndex = 0;
    askState.isReviewSubset = isReviewSubset;
    askState.phase = "answering";
    askState.hintsUsed = 0;
    askState.currentWrongTries = 0;
    askState.currentForceBank = false;
    askState.showSceneContext = false;
    askState.selfSolvedCount = 0;
    askState.cleanSolvedCount = 0;
    askState.totalWrongAttempts = 0;
    askState.streak = 0;
    askState.bestStreak = 0;
    askState.reviewRecords = new Map();
    askState.lastResult = null;
    askState.isComposing = false;

    dom.askReviewBadge.hidden = !isReviewSubset;
    dom.askStage.hidden = false;
    dom.askSummary.hidden = true;

    syncAskControlStates();
    renderAskQuestion();
}

function renderAskQuestion() {
    const item = askState.pool[askState.currentIndex];
    const room = appState.currentRoom;
    if (!item || !room) return;

    askState.phase = "answering";
    askState.hintsUsed = 0;
    askState.currentWrongTries = 0;
    askState.currentForceBank = false;

    const target = getAskTarget(item);
    askState.currentBankChars = buildAskCharBank(item, target.expectedText);

    dom.askTopicChip.textContent = room.titleHanzi
        ? `${room.title} · ${room.titleHanzi}`
        : room.title;
    dom.askItemImage.src = imagePath(item.image);
    dom.askItemImage.alt = "Đồ vật cần trả lời bằng chữ Hán";
    syncAskScenePreviewVisibility();

    const modeHint = appState.store.prefs.askFormat === "phrase" && hasQuantifier(item)
        ? `${target.charCount} chữ (kèm lượng từ)`
        : `${target.charCount} chữ`;
    dom.askLengthPill.textContent = modeHint;

    dom.askInput.value = "";
    dom.askInput.readOnly = false;
    dom.askInput.placeholder =
        appState.store.prefs.askFormat === "phrase" && hasQuantifier(item)
            ? "Ví dụ: 一个…"
            : "Nhập Hán tự…";

    dom.askAnswerCard.classList.remove("is-correct", "is-wrong", "is-partial");
    dom.askSubmitBtn.classList.remove("is-next");
    dom.askSubmitLabel.textContent = "Kiểm tra";
    dom.askHintBtn.hidden = false;
    dom.askHintBtn.disabled = false;
    dom.askHintLabel.textContent = "Gợi ý (0/3)";
    dom.askRevealBtn.hidden = false;

    dom.askFeedbackBox.hidden = true;
    dom.askFeedbackBox.classList.remove("is-correct", "is-wrong", "is-partial", "is-revealed");
    dom.askDiffRow.hidden = true;
    dom.askModelAnswer.hidden = true;
    dom.askSpeakAnswerBtn.hidden = true;

    renderAskHints();
    renderAskCharBank();
    updateAskStats();

    if (window.innerWidth > 680) {
        dom.askInput.focus();
    }
}

function recordAskReviewItem(item, { wrongTries = 0, hintsUsed = 0, revealed = false }) {
    if (wrongTries === 0 && hintsUsed === 0 && !revealed) return;
    const prev = askState.reviewRecords.get(item.id) || {
        item,
        wrongTries: 0,
        hintsUsed: 0,
        revealed: false,
    };
    prev.wrongTries = Math.max(prev.wrongTries, wrongTries);
    prev.hintsUsed = Math.max(prev.hintsUsed, hintsUsed);
    prev.revealed = prev.revealed || revealed;
    askState.reviewRecords.set(item.id, prev);
}

function renderAskModelAnswer(item, { tone, message }) {
    const phrase = getPhraseParts(item);
    const fullSentenceZh = `这是${phrase.fullHanzi}。`;
    const fullSentencePy = `Zhè shì ${phrase.pinyin}.`;
    const fullSentenceVi = formatVietnameseSentenceTail(phrase.meaning);

    dom.askFeedbackBox.classList.remove("is-correct", "is-wrong", "is-partial", "is-revealed");
    dom.askFeedbackBox.classList.add(tone);
    dom.askFeedbackMessage.textContent = message;
    dom.askDiffRow.hidden = true;

    dom.askModelZh.replaceChildren();
    dom.askModelZh.append(document.createTextNode("这是"));
    if (phrase.quantifier) {
        const qSpan = document.createElement("span");
        qSpan.className = "ask-model-quantifier";
        qSpan.textContent = phrase.quantifier;
        dom.askModelZh.append(qSpan);
    }
    dom.askModelZh.append(document.createTextNode(`${phrase.noun}。`));

    dom.askModelPy.textContent = fullSentencePy;
    dom.askModelVi.textContent = fullSentenceVi;
    dom.askModelAnswer.hidden = false;

    if (speechSupported) {
        dom.askSpeakAnswerBtn.hidden = false;
        dom.askSpeakAnswerBtn.onclick = () => speakChinese(fullSentenceZh, dom.askSpeakAnswerBtn);
        if (appState.store.prefs.askAutoSpeak) {
            speakChinese(fullSentenceZh, dom.askSpeakAnswerBtn);
        }
    } else {
        dom.askSpeakAnswerBtn.hidden = true;
    }

    dom.askFeedbackBox.hidden = false;
}

function resolveAskQuestion(item, { solvedBySelf, tone, message, fillDisplay }) {
    askState.phase = "resolved";
    dom.askInput.value = fillDisplay;
    dom.askInput.readOnly = true;

    dom.askAnswerCard.classList.remove("is-wrong", "is-partial", "is-correct");
    if (solvedBySelf) {
        dom.askAnswerCard.classList.add("is-correct");
    }

    const isLast = askState.currentIndex >= askState.pool.length - 1;
    dom.askSubmitBtn.classList.add("is-next");
    dom.askSubmitLabel.textContent = isLast ? "Xem kết quả" : "Câu tiếp theo";
    dom.askHintBtn.hidden = true;
    dom.askRevealBtn.hidden = true;

    recordAskReviewItem(item, {
        wrongTries: askState.currentWrongTries,
        hintsUsed: askState.hintsUsed,
        revealed: !solvedBySelf,
    });

    renderAskModelAnswer(item, { tone, message });
    renderAskCharBank();
    updateAskStats({ popStreak: solvedBySelf });
}

function focusAskInputIfAppropriate() {
    const usingBank = appState.store.prefs.askShowBank || askState.currentForceBank;
    if (window.innerWidth > 680 || !usingBank) {
        dom.askInput.focus();
    }
}

function submitAskAnswer() {
    if (askState.phase !== "answering") return;
    const item = askState.pool[askState.currentIndex];
    if (!item) return;

    const raw = dom.askInput.value;
    const norm = normalizeChineseAnswer(raw);

    if (!norm) {
        dom.askAnswerCard.classList.remove("is-wrong");
        void dom.askAnswerCard.offsetWidth;
        dom.askAnswerCard.classList.add("is-wrong");
        dom.askFeedbackBox.classList.remove("is-correct", "is-wrong", "is-partial", "is-revealed");
        dom.askFeedbackBox.classList.add("is-partial");
        dom.askFeedbackMessage.textContent = "Bạn hãy nhập chữ Hán (hoặc bật «Khay ghép chữ») rồi bấm Kiểm tra nhé!";
        dom.askDiffRow.hidden = true;
        dom.askModelAnswer.hidden = true;
        dom.askSpeakAnswerBtn.hidden = true;
        dom.askFeedbackBox.hidden = false;
        focusAskInputIfAppropriate();
        return;
    }

    const target = getAskTarget(item);
    const format = appState.store.prefs.askFormat;

    const isExactMatch = norm === target.normalizedExpected;
    const isPhraseBonusInWordMode =
        format === "word" && hasQuantifier(item) && norm === target.normalizedPhrase;
    const isBaseOnlyInPhraseMode =
        format === "phrase" && hasQuantifier(item) && norm === target.normalizedBase;

    if (isExactMatch || isPhraseBonusInWordMode) {
        askState.selfSolvedCount += 1;
        askState.streak += 1;
        if (askState.streak > askState.bestStreak) {
            askState.bestStreak = askState.streak;
        }
        if (askState.currentWrongTries === 0 && askState.hintsUsed === 0) {
            askState.cleanSolvedCount += 1;
        }

        const msg = isPhraseBonusInWordMode
            ? `✓ Tuyệt vời! Bạn viết đúng và nhớ luôn cả cụm lượng từ «${getPhraseParts(item).fullHanzi}»!`
            : askState.streak >= 3
                ? `✓ Chính xác! Chuỗi ${askState.streak}× liên tiếp — nhấn Enter để sang câu tiếp.`
                : "✓ Chính xác! Nhấn Enter hoặc bấm «Câu tiếp theo» để tiếp tục.";

        resolveAskQuestion(item, {
            solvedBySelf: true,
            tone: "is-correct",
            message: msg,
            fillDisplay: isPhraseBonusInWordMode ? getPhraseParts(item).fullHanzi : target.expectedText,
        });
        return;
    }

    if (isBaseOnlyInPhraseMode) {
        const qLen = Array.from(`${item.quantity.hanzi}${item.classifier.hanzi}`).length;
        dom.askAnswerCard.classList.remove("is-wrong", "is-partial");
        void dom.askAnswerCard.offsetWidth;
        dom.askAnswerCard.classList.add("is-partial");
        dom.askFeedbackBox.classList.remove("is-correct", "is-wrong", "is-partial", "is-revealed");
        dom.askFeedbackBox.classList.add("is-partial");
        dom.askFeedbackMessage.textContent =
            `Gần đúng rồi! Bạn đã viết đúng từ gốc «${item.hanzi}» — hãy thêm số lượng & lượng từ (${qLen} chữ) phía trước nhé!`;
        dom.askDiffRow.hidden = true;
        dom.askModelAnswer.hidden = true;
        dom.askSpeakAnswerBtn.hidden = true;
        dom.askFeedbackBox.hidden = false;
        focusAskInputIfAppropriate();
        return;
    }

    // Wrong answer -> increment mistake, show smart character-by-character diff!
    askState.currentWrongTries += 1;
    askState.totalWrongAttempts += 1;
    askState.streak = 0;

    dom.askAnswerCard.classList.remove("is-wrong", "is-partial");
    void dom.askAnswerCard.offsetWidth;
    dom.askAnswerCard.classList.add("is-wrong");

    dom.askFeedbackBox.classList.remove("is-correct", "is-wrong", "is-partial", "is-revealed");
    dom.askFeedbackBox.classList.add("is-wrong");
    dom.askFeedbackMessage.textContent =
        "✕ Chưa khớp — đối chiếu từng chữ bên dưới rồi sửa lại, hoặc bấm Gợi ý / Xem đáp án nhé!";
    dom.askModelAnswer.hidden = true;
    dom.askSpeakAnswerBtn.hidden = true;

    const diffTokens = computeCharDiff(norm, target.normalizedExpected);
    const diffFrag = document.createDocumentFragment();
    const diffLabel = document.createElement("span");
    diffLabel.className = "ask-diff-label";
    diffLabel.textContent = "So sánh:";
    diffFrag.append(diffLabel);
    for (const token of diffTokens) {
        const cell = document.createElement("span");
        cell.className = `diff-cell diff-${token.type}`;
        cell.lang = "zh-CN";
        cell.textContent = token.char;
        cell.title =
            token.type === "ok"
                ? "Chữ đúng"
                : token.type === "err"
                    ? "Chữ sai hoặc dư"
                    : "Còn thiếu chữ ở vị trí này";
        diffFrag.append(cell);
    }
    dom.askDiffRow.replaceChildren(diffFrag);
    dom.askDiffRow.hidden = false;
    dom.askFeedbackBox.hidden = false;

    updateAskStats();
    focusAskInputIfAppropriate();
}

function advanceAskHint() {
    if (askState.phase !== "answering") return;
    const item = askState.pool[askState.currentIndex];
    if (!item || askState.hintsUsed >= 3) return;

    askState.hintsUsed += 1;
    const target = getAskTarget(item);
    if (askState.hintsUsed === 3 && target.charCount <= 1) {
        askState.currentForceBank = true;
        renderAskCharBank();
    }

    dom.askHintLabel.textContent = `Gợi ý (${askState.hintsUsed}/3)`;
    dom.askHintBtn.disabled = askState.hintsUsed >= 3;
    renderAskHints();
}

function revealAskAnswer() {
    if (askState.phase !== "answering") return;
    const item = askState.pool[askState.currentIndex];
    if (!item) return;

    askState.streak = 0;
    const target = getAskTarget(item);
    resolveAskQuestion(item, {
        solvedBySelf: false,
        tone: "is-revealed",
        message: "Đáp án chuẩn bên dưới — hãy đọc theo và ghi nhớ để ôn lại cuối bài nhé!",
        fillDisplay: target.expectedText,
    });
}

function goToNextAskQuestion() {
    if (askState.phase !== "resolved") return;
    if (askState.currentIndex + 1 < askState.pool.length) {
        askState.currentIndex += 1;
        renderAskQuestion();
    } else {
        finishAskSession();
    }
}

function finishAskSession() {
    askState.phase = "finished";
    const total = askState.pool.length;
    const attempts = total + askState.totalWrongAttempts;
    const accuracy = attempts > 0 ? Math.round((askState.selfSolvedCount / attempts) * 100) : 100;

    const progressRecord = getLessonProgress(appState.currentSlug);
    let isNewRecord = false;
    if (!askState.isReviewSubset) {
        progressRecord.askCompletions = (progressRecord.askCompletions || 0) + 1;
        if (progressRecord.askBestAccuracy === null || accuracy > progressRecord.askBestAccuracy) {
            progressRecord.askBestAccuracy = accuracy;
            isNewRecord = true;
        }
        saveStore();
        updateAskTabBadge();
        updateActiveLessonTabProgress();
    }

    askState.lastResult = {
        total,
        accuracy,
        bestStreak: askState.bestStreak,
        cleanCount: askState.cleanSolvedCount,
        isNewRecord,
    };
    updateAskStats();
    renderAskSummary();
}

function renderAskSummary() {
    const result = askState.lastResult;
    const room = appState.currentRoom;
    if (!result || !room) return;

    const { total, accuracy, bestStreak, cleanCount, isNewRecord } = result;
    const progressRecord = getLessonProgress(appState.currentSlug);

    dom.askStage.hidden = true;
    dom.askSummary.hidden = false;

    dom.askSummaryTitle.textContent = askState.isReviewSubset
        ? "Đã ôn xong các từ cần nhớ!"
        : `Hoàn thành «这是什么？» · ${room.title}!`;

    dom.askSummarySeal.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
    dom.askSummaryRankLabel.classList.remove("tier-perfect", "tier-good", "tier-keep-going");
    if (accuracy === 100) {
        dom.askSummarySeal.classList.add("tier-perfect");
        dom.askSummaryRankLabel.classList.add("tier-perfect");
        dom.askSummarySealHanzi.textContent = "精通";
        dom.askSummaryRankLabel.textContent = "Xuất sắc";
        dom.askSummarySubtitle.textContent = "Xuất sắc! Bạn đã tự gõ chuẩn xác toàn bộ chữ Hán của chủ đề này.";
    } else if (accuracy >= 80) {
        dom.askSummarySeal.classList.add("tier-good");
        dom.askSummaryRankLabel.classList.add("tier-good");
        dom.askSummarySealHanzi.textContent = "熟稔";
        dom.askSummaryRankLabel.textContent = "Thông thạo";
        dom.askSummarySubtitle.textContent = "Rất ấn tượng! Ôn nhanh vài từ bên dưới để viết trôi chảy không cần gợi ý nhé.";
    } else {
        dom.askSummarySeal.classList.add("tier-keep-going");
        dom.askSummaryRankLabel.classList.add("tier-keep-going");
        dom.askSummarySealHanzi.textContent = "精进";
        dom.askSummaryRankLabel.textContent = "Cố lên";
        dom.askSummarySubtitle.textContent = "Gõ chữ Hán cần luyện đều tay — hãy bấm Ôn lại các từ cần nhớ bên dưới nhé!";
    }

    dom.askSummaryAccuracy.textContent = `${accuracy}%`;
    dom.askSummaryAccuracyDetail.textContent = `${askState.selfSolvedCount}/${total} câu tự trả lời · ${askState.totalWrongAttempts} lần nhầm`;
    dom.askSummaryStreak.textContent = `${bestStreak}×`;
    dom.askSummaryStreakDetail.textContent =
        bestStreak >= total && askState.totalWrongAttempts === 0 && total > 0
            ? "Chuỗi chuẩn xác trọn bài!"
            : "Câu đúng liên tiếp cao nhất";
    dom.askSummaryClean.textContent = `${cleanCount} / ${total}`;

    const bestAcc = progressRecord.askBestAccuracy ?? accuracy;
    dom.askSummaryBest.textContent = `${bestAcc}%`;
    dom.askSummaryBestDetail.textContent = askState.isReviewSubset
        ? "Chế độ ôn tập bổ trợ"
        : isNewRecord
            ? "Kỷ lục mới của bài này!"
            : `Đã hoàn thành ${progressRecord.askCompletions} lần`;

    const reviewEntries = Array.from(askState.reviewRecords.values()).sort((a, b) => {
        const scoreA = (a.revealed ? 10 : 0) + a.wrongTries * 3 + a.hintsUsed;
        const scoreB = (b.revealed ? 10 : 0) + b.wrongTries * 3 + b.hintsUsed;
        return scoreB - scoreA;
    });

    if (reviewEntries.length === 0) {
        dom.askSummaryMissedTitle.textContent = "Viết Hán tự hoàn hảo";
        dom.askSummaryMissedCount.textContent = "0 từ cần ôn";
        const perfect = document.createElement("p");
        perfect.className = "missed-perfect";
        perfect.textContent = "Bạn đã viết chính xác toàn bộ từ mà không cần gợi ý — thử bật chế độ «Cụm lượng từ» để nâng cấp thử thách!";
        dom.askSummaryMissedList.replaceChildren(perfect);
        dom.askSummaryReviewBtn.hidden = true;
    } else {
        dom.askSummaryMissedTitle.textContent = "Từ cần ôn lại";
        dom.askSummaryMissedCount.textContent = `${reviewEntries.length} từ`;
        const frag = document.createDocumentFragment();
        const format = appState.store.prefs.askFormat;

        for (const entry of reviewEntries) {
            const { item, wrongTries, hintsUsed, revealed } = entry;
            const display = getQuizDisplay(item, format);
            const row = document.createElement("div");
            row.className = "missed-item";

            const img = document.createElement("img");
            img.className = "missed-item-img";
            img.src = imagePath(item.image);
            img.alt = "";

            const body = document.createElement("div");
            body.className = "missed-item-body";

            const zhLine = document.createElement("div");
            zhLine.className = "missed-item-zh";
            const hz = document.createElement("span");
            hz.className = "missed-item-hanzi";
            hz.lang = "zh-CN";
            hz.textContent = display.fullHanzi;
            const py = document.createElement("span");
            py.className = "missed-item-pinyin";
            py.lang = "zh-Latn-pinyin";
            py.textContent = display.pinyin;
            const reason = document.createElement("span");
            reason.className = "missed-item-count";
            reason.textContent = revealed
                ? "Xem đáp án"
                : wrongTries > 0
                    ? `Nhầm ${wrongTries} lần`
                    : `Gợi ý ${hintsUsed}/3`;
            zhLine.append(hz, py, reason);

            const meaning = document.createElement("div");
            meaning.className = "missed-item-meaning";
            meaning.textContent = display.meaning;

            body.append(zhLine, meaning);
            row.append(img, body);

            if (speechSupported) {
                const speakBtn = document.createElement("button");
                speakBtn.type = "button";
                speakBtn.className = "match-speak-btn";
                speakBtn.setAttribute("aria-label", `Nghe phát âm ${display.fullHanzi}`);
                speakBtn.append(createSpeakerSvg());
                speakBtn.addEventListener("click", () => speakChinese(display.fullHanzi, speakBtn));
                row.append(speakBtn);
            }

            frag.append(row);
        }

        dom.askSummaryMissedList.replaceChildren(frag);
        dom.askSummaryReviewBtn.hidden = false;
        dom.askSummaryReviewBtn.querySelector("span").textContent = `Ôn lại ${reviewEntries.length} từ cần nhớ`;
        dom.askSummaryReviewBtn.onclick = () => {
            startAskSession(reviewEntries.map((e) => e.item), true);
        };
    }

    const nextMeta = getNextLessonMeta();
    if (nextMeta) {
        dom.askSummaryNextLessonBtn.hidden = false;
        dom.askSummaryNextLessonLabel.textContent = `Bài tiếp: ${nextMeta.title} →`;
        dom.askSummaryNextLessonBtn.onclick = () => {
            selectLesson(nextMeta.slug, "ask", { updateUrl: true });
        };
    } else {
        dom.askSummaryNextLessonBtn.hidden = true;
    }
}

/* ---------- Data Fetching ---------- */

async function fetchLessonData(meta) {
    if (appState.lessonCache.has(meta.slug)) {
        return appState.lessonCache.get(meta.slug);
    }
    const response = await fetch(`${meta.path}/data.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    appState.lessonCache.set(meta.slug, data);
    return data;
}

async function selectLesson(
    slug,
    mode = "learn",
    { updateUrl = true, replaceUrl = false, songSlug = null, clipSlug = null, segId = null } = {}
) {
    const meta = appState.catalog?.lessons?.find((l) => l.slug === slug);
    if (!meta) return;

    dom.status.textContent = `Đang tải chủ đề "${meta.title}"…`;
    dom.status.hidden = false;

    try {
        clearAllQuizTimers();
        stopListeningPlayback({ resetIndex: true, silentStatus: true });
        if (appState.currentMode === "sing" && mode !== "sing") {
            window.GocTiengTrungSing?.onLeave?.();
        }
        if (appState.currentMode === "real-listen" && mode !== "real-listen") {
            window.GocTiengTrungRealListen?.onLeave?.();
        }
        listenState.slug = null;
        listenState.data = null;

        const room = await fetchLessonData(meta);
        appState.store.lastLesson = meta.slug;
        saveStore();

        renderRoom(room, { slug: meta.slug, imageBase: `${meta.path}/images` });
        updateListenTabBadge();
        updateAskTabBadge();
        renderLessonMenu();
        setMode(mode, { updateUrl: false, resetQuiz: true, resetAsk: true, songSlug, clipSlug, segId });

        if (updateUrl) {
            syncUrl(meta.slug, appState.currentMode, replaceUrl, {
                songSlug: appState.currentMode === "sing" ? (appState.currentSongSlug || songSlug) : null,
                clipSlug: appState.currentMode === "real-listen" ? (appState.currentClipSlug || clipSlug) : null,
            });
        }

        // Smoothly bring active ribbon pill into view.
        const activeTab = dom.lessonMenu.querySelector(`.lesson-tab[data-slug="${meta.slug}"]`);
        activeTab?.scrollIntoView?.({ block: "nearest", inline: "center", behavior: "smooth" });
        requestAnimationFrame(updateRibbonArrowStates);
    } catch {
        dom.status.textContent = `Chưa tải được chủ đề "${meta.title}". Hãy kiểm tra tệp ${meta.path}/data.json rồi tải lại trang.`;
        dom.status.hidden = false;
    }
}

async function initApp() {
    if (location.protocol === "file:") {
        dom.status.hidden = true;
        dom.fileFallback.hidden = false;
        return;
    }

    const route = readRouteFromUrl();

    try {
        const res = await fetch(CATALOG_URL, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const catalog = await res.json();
        if (!Array.isArray(catalog.lessons) || !catalog.lessons.length) {
            throw new Error("Danh mục bài học trống.");
        }
        appState.catalog = catalog;

        const hasSlug = (s) => Boolean(s && catalog.lessons.some((l) => l.slug === s));
        const targetSlug = hasSlug(route.lesson)
            ? route.lesson
            : hasSlug(appState.store.lastLesson)
                ? appState.store.lastLesson
                : hasSlug(catalog.defaultLesson)
                    ? catalog.defaultLesson
                    : catalog.lessons[0].slug;

        await selectLesson(targetSlug, route.mode, {
            updateUrl: true,
            replaceUrl: true,
            songSlug: route.song,
            clipSlug: route.clip,
            segId: route.seg,
        });
        return;
    } catch {
        // Graceful fallback to legacy single lesson in data/data.json
        try {
            const legacyRes = await fetch(LEGACY_DATA_URL, { cache: "no-store" });
            if (!legacyRes.ok) throw new Error(`HTTP ${legacyRes.status}`);
            const room = await legacyRes.json();
            renderRoom(room, { slug: "default", imageBase: "data/images" });
            setMode(route.mode, {
                updateUrl: false,
                resetQuiz: true,
                songSlug: route.song,
                clipSlug: route.clip,
                segId: route.seg,
            });
        } catch {
            dom.status.textContent = "Chưa tải được dữ liệu bài học. Hãy mở bằng mo-web.cmd hoặc chọn tệp data.json bên dưới.";
            dom.status.hidden = false;
            dom.fileFallback.hidden = false;
        }
    }
}

/* ---------- Event Wiring ---------- */

// Topic Ribbon scrolling & Handbook modal
dom.ribbonPrevBtn.addEventListener("click", () => {
    dom.lessonMenu.scrollBy({ left: -280, behavior: "smooth" });
});

dom.ribbonNextBtn.addEventListener("click", () => {
    dom.lessonMenu.scrollBy({ left: 280, behavior: "smooth" });
});

dom.lessonMenu.addEventListener("scroll", updateRibbonArrowStates, { passive: true });
new ResizeObserver(updateRibbonArrowStates).observe(dom.lessonMenu);

dom.openHandbookBtn.addEventListener("click", () => openHandbookModal(dom.openHandbookBtn));
dom.overallProgressPill.addEventListener("click", () => openHandbookModal(dom.overallProgressPill));
dom.closeHandbookBtn.addEventListener("click", () => closeHandbookModal());
dom.handbookBackdrop.addEventListener("click", () => closeHandbookModal());

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && appState.modalOpen) {
        event.preventDefault();
        closeHandbookModal();
    }
});

// Mode tabs
dom.tabLearn.addEventListener("click", () => {
    if (appState.currentMode !== "learn") {
        setMode("learn", { updateUrl: true });
    }
});

dom.tabListen.addEventListener("click", () => {
    if (appState.currentMode !== "listen") {
        setMode("listen", { updateUrl: true });
    }
});

dom.tabQuiz.addEventListener("click", () => {
    if (appState.currentMode !== "quiz") {
        setMode("quiz", { updateUrl: true, resetQuiz: quizState.finished || !quizState.pool.length });
    }
});

dom.tabAsk.addEventListener("click", () => {
    if (appState.currentMode !== "ask") {
        setMode("ask", { updateUrl: true, resetAsk: askState.phase === "finished" || !askState.pool.length });
    }
});

dom.tabSing?.addEventListener("click", () => {
    if (appState.currentMode !== "sing") {
        setMode("sing", { updateUrl: true });
    }
});

dom.tabRealListen?.addEventListener("click", () => {
    if (appState.currentMode !== "real-listen") {
        setMode("real-listen", { updateUrl: true });
    }
});

dom.startQuizCta.addEventListener("click", () => {
    setMode("quiz", { updateUrl: true, resetQuiz: true });
});

dom.listenToQuizCta.addEventListener("click", () => {
    setMode("quiz", { updateUrl: true, resetQuiz: true });
});

// Listening Studio controls
dom.listenPlayAllBtn.addEventListener("click", () => {
    if (!listenState.data?.sentences?.length) return;
    if (listenState.isPlaying) {
        pauseListening();
    } else {
        const startIdx = listenState.finished ? 0 : listenState.currentIndex;
        speakListeningSentence(startIdx, "all");
    }
});

dom.listenStopBtn.addEventListener("click", () => {
    stopListeningPlayback({ resetIndex: true });
});

dom.listenPrevBtn.addEventListener("click", () => {
    if (!listenState.data?.sentences?.length) return;
    const prevIdx = Math.max(0, listenState.currentIndex - 1);
    if (listenState.isPlaying) {
        speakListeningSentence(prevIdx, listenState.playMode || "single");
    } else {
        selectListenSentence(prevIdx, { scroll: true });
    }
});

dom.listenNextBtn.addEventListener("click", () => {
    const total = listenState.data?.sentences?.length || 0;
    if (!total) return;
    const nextIdx = Math.min(total - 1, listenState.currentIndex + 1);
    if (listenState.isPlaying) {
        speakListeningSentence(nextIdx, listenState.playMode || "single");
    } else {
        selectListenSentence(nextIdx, { scroll: true });
    }
});

dom.listenLoopBtn.addEventListener("click", () => {
    listenState.loopSingle = !listenState.loopSingle;
    if (listenState.isPlaying) {
        const total = listenState.data?.sentences?.length || 0;
        const rate = appState.store.prefs.listenRate;
        const loopSuffix = listenState.loopSingle ? " · Lặp câu" : "";
        dom.listenLiveText.textContent = `Đang đọc câu ${listenState.currentIndex + 1} / ${total} (${rate}x${loopSuffix})…`;
    }
    syncListenControls();
});

dom.listenSpeedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        const rate = normalizeListenRate(btn.dataset.rate);
        if (appState.store.prefs.listenRate === rate) return;
        appState.store.prefs.listenRate = rate;
        saveStore();
        syncListenControls();

        if (listenState.isPlaying) {
            speakListeningSentence(listenState.currentIndex, listenState.playMode || "single");
        } else if (listenState.data?.sentences?.length) {
            const total = listenState.data.sentences.length;
            dom.listenLiveText.textContent = `Tốc độ ${rate}x · Câu ${listenState.currentIndex + 1} / ${total}`;
        }
    });
});

function updateListenScaffoldPref(key, value) {
    appState.store.prefs[key] = value;
    // If all 3 layers are now visible again, clear per-sentence peek overrides cleanly.
    if (!isAnyListenScaffoldHidden()) {
        listenState.revealedIds.clear();
    }
    saveStore();
    updateListenSpotlight();
    renderListenSentences();
    syncListenControls();
}

dom.listenToggleHanziBtn.addEventListener("click", () => {
    updateListenScaffoldPref("listenShowHanzi", !appState.store.prefs.listenShowHanzi);
});

dom.listenTogglePinyinBtn.addEventListener("click", () => {
    updateListenScaffoldPref("listenShowPinyin", !appState.store.prefs.listenShowPinyin);
});

dom.listenToggleMeaningBtn.addEventListener("click", () => {
    updateListenScaffoldPref("listenShowMeaning", !appState.store.prefs.listenShowMeaning);
});

dom.listenBlindBtn.addEventListener("click", () => {
    const allHidden =
        !appState.store.prefs.listenShowHanzi &&
        !appState.store.prefs.listenShowPinyin &&
        !appState.store.prefs.listenShowMeaning;
    const nextVal = allHidden;
    appState.store.prefs.listenShowHanzi = nextVal;
    appState.store.prefs.listenShowPinyin = nextVal;
    appState.store.prefs.listenShowMeaning = nextVal;
    listenState.revealedIds.clear();
    saveStore();
    updateListenSpotlight();
    renderListenSentences();
    syncListenControls();
});

window.addEventListener("pagehide", () => {
    stopListeningPlayback({ resetIndex: false, silentStatus: true });
    window.GocTiengTrungSing?.onLeave?.();
    window.GocTiengTrungRealListen?.onLeave?.();
});

// Learn controls
dom.prevWordBtn.addEventListener("click", () => {
    selectLearnItem(appState.selectedItemIndex - 1, { markVisited: true, scrollToObject: true });
});

dom.nextWordBtn.addEventListener("click", () => {
    selectLearnItem(appState.selectedItemIndex + 1, { markVisited: true, scrollToObject: true });
});

dom.speakWordBtn.addEventListener("click", () => {
    const item = appState.currentRoom?.items?.[appState.selectedItemIndex];
    if (!item) return;
    speakChinese(getPhraseParts(item).fullHanzi, dom.speakWordBtn);
});

dom.hintUnvisitedBtn.addEventListener("click", () => {
    const room = appState.currentRoom;
    if (!room) return;
    const visitedSet = new Set(getLessonProgress(appState.currentSlug).visited);
    const nextUnvisitedIndex = room.items.findIndex((it) => !visitedSet.has(it.id));
    if (nextUnvisitedIndex === -1) return;
    selectLearnItem(nextUnvisitedIndex, { markVisited: true, scrollToObject: true, pulseHint: true });
});

dom.toggleWordlistBtn.addEventListener("click", () => {
    appState.wordlistOpen = !appState.wordlistOpen;
    dom.vocabDrawer.hidden = !appState.wordlistOpen;
    dom.toggleWordlistBtn.setAttribute("aria-expanded", String(appState.wordlistOpen));
});

function syncFeedbackForCurrentSelection(fallbackNotice = null) {
    if (quizState.finished) return;
    if (quizState.selectedLeftUid) {
        const leftSlot = quizState.leftSlots.find((s) => s.uid === quizState.selectedLeftUid);
        if (leftSlot) {
            const display = getQuizDisplay(leftSlot.item);
            setQuizFeedback(
                "neutral",
                `Đang chọn "${display.meaning}" — hãy chọn thẻ tiếng Trung tương ứng ở cột phải.`
            );
            return;
        }
    }
    if (quizState.selectedRightUid) {
        const rightSlot = quizState.rightSlots.find((s) => s.uid === quizState.selectedRightUid);
        if (rightSlot) {
            const display = getQuizDisplay(rightSlot.item);
            const label = appState.store.prefs.showPinyin
                ? `${display.fullHanzi} (${display.pinyin})`
                : display.fullHanzi;
            setQuizFeedback(
                "neutral",
                `Đang chọn "${label}" — hãy chọn nghĩa tiếng Việt tương ứng ở cột trái.`
            );
            return;
        }
    }
    if (fallbackNotice) {
        setQuizFeedback("neutral", fallbackNotice);
    }
}

// Quiz controls
dom.quizFormatWordBtn.addEventListener("click", () => {
    if (appState.store.prefs.quizFormat === "word") return;
    appState.store.prefs.quizFormat = "word";
    saveStore();
    syncQuizControlStates();
    if (!quizState.finished) {
        renderQuizBoard();
        syncFeedbackForCurrentSelection("Đã chuyển sang chế độ ghép Từ gốc.");
    } else {
        renderSummaryView();
    }
});

dom.quizFormatPhraseBtn.addEventListener("click", () => {
    if (appState.store.prefs.quizFormat === "phrase") return;
    appState.store.prefs.quizFormat = "phrase";
    saveStore();
    syncQuizControlStates();
    if (!quizState.finished) {
        renderQuizBoard();
        syncFeedbackForCurrentSelection("Đã chuyển sang chế độ ghép Cụm lượng từ.");
    } else {
        renderSummaryView();
    }
});

dom.quizTogglePinyinBtn.addEventListener("click", () => {
    appState.store.prefs.showPinyin = !appState.store.prefs.showPinyin;
    saveStore();
    syncQuizControlStates();
    if (!quizState.finished) {
        renderQuizBoard();
        syncFeedbackForCurrentSelection(
            appState.store.prefs.showPinyin
                ? "Đã bật hiển thị Pinyin."
                : "Đã bật chế độ Ẩn Pinyin (Thử thách) — hãy ghi nhớ mặt chữ Hán nhé!"
        );
    }
});

dom.quizToggleAudioBtn.addEventListener("click", () => {
    appState.store.prefs.autoSpeak = !appState.store.prefs.autoSpeak;
    saveStore();
    syncQuizControlStates();
});

dom.quizRestartBtn.addEventListener("click", () => {
    if (!appState.currentRoom) return;
    startQuiz(appState.currentRoom.items, false);
});

dom.summaryReplayBtn.addEventListener("click", () => {
    if (!appState.currentRoom) return;
    startQuiz(appState.currentRoom.items, false);
});

dom.summaryBackLearnBtn.addEventListener("click", () => {
    setMode("learn", { updateUrl: true });
});

// Mode 4: Q&A Hanzi Input controls & IME-safe keyboard handling
dom.askFormatWordBtn.addEventListener("click", () => {
    if (appState.store.prefs.askFormat === "word") return;
    appState.store.prefs.askFormat = "word";
    saveStore();
    syncAskControlStates();
    if (askState.phase === "finished") {
        renderAskSummary();
    } else if (askState.phase === "answering" && askState.pool.length) {
        renderAskQuestion();
    }
});

dom.askFormatPhraseBtn.addEventListener("click", () => {
    if (appState.store.prefs.askFormat === "phrase") return;
    appState.store.prefs.askFormat = "phrase";
    saveStore();
    syncAskControlStates();
    if (askState.phase === "finished") {
        renderAskSummary();
    } else if (askState.phase === "answering" && askState.pool.length) {
        renderAskQuestion();
    }
});

dom.askToggleBankBtn.addEventListener("click", () => {
    appState.store.prefs.askShowBank = !appState.store.prefs.askShowBank;
    saveStore();
    syncAskControlStates();
    renderAskCharBank();
});

dom.askToggleAudioBtn.addEventListener("click", () => {
    appState.store.prefs.askAutoSpeak = !appState.store.prefs.askAutoSpeak;
    saveStore();
    syncAskControlStates();
});

dom.askRestartBtn.addEventListener("click", () => {
    if (!appState.currentRoom) return;
    startAskSession(appState.currentRoom.items, false);
});

dom.askToggleSceneBtn.addEventListener("click", () => {
    askState.showSceneContext = !askState.showSceneContext;
    syncAskScenePreviewVisibility();
});

dom.askSpeakQuestionBtn.addEventListener("click", () => {
    speakChinese("这是什么？", dom.askSpeakQuestionBtn);
});

dom.askInput.addEventListener("compositionstart", () => {
    askState.isComposing = true;
});

dom.askInput.addEventListener("compositionend", () => {
    askState.isComposing = false;
    askState.lastCompositionEndAt = performance.now();
});

dom.askInput.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const justFinishedIME = performance.now() - askState.lastCompositionEndAt < 120;
    if (event.isComposing || askState.isComposing || event.keyCode === 229 || justFinishedIME) {
        return;
    }
    event.preventDefault();
    if (askState.phase === "answering") {
        submitAskAnswer();
    } else if (askState.phase === "resolved") {
        goToNextAskQuestion();
    }
});

dom.askSubmitBtn.addEventListener("click", () => {
    if (askState.phase === "answering") {
        submitAskAnswer();
    } else if (askState.phase === "resolved") {
        goToNextAskQuestion();
    }
});

dom.askHintBtn.addEventListener("click", () => {
    advanceAskHint();
});

dom.askRevealBtn.addEventListener("click", () => {
    revealAskAnswer();
});

dom.askBankBackspaceBtn.addEventListener("click", () => {
    if (askState.phase !== "answering") return;
    const chars = Array.from(dom.askInput.value);
    chars.pop();
    dom.askInput.value = chars.join("");
});

dom.askBankClearBtn.addEventListener("click", () => {
    if (askState.phase !== "answering") return;
    dom.askInput.value = "";
});

dom.askSummaryReplayBtn.addEventListener("click", () => {
    if (!appState.currentRoom) return;
    startAskSession(appState.currentRoom.items, false);
});

dom.askSummaryBackLearnBtn.addEventListener("click", () => {
    setMode("learn", { updateUrl: true });
});

// File picker fallback
dom.fileInput.addEventListener("change", async () => {
    const file = dom.fileInput.files[0];
    if (!file) return;
    try {
        const room = JSON.parse(await file.text());
        renderRoom(room, { slug: "local-file", imageBase: "data/images" });
        setMode("learn", { updateUrl: false, resetQuiz: true });
    } catch {
        dom.status.textContent = "Chưa tải được chủ đề. Hãy chọn đúng tệp data.json hợp lệ.";
        dom.status.hidden = false;
    } finally {
        dom.fileInput.value = "";
    }
});

// Browser back/forward navigation
window.addEventListener("popstate", () => {
    if (!appState.catalog) return;
    const route = readRouteFromUrl();
    const hasSlug = route.lesson && appState.catalog.lessons.some((l) => l.slug === route.lesson);
    const targetSlug = hasSlug ? route.lesson : appState.currentSlug;
    if (targetSlug && targetSlug !== appState.currentSlug) {
        selectLesson(targetSlug, route.mode, {
            updateUrl: false,
            songSlug: route.song,
            clipSlug: route.clip,
            segId: route.seg,
        });
    } else if (route.mode !== appState.currentMode) {
        setMode(route.mode, {
            updateUrl: false,
            songSlug: route.song,
            clipSlug: route.clip,
            segId: route.seg,
        });
    } else if (route.mode === "sing" && route.song && route.song !== appState.currentSongSlug) {
        window.GocTiengTrungSing?.loadSong?.(route.song, { updateUrl: false });
    } else if (route.mode === "real-listen" && route.clip && route.clip !== appState.currentClipSlug) {
        window.GocTiengTrungRealListen?.loadClip?.(route.clip, { updateUrl: false, segId: route.seg });
    }
});

// Responsive scroll caption
new ResizeObserver(() => {
    const canScroll = dom.roomScroll.scrollWidth > dom.roomScroll.clientWidth + 2;
    dom.roomCaption.textContent = canScroll
        ? "Vuốt hoặc cuộn ngang để xem cả hình, rồi bấm vào vật để mở thẻ từ."
        : "Bấm trực tiếp vào vật trong hình để mở thẻ từ.";
}).observe(dom.roomScroll);

/* ---------- Shared YouTube IFrame API Loader & Media Exclusivity (§5.2) ---------- */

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
                    } catch {
                        // Ignore external handler error.
                    }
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
            (yt) => {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    resolve(yt);
                }
            },
            (err) => {
                if (!settled) {
                    settled = true;
                    clearTimeout(timer);
                    reject(err);
                }
            }
        );
    });
}

function pauseOtherMedia(activeMode) {
    if (activeMode !== "listen") {
        stopListeningPlayback({ resetIndex: false });
    }
    if (activeMode !== "sing") {
        (window.GocTiengTrungSing?.pauseMedia || window.GocTiengTrungSing?.onLeave)?.();
    }
    if (activeMode !== "real-listen") {
        (window.GocTiengTrungRealListen?.pauseMedia || window.GocTiengTrungRealListen?.onLeave)?.();
    }
}

// Public bridge for modular singing.js and real-listening.js
window.GocTiengTrungApp = {
    speechSupported,
    getChineseVoice() {
        if (!speechSupported) return null;
        if (!cachedZhVoice) cachedZhVoice = pickChineseVoice();
        return cachedZhVoice;
    },
    speakChinese,
    loadYouTubeIframeAPI,
    pauseOtherMedia,
    isSingMode() {
        return appState.currentMode === "sing";
    },
    getRequestedSongSlug() {
        return appState.pendingSongSlug || appState.currentSongSlug || readRouteFromUrl().song || null;
    },
    setSingTabBadge(text) {
        if (!dom.singTabBadge) return;
        const val = typeof text === "string" ? text.trim() : "";
        dom.singTabBadge.textContent = val;
        dom.singTabBadge.hidden = !val;
    },
    updateSingHeader({ titleVi, titleHanzi, titlePinyin, accentColor, songSlug, updateUrl = false, replaceUrl = false } = {}) {
        if (songSlug) {
            appState.currentSongSlug = songSlug;
            appState.pendingSongSlug = null;
        }
        appState.singHeaderMeta = {
            titleVi: titleVi || "",
            titleHanzi: titleHanzi || "",
            titlePinyin: titlePinyin || "",
            accentColor: accentColor || "",
            songSlug: songSlug || appState.currentSongSlug || "",
        };
        if (appState.currentMode === "sing") {
            applySingHeader(appState.singHeaderMeta);
            updateDocumentTitle();
            if (updateUrl && appState.currentSlug && appState.currentSongSlug) {
                syncUrl(appState.currentSlug, "sing", replaceUrl, { songSlug: appState.currentSongSlug, clipSlug: null });
            }
        }
    },
    isRealListenMode() {
        return appState.currentMode === "real-listen";
    },
    getRequestedClipSlug() {
        return appState.pendingClipSlug || appState.currentClipSlug || readRouteFromUrl().clip || null;
    },
    getRequestedSegmentId() {
        const seg = appState.pendingSegmentId || readRouteFromUrl().seg || null;
        appState.pendingSegmentId = null;
        return seg;
    },
    setRealListenTabBadge(text) {
        if (!dom.realListenTabBadge) return;
        const val = typeof text === "string" ? text.trim() : "";
        dom.realListenTabBadge.textContent = val;
        dom.realListenTabBadge.hidden = !val;
    },
    updateRealListenHeader({ titleVi, titleHanzi, titlePinyin, accentColor, clipSlug, updateUrl = false, replaceUrl = false } = {}) {
        if (clipSlug) {
            appState.currentClipSlug = clipSlug;
            appState.pendingClipSlug = null;
        }
        appState.realListenHeaderMeta = {
            titleVi: titleVi || "",
            titleHanzi: titleHanzi || "",
            titlePinyin: titlePinyin || "",
            accentColor: accentColor || "",
            clipSlug: clipSlug || appState.currentClipSlug || "",
        };
        if (appState.currentMode === "real-listen") {
            applyRealListenHeader(appState.realListenHeaderMeta);
            updateDocumentTitle();
            if (updateUrl && appState.currentSlug && appState.currentClipSlug) {
                syncUrl(appState.currentSlug, "real-listen", replaceUrl, {
                    songSlug: null,
                    clipSlug: appState.currentClipSlug,
                });
            }
        }
    },
};

initApp();
