(() => {
  'use strict';

  const STORAGE_KEY = 'cet6_vocab_progress_v1';
  const PREFS_KEY = 'cet6_vocab_prefs_v1';
  const VALID_STATUSES = ['unfamiliar', 'fuzzy', 'mastered'];
  const HOUR_MS = 60 * 60 * 1000;
  const DAY_MS = 24 * HOUR_MS;
  const MASTERED_INTERVAL_DAYS = [1, 3, 7, 15, 30];
  const MAX_REQUEUES_PER_WORD = 2;

  const STATUS_META = {
    unfamiliar: { label: '生疏', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="currentColor"/></svg>' },
    fuzzy: { label: '模糊', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 2a4 4 0 0 0 0 8Z" fill="currentColor"/></svg>' },
    mastered: { label: '已掌握', icon: '<svg class="ico-sm" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.7 9.6 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>' }
  };

  const SORT_MODES = [
    { id: 'default', label: '默认序' },
    { id: 'due', label: '待复习优先' },
    { id: 'priority', label: '生疏优先' },
    { id: 'alpha', label: 'A-Z' }
  ];

  const state = {
    words: [],
    updatedAt: '',
    progress: loadJSON(STORAGE_KEY, {}),
    prefs: Object.assign({ globalMask: false, autoSpeak: false, clozeMode: false, sortIndex: 0, sampleBannerDismissed: false }, loadJSON(PREFS_KEY, {})),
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
    speakingId: null
  };

  const el = {
    activeBatchTag: document.getElementById('activeBatchTag'),
    globalMaskBtn: document.getElementById('globalMaskBtn'),
    globalMaskLabel: document.getElementById('globalMaskLabel'),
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
    navListBtn: document.getElementById('navListBtn'),
    navCardBtn: document.getElementById('navCardBtn'),
    cardCounter: document.getElementById('cardCounter'),
    onlyDueBtn: document.getElementById('onlyDueBtn'),
    clozeModeBtn: document.getElementById('clozeModeBtn'),
    cardShuffleBtn: document.getElementById('cardShuffleBtn'),
    cardAutoSpeakBtn: document.getElementById('cardAutoSpeakBtn'),
    cardProgressFill: document.getElementById('cardProgressFill'),
    flashcard: document.getElementById('flashcard'),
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
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
    } catch {
      showToast('本地存储空间受限，进度未能保存');
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(state.prefs));
    } catch {
      /* ignore storage errors */
    }
  }

  function getEntry(wordId) {
    return state.progress[wordId] || null;
  }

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

    return safeSentence.replace(pattern, (match) => {
      return `<mark class="hl hl--${status}">${match}</mark>`;
    });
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
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 2200);
  }

  function speakText(text, triggerBtn) {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器不支持语音朗读');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = text.includes(' ') ? 0.94 : 0.9;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => /^en[-_](US|GB)/i.test(v.lang) && /natural|samantha|google|daniel/i.test(v.name))
        || voices.find((v) => /^en[-_](US|GB)/i.test(v.lang))
        || voices.find((v) => /^en/i.test(v.lang));
      if (preferred) utter.voice = preferred;

      document.querySelectorAll('.speak-btn.is-speaking').forEach((btn) => btn.classList.remove('is-speaking'));
      if (triggerBtn) {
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

  function populateBatches() {
    const seen = [];
    state.words.forEach((w) => {
      if (w.batch && !seen.includes(w.batch)) seen.push(w.batch);
    });

    el.batchSelect.innerHTML = '<option value="all">全部批次</option>' +
      seen.map((b) => `<option value="${escapeHTML(b)}">${escapeHTML(b)}</option>`).join('');

    if (seen.includes(state.filterBatch)) {
      el.batchSelect.value = state.filterBatch;
    } else {
      state.filterBatch = 'all';
      el.batchSelect.value = 'all';
    }
  }

  function updateSummary() {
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

    el.chipAll.textContent = total;
    el.chipUnfamiliar.textContent = unfam;
    el.chipFuzzy.textContent = fuzzy;
    el.chipMastered.textContent = mastered;

    el.barUnfamiliar.style.width = total ? `${(unfam / total) * 100}%` : '0%';
    el.barFuzzy.style.width = total ? `${(fuzzy / total) * 100}%` : '0%';
    el.barMastered.style.width = total ? `${(mastered / total) * 100}%` : '0%';
    el.densityTrack.setAttribute('aria-label', `掌握度分布：生疏 ${unfam} 词，模糊 ${fuzzy} 词，已掌握 ${mastered} 词`);

    el.activeBatchTag.textContent = state.filterBatch === 'all' ? '全部批次' : state.filterBatch;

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

  function renderWordList() {
    const items = getFilteredWords();
    el.errorState.hidden = true;

    if (items.length === 0) {
      el.wordList.innerHTML = '';
      el.wordList.classList.remove('has-focus');
      el.emptyState.hidden = false;
      return;
    }

    el.emptyState.hidden = true;
    const expandedStillVisible = items.some((w) => w.id === state.expandedId);
    if (!expandedStillVisible) state.expandedId = null;

    el.wordList.classList.toggle('has-focus', Boolean(state.expandedId));

    el.wordList.innerHTML = items.map((item) => {
      const status = getStatus(item.id);
      const meta = STATUS_META[status];
      const isExpanded = state.expandedId === item.id;
      const isRevealed = isExpanded || !state.prefs.globalMask || state.peekedIds.has(item.id);
      const matchTarget = item.match || item.word;
      const highlightedSentence = highlightWordInSentence(item.sentence, matchTarget, status);
      const stubborn = isStubborn(item.id);
      const lapses = getLapses(item.id);
      const nextReview = formatNextReview(item.id);
      const hasNotes = Boolean(item.memory || item.synonyms);

      return `
        <article class="word-row${isExpanded ? ' is-expanded' : ''}" data-id="${escapeHTML(item.id)}" role="listitem">
          <div class="word-row-head">
            <button type="button" class="word-main-trigger" data-action="toggle" aria-expanded="${isExpanded}">
              <span class="word-heading-line">
                <span class="word-text">${escapeHTML(item.word)}</span>
                <span class="word-ipa">${escapeHTML(item.phonetic || '')}</span>
                ${stubborn ? `<span class="stubborn-pill">顽固 ×${lapses}</span>` : ''}
              </span>
            </button>
            <div class="word-row-actions">
              <button type="button" class="speak-btn" data-action="speak" aria-label="朗读 ${escapeHTML(item.word)}">
                <svg class="ico" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M3.5 8h3l4-3.5v11L6.5 12h-3V8Z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>
                  <path d="M13.2 7.2a4 4 0 0 1 0 5.6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>
                </svg>
              </button>
              <span class="status-badge status-badge--${status}">${meta.icon}${meta.label}</span>
            </div>
          </div>

          <div class="meaning-area">
            ${isRevealed
              ? `<p class="meaning-line"><span class="pos-tag">${escapeHTML(item.pos || '')}</span>${escapeHTML(item.meaning)}</p>`
              : `<button type="button" class="mask-strip" data-action="peek">轻触揭晓释义与原句</button>`
            }
          </div>

          ${isExpanded ? `
            <div class="row-detail">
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
          ` : ''}
        </article>
      `;
    }).join('');
  }

  /* Flashcard Deck Logic (SRS + In-Session Re-Queue + Cloze) */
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
    renderFlashcard();
  }

  function getWordById(id) {
    return state.words.find((w) => w.id === id) || null;
  }

  function getCurrentCard() {
    return state.deck[state.deckIndex] || null;
  }

  function renderFlashcard() {
    const total = state.deck.length;
    const isCloze = Boolean(state.prefs.clozeMode);
    el.onlyDueBtn.setAttribute('aria-pressed', String(state.onlyDueCards));
    el.clozeModeBtn.setAttribute('aria-pressed', String(isCloze));
    el.cardAutoSpeakBtn.setAttribute('aria-pressed', String(Boolean(state.prefs.autoSpeak)));

    if (total === 0) {
      el.cardCounter.textContent = '0 / 0';
      el.cardProgressFill.style.width = '0%';
      el.flashcard.hidden = true;
      el.deckDone.hidden = true;
      el.cardEmptyState.hidden = false;
      return;
    }

    el.cardEmptyState.hidden = true;

    if (state.deckCompleted || state.deckIndex >= total) {
      el.cardCounter.textContent = `${total} / ${total}`;
      el.cardProgressFill.style.width = '100%';
      el.flashcard.hidden = true;
      el.deckDone.hidden = false;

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

    el.flashcard.hidden = false;
    el.deckDone.hidden = true;

    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;
    if (!item) return;

    const status = getStatus(item.id);
    const meta = STATUS_META[status];
    const hasSentence = Boolean(item.sentence);
    const showClozeFront = isCloze && hasSentence && !state.cardRevealed;

    el.cardCounter.textContent = `${state.deckIndex + 1} / ${total}`;
    el.cardProgressFill.style.width = `${((state.deckIndex + 1) / total) * 100}%`;

    el.fcBatch.textContent = item.batch || '未分类';
    el.fcRequeuePill.hidden = !card.requeued;
    el.fcStubbornPill.hidden = !isStubborn(item.id);
    el.fcStatusBadge.className = `status-badge status-badge--${status}`;
    el.fcStatusBadge.innerHTML = `${meta.icon}${meta.label}`;

    el.fcFrontStandard.hidden = showClozeFront;
    el.fcFrontCloze.hidden = !showClozeFront;

    const matchTarget = item.match || item.word;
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
  }

  function advanceFlashcard(grade) {
    const card = getCurrentCard();
    const item = card ? getWordById(card.id) : null;
    if (item && grade) {
      setStatus(item.id, grade);
      updateSummary();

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
    if (state.deckIndex + 1 >= state.deck.length) {
      state.deckCompleted = true;
    } else {
      state.deckIndex += 1;
      state.cardRevealed = false;
      state.cardHintShown = false;
    }
    renderFlashcard();
    if (!state.deckCompleted && state.prefs.autoSpeak && !state.prefs.clozeMode) {
      const nextCard = getCurrentCard();
      const nextItem = nextCard ? getWordById(nextCard.id) : null;
      if (nextItem) speakText(nextItem.word, el.fcSpeakBtn);
    }
  }

  function switchView(nextView, opts) {
    const options = opts || {};
    state.view = nextView;
    const isList = nextView === 'list';

    el.listView.hidden = !isList;
    el.cardView.hidden = isList;
    el.utilityShelf.hidden = !isList;
    el.globalMaskBtn.hidden = !isList;

    el.navListBtn.classList.toggle('is-active', isList);
    el.navCardBtn.classList.toggle('is-active', !isList);
    el.navListBtn.setAttribute('aria-current', isList ? 'page' : 'false');
    el.navCardBtn.setAttribute('aria-current', !isList ? 'page' : 'false');

    if (isList) {
      renderWordList();
    } else {
      if (typeof options.onlyDue === 'boolean') {
        state.onlyDueCards = options.onlyDue;
      }
      buildDeck(false);
      if (state.prefs.autoSpeak && !state.prefs.clozeMode && state.deck.length > 0) {
        const current = getWordById(state.deck[0].id);
        if (current) speakText(current.word, el.fcSpeakBtn);
      }
    }
  }

  function refreshAll() {
    updateSummary();
    updateMaskToggleUI();
    updateSortUI();
    if (state.view === 'list') {
      renderWordList();
    } else {
      buildDeck(false);
    }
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

  /* Event Bindings */
  el.globalMaskBtn.addEventListener('click', () => {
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

    if (action === 'speak') {
      e.stopPropagation();
      speakText(item.word, actionEl);
      return;
    }

    if (action === 'speak-sentence') {
      e.stopPropagation();
      speakText(item.sentence, actionEl);
      return;
    }

    if (action === 'grade') {
      e.stopPropagation();
      const grade = actionEl.dataset.grade;
      setStatus(id, grade);
      updateSummary();
      renderWordList();
      showToast(`已标记「${item.word}」为${STATUS_META[grade].label}`);
      return;
    }

    if (action === 'peek') {
      e.stopPropagation();
      state.peekedIds.add(id);
      state.expandedId = id;
      renderWordList();
      return;
    }

    if (action === 'toggle' || (!action && !e.target.closest('.row-detail'))) {
      state.expandedId = state.expandedId === id ? null : id;
      if (state.expandedId) state.peekedIds.add(id);
      renderWordList();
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

  /* Export / Import / Reset Progress */
  el.exportProgressBtn.addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      progress: state.progress
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cet6-vocab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出本地掌握进度');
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
          if (item && VALID_STATUSES.includes(item.status)) {
            state.progress[k] = item;
          }
        });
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

  el.resetProgressBtn.addEventListener('click', () => {
    el.resetConfirmStrip.hidden = !el.resetConfirmStrip.hidden;
  });

  el.cancelResetBtn.addEventListener('click', () => {
    el.resetConfirmStrip.hidden = true;
  });

  el.confirmResetBtn.addEventListener('click', () => {
    state.progress = {};
    saveProgress();
    el.resetConfirmStrip.hidden = true;
    refreshAll();
    showToast('已清空本机学习进度');
  });

  el.startDueReviewBtn.addEventListener('click', () => {
    const hasDue = getBatchScopedWords().some((w) => isDue(w.id));
    switchView('card', { onlyDue: hasDue });
  });

  /* Bottom Navigation */
  el.navListBtn.addEventListener('click', () => switchView('list'));
  el.navCardBtn.addEventListener('click', () => switchView('card'));

  /* Flashcard Controls */
  el.onlyDueBtn.addEventListener('click', () => {
    state.onlyDueCards = !state.onlyDueCards;
    buildDeck(false);
  });

  el.clozeModeBtn.addEventListener('click', () => {
    state.prefs.clozeMode = !state.prefs.clozeMode;
    savePrefs();
    state.cardRevealed = false;
    state.cardHintShown = false;
    renderFlashcard();
    showToast(state.prefs.clozeMode ? '已切到语境挖空自测' : '已切回标准词头自测');
  });

  el.cardShuffleBtn.addEventListener('click', () => {
    buildDeck(true);
    showToast('已打乱当前卡片顺序');
  });

  el.cardAutoSpeakBtn.addEventListener('click', () => {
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

  el.fcHintBtn.addEventListener('click', () => {
    state.cardHintShown = true;
    renderFlashcard();
  });

  el.fcRevealBtn.addEventListener('click', () => {
    state.cardRevealed = true;
    renderFlashcard();
    if (state.prefs.clozeMode && state.prefs.autoSpeak) {
      const card = getCurrentCard();
      const item = card ? getWordById(card.id) : null;
      if (item) speakText(item.word, el.fcSpeakBtn);
    }
  });

  el.fcGradeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('.grade-btn');
    if (!btn) return;
    advanceFlashcard(btn.dataset.grade);
  });

  el.fcPrevBtn.addEventListener('click', () => {
    if (state.deckIndex > 0) {
      state.deckIndex -= 1;
      state.cardRevealed = false;
      state.cardHintShown = false;
      renderFlashcard();
    }
  });

  el.fcSkipBtn.addEventListener('click', () => {
    advanceFlashcard(null);
  });

  el.drillUnmasteredBtn.addEventListener('click', () => {
    state.onlyDueCards = true;
    buildDeck(true);
  });

  el.restartDeckBtn.addEventListener('click', () => {
    buildDeck(false);
  });

  el.backToListBtn.addEventListener('click', () => {
    switchView('list');
  });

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
    updateSummary();
    buildDeck(false);
  });

  /* Desktop Keyboard Shortcuts */
  document.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === '/' && !typing && state.view === 'list') {
      e.preventDefault();
      el.searchInput.focus();
      return;
    }

    if (typing || state.view !== 'card' || state.deckCompleted || state.deck.length === 0) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (!state.cardRevealed) {
        state.cardRevealed = true;
        renderFlashcard();
      }
    } else if (e.key === '1' && state.cardRevealed) {
      advanceFlashcard('unfamiliar');
    } else if (e.key === '2' && state.cardRevealed) {
      advanceFlashcard('fuzzy');
    } else if (e.key === '3' && state.cardRevealed) {
      advanceFlashcard('mastered');
    } else if (e.key.toLowerCase() === 'r') {
      const card = getCurrentCard();
      const item = card ? getWordById(card.id) : null;
      if (item) speakText(item.word, el.fcSpeakBtn);
    } else if (e.key === 'ArrowLeft' && state.deckIndex > 0) {
      state.deckIndex -= 1;
      state.cardRevealed = false;
      state.cardHintShown = false;
      renderFlashcard();
    } else if (e.key === 'ArrowRight') {
      advanceFlashcard(null);
    }
  });

  loadWords();
})();
