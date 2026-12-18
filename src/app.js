(function () {
  'use strict';
  var words = window.UTOPIA_WORDS || [];
  var app = document.getElementById('app');
  var state = window.UtopiaDB.freshState();
  var characterRole = Math.random() < 0.5 ? 'pink' : 'blue';
  document.documentElement.setAttribute('data-character', characterRole);
  if (characterRole === 'blue') document.documentElement.setAttribute('data-theme', 'light');
  var currentFilter = 'all';
  var currentQuery = '';
  var shownMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  var timerId = null;
  var toastId = null;
  var currentAudio = null;
  var speechSequence = 0;
  var mobileMenuOpen = false;
  var todayKey = dateKey(new Date());

  var iconPaths = {
    home: '<path d="m3.5 10 8.5-7 8.5 7"/><path d="M5.5 9v10h13V9"/><path d="M9 19v-6h6v6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16M8 7h8M8 10h7"/>',
    words: '<path d="M4 5h16M4 10h16M4 15h10"/><path d="m17 17 2 4 2-4"/><path d="M17 17h4"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M7.5 3v4M16.5 3v4M3.5 9h17M8 13h2M13 13h2M8 17h2"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/>',
    settings: '<path d="M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z"/><path d="m19.4 15 .1.1 1.3 1-1.5 2.6-1.6-.6a7.8 7.8 0 0 1-1.4.8l-.3 1.7h-3l-.3-1.7a7.8 7.8 0 0 1-1.4-.8l-1.6.6-1.5-2.6 1.4-1a7.2 7.2 0 0 1 0-1.6l-1.4-1 1.5-2.6 1.6.6a7.8 7.8 0 0 1 1.4-.8l.3-1.7h3l.3 1.7a7.8 7.8 0 0 1 1.4.8l1.6-.6 1.5 2.6-1.4 1a7.2 7.2 0 0 1 0 1.4Z"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    sound: '<path d="M4 10v4h3l4 3V7l-4 3H4Z"/><path d="M15 9a5 5 0 0 1 0 6M17.5 6.5a9 9 0 0 1 0 11"/>',
    flame: '<path d="M12 22c4.2 0 7-2.8 7-6.7 0-3-1.8-5-4-7.8-.2 2.1-1.2 3.2-2.5 3.8C12.4 7.8 10.7 4.8 8.2 2 8 6.8 5 9.2 5 14.3 5 18.8 7.8 22 12 22Z"/><path d="M12 22c-1.7-1.1-2.4-2.5-2.4-4.1 0-1.7 1-3.2 2.1-4.3.4 1.5 1.4 2.3 2.7 3.3.4 2-.3 3.8-2.4 5.1Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12 4.5 4.5L19 7"/>',
    chevron: '<path d="m8 10 4 4 4-4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    spark: '<path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    leaf: '<path d="M20.5 3.5C12 3.3 5.2 5.3 4 11.3c-.8 4.2 2.4 7.4 6.5 6.6 6-1.2 8-8 8-14.4Z"/><path d="M3 21c2.6-5.2 6.2-8.8 12-11"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="m8 5 11 7-11 7V5Z"/>',
    cup: '<path d="M5 8h12v7a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V8Z"/><path d="M17 10h2a2 2 0 1 1 0 4h-2M8 3c1 1 1 2 0 3M12 3c1 1 1 2 0 3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon: '<path d="M20.7 14.4A8.5 8.5 0 0 1 9.6 3.3 8.7 8.7 0 1 0 20.7 14.4Z"/>'
  };

  function icon(name, size) {
    return '<svg class="icon" width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (iconPaths[name] || iconPaths.spark) + '</svg>';
  }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function copyValue(key, fallback, values) {
    var text = window.UTOPIA_COPY && window.UTOPIA_COPY[key] != null ? window.UTOPIA_COPY[key] : fallback;
    Object.keys(values || {}).forEach(function (name) {
      text = text.split('{' + name + '}').join(String(values[name]));
    });
    return text;
  }

  function copyHtml(key, fallback, values) {
    return esc(copyValue(key, fallback, values));
  }

  function dateKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }

  function parseRoute() {
    var parts = location.hash.replace(/^#/, '').split('/');
    var page = parts[0] || 'home';
    if (['home', 'study', 'review', 'words', 'checkin', 'stats'].indexOf(page) < 0) page = 'home';
    var dailyQueue = page === 'study' && !parts[1];
    var reviewMode = page === 'review';
    var queue = reviewMode ? reviewWords() : dailyStudyWords();
    return { page: page, wordId: parts[1] || (queue[0] || words[0] || {}).id, dailyQueue: dailyQueue, reviewMode: reviewMode };
  }

  function getWord(id) {
    return words.find(function (word) { return word.id === id; }) || words[0];
  }

  function wordIdFor(word) {
    return String(word || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function mergeWordCollections(customWords) {
    var merged = (window.UTOPIA_WORDS || []).slice();
    (customWords || []).forEach(function (word) {
      var id = word.id || wordIdFor(word.word);
      var normalized = Object.assign({}, word, { id: id });
      var index = merged.findIndex(function (item) { return item.id === id || item.word.toLowerCase() === word.word.toLowerCase(); });
      if (index >= 0) merged[index] = normalized;
      else merged.push(normalized);
    });
    return merged;
  }

  function getDay(key, create) {
    if (!state.daily) state.daily = {};
    if (!state.daily[key] && create) state.daily[key] = { words: [], checkedIn: false, seconds: 0 };
    if (!state.daily[key]) return { words: [], checkedIn: false, seconds: 0 };
    if (!Array.isArray(state.daily[key].words)) state.daily[key].words = [];
    return state.daily[key];
  }

  function todayCount() {
    return getDay(todayKey).words.length;
  }

  function statusOf(wordId) {
    return (state.wordStates && state.wordStates[wordId]) || 'new';
  }

  function dailyStudyWords() {
    return words.filter(function (word) { return statusOf(word.id) === 'new'; });
  }

  function reviewWords() {
    var learning = words.filter(function (word) { return statusOf(word.id) === 'learning'; });
    var mastered = words.filter(function (word) { return statusOf(word.id) === 'mastered'; });
    return learning.concat(mastered);
  }

  function statusLabel(status) {
    return status === 'mastered' ? '已掌握' : status === 'learning' ? '学习中' : '未学习';
  }

  function completedDay(key) {
    var record = getDay(key);
    return !!record.checkedIn || record.words.length >= Number(state.goal || 5);
  }

  function streakCount() {
    var cursor = new Date();
    if (!completedDay(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    var streak = 0;
    while (completedDay(dateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function masteredCount() {
    return Object.keys(state.wordStates || {}).filter(function (id) { return state.wordStates[id] === 'mastered'; }).length;
  }

  function learningCount() {
    return Object.keys(state.wordStates || {}).filter(function (id) { return state.wordStates[id] === 'learning'; }).length;
  }

  function recordedDays() {
    return Object.keys(state.daily || {}).filter(function (key) {
      var record = getDay(key);
      return record.checkedIn || record.words.length > 0;
    }).length;
  }

  function allMinutes() {
    return Object.keys(state.daily || {}).reduce(function (sum, key) { return sum + Math.floor((getDay(key).seconds || 0) / 60); }, 0);
  }

  function currentElapsedMs() {
    return (state.sessionElapsedMs || 0) + (state.sessionStartedAt ? Date.now() - state.sessionStartedAt : 0);
  }

  function elapsedText(ms) {
    var total = Math.floor(ms / 1000);
    var hours = Math.floor(total / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    if (hours > 0) return String(hours).padStart(2, '0') + ':' + String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
    return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  }

  function pageHeading(page) {
    return {
      home: [copyValue('H08', '学习小屋'), '今天也慢慢前进'],
      study: ['单词学习', copyValue('T02', '在语境里认识一个词')],
      review: ['开始复习', '重新遇见学习中的词与已掌握的词'],
      words: ['我的单词本', copyValue('T04', '把遇见的词慢慢收好')],
      checkin: ['每日打卡', copyValue('T07', '小小坚持，也值得庆祝')],
      stats: ['学习统计', copyValue('T09', '看看一路积累的痕迹')]
    }[page];
  }

  var navItems = [
    ['home', 'home', '首页'],
    ['study', 'book', '开始学习'],
    ['review', 'spark', '开始复习'],
    ['words', 'words', '我的单词本'],
    ['checkin', 'calendar', '每日打卡'],
    ['stats', 'chart', '学习统计']
  ];

  function navigation(active, mobile) {
    return navItems.map(function (item) {
      var route = item[0];
      return '<a class="nav-link ' + (active === route ? 'active' : '') + '" href="#' + route + '" aria-current="' + (active === route ? 'page' : 'false') + '">' +
        '<span class="nav-icon">' + icon(item[1], 19) + '</span><span>' + item[2] + '</span>' +
        (route === 'study' || route === 'review' ? '<span class="nav-flag">' + (route === 'study' ? dailyStudyWords().length : reviewWords().length) + '</span>' : '') + '</a>';
    }).join('');
  }

  function fontControl(variant) {
    var scale = Math.max(0.9, Math.min(1.2, Number(state.fontScale) || 1));
    return '<div class="font-size-control ' + (variant || '') + '" aria-label="字体大小">' +
      '<span class="font-control-label">字体大小</span>' +
      '<button class="font-step" data-action="font-step" data-step="-0.05" aria-label="缩小字体">A−</button>' +
      '<span class="font-size-value">' + Math.round(scale * 100) + '%</span>' +
      '<button class="font-step" data-action="font-step" data-step="0.05" aria-label="放大字体">A+</button>' +
    '</div>';
  }

  function avatarContents() {
    return state.avatarData ? '<img src="' + esc(state.avatarData) + '" alt="" />' : copyHtml('U21', 'U');
  }

  function mobileProfileMenu() {
    var userName = String(state.userName || '默认用户').trim() || '默认用户';
    var themeLabel = state.theme === 'dark' ? '切换日间模式' : '切换夜间模式';
    return '<div class="mobile-profile-wrap"><button class="mobile-profile-trigger" data-action="mobile-menu-toggle" aria-expanded="' + mobileMenuOpen + '" aria-controls="mobile-profile-menu"><span class="mobile-profile-avatar">' + avatarContents() + '</span><span class="mobile-profile-name">' + esc(userName) + '</span><span class="mobile-profile-chevron" aria-hidden="true">⌄</span></button>' +
      '<div class="mobile-profile-menu" id="mobile-profile-menu"' + (mobileMenuOpen ? '' : ' hidden') + '><div class="mobile-profile-editor"><button class="mobile-avatar-upload" data-action="choose-avatar" aria-label="上传头像"><span class="mobile-profile-avatar">' + avatarContents() + '</span><span>上传头像</span></button><label class="mobile-name-field">用户名<input id="mobile-user-name-input" type="text" maxlength="20" autocomplete="nickname" value="' + esc(userName) + '" /></label><button class="mobile-profile-save" data-action="mobile-profile-save">保存</button></div>' +
      fontControl('mobile-menu-font-control') +
      '<button class="mobile-theme-toggle" data-action="theme-toggle">' + icon(state.theme === 'dark' ? 'sun' : 'moon', 16) + ' ' + themeLabel + '</button></div></div>';
  }

  function updateAvatarPreview() {
    var preview = document.getElementById('avatar-preview');
    if (preview) preview.innerHTML = avatarContents();
  }

  function renderShell(page, content) {
    var heading = pageHeading(page);
    var now = new Date();
    var dateLabel = new Intl.DateTimeFormat('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' }).format(now);
    var characterStatus = state.companionState || 'default';
    var statusText = {
      default: ['quiet', '安静陪伴中'],
      studying: ['studying', '一起专注学习'],
      resting: ['resting', '正在休息'],
      celebrating: ['celebrating', '今天的目标达成啦'],
      streak: ['celebrating', streakCount() + ' 天连续学习']
    }[characterStatus] || ['quiet', '安静陪伴中'];
    return '<div class="app-shell">' +
      '<aside class="sidebar">' +
        '<a class="brand" href="#home" aria-label="topia 首页"><span class="brand-mark">U</span><span class="brand-word">topia<span>' + copyHtml('G04', 'ENGLISH GARDEN') + '</span></span></a>' +
        '<div class="side-label">学习空间</div><nav class="side-nav" aria-label="主导航">' + navigation(page) + '</nav>' +
        '<div class="sidebar-spacer"></div>' +
        '<div class="sidebar-note"><span class="note-flower">✿</span><p><strong>' + copyHtml('G03', '永远向上我不会堕落') + '<br />' + copyHtml('G02', "Too much pain I don't need more") + '</strong></p></div>' +
        '<div class="profile-row"><button class="profile-avatar" data-action="choose-avatar" aria-label="上传头像" title="上传头像">' + avatarContents() + '</button><button class="profile-button" data-action="settings"><span class="profile-copy"><strong>' + esc(state.userName || '默认用户') + '</strong><small>每日 ' + esc(state.goal || 5) + ' 个单词</small></span><span class="profile-more">···</span></button></div>' +
        fontControl('desktop-font-control') +
      '</aside>' +
      '<section class="main-area">' +
        '<header class="topbar"><div class="topbar-title"><span class="eyebrow">' + esc(dateLabel) + '</span><h1>' + esc(heading[0]) + '</h1></div>' +
          '<div class="topbar-right"><span class="date-chip">' + icon('spark', 15) + ' ' + copyHtml('G01', '今日的第一个小目标') + '</span><button class="icon-button theme-button" data-action="theme-toggle" aria-label="' + (state.theme === 'dark' ? '切换日间模式' : '切换夜间模式') + '" title="' + (state.theme === 'dark' ? '切换日间模式' : '切换夜间模式') + '">' + icon(state.theme === 'dark' ? 'sun' : 'moon', 19) + '</button>' + mobileProfileMenu() + '</div>' +
        '</header>' +
        '<main class="page-content page-enter">' + content + '</main>' +
      '</section>' +
      '<nav class="mobile-nav" aria-label="底部导航">' + navigation(page, true) + '</nav>' +
      '<div class="floating-companion-status ' + statusText[0] + '"><span class="status-dot"></span>' + statusText[1] + '</div>' +
    '</div>';
  }

  function progressCard() {
    var goal = Number(state.goal || 5);
    var count = todayCount();
    var percent = Math.min(100, Math.round(count / goal * 100));
    return '<section class="card progress-card hover-lift"><div class="card-topline"><span class="section-kicker">' + icon('spark', 15) + ' 今日进度</span><button class="text-button" data-action="settings">调整目标 ' + icon('arrow', 15) + '</button></div>' +
      '<div class="progress-body"><div class="progress-ring" style="--progress:' + percent + '%"><div class="ring-center"><strong>' + count + '<small>/' + goal + '</small></strong><span>个单词</span></div></div>' +
      '<div class="progress-copy"><h3>' + copyHtml(percent >= 100 ? 'P02' : 'P03', percent >= 100 ? '太棒了，目标达成！' : '稳稳地向前走') + '</h3><p>' + (percent >= 100 ? '今天的学习目标已经完成。' : copyHtml('P05', '再学 {remaining} 个词，今天就圆满啦。', { remaining: Math.max(0, goal - count) })) + '</p><div class="progress-track"><span style="width:' + percent + '%"></span></div><div class="progress-meta"><span>今日目标</span><strong>' + percent + '%</strong></div></div></div></section>';
  }

  function companionArt(sizeClass, status) {
    var characterState = ['default', 'studying', 'resting', 'celebrating', 'streak'].indexOf(status) >= 0 ? status : 'default';
    var imageState = characterRole === 'blue' ? 'blue-' + characterState : characterState;
    var altText = characterRole === 'blue' ? '蓝发和服学习伙伴' : copyValue('U14', '黑发粉挑染的Q版学习伙伴');
    return '<img class="companion-art ' + esc(sizeClass) + ' companion-' + characterState + '" src="./assets/characters/' + imageState + '.png" alt="' + esc(altText) + '" />';
  }

  function homePage() {
    var status = state.companionState || 'default';
    var nextWords = dailyStudyWords().slice(0, 4);
    var review = reviewWords();
    var reviewPreview = review.slice(0, 4);
    var hello = '你好';
    var greetingSubline = characterRole === 'blue' ? '=ᗜωᗜ=' : copyValue('H03', '^^');
    var userName = String(state.userName || '默认用户').trim() || '默认用户';
    return '<div class="home-page">' +
      '<section class="welcome-banner"><div class="welcome-copy"><span class="eyebrow soft-eyebrow">' + icon('leaf', 15) + ' ' + copyHtml('H01', 'YOUR LITTLE ENGLISH GARDEN') + '</span><h2>' + esc(hello) + '，' + esc(userName) + '。<br /><em>' + esc(greetingSubline) + '</em></h2><p>' + copyHtml('H04', '不必一下子学会所有，只要比昨天多认识一个词。') + '</p><div class="welcome-actions"><a class="button primary" href="#study">' + icon('book', 17) + ' 开始今天的学习 <span class="button-arrow">↗</span></a><span class="welcome-caption">A little progress goes a long way.</span></div></div>' +
      '<div class="welcome-art-wrap">' + companionArt('welcome-art', status) + '<span class="art-sparkle sparkle-one">✳</span><span class="art-sparkle sparkle-two">✧</span><div class="speech-note">' + copyHtml('H07', '一起读一页吧') + ' <span>♡</span></div></div><div class="banner-shape shape-a"></div><div class="banner-shape shape-b"></div></section>' +
      '<div class="home-study-row">' + progressCard() +
        '<section class="card task-card"><div class="section-heading"><div><span class="eyebrow">A GENTLE PLAN</span><h2>今天的学习任务</h2><p>' + copyHtml('P18', '从新单词开始，慢慢积累。') + '</p></div><a class="under-link" href="#words">全部单词 ' + icon('arrow', 14) + '</a></div><div class="task-list">' + (nextWords.length ? nextWords.map(function (word, i) { return '<a class="task-row" href="#study/' + esc(word.id) + '"><span class="task-index">' + String(i + 1).padStart(2, '0') + '</span><span class="task-word"><strong>' + esc(word.word) + '</strong><small>' + esc(word.meaning.split('；')[0]) + '</small></span><span class="task-pos">' + esc(word.posZh) + '</span><span class="task-arrow">' + icon('arrow', 16) + '</span></a>'; }).join('') : '<div class="study-queue-empty"><strong>今天的新单词已学完</strong><small>学习中的词和已掌握的词可在复习区查看。</small></div>') + '</div><div class="home-study-actions"><a class="button primary" href="#study">' + icon('book', 16) + ' 开始学习</a><a class="button secondary" href="#review">' + icon('spark', 16) + ' 开始复习</a></div></section>' +
      '</div>' +
      '<div class="home-lower"><section class="card companion-card"><div class="companion-card-head"><div><span class="eyebrow">YOUR STUDY BUDDY</span><h2>' + copyHtml('C02', '小小陪伴') + '</h2></div><span class="live-tag"><i></i> ' + (status === 'resting' ? '休息中' : '在线') + '</span></div><div class="buddy-scene"><div class="buddy-art-holder">' + companionArt('buddy-art', status) + '</div><div class="buddy-speech"><span class="speech-dot">✿</span><p>' + (status === 'resting' ? copyHtml('C05', '我先眯一会儿，等你回来哦。') : status === 'celebrating' || status === 'streak' ? copyHtml('C06', '你已经进步一点点，我为你开心！') : status === 'studying' ? copyHtml('C04', '我们一起专心，慢慢读懂它。') : copyHtml('C03', '今天也陪你读一点，不用着急哦。')) + '</p></div></div><div class="buddy-controls"><button class="quiet-link" data-action="rest-toggle">' + (status === 'resting' ? icon('play', 15) + ' ' + copyHtml('C11', '叫醒伙伴') : icon('cup', 15) + ' ' + copyHtml('C10', '让她休息一下')) + '</button><span class="buddy-divider"></span><span class="buddy-caption">' + (status === 'resting' ? 'take a little rest' : copyHtml('C07', 'you’re doing lovely')) + '</span></div></section>' +
        '<section class="card streak-card home-streak-card"><div class="streak-orb">' + icon('flame', 22) + '</div><div class="section-kicker">连续学习</div><div class="streak-number">' + streakCount() + '<span>天</span></div><p>' + copyHtml(streakCount() ? 'P14' : 'P15', streakCount() ? '这份坚持，已经悄悄发光。' : '今天开始，种下第一颗种子。') + '</p>' + streakMonthGrid() + '<a class="streak-calendar-link" href="#checkin">查看打卡日历 ' + icon('arrow', 14) + '</a></section>' +
        '<section class="card review-card"><div class="section-heading compact"><div><span class="eyebrow">REVISIT & REMEMBER</span><h2>温故知新</h2></div><span class="review-count">' + review.length + '</span></div>' +
          (reviewPreview.length ? '<div class="review-grid">' + reviewPreview.map(function (word) { return '<a class="review-word" href="#review/' + esc(word.id) + '"><strong>' + esc(word.word) + '</strong><small>' + statusLabel(statusOf(word.id)) + '</small></a>'; }).join('') + '</div><a class="button secondary full-button review-cta" href="#review">还需巩固 · 开始复习 ' + icon('arrow', 15) + '</a>' : '<p class="review-empty">暂时还没有单词要复习。</p>') +
          '</section></div>' +
    '</div>';
  }

  function streakMonthGrid() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var first = new Date(year, month, 1);
    var lastDay = new Date(year, month + 1, 0).getDate();
    var start = (first.getDay() + 6) % 7;
    var labels = ['一', '二', '三', '四', '五', '六', '日'];
    var html = '<div class="streak-month-calendar"><div class="streak-month-label">' + monthLabel(now) + '</div><div class="streak-month-weekdays">' + labels.map(function (label) { return '<span>' + label + '</span>'; }).join('') + '</div><div class="streak-month-days">';
    for (var blank = 0; blank < start; blank++) html += '<span class="streak-month-empty"></span>';
    for (var dayNumber = 1; dayNumber <= lastDay; dayNumber++) {
      var day = new Date(year, month, dayNumber);
      var key = dateKey(day);
      var record = getDay(key);
      var done = completedDay(key);
      var today = key === todayKey;
      var future = day > new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
      html += '<span class="streak-month-day ' + (done ? 'done' : '') + ' ' + (record.words.length && !done ? 'partial' : '') + ' ' + (today ? 'today' : '') + ' ' + (future ? 'future' : '') + '" title="' + key + '">' + dayNumber + '</span>';
    }
    var cells = start + lastDay;
    var paddedCells = Math.ceil(cells / 7) * 7;
    for (var trailing = cells; trailing < paddedCells; trailing++) html += '<span class="streak-month-empty"></span>';
    return html + '</div></div>';
  }

  function collocationMarkup(word) {
    return '<div class="collocation-grid">' + word.collocations.map(function (item, i) {
      return '<div class="collocation-item"><span class="collocation-index">' + String(i + 1).padStart(2, '0') + '</span><div><strong>' + esc(item[0]) + '</strong><small>' + esc(item[1]) + '</small></div><button class="mini-sound" data-action="speak" data-word="' + esc(item[0]) + '" title="播放短语发音" aria-label="播放 ' + esc(item[0]) + ' 的发音">' + icon('sound', 15) + '</button></div>';
    }).join('') + '</div>';
  }

  function studyPage(wordId, dailyQueue, reviewMode) {
    var queue = reviewMode ? reviewWords() : dailyStudyWords();
    if (reviewMode && !queue.length) return '<div class="study-page"><section class="card study-queue-empty"><strong>暂时还没有单词要复习。</strong><span>学习中的词和已掌握的词会出现在这里。</span><a class="button secondary" href="#study">开始学习新单词</a></section></div>';
    if (dailyQueue && !queue.length) return '<div class="study-page"><section class="card study-queue-empty"><strong>当前没有待学单词</strong><span>学习中的词和已掌握的词可以在复习区查看。</span><a class="button secondary" href="#review">开始复习</a></section></div>';
    var word = getWord(wordId);
    var queueIndex = queue.findIndex(function (entry) { return entry.id === word.id; });
    var sequenceLabel = queueIndex >= 0 ? String(queueIndex + 1).padStart(2, '0') : '—';
    var sequenceTotal = queue.length || words.length;
    var previousWord = queue.length && queueIndex >= 0 ? queue[(queueIndex + queue.length - 1) % queue.length] : null;
    var nextWord = queue.length && queueIndex >= 0 ? queue[(queueIndex + 1) % queue.length] : null;
    var routePrefix = reviewMode ? '#review/' : '#study/';
    var status = statusOf(word.id);
    var elapsed = currentElapsedMs();
    var todayDone = todayCount();
    return '<div class="study-page">' +
      '<div class="study-topline"><div><span class="eyebrow">' + (reviewMode ? 'REVIEW ' : 'WORD ') + sequenceLabel + ' / ' + String(sequenceTotal).padStart(2, '0') + '</span><div class="study-breadcrumb"><a href="#home">首页</a><span>/</span><a href="' + (reviewMode ? '#review' : '#words') + '">' + (reviewMode ? '开始复习' : '单词本') + '</a><span>/</span><strong>' + word.word + '</strong></div></div><span class="status-badge status-' + status + '"><i></i>' + statusLabel(status) + '</span></div>' +
      '<div class="study-layout"><div class="study-main">' +
        '<section class="card word-hero"><div class="word-hero-bg"></div><div class="word-hero-copy"><span class="word-category">' + word.posZh + ' <i>·</i> ' + esc(word.pos) + '</span><div class="word-title-row"><h2>' + esc(word.word) + '</h2><button class="sound-button" data-action="speak" data-word="' + esc(word.word) + '" aria-label="播放 ' + esc(word.word) + ' 的发音">' + icon('sound', 20) + '<span>听发音</span></button></div><div class="pronunciation-row"><span>' + esc(word.phonetic) + '</span><span class="accent-chip">美式</span></div><p>' + esc(word.meaning) + '</p></div><span class="word-letter">' + word.word.slice(0, 1) + '</span><span class="word-hero-foot">LISTEN · FEEL · REMEMBER</span></section>' +
        '<section class="card meaning-panel"><div class="section-title-row"><span class="section-icon lavender">' + icon('spark', 17) + '</span><div><span class="eyebrow">THE PICTURE INSIDE</span><h3>' + copyHtml('W01', '这个词的画面') + '</h3></div></div><p class="meaning-copy">' + esc(word.image) + '</p><div class="meaning-caption"><span>' + copyHtml('L07', '记住画面，比死记定义更轻松。') + '</span><span>✧</span></div></section>' +
        '<details class="card fold-card" open><summary><span class="section-icon peach">' + icon('book', 17) + '</span><span class="fold-heading"><small>WORDS THAT GO TOGETHER</small><strong>' + copyHtml('W02', '常见短语搭配') + '</strong></span><span class="fold-count">' + word.collocations.length + ' 个</span>' + icon('chevron', 18) + '</summary><div class="fold-content">' + collocationMarkup(word) + '</div></details>' +
        '<details class="card fold-card" open><summary><span class="section-icon mint">' + icon('home', 17) + '</span><span class="fold-heading"><small>REAL LIFE ENGLISH</small><strong>' + copyHtml('W03', '真实场景对话') + '</strong></span><span class="fold-count">日常</span>' + icon('chevron', 18) + '</summary><div class="fold-content"><div class="dialogue-box"><div class="dialogue-line"><span class="dialogue-avatar">M</span><span><small>' + esc(word.dialogue[0][0]) + '</small><strong>' + esc(word.dialogue[0][1]) + '</strong></span></div><div class="dialogue-line second"><span class="dialogue-avatar alt">L</span><span><small>' + esc(word.dialogue[1][0]) + '</small><strong>' + esc(word.dialogue[1][1]) + '</strong></span></div></div><p class="translation-line">' + esc(word.dialogueZh) + '</p></div></details>' +
        '<details class="card fold-card"><summary><span class="section-icon yellow">' + icon('spark', 17) + '</span><span class="fold-heading"><small>NATURAL EXAMPLE</small><strong>' + copyHtml('W04', '自然例句') + '</strong></span><span class="fold-count">1 句</span>' + icon('chevron', 18) + '</summary><div class="fold-content example-box"><p>“' + esc(word.example) + '”</p><span>' + esc(word.exampleZh) + '</span><button class="mini-sound" data-action="speak" data-word="' + esc(word.example) + '" aria-label="播放例句">' + icon('sound', 16) + ' 听例句</button></div></details>' +
        '<details class="card fold-card"><summary><span class="section-icon rose">' + icon('spark', 17) + '</span><span class="fold-heading"><small>AN EXPRESSION TO KEEP</small><strong>' + copyHtml('W05', '习惯表达与语气') + '</strong></span><span class="fold-count">实用</span>' + icon('chevron', 18) + '</summary><div class="fold-content expression-box"><strong>' + esc(word.expression.phrase) + '</strong><p>' + esc(word.expression.meaning) + '</p><div class="expression-note">' + esc(word.expression.tone) + '</div></div></details>' +
        '<details class="card fold-card"><summary><span class="section-icon blue">' + icon('words', 17) + '</span><span class="fold-heading"><small>NUANCE MATTERS</small><strong>近义词辨析</strong></span><span class="fold-count">' + word.synonyms.length + ' 个</span>' + icon('chevron', 18) + '</summary><div class="fold-content synonym-grid">' + word.synonyms.map(function (item) { return '<div class="synonym-item"><strong>' + esc(item.word) + '</strong><span>' + esc(item.meaning) + '</span><p>' + esc(item.context) + '</p><small>' + esc(item.compare) + '</small></div>'; }).join('') + '</div></details>' +
        '<div class="study-complete-card"><div><span class="eyebrow">ONE WORD AT A TIME</span><h3>' + copyHtml('T14', '这个词，今天先学到这里？') + '</h3><p>' + copyHtml('L18', '完成后会加入今日进度，之后也可以随时回来复习。') + '</p></div><div class="study-actions"><button class="button secondary" data-action="word-status" data-word-id="' + esc(word.id) + '" data-status="learning">' + icon('book', 16) + ' ' + (reviewMode ? '还需巩固' : copyHtml('W08', '还需学习')) + '</button><button class="button primary" data-action="word-status" data-word-id="' + esc(word.id) + '" data-status="mastered">' + icon('check', 17) + ' 我掌握啦</button></div></div>' +
        '<div class="word-pager">' + (previousWord ? '<a class="pager-button" href="' + routePrefix + previousWord.id + '">← 上一个</a>' : '<span class="pager-button disabled">← 上一个</span>') + '<span>' + (reviewMode ? '复习 ' + (queueIndex + 1) + ' / ' + queue.length : '今日已学 ' + todayDone + ' / ' + esc(state.goal || 5) + ' 个') + '</span>' + (nextWord ? '<a class="pager-button" href="' + routePrefix + nextWord.id + '">下一个 →</a>' : '<span class="pager-button disabled">下一个 →</span>') + '</div>' +
      '</div>' +
      '<aside class="study-aside"><section class="card study-buddy-card"><div class="aside-title"><span class="eyebrow">STUDY TOGETHER</span><button class="quiet-icon" data-action="rest-toggle" title="切换休息状态">' + icon('cup', 16) + '</button></div><div class="study-buddy-art">' + companionArt('study-art', state.companionState || 'studying') + '</div><span class="buddy-name">' + copyHtml('C02', '小小陪伴') + ' <i>✿</i></span><p>' + ((state.companionState || 'studying') === 'resting' ? copyHtml('L23', '休息一下也很好，准备好再继续。') : copyHtml('C08', '慢慢读，理解比速度更重要。')) + '</p><div class="buddy-quote">“' + copyHtml('C09', 'Small steps count, too.') + '”</div></section>' +
        '<section class="card session-card"><div class="section-title-row"><span class="section-icon peach">' + icon('cup', 16) + '</span><div><span class="eyebrow">FOCUS SESSION</span><h3>专注计时</h3></div></div><div class="session-clock timer-text">' + elapsedText(elapsed) + '</div><p>' + copyHtml('L27', '记录你的真实学习时间') + '</p><button class="button ' + (state.sessionStartedAt ? 'secondary' : 'primary') + ' full-button" data-action="session-toggle">' + icon(state.sessionStartedAt ? 'pause' : 'play', 15) + (state.sessionStartedAt ? ' 暂停计时' : ' 开始计时') + '</button></section>' +
        '<section class="card mini-progress-card"><div class="section-kicker">TODAY’S LITTLE GOAL</div><div class="mini-progress-line"><span>学习进度</span><strong>' + todayDone + ' / ' + esc(state.goal || 5) + '</strong></div><div class="progress-track"><span style="width:' + Math.min(100, Math.round(todayDone / Number(state.goal || 5) * 100)) + '%"></span></div><a href="#checkin" class="under-link">去看看打卡日历 ' + icon('arrow', 14) + '</a></section></aside></div></div>';
  }

  function wordRow(word) {
    var status = statusOf(word.id);
    var route = status === 'new' ? '#study/' : '#review/';
    var actionLabel = status === 'new' ? '学习' : '复习';
    return '<article class="word-row"><a href="' + route + esc(word.id) + '" class="word-row-main"><span class="word-initial">' + esc(word.word.slice(0, 1)) + '</span><span class="word-row-copy"><strong>' + esc(word.word) + '</strong><small>' + esc(word.meaning) + '</small></span><span class="word-row-phonetic">' + esc(word.phonetic) + '</span></a><span class="status-badge status-' + status + '"><i></i>' + statusLabel(status) + '</span><a class="word-row-open" href="' + route + esc(word.id) + '" aria-label="' + actionLabel + ' ' + esc(word.word) + '">' + icon('arrow', 17) + '</a></article>';
  }

  function filteredWords() {
    return words.filter(function (word) {
      var status = statusOf(word.id);
      var matchesFilter = currentFilter === 'all' || (currentFilter === 'new' && status === 'new') || (currentFilter === 'learning' && status === 'learning') || (currentFilter === 'mastered' && status === 'mastered');
      var needle = currentQuery.trim().toLowerCase();
      var matchesQuery = !needle || word.word.toLowerCase().indexOf(needle) >= 0 || word.meaning.toLowerCase().indexOf(needle) >= 0;
      return matchesFilter && matchesQuery;
    });
  }

  function wordListMarkup() {
    var filtered = filteredWords();
    return filtered.length ? filtered.map(wordRow).join('') : '<div class="empty-state"><span>⌕</span><strong>' + copyHtml('W09', '没有找到这个单词') + '</strong><small>' + copyHtml('W10', '试试搜索英文单词或中文意思。') + '</small></div>';
  }

  function requiredText(value, field, wordName) {
    if (typeof value !== 'string' || !value.trim()) throw new Error('「' + wordName + '」缺少字段：' + field);
    return value.trim();
  }

  function normalizeImportedWord(item, index) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('第 ' + (index + 1) + ' 条不是单词对象。');
    var word = requiredText(item.word, 'word', '第 ' + (index + 1) + ' 条').toLowerCase();
    var pairs = (item.collocations || []).map(function (entry, pairIndex) {
      var en = Array.isArray(entry) ? entry[0] : entry && entry.en;
      var zh = Array.isArray(entry) ? entry[1] : entry && entry.zh;
      return [requiredText(en, 'collocations[' + pairIndex + '].en', word), requiredText(zh, 'collocations[' + pairIndex + '].zh', word)];
    });
    if (pairs.length < 3 || pairs.length > 5) throw new Error('「' + word + '」需要 3–5 条 collocations。');
    var dialogue = (item.dialogue || []).map(function (line, lineIndex) {
      var speaker = Array.isArray(line) ? line[0] : line && line.speaker;
      var text = Array.isArray(line) ? line[1] : line && line.text;
      return [requiredText(speaker, 'dialogue[' + lineIndex + '].speaker', word), requiredText(text, 'dialogue[' + lineIndex + '].text', word)];
    });
    if (dialogue.length !== 2) throw new Error('「' + word + '」的 dialogue 必须包含两句。');
    var expression = item.expression || {};
    var synonyms = (item.synonyms || []).map(function (entry, synonymIndex) {
      if (!entry || typeof entry !== 'object') throw new Error('「' + word + '」的 synonyms[' + synonymIndex + '] 格式不正确。');
      return {
        word: requiredText(entry.word, 'synonyms.word', word),
        meaning: requiredText(entry.meaning, 'synonyms.meaning', word),
        context: requiredText(entry.context, 'synonyms.context', word),
        compare: requiredText(entry.compare, 'synonyms.compare', word)
      };
    });
    if (synonyms.length < 1 || synonyms.length > 3) throw new Error('「' + word + '」需要 1–3 条 synonyms。');
    return {
      id: item.id ? wordIdFor(item.id) : wordIdFor(word),
      word: word,
      phonetic: requiredText(item.phonetic, 'phonetic', word),
      pos: requiredText(item.pos, 'pos', word),
      posZh: requiredText(item.posZh, 'posZh', word),
      meaning: requiredText(item.meaning, 'meaning', word),
      image: requiredText(item.image, 'image', word),
      collocations: pairs,
      dialogue: dialogue,
      dialogueZh: requiredText(item.dialogueZh, 'dialogueZh', word),
      example: requiredText(item.example, 'example', word),
      exampleZh: requiredText(item.exampleZh, 'exampleZh', word),
      expression: {
        phrase: requiredText(expression.phrase, 'expression.phrase', word),
        meaning: requiredText(expression.meaning, 'expression.meaning', word),
        tone: requiredText(expression.tone, 'expression.tone', word)
      },
      synonyms: synonyms
    };
  }

  function importDictionaryFile(file) {
    if (!file) return;
    file.text().then(function (content) {
      var parsed = JSON.parse(content);
      var entries = Array.isArray(parsed) ? parsed : parsed && parsed.words;
      if (!Array.isArray(entries) || entries.length === 0) throw new Error('JSON 顶层需要是单词数组，或包含 words 数组。');
      var incoming = entries.map(normalizeImportedWord);
      var incomingKeys = new Set();
      incoming.forEach(function (word) {
        var key = word.word.toLowerCase();
        if (incomingKeys.has(key)) throw new Error('导入文件中有重复单词：' + word.word);
        incomingKeys.add(key);
      });
      if (!Array.isArray(state.customWords)) state.customWords = [];
      incoming.forEach(function (word) {
        var oldIndex = state.customWords.findIndex(function (old) {
          return old.id === word.id || old.word.toLowerCase() === word.word.toLowerCase();
        });
        if (oldIndex >= 0) state.customWords[oldIndex] = word;
        else state.customWords.push(word);
      });
      words = mergeWordCollections(state.customWords);
      persist();
      render();
      showToast('词典导入完成：' + incoming.length + ' 个单词。', '✓');
    }).catch(function (error) {
      showToast(error && error.message ? error.message : '词典导入失败，请检查 JSON 格式。', '!');
    }).finally(function () {
      var input = document.getElementById('dictionary-file');
      if (input) input.value = '';
    });
  }

  function saveAvatar(file) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      showToast('请选择 PNG、JPG 或 WebP 图片。', '!');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('头像图片请小于 5 MB。', '!');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { showToast('头像读取失败，请重试。', '!'); };
    reader.onload = function () {
      var image = new Image();
      image.onerror = function () { showToast('无法识别这张图片，请换一张。', '!'); };
      image.onload = function () {
        var side = Math.min(image.naturalWidth, image.naturalHeight);
        var left = Math.round((image.naturalWidth - side) / 2);
        var top = Math.round((image.naturalHeight - side) * (image.naturalHeight > image.naturalWidth ? 0.38 : 0.5));
        var canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 320;
        var context = canvas.getContext('2d');
        if (!context) { showToast('头像处理失败，请重试。', '!'); return; }
        context.drawImage(image, left, top, side, side, 0, 0, 320, 320);
        state.avatarData = canvas.toDataURL('image/png');
        persist();
        render();
        updateAvatarPreview();
        showToast('头像已更新。', '✓');
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function wordsPage() {
    var filters = [['all', '全部', words.length], ['new', '未学习', words.filter(function (w) { return statusOf(w.id) === 'new'; }).length], ['learning', '学习中', learningCount()], ['mastered', '已掌握', masteredCount()]];
    return '<div class="words-page"><section class="page-intro"><div><span class="eyebrow">YOUR PERSONAL WORD SHELF</span><h2>我的单词本</h2><p>' + copyHtml('T05', '每个词都值得多见几次，直到它变成自己的表达。') + '</p></div><div class="shelf-summary"><strong>' + words.length + '</strong><span>个精选词<br />慢慢认识</span></div></section>' +
      '<section class="card wordbook-card"><div class="wordbook-toolbar"><div class="filter-tabs" role="tablist" aria-label="单词状态筛选">' + filters.map(function (item) { return '<button role="tab" aria-selected="' + (currentFilter === item[0]) + '" class="filter-tab ' + (currentFilter === item[0] ? 'active' : '') + '" data-action="filter-words" data-filter="' + item[0] + '">' + item[1] + '<span>' + item[2] + '</span></button>'; }).join('') + '</div><label class="search-box">' + icon('search', 17) + '<input id="word-search" type="search" placeholder="搜索单词或释义…" value="' + esc(currentQuery) + '" autocomplete="off" /><kbd>⌘ K</kbd></label><div class="wordbook-actions"><label class="button secondary import-button">' + icon('book', 15) + ' 导入词典<input id="dictionary-file" type="file" accept=".json,application/json" /></label><a class="template-link" href="./dictionary-template.json" download>下载 JSON 模板</a></div></div><div class="word-list-header"><span>单词 / 释义</span><span>学习状态</span><span></span></div><div class="word-list" id="word-list">' + wordListMarkup() + '</div></section>' +
      '<div class="wordbook-foot"><span>' + icon('spark', 15) + ' 单词例句与搭配为本地演示内容，可在 src/data.js 中扩展。</span><button class="text-button" data-action="speak" data-word="English vocabulary">试听美式发音 ' + icon('sound', 15) + '</button></div></div>';
  }

  function monthLabel(date) {
    return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long' }).format(date);
  }

  function calendarMarkup(date) {
    var year = date.getFullYear();
    var month = date.getMonth();
    var first = new Date(year, month, 1);
    var lastDay = new Date(year, month + 1, 0).getDate();
    var start = (first.getDay() + 6) % 7;
    var labels = ['一', '二', '三', '四', '五', '六', '日'];
    var html = '<div class="calendar-weekdays">' + labels.map(function (label) { return '<span>周' + label + '</span>'; }).join('') + '</div><div class="calendar-days">';
    for (var blank = 0; blank < start; blank++) html += '<span class="calendar-empty"></span>';
    for (var dayNumber = 1; dayNumber <= lastDay; dayNumber++) {
      var dateObj = new Date(year, month, dayNumber);
      var key = dateKey(dateObj);
      var today = key === todayKey;
      var done = completedDay(key);
      var hasWords = getDay(key).words.length > 0;
      var future = dateObj > new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
      html += '<span class="calendar-day ' + (today ? 'is-today' : '') + ' ' + (done ? 'is-done' : '') + ' ' + (hasWords && !done ? 'has-activity' : '') + ' ' + (future ? 'is-future' : '') + '" title="' + key + '">' + dayNumber + (done ? '<i>✓</i>' : hasWords ? '<i>·</i>' : '') + '</span>';
    }
    return html + '</div>';
  }

  function checkinPage() {
    var count = todayCount();
    var goal = Number(state.goal || 5);
    var complete = count >= goal;
    var checked = getDay(todayKey).checkedIn;
    var percent = Math.min(100, Math.round(count / goal * 100));
    var record = getDay(todayKey);
    var selectedMonthKey = shownMonth.getFullYear() + '-' + String(shownMonth.getMonth() + 1).padStart(2, '0');
    return '<div class="checkin-page"><section class="page-intro checkin-intro"><div><span class="eyebrow">YOUR GENTLE ROUTINE</span><h2>每日打卡</h2><p>' + copyHtml('T10', '规律不是完美地坚持，而是愿意一次次回来。') + '</p></div><div class="streak-pill">' + icon('flame', 18) + '<span><strong>' + streakCount() + ' 天</strong><small>连续学习</small></span></div></section>' +
      '<div class="checkin-layout"><section class="card calendar-card"><div class="calendar-head"><div><span class="eyebrow">YOUR LEARNING DAYS</span><h3>' + esc(monthLabel(shownMonth)) + '</h3></div><div class="calendar-controls"><button class="icon-button quiet" data-action="calendar-month" data-delta="-1" aria-label="上个月">‹</button><button class="icon-button quiet" data-action="calendar-month" data-delta="1" aria-label="下个月">›</button></div></div>' + calendarMarkup(shownMonth) + '<div class="calendar-legend"><span><i class="legend-done"></i>已完成目标</span><span><i class="legend-partial"></i>有学习记录</span><span><i class="legend-today"></i>今天</span></div></section>' +
      '<div class="checkin-side"><section class="card checkin-goal-card"><div class="checkin-flower">✿</div><span class="eyebrow">TODAY’S CHECK-IN</span><h3>' + (checked ? copyHtml('B39', '今天的努力，已经被记下。') : complete ? copyHtml('T11', '今日目标完成，为自己庆祝吧。') : copyHtml('T12', '慢慢学习，就会走得更远。')) + '</h3><p>' + (checked ? copyHtml('B22', '明天再见，继续保持自己的节奏。') + '<br />' + copyHtml('T13', '今日打卡成功！坚持学习的你真棒。') : complete ? copyHtml('B23', '你完成了 {count} 个词的学习目标。', { count: count }) : copyHtml('B24', '完成 {goal} 个词，就可以点亮今天。', { goal: goal })) + '</p><div class="checkin-progress"><div class="progress-track"><span style="width:' + percent + '%"></span></div><div><span>今日学习</span><strong>' + count + ' / ' + goal + '</strong></div></div><button class="button ' + (complete && !checked ? 'primary' : 'secondary') + ' full-button" data-action="checkin" ' + (!complete || checked ? 'disabled' : '') + '>' + (checked ? icon('check', 17) + ' 今日已打卡' : complete ? icon('spark', 17) + ' 完成今日打卡' : copyHtml('S01', '再学 {remaining} 个就能打卡', { remaining: goal - count })) + '</button><small class="checkin-hint">' + (complete ? copyHtml('B29', '每一份坚持都值得一个小小的仪式。') : copyHtml('B30', '可以从单词本里挑一个开始。')) + '</small></section>' +
      '<section class="card month-summary-card"><span class="eyebrow">THIS MONTH</span><div class="month-summary-number">' + Object.keys(state.daily || {}).filter(function (key) { return key.slice(0, 7) === selectedMonthKey && completedDay(key); }).length + '<small>' + copyHtml('B41', '天') + '</small></div><p>' + copyHtml('B32', '完成学习目标') + '</p><div class="month-flower-row">✿ <span>✧</span> ✿ <span>✿</span> ✧</div></section></div></div>' +
      '<section class="card today-detail"><div class="section-heading compact"><div><span class="eyebrow">TODAY IN A NUTSHELL</span><h3>' + copyHtml('B34', '今天的小记录') + '</h3></div><span class="date-soft">' + esc(new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())) + '</span></div><div class="detail-metrics"><div><span>学习单词</span><strong>' + record.words.length + '<small>个</small></strong></div><div><span>专注时间</span><strong>' + Math.floor((record.seconds || 0) / 60) + '<small>分钟</small></strong></div><div><span>目标状态</span><strong class="detail-state">' + (checked ? '已打卡' : complete ? '已完成' : '继续加油') + '</strong></div></div></section></div>';
  }

  function weekValues() {
    var result = [];
    var now = new Date();
    var dayOffset = (now.getDay() + 6) % 7;
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOffset);
    for (var i = 0; i < 7; i++) {
      var day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      result.push({ date: day, count: getDay(dateKey(day)).words.length });
    }
    return result;
  }

  function statsPage() {
    var week = weekValues();
    var max = Math.max(1, ...week.map(function (item) { return item.count; }));
    var weekTotal = week.reduce(function (sum, item) { return sum + item.count; }, 0);
    var labels = ['一', '二', '三', '四', '五', '六', '日'];
    var monthKey = todayKey.slice(0, 7);
    var monthWords = Object.keys(state.daily || {}).filter(function (key) { return key.slice(0, 7) === monthKey; }).reduce(function (sum, key) { return sum + getDay(key).words.length; }, 0);
    var monthDays = Object.keys(state.daily || {}).filter(function (key) { return key.slice(0, 7) === monthKey && completedDay(key); }).length;
    var minutes = allMinutes();
    return '<div class="stats-page"><section class="page-intro"><div><span class="eyebrow">A RECORD OF SHOWING UP</span><h2>学习统计</h2><p>' + copyHtml('T15', '你走过的每一步，都算数。') + '</p></div><div class="stats-date-chip">' + esc(monthLabel(new Date())) + '</div></section>' +
      '<div class="stats-overview"><section class="card stat-tile stat-feature"><span class="stat-icon violet">' + icon('book', 19) + '</span><span class="eyebrow">WORDS IN YOUR GARDEN</span><strong>' + Object.keys(state.wordStates || {}).filter(function (id) { return state.wordStates[id] !== 'new'; }).length + '<small> / ' + words.length + '</small></strong><span class="stat-caption">已开始认识的单词</span><div class="stat-sparkline">✧　·　✿　·　✧</div></section>' +
      '<section class="card stat-tile"><span class="stat-icon peach">' + icon('check', 19) + '</span><span class="eyebrow">MASTERED WORDS</span><strong>' + masteredCount() + '</strong><span class="stat-caption">已经掌握</span><div class="stat-foot"><span class="stat-dot green"></span>' + copyHtml('R05', '继续用它们造句') + '</div></section>' +
      '<section class="card stat-tile"><span class="stat-icon blue">' + icon('cup', 19) + '</span><span class="eyebrow">FOCUS TIME</span><strong>' + minutes + '<small> 分钟</small></strong><span class="stat-caption">累计专注时间</span><div class="stat-foot"><span class="stat-dot blue-dot"></span>本周 ' + weekValues().reduce(function (s, x) { return s + Math.floor((getDay(dateKey(x.date)).seconds || 0) / 60); }, 0) + ' 分钟</div></section>' +
      '<section class="card stat-tile"><span class="stat-icon yellow">' + icon('flame', 19) + '</span><span class="eyebrow">LEARNING STREAK</span><strong>' + streakCount() + '<small> 天</small></strong><span class="stat-caption">当前连续学习</span><div class="stat-foot"><span class="stat-dot gold"></span>本月完成 ' + monthDays + ' 天</div></section></div>' +
      '<div class="stats-charts"><section class="card chart-card"><div class="section-heading compact"><div><span class="eyebrow">YOUR WEEKLY RHYTHM</span><h3>本周学习量</h3><p>' + copyHtml('R14', '每一天一点点，累计起来就很可观。') + '</p></div><span class="chart-total"><strong>' + weekTotal + '</strong><small>个单词</small></span></div><div class="bar-chart">' + week.map(function (item, i) { var height = item.count ? Math.max(9, Math.round(item.count / max * 100)) : 4; var today = dateKey(item.date) === todayKey; return '<div class="bar-column"><span class="bar-value">' + (item.count || '') + '</span><div class="bar-track"><i class="' + (today ? 'is-today' : '') + '" style="height:' + height + '%"></i></div><span class="bar-label ' + (today ? 'current' : '') + '">' + labels[i] + '</span></div>'; }).join('') + '</div><div class="chart-footnote"><span><i></i> 每日学习单词数</span><span>周一 — 周日</span></div></section>' +
      '<section class="card month-chart-card"><div><span class="eyebrow">A MONTH OF GROWTH</span><h3>这个月</h3></div><div class="month-chart-ring" style="--month-progress:' + Math.min(100, Math.round(monthDays / 20 * 100)) + '%"><div><strong>' + monthDays + '</strong><small>天</small></div></div><p>完成了 ' + monthDays + ' 天学习目标</p><div class="month-chart-meta"><span>学习单词</span><strong>' + monthWords + ' 个</strong></div><div class="month-chart-meta"><span>学习中</span><strong>' + learningCount() + ' 个</strong></div></section></div>' +
      '<section class="card stats-note"><span class="note-star">✦</span><p><strong>' + copyHtml('R23', '给未来的自己：') + '</strong>' + copyHtml('R24', '你已经累计学习了 {days} 天。慢慢来，每一次回来，都是新的开始。', { days: recordedDays() }) + '</p><span class="note-sign">— UTOPIA</span></section></div>';
  }

  function render() {
    todayKey = dateKey(new Date());
    document.documentElement.setAttribute('data-character', characterRole);
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', state.theme === 'dark' ? '#1c1c1c' : characterRole === 'blue' ? '#f3f6fa' : '#f7f1ed');
    document.documentElement.style.setProperty('--page-font-scale', Math.max(0.9, Math.min(1.2, Number(state.fontScale) || 1)));
    document.title = copyValue('U23', 'UTOPIA · 英语学习小屋');
    var route = parseRoute();
    var content = route.page === 'home' ? homePage() :
      route.page === 'study' ? studyPage(route.wordId, route.dailyQueue, false) :
      route.page === 'review' ? studyPage(route.wordId, false, true) :
      route.page === 'words' ? wordsPage() :
      route.page === 'checkin' ? checkinPage() : statsPage();
    app.innerHTML = renderShell(route.page, content);
    updateTimerText();
    updateAvatarPreview();
  }

  function persist() {
    window.UtopiaDB.write(state);
  }

  function showToast(message, iconText) {
    var root = document.getElementById('toast-root');
    root.innerHTML = '<div class="toast"><span class="toast-icon">' + (iconText || '✦') + '</span><span>' + esc(message) + '</span></div>';
    root.classList.add('visible');
    clearTimeout(toastId);
    toastId = setTimeout(function () { root.classList.remove('visible'); }, 2600);
  }

  function updateTimerText() {
    var clock = document.querySelector('.timer-text');
    if (clock) clock.textContent = elapsedText(currentElapsedMs());
  }

  function startTimerTicker() {
    clearInterval(timerId);
    timerId = setInterval(updateTimerText, 1000);
  }

  function speak(text) {
    var sequence = ++speechSequence;
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    function markSpeaking(active) {
      var buttons = document.querySelectorAll('[data-action="speak"]');
      buttons.forEach(function (button) { button.classList.remove('speaking'); });
      if (active) active.classList.add('speaking');
    }

    function browserVoice() {
      if (sequence !== speechSequence) return;
      if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
        markSpeaking(null);
        showToast('当前浏览器暂不支持语音播放');
        return;
      }
      window.speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.86;
      utterance.pitch = 1;
      utterance.onstart = function () {
        var buttons = document.querySelectorAll('[data-action="speak"]');
        buttons.forEach(function (button) { button.classList.remove('speaking'); });
        var active = Array.from(buttons).find(function (button) { return button.getAttribute('data-word') === text; });
        if (active) active.classList.add('speaking');
      };
      utterance.onend = function () { document.querySelectorAll('.speaking').forEach(function (button) { button.classList.remove('speaking'); }); };
      window.speechSynthesis.speak(utterance);
    }

    if (window.UtopiaDictionary && /^[a-z]+(?:-[a-z]+)?$/i.test(text.trim())) {
      markSpeaking(document.querySelector('[data-action="speak"][data-word="' + text + '"]'));
      window.UtopiaDictionary.americanAudio(text).then(function (url) {
        if (sequence !== speechSequence) return;
        if (!url) { browserVoice(); return; }
        currentAudio = new Audio(url);
        currentAudio.onended = function () { markSpeaking(null); currentAudio = null; };
        currentAudio.onerror = function () { currentAudio = null; browserVoice(); };
        currentAudio.play().catch(browserVoice);
      });
    } else {
      browserVoice();
    }
  }

  function markWord(wordId, status) {
    var word = getWord(wordId);
    var currentRoute = parseRoute();
    var reviewMode = currentRoute.reviewMode;
    var queueBefore = reviewMode ? reviewWords() : dailyStudyWords();
    var oldIndex = queueBefore.findIndex(function (entry) { return entry.id === word.id; });
    if (!state.wordStates) state.wordStates = {};
    state.wordStates[word.id] = status;
    var nextWordId = null;
    if (reviewMode && queueBefore.length) {
      nextWordId = queueBefore[(Math.max(0, oldIndex) + 1) % queueBefore.length].id;
    } else if (!reviewMode && (status === 'mastered' || status === 'learning')) {
      var queueAfter = dailyStudyWords();
      if (queueAfter.length) nextWordId = queueAfter[(Math.max(0, oldIndex)) % queueAfter.length].id;
    }
    var record = getDay(todayKey, true);
    if (record.words.indexOf(word.id) < 0) record.words.push(word.id);
    if (!Array.isArray(state.recentWords)) state.recentWords = [];
    state.recentWords = [word.id].concat(state.recentWords.filter(function (id) { return id !== word.id; })).slice(0, 5);
    if (record.words.length >= Number(state.goal || 5)) state.companionState = 'celebrating';
    else state.companionState = 'studying';
    persist();
    if (reviewMode) {
      var reviewDestination = nextWordId ? '#review/' + nextWordId : '#review';
      if (location.hash === reviewDestination) render();
      else location.hash = reviewDestination;
    } else if (status === 'mastered' || status === 'learning') {
      var studyDestination = nextWordId ? '#study/' + nextWordId : '#study';
      if (location.hash === studyDestination) render();
      else location.hash = studyDestination;
    } else {
      render();
    }
    showToast(status === 'mastered' ? '太好了，' + word.word + ' 已加入已掌握单词。' : word.word + ' 已加入学习中，随时可以回来复习。', status === 'mastered' ? '✓' : '✧');
  }

  function toggleSession() {
    if (state.sessionStartedAt) {
      var elapsed = Math.max(0, Date.now() - state.sessionStartedAt);
      var record = getDay(todayKey, true);
      record.seconds = (record.seconds || 0) + Math.round(elapsed / 1000);
      state.sessionElapsedMs = 0;
      state.sessionStartedAt = null;
      showToast('专注时间已记录 ' + Math.max(1, Math.round(elapsed / 60000)) + ' 分钟。', '◷');
    } else {
      state.sessionElapsedMs = state.sessionElapsedMs || 0;
      state.sessionStartedAt = Date.now();
      state.companionState = 'studying';
      showToast(copyValue('M13', '专注计时开始，慢慢来。'), '✦');
    }
    persist();
    render();
  }

  function completeCheckin() {
    var record = getDay(todayKey, true);
    if (record.words.length < Number(state.goal || 5) || record.checkedIn) return;
    record.checkedIn = true;
    state.companionState = streakCount() > 1 ? 'streak' : 'celebrating';
    persist();
    render();
    showToast(copyValue('M14', '今日打卡成功！坚持学习的你真棒。'), '✿');
  }

  function clickHandler(event) {
    var target = event.target.closest('[data-action]');
    if (!target) {
      if (mobileMenuOpen && !event.target.closest('.mobile-profile-wrap')) {
        mobileMenuOpen = false;
        var profileMenu = document.getElementById('mobile-profile-menu');
        var profileTrigger = document.querySelector('.mobile-profile-trigger');
        if (profileMenu) profileMenu.hidden = true;
        if (profileTrigger) profileTrigger.setAttribute('aria-expanded', 'false');
      }
      return;
    }
    var action = target.getAttribute('data-action');
    if (action === 'mobile-menu-toggle') {
      mobileMenuOpen = !mobileMenuOpen;
      var mobileMenu = document.getElementById('mobile-profile-menu');
      target.setAttribute('aria-expanded', String(mobileMenuOpen));
      if (mobileMenu) mobileMenu.hidden = !mobileMenuOpen;
    } else if (action === 'mobile-profile-save') {
      var mobileNameInput = document.getElementById('mobile-user-name-input');
      state.userName = mobileNameInput ? mobileNameInput.value.trim().slice(0, 20) || '默认用户' : '默认用户';
      mobileMenuOpen = true;
      persist();
      render();
      showToast('用户名已更新。', '✓');
    } else if (action === 'settings') {
      var input = document.getElementById('goal-input');
      if (input) input.value = Number(state.goal || 5);
      var nameInput = document.getElementById('user-name-input');
      if (nameInput) nameInput.value = state.userName || '默认用户';
      var dialog = document.getElementById('settings-dialog');
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
    } else if (action === 'theme-toggle') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      persist();
      render();
    } else if (action === 'font-step') {
      state.fontScale = Math.max(0.9, Math.min(1.2, Math.round(((Number(state.fontScale) || 1) + Number(target.getAttribute('data-step'))) * 100) / 100));
      persist();
      render();
    } else if (action === 'choose-avatar') {
      var avatarInput = document.getElementById('avatar-file');
      if (avatarInput) avatarInput.click();
    } else if (action === 'speak') {
      speak(target.getAttribute('data-word') || '');
    } else if (action === 'filter-words') {
      currentFilter = target.getAttribute('data-filter') || 'all';
      var search = document.getElementById('word-search');
      if (search) currentQuery = search.value;
      render();
    } else if (action === 'word-status') {
      var selectedWordId = target.getAttribute('data-word-id');
      var selectedStatus = target.getAttribute('data-status');
      markWord(selectedWordId, selectedStatus);
    } else if (action === 'session-toggle') {
      toggleSession();
    } else if (action === 'checkin') {
      completeCheckin();
    } else if (action === 'calendar-month') {
      shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + Number(target.getAttribute('data-delta')), 1);
      render();
    } else if (action === 'rest-toggle') {
      state.companionState = state.companionState === 'resting' ? 'default' : 'resting';
      persist();
      render();
      showToast(state.companionState === 'resting' ? '伙伴去休息一会儿啦。' : '伙伴回来陪你学习了。', '♡');
    }
  }

  app.addEventListener('click', clickHandler);
  app.addEventListener('input', function (event) {
    if (event.target.id === 'word-search') {
      currentQuery = event.target.value;
      var list = document.getElementById('word-list');
      if (list) list.innerHTML = wordListMarkup();
    }
  });
  app.addEventListener('change', function (event) {
    if (event.target.id === 'dictionary-file' && event.target.files && event.target.files[0]) importDictionaryFile(event.target.files[0]);
  });

  document.getElementById('settings-dialog').addEventListener('click', function (event) {
    var target = event.target.closest('[data-action="choose-avatar"]');
    if (target) {
      var avatarInput = document.getElementById('avatar-file');
      if (avatarInput) avatarInput.click();
    }
  });
  document.getElementById('avatar-file').addEventListener('change', function (event) {
    if (event.target.files && event.target.files[0]) saveAvatar(event.target.files[0]);
    event.target.value = '';
  });

  document.getElementById('settings-form').addEventListener('submit', function (event) {
    if (event.submitter && event.submitter.id !== 'save-goal') return;
    event.preventDefault();
    var input = document.getElementById('goal-input');
    var value = Math.max(1, Math.min(30, Number(input.value) || 5));
    var nameInput = document.getElementById('user-name-input');
    var userName = nameInput ? nameInput.value.trim().slice(0, 20) : '';
    state.goal = value;
    state.userName = userName || '默认用户';
    persist();
    document.getElementById('settings-dialog').close();
    render();
    showToast('设置已保存。', '✧');
  });

  document.addEventListener('keydown', function (event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      var input = document.getElementById('word-search');
      if (input) { event.preventDefault(); input.focus(); }
    }
  });

  window.addEventListener('hashchange', function () {
    var route = parseRoute();
    if ((route.page === 'study' || route.page === 'review') && state.companionState !== 'resting' && state.companionState !== 'celebrating' && state.companionState !== 'streak') state.companionState = 'studying';
    render();
  });

  window.UtopiaDB.read().then(function (saved) {
    state = Object.assign(window.UtopiaDB.freshState(), saved || {});
    if (characterRole === 'blue') state.theme = 'light';
    if (!state.goal || state.goal < 1) state.goal = 5;
    if (!state.wordStates) state.wordStates = {};
    if (!state.daily) state.daily = {};
    if (!Array.isArray(state.recentWords)) state.recentWords = [];
    if (!Array.isArray(state.customWords)) state.customWords = [];
    if (typeof state.avatarData !== 'string') state.avatarData = '';
    if (typeof state.userName !== 'string' || !state.userName.trim()) state.userName = '默认用户';
    if (state.theme !== 'dark') state.theme = 'light';
    if (!state.fontScale) state.fontScale = 1;
    words = mergeWordCollections(state.customWords);
    if (!location.hash) history.replaceState(null, '', '#home');
    var route = parseRoute();
    if ((route.page === 'study' || route.page === 'review') && state.companionState !== 'resting' && state.companionState !== 'celebrating' && state.companionState !== 'streak') state.companionState = 'studying';
    render();
    startTimerTicker();
  });
})();
