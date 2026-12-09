(function () {
  var body = document.body;

  /* ---------- vocabulary ----------
     Each project's <article> lists its keys in data-category / data-platform / data-access
     (space-separated). Tech tags come from the card's own .tags list. A category or chip
     only appears when at least one project uses it, so firmware stays hidden until a
     firmware project is tagged. */
  var CATEGORIES = [
    { key: 'web',      en: 'Website',     zh: '網站' },
    { key: 'desktop',  en: 'Desktop App', zh: '桌面版 App' },
    { key: 'mobile',   en: 'Mobile App',  zh: '行動版 App' },
    { key: 'system',   en: 'System',      zh: '系統' },
    { key: 'firmware', en: 'Firmware',    zh: '韌體' }
  ];
  var PLATFORMS = [
    { key: 'android',  en: 'Android',  zh: 'Android' },
    { key: 'ios',      en: 'iOS',      zh: 'iOS' },
    { key: 'windows',  en: 'Windows',  zh: 'Windows' },
    { key: 'macos',    en: 'macOS',    zh: 'macOS' },
    { key: 'line-bot', en: 'LINE bot', zh: 'LINE bot' }
  ];
  var ACCESS = [
    { key: 'demo', en: 'Guest demo',          zh: '訪客 Demo' },
    { key: 'auth', en: 'Requires access',     zh: '需授權操作' },
    { key: 'open', en: 'Free to use',         zh: '可直接操作' }
  ];

  function words(v) { return (v || '').split(/\s+/).filter(Boolean); }
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function bilingual(parent, en, zh) {
    var a = el('span', 'en'); a.lang = 'en'; a.textContent = en;
    var b = el('span', 'zh'); b.lang = 'zh'; b.textContent = zh;
    parent.appendChild(a); parent.appendChild(b);
  }

  var projects = Array.prototype.map.call(document.querySelectorAll('article.project'), function (art) {
    var keys = [];
    function take(attr, prefix, vocab) {
      words(art.getAttribute(attr)).forEach(function (k) {
        if (vocab && !vocab.some(function (v) { return v.key === k; })) {
          console.warn('Unknown ' + attr + ' "' + k + '" on #' + art.id);
          return;
        }
        keys.push(prefix + k);
      });
    }
    take('data-platform', 'p:', PLATFORMS);
    take('data-access', 'a:', ACCESS);
    var tags = Array.prototype.map.call(art.querySelectorAll('.tags .tag'), function (t) { return t.textContent.trim(); });
    tags.forEach(function (t) { keys.push('t:' + t); });
    var cats = words(art.getAttribute('data-category')).filter(function (k) {
      var ok = CATEGORIES.some(function (c) { return c.key === k; });
      if (!ok) console.warn('Unknown data-category "' + k + '" on #' + art.id);
      return ok;
    });
    var link = document.querySelector('.index a[href="#' + art.id + '"]');
    return { el: art, id: art.id, cats: cats, keys: keys, tags: tags, indexItem: link ? link.parentNode : null };
  });

  /* ---------- meta counts ---------- */
  (function () {
    var n = projects.length;
    var demos = projects.filter(function (p) { return p.keys.indexOf('a:demo') !== -1; }).length;
    var en = document.getElementById('meta-count-en');
    var zh = document.getElementById('meta-count-zh');
    if (en) en.textContent = n + ' projects · ' + demos + ' live demos';
    if (zh) zh.textContent = n + ' 個專案 · ' + demos + ' 個展示';
  })();

  /* ---------- state + URL ----------
     Language and filters live in the query string (?lang=zh&cat=mobile&p=android&a=demo&t=Flutter);
     the # is left to the "Jump to" anchors. Old #zh / #en links are still read and rewritten. */
  var state = { lang: 'en', cat: 'all', picked: [] };
  var PREFIX_PARAMS = [['p', 'p:'], ['a', 'a:'], ['t', 't:']];

  function isLangHash(h) { return h === '#zh' || h === '#en'; }
  function writeUrl() {
    var q = new URLSearchParams();
    if (state.lang === 'zh') q.set('lang', 'zh');
    if (state.cat !== 'all') q.set('cat', state.cat);
    PREFIX_PARAMS.forEach(function (pp) {
      state.picked.forEach(function (k) { if (k.indexOf(pp[1]) === 0) q.append(pp[0], k.slice(pp[1].length)); });
    });
    var hash = isLangHash(location.hash) ? '' : location.hash;
    var qs = q.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + hash); } catch (e) {}
  }

  /* ---------- language ---------- */
  var tabs = document.querySelectorAll('.switch button');
  function setLang(lang) {
    state.lang = lang;
    body.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-Hant' : 'en');
    tabs.forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-set') === lang ? 'true' : 'false');
    });
  }
  tabs.forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set')); writeUrl(); });
  });

  /* ---------- filters ---------- */
  var bar = document.getElementById('filters');
  var catBox = bar.querySelector('.cats');
  var countEl = bar.querySelector('.count');
  var clearBtn = bar.querySelector('.clear');
  var tagDetails = bar.querySelector('details[data-group="tag"]');
  var pickedEl = tagDetails.querySelector('.picked');
  var emptyEl = document.querySelector('main .empty');
  var catButtons = [];
  var chips = [];

  function countIn(cat) {
    return projects.filter(function (p) { return cat === 'all' || p.cats.indexOf(cat) !== -1; }).length;
  }

  [{ key: 'all', en: 'All', zh: '全部' }].concat(CATEGORIES).forEach(function (c) {
    var n = countIn(c.key);
    if (!n) return;
    var b = el('button');
    b.type = 'button';
    b.setAttribute('data-cat', c.key);
    bilingual(b, c.en, c.zh);
    var num = el('span', 'num'); num.textContent = n; b.appendChild(num);
    b.addEventListener('click', function () { state.cat = c.key; apply(); writeUrl(); });
    catBox.appendChild(b);
    catButtons.push(b);
  });

  function addChips(group, items) {
    var box = bar.querySelector('[data-group="' + group + '"] .chips');
    items.forEach(function (it) {
      if (!projects.some(function (p) { return p.keys.indexOf(it.key) !== -1; })) return;
      var b = el('button', 'chip');
      b.type = 'button';
      b.setAttribute('data-key', it.key);
      if (it.en === it.zh) b.textContent = it.en; else bilingual(b, it.en, it.zh);
      b.addEventListener('click', function () {
        var i = state.picked.indexOf(it.key);
        if (i === -1) state.picked.push(it.key); else state.picked.splice(i, 1);
        apply(); writeUrl();
      });
      box.appendChild(b);
      chips.push({ el: b, key: it.key, group: group });
    });
  }
  function prefixed(prefix, vocab) {
    return vocab.map(function (v) { return { key: prefix + v.key, en: v.en, zh: v.zh }; });
  }
  addChips('platform', prefixed('p:', PLATFORMS));
  addChips('access', prefixed('a:', ACCESS));
  (function () {
    var freq = {};
    projects.forEach(function (p) { p.tags.forEach(function (t) { freq[t] = (freq[t] || 0) + 1; }); });
    var names = Object.keys(freq).sort(function (x, y) { return freq[y] - freq[x] || x.localeCompare(y); });
    addChips('tag', names.map(function (t) { return { key: 't:' + t, en: t, zh: t }; }));
  })();
  var known = chips.map(function (c) { return c.key; });

  function matches(p) {
    if (state.cat !== 'all' && p.cats.indexOf(state.cat) === -1) return false;
    if (!state.picked.length) return true;
    return state.picked.some(function (k) { return p.keys.indexOf(k) !== -1; });
  }

  function apply() {
    catButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cat') === state.cat ? 'true' : 'false');
    });

    /* chips: show the ones some project in the current category has, plus any already picked */
    var inCat = projects.filter(function (p) { return state.cat === 'all' || p.cats.indexOf(state.cat) !== -1; });
    chips.forEach(function (c) {
      var on = state.picked.indexOf(c.key) !== -1;
      c.el.setAttribute('aria-pressed', on ? 'true' : 'false');
      c.el.hidden = !on && !inCat.some(function (p) { return p.keys.indexOf(c.key) !== -1; });
    });
    ['platform', 'access', 'tag'].forEach(function (g) {
      bar.querySelector('[data-group="' + g + '"]').hidden = !chips.some(function (c) { return c.group === g && !c.el.hidden; });
    });
    var tagCount = state.picked.filter(function (k) { return k.indexOf('t:') === 0; }).length;
    pickedEl.textContent = tagCount ? '(' + tagCount + ')' : '';

    var shown = 0;
    projects.forEach(function (p) {
      var ok = matches(p);
      p.el.hidden = !ok;
      if (p.indexItem) p.indexItem.hidden = !ok;
      if (ok) shown++;
    });
    emptyEl.hidden = shown !== 0;

    var filtered = state.cat !== 'all' || state.picked.length > 0;
    clearBtn.hidden = !state.picked.length;
    countEl.textContent = '';
    if (filtered) {
      var total = projects.length;
      bilingual(countEl, 'Showing ' + shown + ' of ' + total + ' projects', '顯示 ' + shown + '／' + total + ' 個專案');
    }
  }

  clearBtn.addEventListener('click', function () { state.picked = []; apply(); writeUrl(); });

  /* A "#project" link to a card the filters hide: drop the filters so the card is there to land on. */
  function revealHashTarget() {
    var id;
    try { id = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { return; }
    var p = projects.filter(function (x) { return x.id === id; })[0];
    if (p && p.el.hidden) {
      state.cat = 'all';
      state.picked = [];
      apply();
      writeUrl();
      p.el.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', revealHashTarget);

  /* ---------- initial state ---------- */
  (function () {
    var q = new URLSearchParams(location.search);
    var lang = q.get('lang');
    if (isLangHash(location.hash)) lang = location.hash.slice(1);
    setLang(lang === 'zh' ? 'zh' : 'en');
    var cat = q.get('cat');
    if (catButtons.some(function (b) { return b.getAttribute('data-cat') === cat; })) state.cat = cat;
    PREFIX_PARAMS.forEach(function (pp) {
      q.getAll(pp[0]).forEach(function (v) {
        var k = pp[1] + v;
        if (known.indexOf(k) !== -1 && state.picked.indexOf(k) === -1) state.picked.push(k);
      });
    });
    if (state.picked.some(function (k) { return k.indexOf('t:') === 0; })) tagDetails.open = true;
    bar.hidden = false;
    apply();
    if (isLangHash(location.hash) || location.search) writeUrl();
    revealHashTarget();
  })();

  /* screenshot zoom */
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<img alt=""><button type="button" class="close">Close ✕</button>';
  document.body.appendChild(box);
  var bigImg = box.querySelector('img');
  var closeBtn = box.querySelector('.close');
  var opener = null;
  function openZoom(img) {
    opener = img;
    bigImg.src = img.currentSrc || img.src;
    bigImg.alt = img.alt;
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function closeZoom() {
    box.hidden = true;
    document.documentElement.style.overflow = '';
    if (opener) opener.focus();
  }
  document.querySelectorAll('.shot img').forEach(function (img) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', img.alt + ' (click to enlarge)');
    img.addEventListener('click', function () { openZoom(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZoom(img); }
    });
    var hint = document.createElement('span');
    hint.className = 'zoom-hint';
    hint.innerHTML = '<span class="en" lang="en">Enlarge</span><span class="zh" lang="zh">放大</span><span aria-hidden="true">⤢</span>';
    img.parentNode.appendChild(hint);
  });
  box.addEventListener('click', function (e) { if (e.target !== closeBtn) closeZoom(); });
  closeBtn.addEventListener('click', closeZoom);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) closeZoom(); });
})();
