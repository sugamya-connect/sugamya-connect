(function () {
  var h = document.documentElement, b = document.getElementById('theme');
  try { if (localStorage.getItem('sg-theme') === 'light') h.setAttribute('data-theme', 'light'); } catch (e) {}
  function sync() { if (b) b.setAttribute('aria-pressed', h.getAttribute('data-theme') === 'light' ? 'false' : 'true'); }
  sync();
  if (b) b.addEventListener('click', function () {
    var light = h.getAttribute('data-theme') !== 'light';
    if (light) h.setAttribute('data-theme', 'light'); else h.removeAttribute('data-theme');
    try { localStorage.setItem('sg-theme', light ? 'light' : 'dark'); } catch (e) {}
    sync();
  });
  // ---- रंग-थीम चुनने वाला मेन्यू ----
  var THEMES = [['','डिफ़ॉल्ट','Default'],['rose','गुलाबी','Rose'],['green','हरा','Green'],['red','लाल','Red'],['blue','नीला','Blue'],['purple','बैंगनी','Purple'],['orange','नारंगी','Orange'],['teal','फ़िरोज़ी','Teal'],['brown','भूरा','Brown'],['grey','धूसर','Grey'],['black','काला','Black']];
  var tsel = null, tstatus = null;
  function curLang() { return h.getAttribute('data-lang') || 'hi'; }
  function themeLabels() {
    if (!tsel) return;
    var i = curLang() === 'en' ? 2 : 1;
    for (var k = 0; k < tsel.options.length; k++) tsel.options[k].textContent = THEMES[k][i];
  }
  function applyTheme(name) {
    if (name) h.setAttribute('data-theme', name); else h.removeAttribute('data-theme');
    try { localStorage.setItem('sg-theme-name', name || ''); } catch (e) {}
  }
  try { var savedTheme = localStorage.getItem('sg-theme-name'); if (savedTheme) h.setAttribute('data-theme', savedTheme); } catch (e) {}
  (function buildThemePicker() {
    var top = document.querySelector('.top');
    if (!top || document.getElementById('theme-select')) return;
    var wrap = document.createElement('div'); wrap.className = 'theme-pick';
    var lab = document.createElement('label'); lab.setAttribute('for', 'theme-select');
    lab.innerHTML = '<span data-l="hi" lang="hi">थीम चुनें</span><span data-l="en" lang="en">Choose theme</span>';
    tsel = document.createElement('select'); tsel.id = 'theme-select';
    THEMES.forEach(function (t) { var o = document.createElement('option'); o.value = t[0]; tsel.appendChild(o); });
    tstatus = document.createElement('p'); tstatus.className = 'theme-status vh'; tstatus.setAttribute('role', 'status'); tstatus.setAttribute('aria-live', 'polite');
    wrap.appendChild(lab); wrap.appendChild(tsel); top.appendChild(wrap); top.appendChild(tstatus);
    themeLabels();
    try { tsel.value = localStorage.getItem('sg-theme-name') || ''; } catch (e) {}
    tsel.addEventListener('change', function () {
      applyTheme(tsel.value);
      var nm = tsel.options[tsel.selectedIndex].textContent;
      tstatus.textContent = curLang() === 'hi' ? ('थीम बदल गई: ' + nm) : ('Theme changed to ' + nm);
    });
    var langBtn = document.getElementById('lang');
    if (langBtn) langBtn.addEventListener('click', function () { setTimeout(themeLabels, 0); });
    try {
      new MutationObserver(function () { themeLabels(); }).observe(h, { attributes: true, attributeFilter: ['data-lang'] });
    } catch (e) {}
    if (b) b.style.display = 'none';
  })();
  var pl = document.getElementById('logo-play'), sp = document.getElementById('logo-stop'), st = document.getElementById('logo-status');
  if (pl && 'speechSynthesis' in window) {
    var lang = function () { return h.getAttribute('data-lang') || 'hi'; };
    pl.addEventListener('click', function () {
      var d = document.getElementById('logo-desc').querySelector('[data-l="' + lang() + '"]');
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(d.textContent); u.lang = lang() === 'hi' ? 'hi-IN' : 'en-IN';
      u.onend = function () { sp.hidden = true; };
      sp.hidden = false; st.textContent = lang() === 'hi' ? 'वर्णन सुनाया जा रहा है।' : 'Playing the description.';
      window.speechSynthesis.speak(u);
    });
    sp.addEventListener('click', function () { window.speechSynthesis.cancel(); sp.hidden = true; st.textContent = lang() === 'hi' ? 'बंद किया।' : 'Stopped.'; });
  } else if (pl) { pl.addEventListener('click', function () { st.textContent = h.getAttribute('data-lang') === 'en' ? 'Audio is not available on this device. Please read the description above.' : 'इस उपकरण पर ऑडियो उपलब्ध नहीं है। कृपया ऊपर लिखा वर्णन पढ़ें।'; }); }
})();
(function () {
  var html = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('sg-lang'); } catch (e) {}
  function setLang(l, announce) {
    html.setAttribute('data-lang', l); html.setAttribute('lang', l);
    try { localStorage.setItem('sg-lang', l); } catch (e) {}
    var cats = document.querySelector('.cats'); if (cats) cats.setAttribute('aria-label', l === 'hi' ? 'समाचार की श्रेणियां' : 'News categories');
    var nav = document.querySelector('.nav'); if (nav) nav.setAttribute('aria-label', l === 'hi' ? 'मुख्य पन्ने' : 'Main pages');
    updateNews(); updateQuiz(); try { updateRole(); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent('sg-lang')); } catch (e) {}
  }
  function t(el, sel) { var e = el.querySelector(sel); return e; }
  function cur() { return html.getAttribute('data-lang'); }
  function txt(node) { var s = node.querySelector('[data-l="' + cur() + '"]'); return s ? s.textContent : node.textContent; }

  // News tabs
  var cats = document.querySelectorAll('.cat'), panels = document.querySelectorAll('.panel');
  function updateNews() {
    var st = document.getElementById('news-status'); if (!st) return;
    var on = document.querySelector('.cat[aria-pressed="true"]'); if (!on) { st.textContent = ''; return; }
    var p = document.querySelector('.panel[data-panel="' + on.getAttribute('data-cat') + '"]');
    st.textContent = txt(on) + ': ' + p.querySelectorAll('.news-item').length + (cur() === 'hi' ? ' ख़बरें' : ' headlines');
  }
  cats.forEach(function (c) { c.addEventListener('click', function () {
    cats.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== c.getAttribute('data-cat'); });
    updateNews();
    var h = document.querySelector('.panel:not([hidden]) h2'); if (h) h.focus();
  }); });

  // Quiz
  var qs = document.querySelectorAll('.q');
  function updateQuiz() {
    var s = document.getElementById('quiz-score'); if (!s) return;
    var done = 0, ok = 0;
    qs.forEach(function (q) { var c = q.getAttribute('data-chosen'); if (c !== null) { done++; if (+c === +q.getAttribute('data-answer')) ok++; } });
    var total = s.getAttribute('data-total');
    s.textContent = cur() === 'hi' ? 'हल किए: ' + done + ' में से ' + total + '। सही: ' + ok + '।' : 'Answered ' + done + ' of ' + total + '. Correct: ' + ok + '.';
    qs.forEach(function (q) {
      var c = q.getAttribute('data-chosen'), f = q.querySelector('.feedback'); if (c === null) { f.hidden = true; return; }
      var right = +c === +q.getAttribute('data-answer');
      var l = cur();
      function pick(html) { var d = document.createElement('div'); d.innerHTML = html; var n = d.querySelector('[data-l="' + l + '"]'); return n ? n.textContent : ''; }
      var ans = pick(q.querySelector('template[data-ans]').innerHTML.split('|||')[+q.getAttribute('data-answer')]);
      var why = pick(q.querySelector('template:not([data-ans])').innerHTML);
      f.textContent = right ? f.getAttribute('data-right-' + l) + why : f.getAttribute('data-wrong-' + l) + ans + '. ' + why; f.hidden = false;
    });
  }
  qs.forEach(function (q) { q.querySelectorAll('.opt').forEach(function (o) { o.addEventListener('click', function () {
    q.setAttribute('data-chosen', o.getAttribute('data-o'));
    q.querySelectorAll('.opt').forEach(function (x) {
      var on = x === o; x.setAttribute('aria-pressed', on ? 'true' : 'false');
      x.querySelector('.icon').textContent = on ? (+x.getAttribute('data-o') === +q.getAttribute('data-answer') ? '✅' : '❌') : '⚪';
    });
    updateQuiz();
  }); }); });
  var rs = document.getElementById('quiz-reset');
  if (rs) rs.addEventListener('click', function () { qs.forEach(function (q) { q.removeAttribute('data-chosen'); q.querySelectorAll('.opt').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.querySelector('.icon').textContent = '⚪'; }); }); updateQuiz(); });

  // Join flow
  var rb = document.querySelectorAll('.rolebtn'), terms = document.getElementById('terms'), ag = document.getElementById('agree'), jb = document.getElementById('joinbtn'), jf = document.getElementById('joinform');
  var role = null;
  function updateRole() { var tr = document.getElementById('terms-role'); if (tr && role) tr.textContent = (cur() === 'hi' ? 'भूमिका: ' : 'Role: ') + txt(role.closest('.card').querySelector('h3')); }
  function applyRole() {
    var org = !!role && role.getAttribute('data-r') === 'collaborate';
    document.querySelectorAll('#jf .ind').forEach(function (n) { n.hidden = org; n.querySelectorAll('input,textarea,select').forEach(function (c) { c.disabled = org; }); });
    document.querySelectorAll('#jf .org').forEach(function (n) { n.hidden = !org; n.querySelectorAll('input,textarea').forEach(function (c) { c.disabled = !org; }); });
  }
  rb.forEach(function (b) { b.addEventListener('click', function () {
    role = b; applyRole();
    rb.forEach(function (x) { x.setAttribute('aria-expanded', x === b ? 'true' : 'false'); });
    if (ag) ag.checked = false; if (jb) jb.disabled = true; if (jf) jf.hidden = true;
    updateRole();
    var tb = document.getElementById('termsbox'); if (tb) tb.setAttribute('data-role', b.getAttribute('data-r')); if (tb) tb.scrollTop = 0;
    if (terms) { terms.hidden = false; terms.focus(); terms.scrollIntoView({ block: 'start' }); }
  }); });
  var rm = /[?&]role=(volunteer|helper|tester|collaborate)\b/.exec(location.search);
  if (rm) { var rt = document.querySelector('.rolebtn[data-r="' + rm[1] + '"]'); if (rt) rt.click(); }
  if (ag) {
    ag.addEventListener('change', function () { jb.disabled = !ag.checked; if (!ag.checked) jf.hidden = true; });
    jb.addEventListener('click', function () { if (!ag.checked) return; jf.hidden = false; jf.focus(); jf.scrollIntoView({ block: 'start' }); });
  }

  // Copy email
  var ce = document.getElementById('copy-email');
  if (ce) ce.addEventListener('click', function () {
    var em = ce.getAttribute('data-email'), st = document.getElementById('copy-status');
    function ok() { st.textContent = cur() === 'hi' ? 'ईमेल पता कॉपी हो गया।' : 'Email address copied.'; }
    function no() { st.textContent = cur() === 'hi' ? 'कॉपी नहीं हो सका। पता ऊपर लिखा है।' : 'Could not copy. The address is written above.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(em).then(ok, no); else no();
  });

  var jfm = document.getElementById('jf');
  function jcheck() {
    function bad(h, en, el) { return { h: h, en: en, el: el }; }
    var f = jfm.elements, ph = (f.phone.value || '').replace(/[\s-]/g, '');
    document.getElementById('f-role').value = role ? role.getAttribute('data-r') : '';
    if (!ag || !ag.checked || !role) return bad('पहले भूमिका चुनें और शर्तों से सहमत हों।', 'First choose a role and agree to the terms.');
    if (!f.name.value.trim()) return bad('नाम भरें।', 'Enter your name.', f.name);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.value.trim())) return bad('सही ईमेल आईडी भरें।', 'Enter a valid email ID.', f.email);
    if (!/^\+?[0-9]{8,15}$/.test(ph)) return bad('सही फ़ोन नंबर भरें (8 से 15 अंक)।', 'Enter a valid phone number (8 to 15 digits).', f.phone);
    if (!f.address.value.trim()) return bad('पता भरें।', 'Enter your address.', f.address);
    var orgm = !!role && role.getAttribute('data-r') === 'collaborate';
    if (orgm) {
      if (!f.org_name.value.trim()) return bad('संस्था का नाम भरें।', 'Enter the organisation name.', f.org_name);
      var wv = f.website.value.trim(); if (wv && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(wv)) return bad('वेबसाइट का लिंक http:// या https:// से शुरू होना चाहिए।', 'The website link must start with http:// or https://.', f.website);
      if (!f.collab_idea.value.trim()) return bad('बताएं कि आप कैसे सहयोग करना चाहते हैं।', 'Tell us how you would like to collaborate.', f.collab_idea);
    } else {
    var p = f.photo.files && f.photo.files[0];
    if (!p) return bad('पासपोर्ट साइज़ फ़ोटो चुनें।', 'Choose a passport-size photo.', f.photo);
    if (!/^image\/(jpeg|png)$/.test(p.type)) return bad('फ़ोटो jpeg या png होनी चाहिए।', 'The photo must be jpeg or png.', f.photo);
    if (p.size > 8 * 1024 * 1024) return bad('फ़ोटो 8 MB से छोटी होनी चाहिए।', 'The photo must be under 8 MB.', f.photo);
    if (!f.current_activity.value.trim()) return bad('बताएं कि आप अभी क्या कर रहे हैं।', 'Tell us what you are currently doing.', f.current_activity);
    if (!f.experience.value.trim()) return bad('अपना अनुभव लिखें।', 'Write your experience.', f.experience);
    }
    if (!f.why_join.value.trim()) return bad('बताएं कि आप क्यों जुड़ना चाहते हैं।', 'Tell us why you want to join.', f.why_join);
    if (!orgm && !jfm.querySelector('input[name=intent]:checked')) return bad('इरादे वाला सवाल चुनें।', 'Answer the intent question.', jfm.querySelector('input[name=intent]'));
    return null;
  }
  if (jfm) {
    var jopen = jfm.getAttribute('action') !== '#', jsb = document.getElementById('submitbtn'), jh = null;
    if (jopen && jsb) {
      jh = document.createElement('p'); jh.className = 'honest'; jh.setAttribute('role', 'status'); jh.setAttribute('aria-live', 'polite'); jsb.parentNode.appendChild(jh);
      var jref = function (hint) { if (jsb.dataset.sent) return; var r = jcheck(); jsb.disabled = !!r; if (hint) { var hi = cur() === 'hi'; jh.textContent = r ? (hi ? 'भेजें बटन तब चालू होगा जब सभी ज़रूरी खाने सही भरे हों। अभी बाकी: ' + r.h : 'Submit turns on when all required fields are filled correctly. Still needed: ' + r.en) : (hi ? 'सब कुछ तैयार है। अब भेजें दबाएं।' : 'All set. You can press Submit.'); } };
      jfm.addEventListener('input', function () { jref(false); }); jfm.addEventListener('change', function () { jref(true); });
      document.addEventListener('click', function () { setTimeout(function () { jref(false); }, 0); });
      jsb.disabled = true; jref(true);
    }
    jfm.addEventListener('submit', function (e) {
      if (!jopen) { e.preventDefault(); return; }
      var r = jcheck(), err = document.getElementById('form-err');
      if (r) { e.preventDefault(); err.hidden = false; err.textContent = cur() === 'hi' ? r.h : r.en; if (r.el) r.el.focus(); return; }
      err.hidden = true; err.textContent = ''; jsb.dataset.sent = '1'; jsb.disabled = true;
    });
  }
  if (/[?&]sent=1\b/.test(location.search)) { var snt = document.getElementById('sent'); if (snt) { snt.hidden = false; snt.focus(); } }

  // Read more
  var mo = document.getElementById('more'), mt = document.getElementById('more-text');
  if (mo) mo.addEventListener('click', function () { var open = mo.getAttribute('aria-expanded') === 'true'; mo.setAttribute('aria-expanded', open ? 'false' : 'true'); mt.hidden = open; });

  // Share
  var sh = document.getElementById('share');
  if (sh) sh.addEventListener('click', function () {
    var st = document.getElementById('share-status'), url = location.href.split('#')[0], hi = cur() === 'hi';
    var title = document.title;
    function done(m) { st.textContent = m; }
    function legacy() {
      var t = document.createElement('textarea'); t.value = url; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(t); t.select(); var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); return ok;
    }
    function okMsg() { done(hi ? 'लिंक कॉपी हो गया।' : 'Link copied.'); }
    function failMsg() { if (legacy()) okMsg(); else done(hi ? 'कॉपी नहीं हो सका। पता: ' + url : 'Could not copy. Address: ' + url); }
    function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var settled = false, timer = setTimeout(function () { if (!settled) { settled = true; failMsg(); } }, 1500);
        navigator.clipboard.writeText(url).then(function () { if (!settled) { settled = true; clearTimeout(timer); okMsg(); } }, function () { if (!settled) { settled = true; clearTimeout(timer); failMsg(); } });
      } else failMsg();
    }
    if (navigator.share) navigator.share({ title: title, url: url }).then(function () { done(hi ? 'साझा किया गया।' : 'Shared.'); }, function (e) { if (e && e.name === 'AbortError') done(''); else copy(); });
    else copy();
  });

  // Skip link
  var sk = document.getElementById('skip');
  sk.addEventListener('click', function (e) { e.preventDefault(); document.getElementById('main').focus(); });

  // Language
  document.getElementById('lang').addEventListener('click', function () { setLang(cur() === 'hi' ? 'en' : 'hi'); });
  setLang(saved === 'en' ? 'en' : 'hi');
})();
(function () {
  var shown = false;
  function oops() {
    if (shown) return; shown = true;
    var s = document.getElementById('share-status'); if (!s) return;
    var hi = document.documentElement.getAttribute('data-lang') !== 'en';
    s.textContent = hi ? 'कुछ गड़बड़ हुई। कृपया पन्ना दोबारा खोलें। मेनू के लिंक काम करते रहेंगे।' : 'Something went wrong. Please reload the page. The menu links will keep working.';
  }
  window.addEventListener('error', oops);
  window.addEventListener('unhandledrejection', oops);
})();

(function () {
  var btn = document.getElementById('listen'), stp = document.getElementById('listen-stop'), st = document.getElementById('listen-status'), tt = document.getElementById('listen-t');
  if (!btn) return;
  var synth = window.speechSynthesis, state = 'idle', chunks = [], idx = 0, gen = 0, started = false, timer = null, voices = [];
  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'hi'; }
  var T = {
    hi: { idle: 'सुनें', playing: 'ठहरें', paused: 'फिर से चलाएं', stop: 'बंद करें',
      lidle: 'सुनें: इस पन्ने को पढ़कर सुनाएं', lplaying: 'ठहरें: पढ़ना रोकें', lpaused: 'फिर से चलाएं: जहाँ रुके थे वहाँ से', lstop: 'बंद करें: पढ़ना बंद करें',
      nostart: 'आवाज़ शुरू नहीं हो सकी। अपने डिवाइस की आवाज़ (वॉल्यूम) और टेक्स्ट-टू-स्पीच सेटिंग जाँचें, या दूसरा ब्राउज़र आज़माएं।',
      noh: 'इस डिवाइस पर हिन्दी आवाज़ नहीं मिली। फ़ोन या कंप्यूटर की सेटिंग में टेक्स्ट-टू-स्पीच में हिन्दी आवाज़ जोड़ें, या अंग्रेज़ी में सुनें।',
      nos: 'इस ब्राउज़र में पढ़कर सुनाने की सुविधा नहीं है। कृपया Chrome या Edge आज़माएं।', empty: 'इस पन्ने पर पढ़ने के लिए कुछ नहीं मिला।', playingMsg: 'पढ़ा जा रहा है।', pausedMsg: 'रुका हुआ है।', stoppedMsg: 'बंद किया।', done: 'पढ़ना पूरा हुआ।' },
    en: { idle: 'Listen', playing: 'Pause', paused: 'Resume', stop: 'Stop',
      lidle: 'Listen: read this page aloud', lplaying: 'Pause: pause reading', lpaused: 'Resume: continue from where it stopped', lstop: 'Stop: stop reading',
      nostart: 'Speech could not start. Check your device volume and text-to-speech settings, or try another browser.',
      noh: 'No English voice was found on this device. Add a text-to-speech voice in your device settings.',
      nos: 'This browser cannot read pages aloud. Please try Chrome or Edge.', empty: 'Nothing to read on this page.', playingMsg: 'Reading aloud.', pausedMsg: 'Paused.', stoppedMsg: 'Stopped.', done: 'Finished reading.' }
  };
  function say(m) { if (st) st.textContent = m; }
  function render() {
    var l = lang(), x = T[l];
    var k = state === 'idle' ? 'idle' : state === 'paused' ? 'paused' : 'playing';
    tt.textContent = x[k]; btn.setAttribute('aria-label', x['l' + k]);
    stp.querySelector('#listen-st').textContent = x.stop; stp.setAttribute('aria-label', x.lstop);
    stp.hidden = state === 'idle';
    btn.querySelector('svg').innerHTML = state === 'playing' ? '<path d="M8 5v14"/><path d="M16 5v14"/>' : '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>';
  }
  function loadVoices() { try { voices = synth ? synth.getVoices() || [] : []; } catch (e) { voices = []; } }
  function pick(l) {
    var want = l === 'hi' ? ['hi-in', 'hi'] : ['en-in', 'en-gb', 'en-us', 'en'], best = null, bs = 99;
    voices.forEach(function (v) {
      var vl = (v.lang || '').toLowerCase().replace('_', '-'), i;
      for (i = 0; i < want.length; i++) { if (vl === want[i] || (i === want.length - 1 && vl.indexOf(want[i]) === 0)) break; }
      if (i < want.length && i + (v.localService ? 0 : 0.5) < bs) { bs = i + (v.localService ? 0 : 0.5); best = v; }
    });
    return best;
  }
  function split(text) {
    var out = [], parts = text.replace(/\r/g, '').split(/\n+/);
    parts.forEach(function (p) {
      p = p.trim(); if (!p) return;
      var sents = p.match(/[^।.!?]+[।.!?]*/g) || [p], cur = '';
      sents.forEach(function (s) {
        if ((cur + s).length > 170 && cur) { out.push(cur.trim()); cur = ''; }
        cur += s + ' ';
        while (cur.length > 220) { var cut = cur.lastIndexOf(' ', 200); if (cut < 50) cut = 200; out.push(cur.slice(0, cut).trim()); cur = cur.slice(cut); }
      });
      if (cur.trim()) out.push(cur.trim());
    });
    return out;
  }
  function pageText() { var m = document.getElementById('main'); return m ? m.innerText : ''; }
  function halt(msg) { gen++; clearTimeout(timer); try { synth.cancel(); } catch (e) {} state = 'idle'; idx = 0; chunks = []; render(); if (msg) say(msg); }
  function next(g) {
    if (g !== gen) return;
    if (idx >= chunks.length) { state = 'idle'; idx = 0; chunks = []; render(); say(T[lang()].done); return; }
    var l = lang(), u = new SpeechSynthesisUtterance(chunks[idx]), v = pick(l);
    if (v) u.voice = v;
    u.lang = v ? v.lang : (l === 'hi' ? 'hi-IN' : 'en-IN'); u.rate = 0.9;
    started = false;
    u.onstart = function () { started = true; clearTimeout(timer); };
    u.onend = function () { if (g !== gen) return; idx++; next(g); };
    u.onerror = function (e) { if (g !== gen) return; if (e && (e.error === 'interrupted' || e.error === 'canceled')) return; halt(pick(l) ? T[l].nostart : T[l].noh); };
    if (idx === 0 || !started) { clearTimeout(timer); timer = setTimeout(function () { if (g === gen && !started) halt(pick(l) ? T[l].nostart : T[l].noh); }, 6000); }
    try { synth.speak(u); } catch (e) { halt(pick(l) ? T[l].nostart : T[l].noh); }
  }
  function play() {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { say(T[lang()].nos); return; }
    loadVoices();
    if (state === 'idle') { chunks = split(pageText()); idx = 0; if (!chunks.length) { say(T[lang()].empty); return; } }
    gen++; state = 'playing'; render(); say(T[lang()].playingMsg);
    try { synth.cancel(); } catch (e) {}
    var g = gen; setTimeout(function () { next(g); }, 60);
  }
  function pause() { gen++; clearTimeout(timer); try { synth.cancel(); } catch (e) {} state = 'paused'; render(); say(T[lang()].pausedMsg); }
  btn.hidden = false;
  btn.addEventListener('click', function () { if (state === 'playing') pause(); else play(); });
  stp.addEventListener('click', function () { halt(T[lang()].stoppedMsg); btn.focus(); });
  if (synth) { loadVoices(); if (synth.addEventListener) synth.addEventListener('voiceschanged', loadVoices); }
  new MutationObserver(function () { if (state !== 'idle') halt(''); render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  window.addEventListener('pagehide', function () { try { synth && synth.cancel(); } catch (e) {} });
  render();
})();

(function () {
  var btns = document.querySelectorAll('.cbtn'); if (!btns.length) return;
  function cur() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'hi'; }
  var MAX = 8 * 1024 * 1024;
  function opts() { var l = cur(); document.querySelectorAll('option[data-hi]').forEach(function (o) { o.textContent = o.getAttribute('data-' + l); }); }
  opts(); new MutationObserver(opts).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  btns.forEach(function (b) { b.addEventListener('click', function () {
    var k = b.getAttribute('data-k');
    btns.forEach(function (x) { x.setAttribute('aria-expanded', x === b ? 'true' : 'false'); });
    document.querySelectorAll('.cform-sec').forEach(function (s) { s.hidden = s.id !== 'sec-' + k; });
    var sec = document.getElementById('sec-' + k); sec.focus(); sec.scrollIntoView({ block: 'start' });
  }); });
  document.querySelectorAll('.cform').forEach(function (f) {
    var k = f.getAttribute('data-kind'), same = document.getElementById(k + '-same'), wa = document.getElementById(k + '-wa'), mob = document.getElementById(k + '-mobile');
    function sync() { if (same.checked) { wa.value = mob.value; wa.readOnly = true; } else { wa.readOnly = false; } }
    if (same) { same.addEventListener('change', sync); mob.addEventListener('input', function () { if (same.checked) sync(); }); }
    var ty = document.getElementById('gc-type'), ot = document.getElementById('gc-other'), oti = document.getElementById('gc-other-t');
    if (ty && k === 'gc') ty.addEventListener('change', function () { var o = ty.value === 'Other'; ot.hidden = !o; oti.required = o; if (o) oti.focus(); });
    function check() {
      var E = f.elements;
      function bad(h, en, el) { return { h: h, en: en, el: el }; }
      if (same && same.checked) sync();
      var num = function (v) { return /^\+?[0-9]{8,15}$/.test((v || '').replace(/[\s-]/g, '')); };
      if (!E.name.value.trim()) return bad('पूरा नाम भरें।', 'Enter your full name.', E.name);
      if (E.address && !E.address.value.trim()) return bad('पता भरें।', 'Enter your address.', E.address);
      if (!num(E.mobile.value)) return bad('सही मोबाइल/संपर्क नंबर भरें (8 से 15 अंक)।', 'Enter a valid mobile/contact number (8 to 15 digits).', E.mobile);
      if (!num(E.whatsapp.value)) return bad('सही WhatsApp नंबर भरें।', 'Enter a valid WhatsApp number.', E.whatsapp);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(E.email.value.trim())) return bad('सही ईमेल भरें।', 'Enter a valid email.', E.email);
      if (E.problem_type) { if (!E.problem_type.value) return bad('समस्या का प्रकार चुनें।', 'Choose the type of problem.', E.problem_type); if (E.problem_type.value === 'Other' && !E.problem_type_other.value.trim()) return bad('अन्य चुना है: कृपया समस्या का प्रकार लिखें।', 'You chose Other: please type the kind of problem.', E.problem_type_other); }
      if (!E.subject.value.trim()) return bad('विषय भरें।', 'Enter a subject.', E.subject);
      if (!E.message.value.trim()) return bad('संदेश लिखें।', 'Write your message.', E.message);
      var files = E.attachment.files, tot = 0, i;
      for (i = 0; i < files.length; i++) { tot += files[i].size; if (!/^(image|video|audio)\//.test(files[i].type) || (k === 'gc' && /^audio\//.test(files[i].type))) return bad('यह फ़ाइल प्रकार स्वीकार नहीं है।', 'This file type is not accepted.', E.attachment); }
      if (tot > MAX) return bad('अटैचमेंट कुल 8 MB से कम होने चाहिए। छोटी या कम लंबाई की फ़ाइल चुनें।', 'Attachments must be under 8 MB in total. Choose a smaller or shorter file.', E.attachment);
      if (!f.querySelector('input[name=agreement]').checked) return bad('भेजने से पहले सहमति वाला बॉक्स टिक करें।', 'Tick the agreement box before sending.', f.querySelector('input[name=agreement]'));
      return null;
    }
    var open = f.getAttribute('action') !== '#', sb = f.querySelector('button[type=submit]'), hp = null;
    if (open && sb) {
      hp = document.createElement('p'); hp.className = 'honest'; hp.setAttribute('role', 'status'); hp.setAttribute('aria-live', 'polite'); sb.parentNode.appendChild(hp);
      var ref = function (hint) { if (sb.dataset.sent) return; var r = check(); sb.disabled = !!r; if (hint) { var hi = cur() === 'hi'; hp.textContent = r ? (hi ? 'भेजें बटन तब चालू होगा जब सभी ज़रूरी खाने सही भरे हों। अभी बाकी: ' + r.h : 'Submit turns on when all required fields are filled correctly. Still needed: ' + r.en) : (hi ? 'सब कुछ तैयार है। अब भेजें दबाएं।' : 'All set. You can press Submit.'); } };
      f.addEventListener('input', function () { ref(false); }); f.addEventListener('change', function () { ref(true); });
      sb.disabled = true; ref(true);
    }
    f.addEventListener('submit', function (e) {
      var err = f.querySelector('.form-err');
      if (!open) { e.preventDefault(); return; }
      var r = check();
      if (r) { e.preventDefault(); err.hidden = false; err.textContent = cur() === 'hi' ? r.h : r.en; if (r.el) r.el.focus(); return; }
      err.hidden = true; err.textContent = ''; sb.dataset.sent = '1'; sb.disabled = true;
    });
  });
  if (/[?&]sent=1\b/.test(location.search)) { var snt = document.getElementById('sent'); if (snt) { snt.hidden = false; snt.focus(); } }
})();

(function () {
  var sp = document.getElementById('ab-splash');
  if (!sp) return;
  var b = document.body, h = document.documentElement;
  b.classList.add('ab-js');
  var nx = document.getElementById('ab-next'), hi = document.getElementById('ab-hi'), en = document.getElementById('ab-en'), ls = document.getElementById('ab-listen'), st = document.getElementById('ab-status');
  function cur() { return h.getAttribute('data-lang') === 'en' ? 'en' : 'hi'; }
  function mark() { hi.setAttribute('aria-pressed', cur() === 'hi' ? 'true' : 'false'); en.setAttribute('aria-pressed', cur() === 'en' ? 'true' : 'false'); }
  function want(l) { if (cur() !== l) document.getElementById('lang').click(); mark(); st.textContent = l === 'hi' ? 'हिन्दी चुनी गई।' : 'English selected.'; }
  nx.addEventListener('click', function () { b.classList.add('ab-go'); var t = document.getElementById('ab-h1'); if (t) t.focus(); window.scrollTo(0, 0); });
  hi.addEventListener('click', function () { want('hi'); });
  en.addEventListener('click', function () { want('en'); });
  document.getElementById('lang').addEventListener('click', function () { setTimeout(mark, 0); });
  ls.addEventListener('click', function () {
    var l = document.getElementById('listen'), s = document.getElementById('listen-stop');
    if (!l || l.hidden) { st.textContent = cur() === 'hi' ? 'इस ब्राउज़र में सुनने की सुविधा नहीं है।' : 'Listening is not available in this browser.'; return; }
    if (s && !s.hidden) s.click();
    setTimeout(function () { l.click(); }, 50);
  });
  mark(); nx.focus();
})();

(function () {
  var h = document.documentElement, b = document.getElementById('anim'), saved = null;
  try { saved = localStorage.getItem('sg-anim'); } catch (e) {}
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (saved === 'off' || (saved === null && reduce)) h.setAttribute('data-anim', 'off');
  function sync() { if (b) b.setAttribute('aria-pressed', h.getAttribute('data-anim') === 'off' ? 'false' : 'true'); }
  sync();
  if (b) b.addEventListener('click', function () {
    var off = h.getAttribute('data-anim') !== 'off';
    if (off) h.setAttribute('data-anim', 'off'); else h.removeAttribute('data-anim');
    try { localStorage.setItem('sg-anim', off ? 'off' : 'on'); } catch (e) {}
    sync();
  });
})();

/* साउंड शेयर बटन */
(function () {
  var btns = document.querySelectorAll('[data-share]');
  if (!btns.length) return;
  var st = document.getElementById('share-status-2') || document.getElementById('share-status');
  function say(m) { if (st) st.textContent = m; }
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      var url = new URL(b.getAttribute('data-share'), location.href).href;
      var title = b.getAttribute('data-share-title') || document.title;
      function copy() {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { say('लिंक कॉपी हो गया। / Link copied.'); }, function () { say(url); });
        } else { say(url); }
      }
      if (navigator.share) {
        navigator.share({ title: title, url: url }).then(function () { say(''); }, function (e) { if (e && e.name === 'AbortError') return; copy(); });
      } else { copy(); }
    });
  });
})();

/* मुख्य मेन्यू सामग्री के बाद — स्क्रीन रीडर और दिखने, दोनों में */
(function () {
  var moveNavBelow = function () {
    var nav = document.querySelector('nav.nav');
    var main = document.getElementById('main');
    if (!nav || !main) return;
    if (nav.parentNode !== main.parentNode) return;
    if (nav.previousElementSibling === main) return;
    main.parentNode.insertBefore(nav, main.nextSibling);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', moveNavBelow);
  else moveNavBelow();
})();
/* name gate on the home page */
(function () {
  var gate = document.getElementById('name-gate');
  if (!gate) return;
  var inp = document.getElementById('ng-n'), btn = document.getElementById('ng-b'), err = document.getElementById('ng-e');
  var greet = document.getElementById('name-greet');
  var wrap = [document.querySelector('header'), document.querySelector('main'), document.querySelector('nav'), document.querySelector('footer')];
  function lang() { return document.documentElement.getAttribute('data-lang') || 'hi'; }
  var visitor = '';  /* kept in memory only for this page load; nothing is stored */
  function lock(on) {
    wrap.forEach(function (el) {
      if (!el) return;
      if (on) { el.setAttribute('inert', ''); el.setAttribute('aria-hidden', 'true'); }
      else { el.removeAttribute('inert'); el.removeAttribute('aria-hidden'); }
    });
  }
  function greetText() {
    var n = visitor; if (!n || !greet) return;
    greet.textContent = lang() === 'hi' ? 'स्वागत है, ' + n + ' जी' : 'Welcome, ' + n;
    greet.hidden = false;
  }
  function close() {
    lock(false); gate.hidden = true; greetText();
    if (greet && !greet.hidden) { try { greet.focus(); } catch (e) {} }
  }
  function open() { gate.hidden = false; lock(true); try { inp.focus(); } catch (e) {} }
  function go() {
    var v = (inp.value || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!v) {
      err.textContent = lang() === 'hi' ? 'कृपया अपना नाम लिखें।' : 'Please type your name.';
      inp.setAttribute('aria-invalid', 'true');
      try { inp.focus(); } catch (e) {}
      return;
    }
    inp.value = v;
    visitor = v;
    err.textContent = ''; inp.removeAttribute('aria-invalid');
    close();
  }
  btn.addEventListener('click', go);
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  inp.addEventListener('input', function () { if (err.textContent) { err.textContent = ''; inp.removeAttribute('aria-invalid'); } });
  document.addEventListener('sg-lang', function () {
    greetText();
    if (!gate.hidden) err.textContent = '';
  });
  open();
})();

/* last updated line: date comes from updated.json, which tools/updated.mjs builds from git history */
(function () {
  var foot = document.querySelector('footer.foot');
  var link = document.querySelector('link[rel="stylesheet"]');
  if (!foot || !link || !window.fetch) return;
  var rootUrl = link.href.replace(/[^/]*$/, '');
  var rootPath = new URL(rootUrl).pathname;
  var key = location.pathname.replace(rootPath, '/');
  if (key.slice(-10) === 'index.html') key = key.slice(0, -10);
  if (key.charAt(0) !== '/') key = '/' + key;
  var dates = null;
  function render() {
    if (!dates) return;
    var d = dates[key];
    var p = document.getElementById('last-updated');
    if (!d) { if (p) p.textContent = ''; return; }
    if (!p) {
      p = document.createElement('p');
      p.id = 'last-updated';
      p.className = 'lu';
      p.style.fontSize = '0.9rem';
      p.style.opacity = '0.85';
      foot.appendChild(p);
    }
    var hi = document.documentElement.getAttribute('data-lang') !== 'en';
    p.textContent = (hi ? 'अंतिम अद्यतन: ' : 'Last updated: ') + (hi ? d.hi : d.en);
  }
  fetch(rootUrl + 'updated.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.pages) { dates = j.pages; render(); } })
    .catch(function () {});
  document.addEventListener('sg-lang', render);
})();

/* give every icon-bearing control an explicit accessible name */
(function () {
  var names = {
    lang: ['भाषा बदलें: अंग्रेज़ी', 'Switch language to English'],
    theme: ['थीम बदलें (गहरा या हल्का)', 'Change the theme (dark or light)'],
    anim: ['एनीमेशन चालू या बंद करें', 'Turn animation on or off'],
    listen: ['इस पन्ने को पढ़कर सुनाएं', 'Listen to this page'],
    'listen-stop': ['सुनना बंद करें', 'Stop listening'],
    share: ['इस पन्ने का लिंक साझा करें', 'Share this page link'],
    'theme-name': ['थीम चुनें', 'Choose a theme']
  };
  function apply() {
    var en = document.documentElement.getAttribute('data-lang') === 'en';
    Object.keys(names).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var cur = (el.getAttribute('aria-label') || '').trim();
      var want = names[id][en ? 1 : 0];
      if (!cur || /^(Switch language|Change the theme|Turn animation|Listen to this|Stop listening|Share this page|Choose a theme)/.test(cur)) el.setAttribute('aria-label', want);
    });
  }
  apply();
  document.addEventListener('sg-lang', apply);
})();
