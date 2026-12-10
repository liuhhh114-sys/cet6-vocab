(() => {
  'use strict';

  const STORAGE_KEY = 'cet6_vocab_progress_v1';
  const PREFS_KEY = 'cet6_vocab_prefs_v1';
  const ESSAY_CHECKS_KEY = 'cet6_essay_checks_v1';
  const VALID_STATUSES = ['unfamiliar', 'fuzzy', 'mastered'];
  const VIEW_ORDER = { list: 0, card: 1, essay: 2 };
  const ESSAY_TAB_ORDER = { skeleton: 0, blocks: 1, assembler: 2, samples: 3 };
  const HOUR_MS = 60 * 60 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const MASTERED_INTERVAL_DAYS = [1, 3, 7, 15, 30];
  const MAX_REQUEUES_PER_WORD = 2;

  const SPEAK_ICON_HTML = `
    <svg class="ico" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3.5 8h3l4-3.5v11L6.5 12h-3V8Z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
      <path d="M13.2 7.2a4 4 0 0 1 0 5.6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
    </svg>
    <span class="speak-wave" aria-hidden="true"><i></i><i></i><i></i></span>
  `;

  const STATUS_META = {
    unfamiliar: { label: '生疏', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="currentColor"/></svg>' },
    fuzzy: { label: '模糊', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 2a4 4 0 0 0 0 8Z" fill="currentColor"/></svg>' },
    mastered: { label: '已掌握', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.7 9.6 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
  };

  const SORT_MODES = [
    { id: 'default', label: '考频优先' },
    { id: 'due', label: '待复习优先' },
    { id: 'priority', label: '生疏优先' },
    { id: 'alpha', label: 'A-Z' }
  ];

  const state = {
    words: [],
    updatedAt: '',
    progress: loadJSON(STORAGE_KEY, {}),
    prefs: Object.assign({ globalMask: false, autoSpeak: false, clozeMode: false, sortIndex: 0, sampleBannerDismissed: false, theme: null }, loadJSON(PREFS_KEY, {})),
    view: 'list',
    filterStatus: 'all',
    filterBatch: 'all',
    search: '',
    expandedId: null,
    peekedIds: new Set(),
    deck: [],
    deckIndex: 0,
    requeueCounts: {},
    cardRevealed: false,
    cardHintShown: false,
    onlyDueCards: false,
    deckCompleted: false,
    cardTransitioning: false,
    lastCounts: { unfam: -1, fuzzy: -1, mastered: -1 },

    /* Essay Template State */
    essayData: null,
    essayTab: 'skeleton',
    essayMask: 'full',
    essayChecks: loadJSON(ESSAY_CHECKS_KEY, { passes: {}, checklist: {} }),
    essayPeeked: new Set(),
    essayRevealedKws: new Set(),
    lastPeekedEssayId: null,
    assembler: {
      openingId: 'open-1',
      blockCode: 'U',
      theme: 'digital literacy',
      extra: 'AI tools',
      customLead: ''
    }
  };

  const el = {
    topbar: document.getElementById('topbar'),
    topbarTitle: document.getElementById('topbarTitle'),
    activeBatchTag: document.getElementById('activeBatchTag'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    metaThemeColor: document.getElementById('metaThemeColor'),
    globalMaskBtn: document.getElementById('globalMaskBtn'),
    globalMaskLabel: document.getElementById('globalMaskLabel'),
    vocabSummaryWrap: document.getElementById('vocabSummaryWrap'),
    essaySummaryWrap: document.getElementById('essaySummaryWrap'),
    essayProgressPill: document.getElementById('essayProgressPill'),
    densityTrack: document.getElementById('densityTrack'),
    barUnfamiliar: document.getElementById('barUnfamiliar'),
    barFuzzy: document.getElementById('barFuzzy'),
    barMastered: document.getElementById('barMastered'),
    countUnfamiliar: document.getElementById('countUnfamiliar'),
    countFuzzy: document.getElementById('countFuzzy'),
    countMastered: document.getElementById('countMastered'),
    countTotal: document.getElementById('countTotal'),
    utilityShelf: document.getElementById('utilityShelf'),
    searchInput: document.getElementById('searchInput'),
    searchClearBtn: document.getElementById('searchClearBtn'),
    batchSelect: document.getElementById('batchSelect'),
    chipAll: document.getElementById('chipAll'),
    chipUnfamiliar: document.getElementById('chipUnfamiliar'),
    chipFuzzy: document.getElementById('chipFuzzy'),
    chipMastered: document.getElementById('chipMastered'),
    sortToggleBtn: document.getElementById('sortToggleBtn'),
    sortLabel: document.getElementById('sortLabel'),
    listView: document.getElementById('listView'),
    cardView: document.getElementById('cardView'),
    essayView: document.getElementById('essayView'),
    srsStrip: document.getElementById('srsStrip'),
    srsSummaryText: document.getElementById('srsSummaryText'),
    startDueReviewBtn: document.getElementById('startDueReviewBtn'),
    sampleBanner: document.getElementById('sampleBanner'),
    dismissSampleBtn: document.getElementById('dismissSampleBtn'),
    wordList: document.getElementById('wordList'),
    emptyState: document.getElementById('emptyState'),
    errorState: document.getElementById('errorState'),
    errorDesc: document.getElementById('errorDesc'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    retryLoadBtn: document.getElementById('retryLoadBtn'),
    updatedMeta: document.getElementById('updatedMeta'),
    exportProgressBtn: document.getElementById('exportProgressBtn'),
    importProgressInput: document.getElementById('importProgressInput'),
    resetProgressBtn: document.getElementById('resetProgressBtn'),
    resetConfirmStrip: document.getElementById('resetConfirmStrip'),
    cancelResetBtn: document.getElementById('cancelResetBtn'),
    confirmResetBtn: document.getElementById('confirmResetBtn'),
    navPillThumb: document.getElementById('navPillThumb'),
    navListBtn: document.getElementById('navListBtn'),
    navCardBtn: document.getElementById('navCardBtn'),
    navEssayBtn: document.getElementById('navEssayBtn'),
    sideNavListBtn: document.getElementById('sideNavListBtn'),
    sideNavCardBtn: document.getElementById('sideNavCardBtn'),
    sideNavEssayBtn: document.getElementById('sideNavEssayBtn'),
    sidebarSubMeta: document.getElementById('sidebarSubMeta'),
    sideTotalBadge: document.getElementById('sideTotalBadge'),
    sideDueBadge: document.getElementById('sideDueBadge'),
    sideEssayBadge: document.getElementById('sideEssayBadge'),
    sideSrsText: document.getElementById('sideSrsText'),
    sideBarUnfamiliar: document.getElementById('sideBarUnfamiliar'),
    sideBarFuzzy: document.getElementById('sideBarFuzzy'),
    sideBarMastered: document.getElementById('sideBarMastered'),
    sideStartDueBtn: document.getElementById('sideStartDueBtn'),
    sidebarBatchList: document.getElementById('sidebarBatchList'),
    inspectorInner: document.getElementById('inspectorInner'),
    cardCounter: document.getElementById('cardCounter'),
    onlyDueBtn: document.getElementById('onlyDueBtn'),
    clozeModeBtn: document.getElementById('clozeModeBtn'),
    cardShuffleBtn: document.getElementById('cardShuffleBtn'),
    cardAutoSpeakBtn: document.getElementById('cardAutoSpeakBtn'),
    cardProgressFill: document.getElementById('cardProgressFill'),
    fcDeckWrap: document.getElementById('fcDeckWrap'),
    flashcard: document.getElementById('flashcard'),
    swipeBadgeLeft: document.getElementById('swipeBadgeLeft'),
    swipeBadgeRight: document.getElementById('swipeBadgeRight'),
    fcBatch: document.getElementById('fcBatch'),
    fcRequeuePill: document.getElementById('fcRequeuePill'),
    fcStubbornPill: document.getElementById('fcStubbornPill'),
    fcStatusBadge: document.getElementById('fcStatusBadge'),
    fcFrontStandard: document.getElementById('fcFrontStandard'),
    fcFrontCloze: document.getElementById('fcFrontCloze'),
    fcClozeSentence: document.getElementById('fcClozeSentence'),
    fcClozeClue: document.getElementById('fcClozeClue'),
    fcWord: document.getElementById('fcWord'),
    fcIpa: document.getElementById('fcIpa'),
    fcSpeakBtn: document.getElementById('fcSpeakBtn'),
    fcHintArea: document.getElementById('fcHintArea'),
    fcHintBtn: document.getElementById('fcHintBtn'),
    fcSentencePreview: document.getElementById('fcSentencePreview'),
    fcRevealArea: document.getElementById('fcRevealArea'),
    fcPos: document.getElementById('fcPos'),
    fcMeaningText: document.getElementById('fcMeaningText'),
    fcMemoryNotes: document.getElementById('fcMemoryNotes'),
    fcMemoryLine: document.getElementById('fcMemoryLine'),
    fcSynonymLine: document.getElementById('fcSynonymLine'),
    fcCollocation: document.getElementById('fcCollocation'),
    fcSentenceBox: document.getElementById('fcSentenceBox'),
    fcSentenceEn: document.getElementById('fcSentenceEn'),
    fcSentenceCn: document.getElementById('fcSentenceCn'),
    fcSentenceSource: document.getElementById('fcSentenceSource'),
    fcSentenceSpeakBtn: document.getElementById('fcSentenceSpeakBtn'),
    fcRevealBtn: document.getElementById('fcRevealBtn'),
    fcGradeGroup: document.getElementById('fcGradeGroup'),
    intMastered: document.getElementById('intMastered'),
    fcPrevBtn: document.getElementById('fcPrevBtn'),
    fcSkipBtn: document.getElementById('fcSkipBtn'),
    deckDone: document.getElementById('deckDone'),
    doneSummary: document.getElementById('doneSummary'),
    drillUnmasteredBtn: document.getElementById('drillUnmasteredBtn'),
    restartDeckBtn: document.getElementById('restartDeckBtn'),
    backToListBtn: document.getElementById('backToListBtn'),
    cardEmptyState: document.getElementById('cardEmptyState'),
    cardResetFilterBtn: document.getElementById('cardResetFilterBtn'),
    essaySubTabs: document.getElementById('essaySubTabs'),
    essaySegThumb: document.getElementById('essaySegThumb'),
    essayMaskBar: document.getElementById('essayMaskBar'),
    essayContent: document.getElementById('essayContent'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;
  let toastHideTimer = null;
  let themeTransitionTimer = null;

  /* Apple-style Night / Day Theme Engine */
  const darkMediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function resolveEffectiveTheme() {
    if (state.prefs.theme === 'dark' || state.prefs.theme === 'light') return state.prefs.theme;
    return darkMediaQuery && darkMediaQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(theme, animate = false) {
    const isDark = theme === 'dark';
    const root = document.documentElement;
    if (animate) {
      root.classList.add('theme-transitioning');
      clearTimeout(themeTransitionTimer);
      themeTransitionTimer = setTimeout(() => root.classList.remove('theme-transitioning'), 280);
    }
    root.dataset.theme = isDark ? 'dark' : 'light';
    if (el.metaThemeColor) {
      el.metaThemeColor.setAttribute('content', isDark ? '#0D0E12' : '#F2F2F7');
    }
    if (el.themeToggleBtn) {
      el.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      el.themeToggleBtn.setAttribute('aria-label', isDark ? '切换为日间模式' : '切换为夜间模式');
      el.themeToggleBtn.title = isDark ? '切换为日间模式 (D)' : '切换为夜间模式 (D)';
    }
  }

  function toggleTheme() {
    const next = resolveEffectiveTheme() === 'dark' ? 'light' : 'dark';
    state.prefs.theme = next;
    savePrefs();
    applyTheme(next, true);
    haptic(6);
    showToast(next === 'dark' ? '已开启夜间护眼模式' : '已切换为日间模式');
  }

  if (el.themeToggleBtn) {
    el.themeToggleBtn.addEventListener('click', toggleTheme);
  }

  if (darkMediaQuery) {
    const handleSystemTheme = (ev) => {
      if (state.prefs.theme !== 'dark' && state.prefs.theme !== 'light') {
        applyTheme(ev.matches ? 'dark' : 'light', true);
      }
    };
    if (darkMediaQuery.addEventListener) darkMediaQuery.addEventListener('change', handleSystemTheme);
    else if (darkMediaQuery.addListener) darkMediaQuery.addListener(handleSystemTheme);
  }

  /* Subtle tactile feedback (graceful no-op where unsupported) */
  function haptic(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch { /* ignore */ }
  }

  function popEl(node) {
    if (!node) return;
    node.classList.remove('is-popping');
    void node.offsetWidth;
    node.classList.add('is-popping');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress)); }
    catch { showToast('本地存储空间受限，进度未能保存'); }
  }

  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(state.prefs)); }
    catch { /* ignore */ }
  }

  function saveEssayChecks() {
    try { localStorage.setItem(ESSAY_CHECKS_KEY, JSON.stringify(state.essayChecks)); }
    catch { /* ignore */ }
  }

  function getEntry(wordId) { return state.progress[wordId] || null; }

  function getStatus(wordId) {
    const entry = getEntry(wordId);
    if (entry && VALID_STATUSES.includes(entry.status)) return entry.status;
    return 'unfamiliar';
  }

  function getLapses(wordId) {
    const entry = getEntry(wordId);
    return entry && typeof entry.lapses === 'number' ? entry.lapses : 0;
  }

  function isStubborn(wordId) {
    return getLapses(wordId) >= 2 && getStatus(wordId) !== 'mastered';
  }

  function isDue(wordId) {
    const entry = getEntry(wordId);
    if (!entry || entry.status === 'unfamiliar') return true;
    if (typeof entry.nextReviewAt === 'number') return entry.nextReviewAt <= Date.now();
    return entry.status !== 'mastered';
  }

  function getNextMasteredDays(wordId) {
    const entry = getEntry(wordId);
    const nextStreak = ((entry && entry.streak) || 0) + 1;
    return MASTERED_INTERVAL_DAYS[Math.min(nextStreak - 1, MASTERED_INTERVAL_DAYS.length - 1)];
  }

  function formatNextReview(wordId) {
    const entry = getEntry(wordId);
    if (!entry || entry.status === 'unfamiliar') return '今日待复习';
    if (typeof entry.nextReviewAt !== 'number') return entry.status === 'mastered' ? '已掌握' : '今日待复习';
    const diff = entry.nextReviewAt - Date.now();
    if (diff <= 0) return '今日到期';
    const hours = Math.ceil(diff / HOUR_MS);
    if (hours < 24) return `${hours}小时后复习`;
    const days = Math.ceil(diff / DAY_MS);
    return `${days}天后复习`;
  }

  function setStatus(wordId, status) {
    if (!VALID_STATUSES.includes(status)) return;
    const prev = state.progress[wordId] || { reviews: 0, streak: 0, lapses: 0 };
    const now = Date.now();
    let streak = prev.streak || 0;
    let lapses = prev.lapses || 0;
    let nextReviewAt = now;

    if (status === 'unfamiliar') {
      streak = 0;
      lapses += 1;
      nextReviewAt = now;
    } else if (status === 'fuzzy') {
      streak = 0;
      nextReviewAt = now + 12 * HOUR_MS;
    } else if (status === 'mastered') {
      streak += 1;
      const days = MASTERED_INTERVAL_DAYS[Math.min(streak - 1, MASTERED_INTERVAL_DAYS.length - 1)];
      nextReviewAt = now + days * DAY_MS;
    }

    state.progress[wordId] = {
      status,
      reviews: (prev.reviews || 0) + 1,
      streak,
      lapses,
      nextReviewAt,
      updatedAt: now
    };
    saveProgress();
  }

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildWordPattern(word) {
    const cleanWord = String(word || '').trim();
    if (!cleanWord) return null;
    const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const stem = cleanWord.length > 4 && cleanWord.endsWith('e')
      ? cleanWord.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      : escaped;
    return new RegExp(`\\b(${escaped}|${stem}(?:s|es|ed|ing|er|ly)?)\\b`, 'gi');
  }

  function highlightWordInSentence(sentence, word, status) {
    const safeSentence = escapeHTML(sentence);
    const pattern = buildWordPattern(word);
    if (!pattern) return safeSentence;
    return safeSentence.replace(pattern, (match) => `<mark class="hl hl--${status}">${match}</mark>`);
  }

  function clozeWordInSentence(sentence, word) {
    const safeSentence = escapeHTML(sentence);
    const pattern = buildWordPattern(word);
    if (!pattern) return safeSentence;
    return safeSentence.replace(pattern, (match) => {
      if (match.length <= 2) return `<span class="cloze-blank">____</span>`;
      const middle = '_'.repeat(Math.min(match.length - 2, 7));
      return `<span class="cloze-blank">${match[0]} ${middle} ${match[match.length - 1]}</span>`;
    });
  }

  function showToast(msg) {
    if (!msg) return;
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    el.toast.textContent = msg;
    el.toast.hidden = false;
    requestAnimationFrame(() => el.toast.classList.add('is-visible'));
    toastTimer = setTimeout(() => {
      el.toast.classList.remove('is-visible');
      toastHideTimer = setTimeout(() => { el.toast.hidden = true; }, 220);
    }, 2000);
  }

  function ensureSpeakWave(btn) {
    if (!btn) return;
    if (!btn.querySelector('.speak-wave')) {
      const span = document.createElement('span');
      span.className = 'speak-wave';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = '<i></i><i></i><i></i>';
      btn.appendChild(span);
    }
  }

  function speakText(text, triggerBtn) {
    if (!text) return;
    haptic(6);
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器不支持语音朗读');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/\[[^\]]+\]/g, 'this topic');
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'en-US';
      utter.rate = clean.includes(' ') ? 0.94 : 0.9;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => /^en[-_](US|GB)/i.test(v.lang) && /natural|samantha|google|daniel/i.test(v.name))
        || voices.find((v) => /^en[-_](US|GB)/i.test(v.lang))
        || voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utter.voice = preferred;

      document.querySelectorAll('.speak-btn.is-speaking').forEach((btn) => btn.classList.remove('is-speaking'));
      if (triggerBtn && triggerBtn.classList.contains('speak-btn')) {
        ensureSpeakWave(triggerBtn);
        triggerBtn.classList.add('is-speaking');
        utter.onend = () => triggerBtn.classList.remove('is-speaking');
        utter.onerror = () => triggerBtn.classList.remove('is-speaking');
      }
      window.speechSynthesis.speak(utter);
    } catch {
      showToast('语音播报暂不可用');
    }
  }

  function getBatchScopedWords() {
    if (state.filterBatch === 'all') return state.words;
    return state.words.filter((w) => w.batch === state.filterBatch);
  }

  function getFilteredWords() {
    const q = state.search.trim().toLowerCase();
    const batchWords = getBatchScopedWords();
    const filtered = batchWords.filter((w) => {
      const st = getStatus(w.id);
      if (state.filterStatus !== 'all' && st !== state.filterStatus) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        (w.meaning && w.meaning.toLowerCase().includes(q)) ||
        (w.collocation && w.collocation.toLowerCase().includes(q)) ||
        (w.batch && w.batch.toLowerCase().includes(q))
      );
    });

    const sortMode = SORT_MODES[state.prefs.sortIndex % SORT_MODES.length].id;
    const copy = filtered.slice();
    if (sortMode === 'alpha') {
      copy.sort((a, b) => a.word.localeCompare(b.word));
    } else if (sortMode === 'due') {
      copy.sort((a, b) => {
        const da = isDue(a.id) ? 0 : 1;
        const db = isDue(b.id) ? 0 : 1;
        if (da !== db) return da - db;
        return getLapses(b.id) - getLapses(a.id);
      });
    } else if (sortMode === 'priority') {
      const rank = { unfamiliar: 0, fuzzy: 1, mastered: 2 };
      copy.sort((a, b) => {
        const diff = rank[getStatus(a.id)] - rank[getStatus(b.id)];
        return diff !== 0 ? diff : getLapses(b.id) - getLapses(a.id);
      });
    }
    return copy;
  }

  const splitMedia = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : { matches: false };
  function isSplitView() { return Boolean(splitMedia.matches); }

  function populateBatches() {
    const counts = new Map();
    state.words.forEach((w) => {
      if (w.batch) counts.set(w.batch, (counts.get(w.batch) || 0) + 1);
    });
    const seen = Array.from(counts.keys());
    el.batchSelect.innerHTML = '<option value="all">全部考频</option>' +
      seen.map((b) => `<option value="${escapeHTML(b)}">${escapeHTML(b)}</option>`).join('');
    if (seen.includes(state.filterBatch)) el.batchSelect.value = state.filterBatch;
    else { state.filterBatch = 'all'; el.batchSelect.value = 'all'; }

    if (el.sidebarSubMeta) {
      el.sidebarSubMeta.textContent = `${state.words.length} 词 · ${seen.length} 级考频`;
    }
    renderSidebarBatches(seen, counts);
  }

  function renderSidebarBatches(seen, counts) {
    if (!el.sidebarBatchList) return;
    const batchList = seen || Array.from(new Set(state.words.map((w) => w.batch).filter(Boolean)));
    const countMap = counts || state.words.reduce((acc, w) => {
      if (w.batch) acc.set(w.batch, (acc.get(w.batch) || 0) + 1);
      return acc;
    }, new Map());

    const rows = [
      { key: 'all', label: '全部考频', num: state.words.length },
      ...batchList.map((b) => ({ key: b, label: b, num: countMap.get(b) || 0 }))
    ];

    el.sidebarBatchList.innerHTML = rows.map((r) => {
      const active = state.filterBatch === r.key;
      return `<button type="button" class="side-batch-btn${active ? ' is-active' : ''}" data-side-batch="${escapeHTML(r.key)}" role="option" aria-selected="${active}"><span>${escapeHTML(r.label)}</span><span class="side-batch-num">${r.num}</span></button>`;
    }).join('');
  }

  function updateSummary(animatePop) {
    const scoped = getBatchScopedWords();
    let unfam = 0;
    let fuzzy = 0;
    let mastered = 0;
    let dueCount = 0;
    let stubbornCount = 0;

    scoped.forEach((w) => {
      const st = getStatus(w.id);
      if (st === 'mastered') mastered += 1;
      else if (st === 'fuzzy') fuzzy += 1;
      else unfam += 1;
      if (isDue(w.id)) dueCount += 1;
      if (isStubborn(w.id)) stubbornCount += 1;
    });

    const total = scoped.length;
    el.countUnfamiliar.textContent = unfam;
    el.countFuzzy.textContent = fuzzy;
    el.countMastered.textContent = mastered;
    el.countTotal.textContent = `${total} 词`;

    if (animatePop && state.lastCounts.unfam !== -1) {
      if (unfam !== state.lastCounts.unfam) popEl(el.countUnfamiliar);
      if (fuzzy !== state.lastCounts.fuzzy) popEl(el.countFuzzy);
      if (mastered !== state.lastCounts.mastered) popEl(el.countMastered);
    }
    state.lastCounts = { unfam, fuzzy, mastered };

    el.chipAll.textContent = total;
    el.chipUnfamiliar.textContent = unfam;
    el.chipFuzzy.textContent = fuzzy;
    el.chipMastered.textContent = mastered;

    el.barUnfamiliar.style.width = total ? `${(unfam / total) * 100}%` : '0%';
    el.barFuzzy.style.width = total ? `${(fuzzy / total) * 100}%` : '0%';
    el.barMastered.style.width = total ? `${(mastered / total) * 100}%` : '0%';
    el.densityTrack.setAttribute('aria-label', `掌握度分布：生疏 ${unfam} 词，模糊 ${fuzzy} 词，已掌握 ${mastered} 词`);

    /* Sync iPad Sidebar Stats */
    if (el.sideTotalBadge) el.sideTotalBadge.textContent = total;
    if (el.sideDueBadge) el.sideDueBadge.textContent = dueCount;
    if (el.sideSrsText) el.sideSrsText.textContent = dueCount > 0 ? `待复习 ${dueCount}` : '已清空';
    if (el.sideBarUnfamiliar) el.sideBarUnfamiliar.style.width = total ? `${(unfam / total) * 100}%` : '0%';
    if (el.sideBarFuzzy) el.sideBarFuzzy.style.width = total ? `${(fuzzy / total) * 100}%` : '0%';
    if (el.sideBarMastered) el.sideBarMastered.style.width = total ? `${(mastered / total) * 100}%` : '0%';
    if (el.sideStartDueBtn) el.sideStartDueBtn.textContent = dueCount > 0 ? `开始今日复习 (${dueCount})` : '自由闪卡练习';

    el.activeBatchTag.textContent = state.filterBatch === 'all' ? '全部考频' : state.filterBatch;
    renderSidebarBatches();

    el.srsStrip.classList.toggle('is-clear', dueCount === 0);
    if (dueCount > 0) {
      const stubbornNote = stubbornCount > 0 ? `（含 ${stubbornCount} 顽固词）` : '';
      el.srsSummaryText.innerHTML = `今日待复习 <strong>${dueCount}</strong> 词${stubbornNote}`;
      el.startDueReviewBtn.textContent = '开始今日复习';
    } else {
      el.srsSummaryText.innerHTML = '今日到期词汇已全部清空';
      el.startDueReviewBtn.textContent = '自由闪卡';
    }

    const hasOnlySamples = state.words.length > 0 && state.words.every((w) => w.isSample);
    el.sampleBanner.hidden = !hasOnlySamples || Boolean(state.prefs.sampleBannerDismissed);
  }

  function updateMaskToggleUI() {
    const on = Boolean(state.prefs.globalMask);
    el.globalMaskBtn.setAttribute('aria-pressed', String(on));
    el.globalMaskLabel.textContent = on ? '显示释义' : '遮盖释义';
  }

  function updateSortUI() {
    const mode = SORT_MODES[state.prefs.sortIndex % SORT_MODES.length];
    el.sortLabel.textContent = mode.label;
  }

  function buildRowDetailHTML(item) {
    const status = getStatus(item.id);
    const matchTarget = item.match || item.word;
    const highlightedSentence = highlightWordInSentence(item.sentence, matchTarget, status);
    const nextReview = formatNextReview(item.id);
    const hasNotes = Boolean(item.memory || item.synonyms);

    const tierNum = item.freqTier || 2;
    const freqLine = item.freqTag ? `<div class="freq-meta-row"><span class="tier-pill tier-pill--${tierNum}">T${tierNum} · ${escapeHTML(item.freqTag)}</span>${item.source ? `<span class="source-tag">原笔记 ${escapeHTML(item.source)}</span>` : ''}</div>` : '';

    return `
      <div class="row-detail">
        ${freqLine}
        ${hasNotes ? `
          <div class="memory-notes">
            ${item.memory ? `<p class="memory-line"><span class="note-k">速记</span>${escapeHTML(item.memory)}</p>` : ''}
            ${item.synonyms ? `<p class="synonym-line"><span class="note-k">同义替换</span>${escapeHTML(item.synonyms)}</p>` : ''}
          </div>
        ` : ''}
        ${item.collocation ? `<p class="collocation-line">常见搭配：${escapeHTML(item.collocation)}</p>` : ''}
        ${item.sentence ? `
          <div class="sentence-box">
            <p class="sentence-en">${highlightedSentence}</p>
            ${item.sentenceCn ? `<p class="sentence-cn">${escapeHTML(item.sentenceCn)}</p>` : ''}
          </div>
        ` : ''}
        <div class="detail-meta-row">
          <span class="source-tag">${escapeHTML(item.batch || '未分类')} · ${escapeHTML(nextReview)}</span>
          ${item.sentence ? `
            <button type="button" class="sentence-speak-btn" data-action="speak-sentence">
              <svg class="ico-sm" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3.5 8h3l4-3.5v11L6.5 12h-3V8Z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
                <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
              </svg>
              <span>朗读原句</span>
            </button>
          ` : ''}
        </div>
        <div class="grade-bar" role="group" aria-label="标记掌握程度">
          <button type="button" class="grade-btn grade-btn--unfamiliar${status === 'unfamiliar' ? ' is-selected' : ''}" data-action="grade" data-grade="unfamiliar">${STATUS_META.unfamiliar.icon}生疏</button>
          <button type="button" class="grade-btn grade-btn--fuzzy${status === 'fuzzy' ? ' is-selected' : ''}" data-action="grade" data-grade="fuzzy">${STATUS_META.fuzzy.icon}模糊</button>
          <button type="button" class="grade-btn grade-btn--mastered${status === 'mastered' ? ' is-selected' : ''}" data-action="grade" data-grade="mastered">${STATUS_META.mastered.icon}已掌握</button>
        </div>
      </div>
    `;
  }

  function renderWordList() {
    const items = getFilteredWords();
    el.errorState.hidden = true;

    if (items.length === 0) {
      el.wordList.innerHTML = '';
      el.wordList.classList.remove('has-focus');
      el.emptyState.hidden = false;
      renderInspector(items);
      return;
    }

    el.emptyState.hidden = true;
    const expandedStillVisible = items.some((w) => w.id === state.expandedId);
    if (!expandedStillVisible) {
      state.expandedId = isSplitView() ? items[0].id : null;
    } else if (isSplitView() && !state.expandedId) {
      state.expandedId = items[0].id;
    }
    el.wordList.classList.toggle('has-focus', Boolean(state.expandedId));

    el.wordList.innerHTML = items.map((item) => {
      const status = getStatus(item.id);
      const meta = STATUS_META[status];
      const isExpanded = state.expandedId === item.id;
      const isRevealed = isExpanded || !state.prefs.globalMask || state.peekedIds.has(item.id);
      const stubborn = isStubborn(item.id);
      const lapses = getLapses(item.id);

      return `
        <article class="word-row${isExpanded ? ' is-expanded' : ''}" data-id="${escapeHTML(item.id)}" role="listitem">
          <div class="word-row-head">
            <button type="button" class="word-main-trigger" data-action="toggle" aria-expanded="${isExpanded}">
              <span class="word-heading-line">
                <span class="word-text">${escapeHTML(item.word)}</span>
                <span class="word-ipa">${escapeHTML(item.phonetic || '')}</span>
                ${item.freqTier ? `<span class="tier-pill tier-pill--${item.freqTier}">T${item.freqTier}</span>` : ''}
                ${stubborn ? `<span class="stubborn-pill">顽固 ×${lapses}</span>` : ''}
              </span>
            </button>
            <div class="word-row-actions">
              <button type="button" class="speak-btn" data-action="speak" aria-label="朗读 ${escapeHTML(item.word)}">${SPEAK_ICON_HTML}</button>
              <span class="status-badge status-badge--${status}">${meta.icon}${meta.label}</span>
            </div>
          </div>

          <div class="meaning-area">
            ${isRevealed
              ? `<p class="meaning-line"><span class="pos-tag">${escapeHTML(item.pos || '')}</span>${escapeHTML(item.meaning)}</p>`
              : `<button type="button" class="mask-strip" data-action="peek">轻触揭晓释义与原句</button>`
            }
          </div>

          <div class="row-detail-collapse">
            <div class="row-detail-inner">${isExpanded ? buildRowDetailHTML(item) : ''}</div>
          </div>
        </article>
      `;
    }).join('');

    renderInspector(items);
  }

  /* iPad Landscape / Desktop Sticky Reading Inspector */
  function renderInspector(cachedItems) {
    if (!el.inspectorInner) return;
    const items = cachedItems || getFilteredWords();
    if (items.length === 0) {
      el.inspectorInner.innerHTML = `<p class="empty-desc">暂无可展示的词条，请调整左侧筛选条件。</p>`;
      return;
    }

    const activeId = state.expandedId && items.some((w) => w.id === state.expandedId) ? state.expandedId : items[0].id;
    const idx = items.findIndex((w) => w.id === activeId);
    const item = items[idx >= 0 ? idx : 0];
    if (!item) return;

    const status = getStatus(item.id);
    const meta = STATUS_META[status];
    const matchTarget = item.match || item.word;
    const highlightedSentence = highlightWordInSentence(item.sentence, matchTarget, status);
    const nextReview = formatNextReview(item.id);
    const stubborn = isStubborn(item.id);
    const hasNotes = Boolean(item.memory || item.synonyms);

    el.inspectorInner.dataset.id = item.id;
    el.inspectorInner.innerHTML = `
      <div class="insp-head">
        <div>
          <h2 class="insp-word">${escapeHTML(item.word)}</h2>
          <div class="insp-ipa-row">
            <span class="word-ipa">${escapeHTML(item.phonetic || '')}</span>
            <button type="button" class="speak-btn" data-insp-action="speak" aria-label="朗读 ${escapeHTML(item.word)}">${SPEAK_ICON_HTML}</button>
            ${stubborn ? `<span class="stubborn-pill">顽固 ×${getLapses(item.id)}</span>` : ''}
          </div>
        </div>
        <span class="status-badge status-badge--${status}">${meta.icon}${meta.label}</span>
      </div>

      <p class="insp-meaning"><span class="pos-tag">${escapeHTML(item.pos || '')}</span>${escapeHTML(item.meaning)}</p>

      ${item.freqTag ? `<div class="freq-meta-row"><span class="tier-pill tier-pill--${item.freqTier || 2}">T${item.freqTier || 2} · ${escapeHTML(item.freqTag)}</span>${item.source ? `<span class="source-tag">原笔记 ${escapeHTML(item.source)}</span>` : ''}</div>` : ''}

      ${hasNotes ? `
        <div class="memory-notes">
          ${item.memory ? `<p class="memory-line"><span class="note-k">速记</span>${escapeHTML(item.memory)}</p>` : ''}
          ${item.synonyms ? `<p class="synonym-line"><span class="note-k">同义替换</span>${escapeHTML(item.synonyms)}</p>` : ''}
        </div>
      ` : ''}

      ${item.collocation ? `<p class="collocation-line">常见搭配：${escapeHTML(item.collocation)}</p>` : ''}

      ${item.sentence ? `
        <div class="sentence-box">
          <p class="sentence-en">${highlightedSentence}</p>
          ${item.sentenceCn ? `<p class="sentence-cn">${escapeHTML(item.sentenceCn)}</p>` : ''}
        </div>
      ` : ''}

      <div class="detail-meta-row">
        <span class="source-tag">${escapeHTML(item.batch || '未分类')} · ${escapeHTML(nextReview)}</span>
        ${item.sentence ? `
          <button type="button" class="sentence-speak-btn" data-insp-action="speak-sentence">
            <svg class="ico-sm" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3.5 8h3l4-3.5v11L6.5 12h-3V8Z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
              <path d="M13.5 7.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
            </svg>
            <span>朗读原句</span>
          </button>
        ` : ''}
      </div>

      <div class="grade-bar" role="group" aria-label="标记掌握程度">
        <button type="button" class="grade-btn grade-btn--unfamiliar${status === 'unfamiliar' ? ' is-selected' : ''}" data-insp-action="grade" data-grade="unfamiliar">${STATUS_META.unfamiliar.icon}生疏</button>
        <button type="button" class="grade-btn grade-btn--fuzzy${status === 'fuzzy' ? ' is-selected' : ''}" data-insp-action="grade" data-grade="fuzzy">${STATUS_META.fuzzy.icon}模糊</button>
        <button type="button" class="grade-btn grade-btn--mastered${status === 'mastered' ? ' is-selected' : ''}" data-insp-action="grade" data-grade="mastered">${STATUS_META.mastered.icon}已掌握</button>
      </div>

      <div class="insp-footer-nav">
        <button type="button" class="ghost-btn" data-insp-action="prev" ${idx <= 0 ? 'disabled' : ''}>上一个</button>
        <span class="insp-pos-meta">${idx + 1} / ${items.length}</span>
        <button type="button" class="ghost-btn" data-insp-action="next" ${idx >= items.length - 1 ? 'disabled' : ''}>下一个</button>
      </div>
    `;
  }

  function stepInspector(delta) {
    const items = getFilteredWords();
    if (items.length === 0) return;
    const curIdx = items.findIndex((w) => w.id === state.expandedId);
    const nextIdx = Math.max(0, Math.min(items.length - 1, (curIdx < 0 ? 0 : curIdx) + delta));
    const nextItem = items[nextIdx];
    if (!nextItem) return;
    toggleRowInPlace(nextItem.id, true);
    const row = el.wordList.querySelector(`.word-row[data-id="${CSS.escape(nextItem.id)}"]`);
    if (row) row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* Smooth in-place accordion expand/collapse without full-list teardown */
  function toggleRowInPlace(id, forceExpand) {
    const prevId = state.expandedId;
    const mustSelect = forceExpand || isSplitView();
    const nextId = mustSelect ? id : (prevId === id ? null : id);
    state.expandedId = nextId;

    if (prevId && prevId !== nextId) {
      const prevRow = el.wordList.querySelector(`.word-row[data-id="${CSS.escape(prevId)}"]`);
      if (prevRow) {
        prevRow.classList.remove('is-expanded');
        const trig = prevRow.querySelector('.word-main-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'false');
      }
    }

    el.wordList.classList.toggle('has-focus', Boolean(nextId));

    if (nextId) {
      const row = el.wordList.querySelector(`.word-row[data-id="${CSS.escape(nextId)}"]`);
      const item = getWordById(nextId);
      if (row && item) {
        const wasMasked = state.prefs.globalMask && !state.peekedIds.has(nextId);
        state.peekedIds.add(nextId);
        if (wasMasked) {
          const mArea = row.querySelector('.meaning-area');
          if (mArea) {
            mArea.innerHTML = `<p class="meaning-line just-revealed"><span class="pos-tag">${escapeHTML(item.pos || '')}</span>${escapeHTML(item.meaning)}</p>`;
          }
        }
        const inner = row.querySelector('.row-detail-inner');
        if (inner && !isSplitView()) inner.innerHTML = buildRowDetailHTML(item);
        const trig = row.querySelector('.word-main-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'true');
        requestAnimationFrame(() => row.classList.add('is-expanded'));
      }
    } else if (prevId) {
      const row = el.wordList.querySelector(`.word-row[data-id="${CSS.escape(prevId)}"]`);
      if (row) {
        row.classList.remove('is-expanded');
        const trig = row.querySelector('.word-main-trigger');
        if (trig) trig.setAttribute('aria-expanded', 'false');
      }
    }

    if (isSplitView()) renderInspector();
  }

  function patchRowStatusInPlace(id) {
    const row = el.wordList.querySelector(`.word-row[data-id="${CSS.escape(id)}"]`);
    const item = getWordById(id);
    if (!row || !item) return;

    const status = getStatus(id);
    const meta = STATUS_META[status];
    const badge = row.querySelector('.status-badge');
    if (badge) {
      badge.className = `status-badge status-badge--${status}`;
      badge.innerHTML = `${meta.icon}${meta.label}`;
      popEl(badge);
    }

    const heading = row.querySelector('.word-heading-line');
    if (heading) {
      const existingStub = heading.querySelector('.stubborn-pill');
      if (isStubborn(id)) {
        const text = `顽固 ×${getLapses(id)}`;
        if (existingStub) existingStub.textContent = text;
        else heading.insertAdjacentHTML('beforeend', `<span class="stubborn-pill">${text}</span>`);
      } else if (existingStub) {
        existingStub.remove();
      }
    }

    const inner = row.querySelector('.row-detail-inner');
    if (inner && row.classList.contains('is-expanded') && !isSplitView()) {
      inner.innerHTML = buildRowDetailHTML(item);
    }
    if (isSplitView() && state.expandedId === id) {
      renderInspector();
    }
  }

  /* =====================================================
     FLASHCARD DECK + TOUCH SWIPE PHYSICS
     ===================================================== */
  function buildDeck(shuffle) {
    let pool = getFilteredWords();
    if (state.onlyDueCards) {
      pool = pool.filter((w) => isDue(w.id));
      pool.sort((a, b) => {
        const rank = { unfamiliar: 0, fuzzy: 1, mastered: 2 };
        const diff = rank[getStatus(a.id)] - rank[getStatus(b.id)];
        return diff !== 0 ? diff : getLapses(b.id) - getLapses(a.id);
      });
    }
    const entries = pool.map((w) => ({ id: w.id, requeued: false }));
    if (shuffle) {
      for (let i = entries.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [entries[i], entries[j]] = [entries[j], entries[i]];
      }
    }
    state.deck = entries;
    state.deckIndex = 0;
    state.requeueCounts = {};
    state.cardRevealed = false;
    state.cardHintShown = false;
    state.deckCompleted = false;
    renderFlashcard(true);
  }

  function getWordById(id) { return state.words.find((w) => w.id === id) || null; }
  function getCurrentCard() { return state.deck[state.deckIndex] || null; }

  function resetCardTransform() {
    el.flashcard.classList.remove('is-dragging', 'swipe-exit-left', 'swipe-exit-right', 'swipe-exit-up');
    el.flashcard.style.transform = '';
    el.flashcard.style.borderColor = '';
    el.fcDeckWrap.classList.remove('is-swiping');
    el.swipeBadgeLeft.style.opacity = '0';
    el.swipeBadgeRight.style.opacity = '0';
  }

  function renderFlashcard(animateEnter) {
    const total = state.deck.length;
    const isCloze = Boolean(state.prefs.clozeMode);
    el.onlyDueBtn.setAttribute('aria-pressed', String(state.onlyDueCards));
    el.clozeModeBtn.setAttribute('aria-pressed', String(isCloze));
    el.cardAutoSpeakBtn.setAttribute('aria-pressed', String(Boolean(state.prefs.autoSpeak)));

    if (total === 0) {
      el.cardCounter.textContent = '0 / 0';
      el.cardProgressFill.style.width = '0%';
      el.fcDeckWrap.hidden = true;
      el.deckDone.hidden = true;
      el.cardEmptyState.hidden = false;
      return;
    }

    el.cardEmptyState.hidden = true;

    if (state.deckCompleted || state.deckIndex >= total) {
      el.cardCounter.textContent = `${total} / ${total}`;
      el.cardProgressFill.style.width = '100%';
      el.fcDeckWrap.hidden = true;
      el.deckDone.hidden = false;
      haptic([12, 40, 18]);

      const uniqueIds = Array.from(new Set(state.deck.map((c) => c.id)));
      let u = 0;
      let f = 0;
      let m = 0;
      uniqueIds.forEach((id) => {
        const st = getStatus(id);
        if (st === 'mastered') m += 1;
        else if (st === 'fuzzy') f += 1;
        else u += 1;
      });
      el.doneSummary.textContent = `本轮共复习 ${uniqueIds.length} 词：生疏 ${u} · 模糊 ${f} · 已掌握 ${m}`;
      el.drillUnmasteredBtn.hidden = (u + f) === 0;
      return;
    }

    el.fcDeckWrap.hidden = false;
    el.deckDone.hidden = true;
    resetCardTransform();

    // Update depth stack visibility based on remaining cards
    const remaining = total - state.deckIndex - 1;
    const back1 = el.fcDeckWrap.querySelector('.fc-stack-back--1');
    const back2 = el.fcDeckWrap.querySelector('.fc-stack-back--2');
    if (back1) back1.hidden = remaining < 1;
    if (back2) back2.hidden = remaining < 2;

    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;
    if (!item) return;

    const status = getStatus(item.id);
    const meta = STATUS_META[status];
    const hasSentence = Boolean(item.sentence);
    const showClozeFront = isCloze && hasSentence && !state.cardRevealed;
    const matchTarget = item.match || item.word;

    el.cardCounter.textContent = `${state.deckIndex + 1} / ${total}`;
    el.cardProgressFill.style.width = `${((state.deckIndex + 1) / total) * 100}%`;

    el.fcBatch.textContent = item.freqTag ? `${item.batch} · ${item.freqTag}` : (item.batch || '未分类');
    el.fcRequeuePill.hidden = !card.requeued;
    el.fcStubbornPill.hidden = !isStubborn(item.id);
    el.fcStatusBadge.className = `status-badge status-badge--${status}`;
    el.fcStatusBadge.innerHTML = `${meta.icon}${meta.label}`;

    el.fcFrontStandard.hidden = showClozeFront;
    el.fcFrontCloze.hidden = !showClozeFront;

    if (showClozeFront) {
      el.fcClozeSentence.innerHTML = clozeWordInSentence(item.sentence, matchTarget);
      el.fcClozeClue.innerHTML = `<span class="pos-tag">${escapeHTML(item.pos || '')}</span>${escapeHTML(item.meaning || '')}`;
    } else {
      el.fcWord.textContent = item.word;
      el.fcIpa.textContent = item.phonetic || '';
      el.fcHintArea.hidden = !hasSentence || state.cardRevealed;
      el.fcHintBtn.hidden = state.cardHintShown;
      el.fcSentencePreview.hidden = !state.cardHintShown;
      if (hasSentence && state.cardHintShown) {
        el.fcSentencePreview.innerHTML = highlightWordInSentence(item.sentence, matchTarget, status);
      }
    }

    el.fcRevealArea.hidden = !state.cardRevealed;
    el.fcRevealBtn.hidden = state.cardRevealed;
    el.fcRevealBtn.textContent = showClozeFront ? '核对答案与发音' : '显示释义与速记';
    el.fcGradeGroup.hidden = !state.cardRevealed;

    if (state.cardRevealed) {
      el.fcPos.textContent = item.pos || '';
      el.fcMeaningText.textContent = item.meaning || '';

      const hasNotes = Boolean(item.memory || item.synonyms);
      el.fcMemoryNotes.hidden = !hasNotes;
      el.fcMemoryLine.hidden = !item.memory;
      if (item.memory) el.fcMemoryLine.innerHTML = `<span class="note-k">速记</span>${escapeHTML(item.memory)}`;
      el.fcSynonymLine.hidden = !item.synonyms;
      if (item.synonyms) el.fcSynonymLine.innerHTML = `<span class="note-k">同义替换</span>${escapeHTML(item.synonyms)}`;

      el.fcCollocation.textContent = item.collocation ? `常见搭配：${item.collocation}` : '';
      el.fcCollocation.hidden = !item.collocation;

      if (hasSentence) {
        el.fcSentenceEn.innerHTML = highlightWordInSentence(item.sentence, matchTarget, status);
        el.fcSentenceCn.textContent = item.sentenceCn || '';
        el.fcSentenceCn.hidden = !item.sentenceCn;
        el.fcSentenceSource.textContent = `${item.batch || '未分类'} · ${formatNextReview(item.id)}`;
        el.fcSentenceBox.hidden = false;
      } else {
        el.fcSentenceBox.hidden = true;
      }

      el.intMastered.textContent = `${getNextMasteredDays(item.id)}天后`;
      el.fcGradeGroup.querySelectorAll('.grade-btn').forEach((btn) => {
        btn.classList.toggle('is-selected', btn.dataset.grade === status);
      });
    }

    el.fcPrevBtn.disabled = state.deckIndex === 0;

    if (animateEnter) {
      el.flashcard.classList.remove('card-entering');
      void el.flashcard.offsetWidth;
      el.flashcard.classList.add('card-entering');
    }
  }

  function advanceFlashcard(grade, exitDir) {
    if (state.cardTransitioning) return;
    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;

    const dir = exitDir || (grade === 'unfamiliar' ? 'left' : grade === 'mastered' ? 'right' : 'up');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (item && grade) {
      setStatus(item.id, grade);
      updateSummary(true);
      haptic(grade === 'mastered' ? [8, 24, 12] : 8);

      if (grade === 'unfamiliar') {
        const count = state.requeueCounts[item.id] || 0;
        if (count < MAX_REQUEUES_PER_WORD) {
          state.requeueCounts[item.id] = count + 1;
          const insertAt = Math.min(state.deckIndex + 3, state.deck.length);
          state.deck.splice(insertAt, 0, { id: item.id, requeued: true });
          showToast('已加入本轮回炉，3 张后重测');
        }
      }
    }

    const finishAdvance = () => {
      state.cardTransitioning = false;
      if (state.deckIndex + 1 >= state.deck.length) {
        state.deckCompleted = true;
      } else {
        state.deckIndex += 1;
        state.cardRevealed = false;
        state.cardHintShown = false;
      }
      renderFlashcard(true);
      if (!state.deckCompleted && state.prefs.autoSpeak && !state.prefs.clozeMode) {
        const nextCard = getCurrentCard();
        const nextItem = nextCard ? getWordById(nextCard.id) : null;
        if (nextItem) speakText(nextItem.word, el.fcSpeakBtn);
      }
    };

    if (reduced) {
      finishAdvance();
      return;
    }

    state.cardTransitioning = true;
    el.fcDeckWrap.classList.add('is-swiping');
    el.flashcard.classList.add(dir === 'left' ? 'swipe-exit-left' : dir === 'right' ? 'swipe-exit-right' : 'swipe-exit-up');
    setTimeout(finishAdvance, 220);
  }

  function initFlashcardSwipe() {
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let tracking = false;
    let lockedHorizontal = false;
    let startTime = 0;

    el.flashcard.addEventListener('pointerdown', (e) => {
      if (state.cardTransitioning || e.button !== 0) return;
      if (e.target.closest('button, input, a')) return;
      tracking = true;
      lockedHorizontal = false;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dy = 0;
      startTime = Date.now();
    });

    el.flashcard.addEventListener('pointermove', (e) => {
      if (!tracking) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;

      if (!lockedHorizontal) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          lockedHorizontal = true;
          el.flashcard.classList.add('is-dragging');
          el.fcDeckWrap.classList.add('is-swiping');
          try { el.flashcard.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        } else if (Math.abs(dy) > 14) {
          tracking = false;
          return;
        } else {
          return;
        }
      }

      const rot = Math.max(-12, Math.min(12, dx * 0.035));
      el.flashcard.style.transform = `translate3d(${dx}px, ${dy * 0.14}px, 0) rotate(${rot}deg)`;

      const progress = Math.min(1, Math.abs(dx) / 90);
      if (dx < -14) {
        el.swipeBadgeLeft.style.opacity = String(progress);
        el.swipeBadgeRight.style.opacity = '0';
        el.flashcard.style.borderColor = `rgba(255, 59, 48, ${0.15 + progress * 0.45})`;
      } else if (dx > 14) {
        el.swipeBadgeRight.style.opacity = String(progress);
        el.swipeBadgeLeft.style.opacity = '0';
        el.flashcard.style.borderColor = `rgba(52, 199, 89, ${0.15 + progress * 0.45})`;
      } else {
        el.swipeBadgeLeft.style.opacity = '0';
        el.swipeBadgeRight.style.opacity = '0';
        el.flashcard.style.borderColor = '';
      }
    });

    const endDrag = () => {
      if (!tracking) return;
      tracking = false;

      if (!lockedHorizontal) {
        // Gentle tap on unrevealed card face -> reveal
        if (!state.cardRevealed && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          haptic(6);
          state.cardRevealed = true;
          renderFlashcard(false);
        }
        return;
      }

      el.flashcard.classList.remove('is-dragging');
      const elapsed = Math.max(1, Date.now() - startTime);
      const velocity = Math.abs(dx) / elapsed;
      const shouldCommit = Math.abs(dx) > 84 || (Math.abs(dx) > 42 && velocity > 0.45);

      if (shouldCommit) {
        if (dx < 0) advanceFlashcard('unfamiliar', 'left');
        else advanceFlashcard('mastered', 'right');
      } else {
        resetCardTransform();
      }
    };

    el.flashcard.addEventListener('pointerup', endDrag);
    el.flashcard.addEventListener('pointercancel', () => {
      if (tracking) {
        tracking = false;
        resetCardTransform();
      }
    });
  }

  /* =====================================================
     ESSAY TEMPLATE MEMORIZATION STUDIO
     ===================================================== */
  function formatEssayText(text, keywords, blockId) {
    let html = escapeHTML(text);
    html = html.replace(/\[([^\]]+)\]/g, (_, slot) => `<span class="essay-slot">[${slot}]</span>`);

    if (Array.isArray(keywords) && keywords.length > 0) {
      const sorted = keywords.slice().sort((a, b) => b.length - a.length);
      sorted.forEach((kw, idx) => {
        const escapedKw = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`\\b(${escapedKw})\\b`, 'g');
        const kwKey = `${blockId}::${idx}`;

        if (state.essayMask === 'keywords') {
          const revealed = state.essayRevealedKws.has(kwKey);
          const hint = kw.length > 3 ? `${kw[0]}___` : '___';
          html = html.replace(re, (m) =>
            `<button type="button" class="essay-kw-blank${revealed ? ' is-revealed' : ''}" data-essay-action="reveal-kw" data-kw-key="${kwKey}">${revealed ? m : hint}</button>`
          );
        } else {
          html = html.replace(re, (m) => `<span class="essay-kw">${m}</span>`);
        }
      });
    }
    return html;
  }

  function updateEssaySegThumb() {
    const idx = ESSAY_TAB_ORDER[state.essayTab] || 0;
    if (el.essaySegThumb) {
      el.essaySegThumb.style.transform = `translate3d(${idx * 100}%, 0, 0)`;
    }
  }

  function updateBottomNavPill() {
    const idx = VIEW_ORDER[state.view] || 0;
    if (el.navPillThumb) {
      el.navPillThumb.style.transform = `translate3d(calc(${idx * 100}% + ${idx * 4}px), 0, 0)`;
    }
  }

  function updateEssayProgressPill() {
    if (!state.essayData) return;
    const allIds = [
      ...state.essayData.openings.map((o) => o.id),
      ...state.essayData.universal.map((u) => u.id),
      ...state.essayData.blocks.filter((b) => b.code !== 'U').map((b) => b.id)
    ];
    const passes = state.essayChecks.passes || {};
    const done = allIds.filter((id) => (passes[id] || 0) >= 3).length;
    el.essayProgressPill.textContent = `背熟 ${done}/${allIds.length} 块`;
    if (el.sideEssayBadge) el.sideEssayBadge.textContent = `${done}/${allIds.length}`;
  }

  function renderPassDots(blockId) {
    const count = (state.essayChecks.passes && state.essayChecks.passes[blockId]) || 0;
    return [1, 2, 3].map((n) => {
      const checked = count >= n;
      return `<button type="button" class="pass-dot${checked ? ' is-checked' : ''}" data-essay-action="toggle-pass" data-block-id="${blockId}" data-pass="${n}" aria-label="第 ${n} 遍背诵打卡">${checked ? '✓' : n}</button>`;
    }).join('');
  }

  function renderTemplateCard(item, tone) {
    const isRecite = state.essayMask === 'recite' && !state.essayPeeked.has(item.id);
    const justPeeked = state.lastPeekedEssayId === item.id;
    const speakPayload = item.fallbackLead ? `${item.fallbackLead} ${item.body}` : item.body;
    const badgeClass = tone === 'block' ? 'essay-badge--block' : 'essay-badge--skeleton';
    const boxClass = tone === 'block' ? 'essay-en-box--block' : 'essay-en-box--skeleton';

    return `
      <article class="essay-card" data-block-id="${item.id}">
        <div class="essay-card-head">
          <div class="essay-card-title-wrap">
            <span class="essay-badge ${badgeClass}">${escapeHTML(item.badge)}</span>
            <h3 class="essay-card-title">${escapeHTML(item.name)}</h3>
            ${item.topics ? `<p class="essay-card-topics">适用：${escapeHTML(item.topics)}</p>` : ''}
          </div>
          <button type="button" class="speak-btn" data-essay-action="speak-essay" data-speak="${escapeHTML(speakPayload)}" aria-label="朗读该段模板">${SPEAK_ICON_HTML}</button>
        </div>

        ${item.fallbackLead ? `<p class="essay-lead-note"><strong>句 1：</strong>有引号首句必照抄；无首句默写：${formatEssayText(item.fallbackLead, item.keywords, `${item.id}-lead`)}</p>` : ''}

        ${isRecite
          ? `<button type="button" class="recite-veil" data-essay-action="peek-essay" data-block-id="${item.id}">看下方中文助记默写英文，轻触核对原文</button>`
          : `<div class="essay-en-box ${boxClass}${justPeeked ? ' just-revealed' : ''}">${formatEssayText(item.body, item.keywords, item.id)}</div>`
        }

        <p class="essay-zh"><strong>助记：</strong>${escapeHTML(item.zh)}</p>

        <div class="essay-card-foot">
          <div class="recite-checks">
            <span class="recite-label">背 3 遍打卡</span>
            ${renderPassDots(item.id)}
          </div>
          ${state.essayMask === 'recite' && state.essayPeeked.has(item.id)
            ? `<button type="button" class="ghost-btn" data-essay-action="hide-essay" data-block-id="${item.id}">重新遮盖</button>`
            : `<button type="button" class="ghost-btn" data-essay-action="copy-essay" data-copy="${escapeHTML(speakPayload)}">复制英文</button>`
          }
        </div>
      </article>
    `;
  }

  function buildAssembledEssay() {
    const d = state.essayData;
    const open = d.openings.find((o) => o.id === state.assembler.openingId) || d.openings[0];
    const block = d.blocks.find((b) => b.code === state.assembler.blockCode) || d.blocks[0];
    const theme = (state.assembler.theme || '').trim() || 'digital literacy';
    const extra = (state.assembler.extra || '').trim() || (open.usesProblem ? 'over-reliance on smartphones' : 'AI tools');
    const customLead = (state.assembler.customLead || '').trim();

    const fill = (txt) => txt
      .replace(/\[主题\]/g, theme)
      .replace(/\[正向主题\]/g, theme)
      .replace(/\[正向对策\]/g, theme)
      .replace(/\[争议事物\]/g, extra)
      .replace(/\[负面问题\]/g, extra);

    const fillHTML = (txt) => escapeHTML(txt)
      .replace(/\[(主题|正向主题|正向对策)\]/g, `<span class="essay-slot">${escapeHTML(theme)}</span>`)
      .replace(/\[(争议事物|负面问题)\]/g, `<span class="essay-slot">${escapeHTML(extra)}</span>`);

    const leadPlain = customLead || fill(open.fallbackLead);
    const leadHTML = customLead ? escapeHTML(customLead) : fillHTML(open.fallbackLead);

    const body4 = d.universal.find((u) => u.id === 'univ-body4') || d.universal[0];
    const ending = d.universal.find((u) => u.id === 'univ-ending') || d.universal[d.universal.length - 1];

    const p1Plain = `${leadPlain} ${fill(open.body)}`;
    const p2Plain = `${fill(block.body)} ${fill(body4.body)}`;
    const p3Plain = fill(ending.body);
    const fullPlain = `${p1Plain}\n\n${p2Plain}\n\n${p3Plain}`;
    const wordCount = fullPlain.trim().split(/\s+/).filter(Boolean).length;

    return {
      fullPlain,
      wordCount,
      p1HTML: `<span class="text-skeleton">${leadHTML} ${fillHTML(open.body)}</span>`,
      p2HTML: `<span class="text-block">${fillHTML(block.body)}</span> <span class="text-skeleton">${fillHTML(body4.body)}</span>`,
      p3HTML: `<span class="text-skeleton">${fillHTML(ending.body)}</span>`,
      open,
      block
    };
  }

  function renderEssayView(animateSwitch) {
    const d = state.essayData;
    if (!d) {
      el.essayContent.innerHTML = '<div class="empty-state"><p class="empty-title">正在加载作文模板…</p></div>';
      return;
    }

    updateEssayProgressPill();
    updateEssaySegThumb();

    el.essaySubTabs.querySelectorAll('.seg-btn').forEach((btn) => {
      const active = btn.dataset.essayTab === state.essayTab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const showMaskBar = state.essayTab === 'skeleton' || state.essayTab === 'blocks';
    el.essayMaskBar.hidden = !showMaskBar;
    el.essayMaskBar.querySelectorAll('.mask-pill').forEach((p) => {
      p.classList.toggle('is-active', p.dataset.essayMask === state.essayMask);
    });

    if (animateSwitch) {
      el.essayContent.classList.remove('is-switching');
      void el.essayContent.offsetWidth;
      el.essayContent.classList.add('is-switching');
    } else {
      el.essayContent.classList.remove('is-switching');
    }

    if (state.essayTab === 'skeleton') {
      const mainOpening = d.openings[0];
      const backupOpenings = d.openings.slice(1);
      el.essayContent.innerHTML = `
        <div class="rule-callout"><strong>唯一语法铁律：</strong>${escapeHTML(d.grammarRule.replace(/^唯一语法铁律：/, ''))}</div>
        <div class="essay-grid-2">
          ${renderTemplateCard(mainOpening, 'skeleton')}
          ${d.universal.map((u) => renderTemplateCard(u, u.id === 'univ-body23' ? 'block' : 'skeleton')).join('')}
          ${backupOpenings.map((o) => renderTemplateCard(o, 'skeleton')).join('')}
        </div>
      `;
    } else if (state.essayTab === 'blocks') {
      el.essayContent.innerHTML = `
        <div class="rule-callout"><strong>第二段策略：</strong>最新定稿直接背熟第一张「通用万能段」即可通杀；如需按具体题材加强针对性，也可选用下方 A / B / C 实景替换块。</div>
        <div class="essay-grid-2">
          ${d.blocks.map((b) => renderTemplateCard(b, 'block')).join('')}
        </div>
      `;
    } else if (state.essayTab === 'assembler') {
      const asm = buildAssembledEssay();
      const needsExtra = asm.open.usesControversy || asm.open.usesProblem;
      const extraLabel = asm.open.usesProblem ? '负面问题（如 over-reliance on smartphones）' : '争议事物（如 AI tools）';

      el.essayContent.innerHTML = `
        <div class="essay-assembler-split">
          <div class="essay-assembler-left">
            <article class="essay-card">
              <div class="assembler-grid">
                <div>
                  <span class="field-label">第一步 · 选择第一段题型</span>
                  <div class="pill-picker">
                    <button type="button" class="pick-btn${state.assembler.openingId === 'open-1' ? ' is-active' : ''}" data-asm-open="open-1">① 观点类</button>
                    <button type="button" class="pick-btn${state.assembler.openingId === 'open-2' ? ' is-active' : ''}" data-asm-open="open-2">② 利弊类</button>
                    <button type="button" class="pick-btn${state.assembler.openingId === 'open-3' ? ' is-active' : ''}" data-asm-open="open-3">③ 负面类</button>
                  </div>
                </div>

                <div>
                  <span class="field-label">第二步 · 选择第二段主体（默认推荐最新通用定稿）</span>
                  <div class="pill-picker pill-picker--2x2">
                    <button type="button" class="pick-btn${state.assembler.blockCode === 'U' ? ' is-active' : ''}" data-asm-block="U">通用定稿（推荐）</button>
                    <button type="button" class="pick-btn${state.assembler.blockCode === 'A' ? ' is-active' : ''}" data-asm-block="A">插块 A · 科技学习</button>
                    <button type="button" class="pick-btn${state.assembler.blockCode === 'B' ? ' is-active' : ''}" data-asm-block="B">插块 B · 心态沟通</button>
                    <button type="button" class="pick-btn${state.assembler.blockCode === 'C' ? ' is-active' : ''}" data-asm-block="C">插块 C · 文化社会</button>
                  </div>
                </div>

                ${needsExtra ? `
                  <div>
                    <label class="field-label" for="asmExtraInput">${extraLabel}</label>
                    <input id="asmExtraInput" class="ios-input" type="text" value="${escapeHTML(state.assembler.extra)}" placeholder="输入英文词组">
                  </div>
                ` : ''}

                <div>
                  <label class="field-label" for="asmThemeInput">唯一填入的红字 [主题]（单数名词或 -ing）</label>
                  <input id="asmThemeInput" class="ios-input" type="text" value="${escapeHTML(state.assembler.theme)}" placeholder="例如 digital literacy / setting realistic goals">
                </div>

                <div>
                  <label class="field-label" for="asmLeadInput">题干给定首句（选填；留空则自动使用模板备用句）</label>
                  <input id="asmLeadInput" class="ios-input" type="text" value="${escapeHTML(state.assembler.customLead)}" placeholder="若有引号首句可粘贴于此…">
                </div>
              </div>
            </article>

            <article class="essay-card">
              <h3 class="essay-card-title">10 大六级真题 / 高频题速查表（轻触一键套用）</h3>
              <div class="lookup-list">
                ${d.quickLookup.map((q) => `
                  <button type="button" class="lookup-row" data-lookup-id="${q.id}">
                    <div class="lookup-top">
                      <span>${escapeHTML(q.exam)}</span>
                      <span class="essay-badge essay-badge--block">${q.blockCode === 'U' ? '通用定稿' : `插块 ${q.blockCode}`}</span>
                    </div>
                    <div class="lookup-meta">
                      <span>${escapeHTML(q.openingLabel)}</span>
                      <span class="essay-slot">${escapeHTML(q.extra ? `${q.extra} → ${q.theme}` : q.theme)}</span>
                    </div>
                  </button>
                `).join('')}
              </div>
            </article>
          </div>

          <div class="essay-assembler-right">
            <article class="essay-card" id="assembledOutputCard">
              <div class="assembler-actions">
                <h3 class="essay-card-title">实时组装成文</h3>
                <span class="word-count-chip">精准 ${asm.wordCount} 词</span>
              </div>
              <div class="assembled-paper">
                <p>${asm.p1HTML}</p>
                <p>${asm.p2HTML}</p>
                <p>${asm.p3HTML}</p>
              </div>
              <div class="assembler-actions">
                <button type="button" class="ghost-btn" data-essay-action="speak-essay" data-speak="${escapeHTML(asm.fullPlain)}">整篇朗读</button>
                <button type="button" class="action-btn" data-essay-action="copy-essay" data-copy="${escapeHTML(asm.fullPlain)}">复制整篇成文</button>
              </div>
            </article>
          </div>
        </div>
      `;
    } else if (state.essayTab === 'samples') {
      const checks = state.essayChecks.checklist || {};
      el.essayContent.innerHTML = `
        <article class="essay-card">
          <h3 class="essay-card-title">考前 2 天背诵计划 & 交卷前 4 项必查</h3>
          <p class="essay-card-topics">${escapeHTML(d.studyPlan)}</p>
          ${d.checklist.map((item) => {
            const done = Boolean(checks[item.id]);
            return `
              <label class="checklist-item${done ? ' is-done' : ''}">
                <input type="checkbox" data-check-id="${item.id}" ${done ? 'checked' : ''}>
                <span>${escapeHTML(item.text)}</span>
              </label>
            `;
          }).join('')}
        </article>

        <div class="essay-grid-2">
          ${d.samples.map((s) => {
            const fullText = s.paragraphs.join('\n\n');
            const highlightTheme = (p) => {
              let h = escapeHTML(p);
              const terms = [s.theme, s.extra].filter(Boolean);
              terms.forEach((t) => {
                const re = new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
                h = h.replace(re, '<span class="essay-slot">$1</span>');
              });
              return h;
            };
            return `
              <article class="essay-card">
                <div class="essay-card-head">
                  <div class="essay-card-title-wrap">
                    <span class="essay-badge essay-badge--skeleton">${escapeHTML(s.meta)}</span>
                    <h3 class="essay-card-title">${escapeHTML(s.title)}</h3>
                  </div>
                  <button type="button" class="speak-btn" data-essay-action="speak-essay" data-speak="${escapeHTML(fullText)}" aria-label="朗读范文">${SPEAK_ICON_HTML}</button>
                </div>
                <p class="sample-prompt"><strong>原题：</strong>${escapeHTML(s.prompt)}<br><strong>10 秒拆解：</strong>${escapeHTML(s.breakdown)}</p>
                <div class="assembled-paper">
                  ${s.paragraphs.map((p) => `<p class="text-skeleton">${highlightTheme(p)}</p>`).join('')}
                </div>
                <p class="sample-comment"><strong>点评：</strong>${escapeHTML(s.comment)}</p>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }

    state.lastPeekedEssayId = null;
  }

  /* View Switching with Directional Continuity */
  function switchView(nextView, opts) {
    const options = opts || {};
    const prevOrder = VIEW_ORDER[state.view] ?? 0;
    const nextOrder = VIEW_ORDER[nextView] ?? 0;
    const changed = nextView !== state.view;
    state.view = nextView;

    const isList = nextView === 'list';
    const isCard = nextView === 'card';
    const isEssay = nextView === 'essay';

    [el.listView, el.cardView, el.essayView].forEach((p) => p.classList.remove('enter-right', 'enter-left'));

    el.listView.hidden = !isList;
    el.cardView.hidden = !isCard;
    el.essayView.hidden = !isEssay;
    el.utilityShelf.hidden = !isList;
    el.globalMaskBtn.hidden = !isList;
    el.activeBatchTag.hidden = isEssay;
    el.vocabSummaryWrap.hidden = isEssay;
    el.essaySummaryWrap.hidden = !isEssay;
    el.topbarTitle.textContent = isEssay ? 'CET-6 作文模板' : 'CET-6 精读词本';

    if (changed) {
      haptic(6);
      const targetPanel = isList ? el.listView : isCard ? el.cardView : el.essayView;
      targetPanel.classList.add(nextOrder >= prevOrder ? 'enter-right' : 'enter-left');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    [
      [el.navListBtn, isList],
      [el.navCardBtn, isCard],
      [el.navEssayBtn, isEssay],
      [el.sideNavListBtn, isList],
      [el.sideNavCardBtn, isCard],
      [el.sideNavEssayBtn, isEssay]
    ].forEach(([btn, active]) => {
      if (!btn) return;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });

    updateBottomNavPill();

    if (isList) {
      renderWordList();
    } else if (isCard) {
      if (typeof options.onlyDue === 'boolean') state.onlyDueCards = options.onlyDue;
      buildDeck(false);
      if (state.prefs.autoSpeak && !state.prefs.clozeMode && state.deck.length > 0) {
        const current = getWordById(state.deck[0].id);
        if (current) speakText(current.word, el.fcSpeakBtn);
      }
    } else if (isEssay) {
      renderEssayView(true);
    }
  }

  function refreshAll() {
    updateSummary(false);
    updateMaskToggleUI();
    updateSortUI();
    updateBottomNavPill();
    if (state.view === 'list') renderWordList();
    else if (state.view === 'card') buildDeck(false);
    else if (state.view === 'essay') renderEssayView(false);
  }

  async function loadWords() {
    el.errorState.hidden = true;
    try {
      const res = await fetch('data/words.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !Array.isArray(data.words)) throw new Error('词库格式无效');

      state.words = data.words;
      state.updatedAt = data.updatedAt || '';
      el.updatedMeta.textContent = state.updatedAt ? `词库更新：${state.updatedAt}` : '词库已就绪';
      populateBatches();
      refreshAll();
    } catch (err) {
      el.wordList.innerHTML = '';
      el.emptyState.hidden = true;
      el.errorDesc.textContent = `未能读取词库文件（${err.message}），请确认通过 HTTP 服务或 GitHub Pages 打开。`;
      el.errorState.hidden = false;
    }
  }

  async function loadEssayTemplate() {
    try {
      const res = await fetch('data/essay-template.json', { cache: 'no-cache' });
      if (!res.ok) return;
      state.essayData = await res.json();
      updateEssayProgressPill();
      if (state.view === 'essay') renderEssayView(false);
    } catch { /* ignore */ }
  }

  /* Scroll-Aware Frosted Header Elevation */
  window.addEventListener('scroll', () => {
    el.topbar.classList.toggle('is-scrolled', window.scrollY > 8);
  }, { passive: true });

  /* Event Bindings */
  el.globalMaskBtn.addEventListener('click', () => {
    haptic(6);
    state.prefs.globalMask = !state.prefs.globalMask;
    state.peekedIds.clear();
    savePrefs();
    updateMaskToggleUI();
    renderWordList();
  });

  el.searchInput.addEventListener('input', () => {
    state.search = el.searchInput.value;
    el.searchClearBtn.hidden = !state.search;
    renderWordList();
  });

  el.searchClearBtn.addEventListener('click', () => {
    state.search = '';
    el.searchInput.value = '';
    el.searchClearBtn.hidden = true;
    el.searchInput.focus();
    renderWordList();
  });

  el.batchSelect.addEventListener('change', () => {
    state.filterBatch = el.batchSelect.value;
    state.expandedId = null;
    refreshAll();
  });

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      haptic(5);
      state.filterStatus = chip.dataset.status;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      state.expandedId = null;
      renderWordList();
    });
  });

  el.sortToggleBtn.addEventListener('click', () => {
    haptic(5);
    state.prefs.sortIndex = (state.prefs.sortIndex + 1) % SORT_MODES.length;
    savePrefs();
    updateSortUI();
    renderWordList();
  });

  el.wordList.addEventListener('click', (e) => {
    const actionEl = e.target.closest('[data-action]');
    const rowEl = e.target.closest('.word-row');
    if (!rowEl) return;
    const id = rowEl.dataset.id;
    const item = getWordById(id);
    if (!item) return;

    const action = actionEl ? actionEl.dataset.action : null;

    if (action === 'speak') { e.stopPropagation(); speakText(item.word, actionEl); return; }
    if (action === 'speak-sentence') { e.stopPropagation(); speakText(item.sentence, actionEl); return; }
    if (action === 'grade') {
      e.stopPropagation();
      const grade = actionEl.dataset.grade;
      setStatus(id, grade);
      haptic(grade === 'mastered' ? [8, 22, 10] : 8);
      updateSummary(true);
      if (state.filterStatus !== 'all' && state.filterStatus !== grade) {
        renderWordList();
      } else {
        patchRowStatusInPlace(id);
      }
      showToast(`已标记「${item.word}」为${STATUS_META[grade].label}`);
      return;
    }
    if (action === 'peek') {
      e.stopPropagation();
      haptic(5);
      toggleRowInPlace(id, true);
      return;
    }
    if (action === 'toggle' || (!action && !e.target.closest('.row-detail'))) {
      haptic(5);
      toggleRowInPlace(id, false);
    }
  });

  el.dismissSampleBtn.addEventListener('click', () => {
    state.prefs.sampleBannerDismissed = true;
    savePrefs();
    el.sampleBanner.hidden = true;
  });

  el.resetFiltersBtn.addEventListener('click', () => {
    state.search = '';
    el.searchInput.value = '';
    el.searchClearBtn.hidden = true;
    state.filterBatch = 'all';
    el.batchSelect.value = 'all';
    state.filterStatus = 'all';
    document.querySelectorAll('.filter-chip').forEach((c) => {
      const isAll = c.dataset.status === 'all';
      c.classList.toggle('is-active', isAll);
      c.setAttribute('aria-selected', String(isAll));
    });
    refreshAll();
  });

  el.retryLoadBtn.addEventListener('click', loadWords);

  el.exportProgressBtn.addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      progress: state.progress,
      essayChecks: state.essayChecks
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cet6-vocab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出本地学习进度');
  });

  el.importProgressInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const incoming = parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : parsed;
        if (!incoming || typeof incoming !== 'object') throw new Error('无效备份文件');
        Object.keys(incoming).forEach((k) => {
          const item = incoming[k];
          if (item && VALID_STATUSES.includes(item.status)) state.progress[k] = item;
        });
        if (parsed.essayChecks && typeof parsed.essayChecks === 'object') {
          state.essayChecks = parsed.essayChecks;
          saveEssayChecks();
        }
        saveProgress();
        refreshAll();
        showToast('已导入学习进度');
      } catch {
        showToast('备份文件格式无法识别');
      } finally {
        el.importProgressInput.value = '';
      }
    };
    reader.readAsText(file);
  });

  el.resetProgressBtn.addEventListener('click', () => { el.resetConfirmStrip.hidden = !el.resetConfirmStrip.hidden; });
  el.cancelResetBtn.addEventListener('click', () => { el.resetConfirmStrip.hidden = true; });
  el.confirmResetBtn.addEventListener('click', () => {
    state.progress = {};
    saveProgress();
    el.resetConfirmStrip.hidden = true;
    refreshAll();
    showToast('已清空本机词汇进度');
  });

  el.startDueReviewBtn.addEventListener('click', () => {
    const hasDue = getBatchScopedWords().some((w) => isDue(w.id));
    switchView('card', { onlyDue: hasDue });
  });

  /* Bottom & iPad Sidebar Navigation */
  el.navListBtn.addEventListener('click', () => switchView('list'));
  el.navCardBtn.addEventListener('click', () => switchView('card'));
  el.navEssayBtn.addEventListener('click', () => switchView('essay'));

  if (el.sideNavListBtn) el.sideNavListBtn.addEventListener('click', () => switchView('list'));
  if (el.sideNavCardBtn) el.sideNavCardBtn.addEventListener('click', () => switchView('card'));
  if (el.sideNavEssayBtn) el.sideNavEssayBtn.addEventListener('click', () => switchView('essay'));

  if (el.sideStartDueBtn) {
    el.sideStartDueBtn.addEventListener('click', () => {
      const hasDue = getBatchScopedWords().some((w) => isDue(w.id));
      switchView('card', { onlyDue: hasDue });
    });
  }

  if (el.sidebarBatchList) {
    el.sidebarBatchList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-side-batch]');
      if (!btn) return;
      haptic(5);
      state.filterBatch = btn.dataset.sideBatch;
      el.batchSelect.value = state.filterBatch;
      state.expandedId = null;
      if (state.view === 'essay') {
        switchView('list');
      } else {
        refreshAll();
      }
    });
  }

  if (el.inspectorInner) {
    el.inspectorInner.addEventListener('click', (e) => {
      const actEl = e.target.closest('[data-insp-action]');
      if (!actEl) return;
      const act = actEl.dataset.inspAction;
      if (act === 'prev') { haptic(5); stepInspector(-1); return; }
      if (act === 'next') { haptic(5); stepInspector(1); return; }

      const id = el.inspectorInner.dataset.id;
      const item = getWordById(id);
      if (!item) return;

      if (act === 'speak') { speakText(item.word, actEl); return; }
      if (act === 'speak-sentence') { speakText(item.sentence, actEl); return; }
      if (act === 'grade') {
        const grade = actEl.dataset.grade;
        setStatus(id, grade);
        haptic(grade === 'mastered' ? [8, 22, 10] : 8);
        updateSummary(true);
        if (state.filterStatus !== 'all' && state.filterStatus !== grade) {
          renderWordList();
        } else {
          patchRowStatusInPlace(id);
        }
        showToast(`已标记「${item.word}」为${STATUS_META[grade].label}`);
      }
    });
  }

  if (splitMedia && splitMedia.addEventListener) {
    splitMedia.addEventListener('change', () => {
      if (state.view === 'list') renderWordList();
    });
  }

  /* Flashcard Controls */
  el.onlyDueBtn.addEventListener('click', () => { haptic(5); state.onlyDueCards = !state.onlyDueCards; buildDeck(false); });
  el.clozeModeBtn.addEventListener('click', () => {
    haptic(5);
    state.prefs.clozeMode = !state.prefs.clozeMode;
    savePrefs();
    state.cardRevealed = false;
    state.cardHintShown = false;
    renderFlashcard(true);
    showToast(state.prefs.clozeMode ? '已切到语境挖空自测' : '已切回标准词头自测');
  });
  el.cardShuffleBtn.addEventListener('click', () => { haptic(6); buildDeck(true); showToast('已打乱当前卡片顺序'); });
  el.cardAutoSpeakBtn.addEventListener('click', () => {
    haptic(5);
    state.prefs.autoSpeak = !state.prefs.autoSpeak;
    savePrefs();
    el.cardAutoSpeakBtn.setAttribute('aria-pressed', String(Boolean(state.prefs.autoSpeak)));
    showToast(state.prefs.autoSpeak ? '已开启翻卡自动朗读' : '已关闭自动朗读');
  });
  el.fcSpeakBtn.addEventListener('click', () => {
    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;
    if (item) speakText(item.word, el.fcSpeakBtn);
  });
  el.fcSentenceSpeakBtn.addEventListener('click', () => {
    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;
    if (item && item.sentence) speakText(item.sentence, el.fcSentenceSpeakBtn);
  });
  el.fcHintBtn.addEventListener('click', () => { haptic(5); state.cardHintShown = true; renderFlashcard(false); });
  el.fcRevealBtn.addEventListener('click', () => {
    haptic(6);
    state.cardRevealed = true;
    renderFlashcard(false);
    if (state.prefs.clozeMode && state.prefs.autoSpeak) {
      const card = getCurrentCard();
      const item = card ? getWordById(card.id) : null;
      if (item) speakText(item.word, el.fcSpeakBtn);
    }
  });
  el.fcGradeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.grade-btn');
    if (btn) advanceFlashcard(btn.dataset.grade);
  });
  el.fcPrevBtn.addEventListener('click', () => {
    if (state.deckIndex > 0) {
      haptic(5);
      state.deckIndex -= 1;
      state.cardRevealed = false;
      state.cardHintShown = false;
      renderFlashcard(true);
    }
  });
  el.fcSkipBtn.addEventListener('click', () => advanceFlashcard(null, 'up'));
  el.drillUnmasteredBtn.addEventListener('click', () => { state.onlyDueCards = true; buildDeck(true); });
  el.restartDeckBtn.addEventListener('click', () => buildDeck(false));
  el.backToListBtn.addEventListener('click', () => switchView('list'));
  el.cardResetFilterBtn.addEventListener('click', () => {
    state.onlyDueCards = false;
    state.filterStatus = 'all';
    state.filterBatch = 'all';
    state.search = '';
    el.searchInput.value = '';
    el.batchSelect.value = 'all';
    document.querySelectorAll('.filter-chip').forEach((c) => {
      const isAll = c.dataset.status === 'all';
      c.classList.toggle('is-active', isAll);
      c.setAttribute('aria-selected', String(isAll));
    });
    updateSummary(false);
    buildDeck(false);
  });

  /* Essay Studio Event Delegation */
  el.essaySubTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || btn.dataset.essayTab === state.essayTab) return;
    haptic(5);
    state.essayTab = btn.dataset.essayTab;
    renderEssayView(true);
  });

  el.essayMaskBar.addEventListener('click', (e) => {
    const pill = e.target.closest('.mask-pill');
    if (!pill || pill.dataset.essayMask === state.essayMask) return;
    haptic(5);
    state.essayMask = pill.dataset.essayMask;
    state.essayPeeked.clear();
    state.essayRevealedKws.clear();
    renderEssayView(false);
  });

  el.essayContent.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-asm-open]');
    if (openBtn) {
      haptic(5);
      state.assembler.openingId = openBtn.dataset.asmOpen;
      renderEssayView(false);
      return;
    }

    const blockBtn = e.target.closest('[data-asm-block]');
    if (blockBtn) {
      haptic(5);
      state.assembler.blockCode = blockBtn.dataset.asmBlock;
      renderEssayView(false);
      return;
    }

    const lookupBtn = e.target.closest('[data-lookup-id]');
    if (lookupBtn && state.essayData) {
      const q = state.essayData.quickLookup.find((x) => x.id === lookupBtn.dataset.lookupId);
      if (q) {
        haptic(8);
        state.assembler.openingId = q.openingId;
        state.assembler.blockCode = q.blockCode;
        state.assembler.theme = q.theme;
        state.assembler.extra = q.extra || state.assembler.extra;
        state.assembler.customLead = '';
        renderEssayView(false);
        if (!isSplitView()) {
          const card = document.getElementById('assembledOutputCard');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        showToast(`已套用「${q.exam}」`);
      }
      return;
    }

    const actEl = e.target.closest('[data-essay-action]');
    if (!actEl) return;
    const act = actEl.dataset.essayAction;

    if (act === 'speak-essay') { speakText(actEl.dataset.speak, actEl); return; }

    if (act === 'copy-essay') {
      haptic(6);
      const txt = actEl.dataset.copy || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('已复制到剪贴板')).catch(() => showToast('复制失败，请手动长按选中'));
      } else {
        showToast('当前环境不支持自动复制');
      }
      return;
    }

    if (act === 'reveal-kw') {
      haptic(5);
      const key = actEl.dataset.kwKey;
      if (state.essayRevealedKws.has(key)) state.essayRevealedKws.delete(key);
      else state.essayRevealedKws.add(key);
      renderEssayView(false);
      return;
    }

    if (act === 'peek-essay') {
      haptic(6);
      state.essayPeeked.add(actEl.dataset.blockId);
      state.lastPeekedEssayId = actEl.dataset.blockId;
      renderEssayView(false);
      return;
    }

    if (act === 'hide-essay') {
      haptic(5);
      state.essayPeeked.delete(actEl.dataset.blockId);
      renderEssayView(false);
      return;
    }

    if (act === 'toggle-pass') {
      const bid = actEl.dataset.blockId;
      const n = Number(actEl.dataset.pass);
      if (!state.essayChecks.passes) state.essayChecks.passes = {};
      const cur = state.essayChecks.passes[bid] || 0;
      state.essayChecks.passes[bid] = cur === n ? n - 1 : n;
      saveEssayChecks();
      haptic(state.essayChecks.passes[bid] === 3 ? [10, 28, 14] : 6);
      renderEssayView(false);
      if (state.essayChecks.passes[bid] === 3) showToast('该模板块已完成 3 遍打卡！');
    }
  });

  el.essayContent.addEventListener('input', (e) => {
    const id = e.target && e.target.id;
    if (id === 'asmThemeInput' || id === 'asmExtraInput' || id === 'asmLeadInput') {
      if (id === 'asmThemeInput') state.assembler.theme = e.target.value;
      if (id === 'asmExtraInput') state.assembler.extra = e.target.value;
      if (id === 'asmLeadInput') state.assembler.customLead = e.target.value;
      const out = document.getElementById('assembledOutputCard');
      if (out) {
        const asm = buildAssembledEssay();
        const chip = out.querySelector('.word-count-chip');
        if (chip) chip.textContent = `精准 ${asm.wordCount} 词`;
        const ps = out.querySelectorAll('.assembled-paper p');
        if (ps.length === 3) {
          ps[0].innerHTML = asm.p1HTML;
          ps[1].innerHTML = asm.p2HTML;
          ps[2].innerHTML = asm.p3HTML;
        }
        const spk = out.querySelector('[data-essay-action="speak-essay"]');
        const cpy = out.querySelector('[data-essay-action="copy-essay"]');
        if (spk) spk.dataset.speak = asm.fullPlain;
        if (cpy) cpy.dataset.copy = asm.fullPlain;
      }
    }
  });

  el.essayContent.addEventListener('change', (e) => {
    const chk = e.target.closest('input[data-check-id]');
    if (!chk) return;
    haptic(6);
    if (!state.essayChecks.checklist) state.essayChecks.checklist = {};
    state.essayChecks.checklist[chk.dataset.checkId] = chk.checked;
    saveEssayChecks();
    renderEssayView(false);
  });

  /* Desktop & iPad Magic Keyboard Shortcuts */
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === '/' && !typing && state.view === 'list') {
      e.preventDefault();
      el.searchInput.focus();
      return;
    }

    if (typing) return;

    if (e.key.toLowerCase() === 'd' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      toggleTheme();
      return;
    }

    /* List Split-View Keyboard Navigation */
    if (state.view === 'list' && isSplitView()) {
      if (e.key === 'ArrowDown') { e.preventDefault(); stepInspector(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); stepInspector(-1); return; }
      const item = state.expandedId ? getWordById(state.expandedId) : null;
      if (item) {
        if (e.key.toLowerCase() === 'r') { speakText(item.word, el.inspectorInner.querySelector('.speak-btn')); return; }
        if (e.key === '1' || e.key === '2' || e.key === '3') {
          const grade = e.key === '1' ? 'unfamiliar' : e.key === '2' ? 'fuzzy' : 'mastered';
          setStatus(item.id, grade);
          updateSummary(true);
          if (state.filterStatus !== 'all' && state.filterStatus !== grade) renderWordList();
          else patchRowStatusInPlace(item.id);
          showToast(`已标记「${item.word}」为${STATUS_META[grade].label}`);
          return;
        }
      }
    }

    if (state.view !== 'card' || state.deckCompleted || state.deck.length === 0) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!state.cardRevealed) { state.cardRevealed = true; renderFlashcard(false); }
    } else if (e.key === '1' && state.cardRevealed) {
      advanceFlashcard('unfamiliar', 'left');
    } else if (e.key === '2' && state.cardRevealed) {
      advanceFlashcard('fuzzy', 'up');
    } else if (e.key === '3' && state.cardRevealed) {
      advanceFlashcard('mastered', 'right');
    } else if (e.key.toLowerCase() === 'r') {
      const card = getCurrentCard();
      const item = card ? getWordById(card.id) : null;
      if (item) speakText(item.word, el.fcSpeakBtn);
    } else if (e.key === 'ArrowLeft' && state.deckIndex > 0) {
      state.deckIndex -= 1;
      state.cardRevealed = false;
      state.cardHintShown = false;
      renderFlashcard(true);
    } else if (e.key === 'ArrowRight') {
      advanceFlashcard(null, 'up');
    }
  });

  applyTheme(resolveEffectiveTheme(), false);
  ensureSpeakWave(el.fcSpeakBtn);
  initFlashcardSwipe();
  updateBottomNavPill();
  loadWords();
  loadEssayTemplate();
})();
