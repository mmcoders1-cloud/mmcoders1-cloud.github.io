/* =========================================================
   نمایشگر لیریک — منطق دمو (کاملاً آفلاین)
   پخش شبیه‌سازی‌شده + همگام‌سازی لیریک + حالت‌های جایگزین
   ========================================================= */
'use strict';

/* ---------- داده‌های نمونه (آهنگ‌ها و متن‌ها همگی ساختگی و اختصاصی دمو هستند) ---------- */
const TRACKS = [
  {
    title: 'شبِ بی‌ستاره',
    artist: 'آرش نوری',
    album: 'آلبوم «مه در کوچه»',
    year: '۱۴۰۴',
    duration: 227,
    cover: 'assets/img/cover-1.jpg',
    artistImg: 'assets/img/artist-1.jpg',
    lyrics: [
      [6,   'شب که می‌رسه، شهر چشم‌هاش رو می‌بنده'],
      [14,  'من هنوز بیدارم، با یه فنجون خاطره'],
      [22,  'چراغ‌ها یکی‌یکی خیره می‌مونن'],
      [29,  'انگار منتظرن که تو برگردی'],
      [37,  'شبِ بی‌ستاره، بی‌تو معنی نداره'],
      [45,  'سکوتِ این کوچه‌ها صدات می‌کنه'],
      [53,  'هر ستاره که نیست، یه آرزوی منه'],
      [61,  'دستام پُر از تقاضای بی‌جوابه'],
      [69,  'شبِ بی‌ستاره، من و خاطره‌هام'],
      [77,  'دنبال یه نور گردِ شهر می‌گردن'],
      [86,  'اگه یه جایی صدای من رسید'],
      [93,  'بدون هنوز از تو حرف می‌زنم'],
      [101, 'سقفِ آسمون کوتاه شده امشب'],
      [109, 'انگار می‌خواد رازِ ما رو بشنوه'],
      [117, 'شبِ بی‌ستاره، بی‌تو معنی نداره'],
      [125, 'صبح که بشه، همه‌چی جا می‌مونه'],
      [133, 'فقط یه لبخندِ خیس رو پنجره'],
      [142, 'شبِ بی‌ستاره، بی‌تو معنی نداره'],
      [150, 'سکوتِ این کوچه‌ها صدات می‌کنه'],
      [158, 'هر ستاره که نیست، یه آرزوی منه'],
      [166, 'دستام پُر از تقاضای بی‌جوابه'],
      [175, 'شبِ بی‌ستاره، من و خاطره‌هام'],
      [183, 'دنبال یه نور گردِ شهر می‌گردن'],
      [192, 'اگه یه جایی صدای من رسید'],
      [200, 'بدون هنوز عاشق موندم'],
      [209, 'شبِ بی‌ستاره…'],
    ],
  },
  {
    title: 'پنجره‌های خیس',
    artist: 'سارا کیانی',
    album: 'آلبوم «بارانِ نیمه‌شب»',
    year: '۱۴۰۳',
    duration: 252,
    cover: 'assets/img/cover-2.jpg',
    artistImg: 'assets/img/artist-2.jpg',
    lyrics: [
      [6,   'باران که می‌زنه به شیشه‌ی خسته'],
      [14,  'یادِ همون قهوه‌ی سرد می‌افتم'],
      [22,  'تو رفتی و ساعت‌ها همین‌جوری'],
      [30,  'به کوچه‌های خیس نگاه می‌کنم'],
      [38,  'پنجره‌های خیس قصه‌ی ما شدن'],
      [46,  'هر قطره یه حرفِ نزده‌ی دستام'],
      [54,  'مه نشسته روی شونه‌های شهر'],
      [62,  'چراغِ اتاقم بی‌دلیل روشنه'],
      [70,  'پنجره‌های خیس قصه‌ی ما شدن'],
      [78,  'هر قطره یه حرفِ نزده داره'],
      [87,  'انگار منتظرِ یه پیامِ بی‌صدا'],
      [95,  'زیرِ بارون خیابون بی‌تو بلنده'],
      [104, 'قدم‌هام بی‌صدا اسمتو صدا می‌زنه'],
      [113, 'پنجره‌های خیس قصه‌ی ما شدن'],
      [121, 'هر قطره یه حرفِ نزده داره'],
      [130, 'اگه یه شب از این کوچه رد شدی'],
      [138, 'به شیشه‌ها دست بزن، می‌فهمم'],
      [148, 'پنجره‌های خیس…'],
      [158, 'قصه‌ی ما شدن…'],
      [169, 'بارانِ نیمه‌شب، من و حرفِ نزده‌ها'],
      [179, 'تا صبح کنارِ شیشه می‌مونم'],
      [190, 'پنجره‌های خیس…'],
      [201, 'قصه‌ی ما شدن…'],
      [215, 'تا صبح کنارِ شیشه می‌مونم…'],
    ],
  },
  {
    title: 'خیابانِ خلوت',
    artist: 'آرش نوری',
    album: 'آلبوم «مه در کوچه»',
    year: '۱۴۰۴',
    duration: 238,
    cover: 'assets/img/cover-3.jpg',
    artistImg: 'assets/img/artist-3.jpg',
    lyrics: null,   // ← نمونهٔ حالت جایگزین: این آهنگ لیریک هم‌زمان ندارد
  },
];

/* ---------- تنظیمات (در localStorage ذخیره می‌شود) ---------- */
const DEFAULTS = {
  szL: 140, szR: 140, szT: 80, szB: 80,
  scale: 100, lyric: 30, offset: 0,
  guides: false, curve: true, bgblur: true,
  accent: 'green',
};
const ACCENTS = {
  green: { a: '#1db954', s: 'rgba(29,185,84,.16)' },
  amber: { a: '#e2a53d', s: 'rgba(226,165,61,.16)' },
};
const LS_KEY = 'lyr_display_settings_v1';

function loadSettings() {
  try {
    return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(LS_KEY) || '{}'));
  } catch (e) { return Object.assign({}, DEFAULTS); }
}
function saveSettings() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { /* حالت بدون ذخیره‌سازی */ }
}

let S = loadSettings();

/* ---------- ابزارها ---------- */
const $ = (id) => document.getElementById(id);
const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const toFa = (s) => String(s).replace(/\d/g, (d) => FA_DIGITS[+d]);
const fmtTime = (t) => {
  t = Math.max(0, Math.floor(t));
  const m = Math.floor(t / 60), s = t % 60;
  return toFa(m + ':' + String(s).padStart(2, '0'));
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- وضعیت پخش ---------- */
const state = {
  idx: 0,
  t: 0,
  playing: true,
  connected: true,
  activeLine: -1,
  reconnectTimer: null,
};

/* ---------- ارجاع به عناصر ---------- */
const el = {
  bgA: $('bgA'), bgB: $('bgB'),
  stage: $('stage'),
  title: $('trackTitle'), artist: $('trackArtist'), album: $('trackAlbum'),
  artistPhoto: $('artistPhoto'), cover: $('coverImg'), coverRefl: $('coverRefl'),
  liveDot: $('liveDot'), liveText: $('liveText'), statusLine: $('statusLine'),
  playBtn: $('btnPlay'), playIcon: $('playIcon'), pauseIcon: $('pauseIcon'),
  progressFill: $('progressFill'), progressBar: $('progressBar'),
  timeCur: $('timeCur'), timeDur: $('timeDur'),
  lyricsZone: $('lyricsZone'), viewport: $('lyricsViewport'),
  lines: $('lyricsLines'), fallback: $('lyricsFallback'),
  demoBar: $('demoBar'), chipsWrap: $('chipsWrap'),
  btnDisconnect: $('btnDisconnect'),
  btnSettings: $('btnSettings'), btnFullscreen: $('btnFullscreen'),
  settings: $('settings'), backdrop: $('settingsBackdrop'), btnCloseSettings: $('btnCloseSettings'),
};

let bgFlip = false; // برای کراس‌فید پس‌زمینه

/* ---------- اعمال تنظیمات روی صفحه ---------- */
function applySettings() {
  const r = document.documentElement.style;
  r.setProperty('--safe-l', S.szL + 'px');
  r.setProperty('--safe-r', S.szR + 'px');
  r.setProperty('--safe-t', S.szT + 'px');
  r.setProperty('--safe-b', S.szB + 'px');
  r.setProperty('--scale', String(S.scale / 100));
  r.setProperty('--lyric-size', S.lyric + 'px');
  const acc = ACCENTS[S.accent] || ACCENTS.green;
  r.setProperty('--accent', acc.a);
  r.setProperty('--accent-soft', acc.s);
  document.body.classList.toggle('no-curve', !S.curve);
  document.body.classList.toggle('no-bgblur', !S.bgblur);
  $('safeGuide').classList.toggle('show', !!S.guides);
  positionLyrics(true);
}

/* ---------- ساخت چیپ‌های آهنگ در نوار دمو ---------- */
function buildChips() {
  el.chipsWrap.innerHTML = '';
  TRACKS.forEach((tr, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === state.idx ? ' on' : '');
    b.textContent = toFa(i + 1) + '. ' + tr.title + (tr.lyrics ? '' : ' (بدون لیریک)');
    b.addEventListener('click', () => setTrack(i));
    el.chipsWrap.appendChild(b);
  });
}

/* ---------- ساخت خطوط لیریک ---------- */
function buildLyrics() {
  const tr = TRACKS[state.idx];
  el.lines.innerHTML = '';
  el.lines.classList.add('no-anim');
  state.activeLine = -1;

  if (!tr.lyrics) {
    el.viewport.style.display = 'none';
    el.fallback.style.display = 'flex';
    return;
  }
  el.viewport.style.display = 'block';
  el.fallback.style.display = 'none';
  tr.lyrics.forEach(([t, text]) => {
    const d = document.createElement('div');
    d.className = 'lyr';
    d.dataset.t = t;
    d.textContent = text;
    el.lines.appendChild(d);
  });
  positionLyrics(true);
  requestAnimationFrame(() => el.lines.classList.remove('no-anim'));
}

/* ---------- جای‌گذاری عمودی لیریک روی خط فعال ---------- */
function positionLyrics(instant) {
  if (state.activeLine < 0) {
    el.lines.style.transform = 'translate3d(0,0,0)';
    return;
  }
  const nodes = el.lines.children;
  const node = nodes[clamp(state.activeLine, 0, nodes.length - 1)];
  if (!node) return;
  const vh = el.viewport.clientHeight;
  const y = clamp(node.offsetTop - vh * 0.40, 0, Math.max(0, el.lines.scrollHeight - vh + 40));
  if (instant) el.lines.classList.add('no-anim');
  el.lines.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
  if (instant) requestAnimationFrame(() => el.lines.classList.remove('no-anim'));
}

/* ---------- پیدا کردن خط فعلی بر اساس زمان ---------- */
function currentLineIndex(t) {
  const tr = TRACKS[state.idx];
  if (!tr.lyrics) return -1;
  const tt = t + S.offset;
  let lo = 0, hi = tr.lyrics.length - 1, res = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (tr.lyrics[mid][0] <= tt) { res = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  return res;
}

/* ---------- همگام‌سازی لیریک ---------- */
function syncLyrics() {
  const idx = currentLineIndex(state.t);
  if (idx === state.activeLine) return;
  const nodes = el.lines.children;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.classList.toggle('active', i === idx);
    n.classList.toggle('past', idx >= 0 && i < idx);
  }
  state.activeLine = idx;
  positionLyrics(false);
}

/* ---------- به‌روزرسانی پیشرفت و زمان ---------- */
function updateProgress() {
  const tr = TRACKS[state.idx];
  const pct = clamp((state.t / tr.duration) * 100, 0, 100);
  el.progressFill.style.width = pct + '%';
  el.timeCur.textContent = fmtTime(state.t);
  el.timeDur.textContent = fmtTime(tr.duration);
}

/* ---------- وضعیت‌ها (متصل / قطع / توقف) ---------- */
function setStatus(text, warn) {
  el.statusLine.textContent = text;
  el.statusLine.classList.toggle('warn', !!warn);
}
function refreshPlayIcon() {
  el.playIcon.style.display = state.playing && state.connected ? 'none' : 'block';
  el.pauseIcon.style.display = state.playing && state.connected ? 'block' : 'none';
}
function setConnected(on) {
  state.connected = on;
  document.body.classList.toggle('off', !on);
  el.liveDot.classList.toggle('warn', !on);
  el.liveText.textContent = on ? 'متصل' : 'قطع موقت';
  if (el.btnDisconnect) {
    el.btnDisconnect.textContent = on ? 'قطع اتصال' : 'اتصال دوباره';
    el.btnDisconnect.classList.toggle('toggle-on', !on);
  }
  if (on) {
    setStatus(state.playing ? 'در حال پخش — همگام با اسپاتیفای' : 'متوقف شده', false);
    clearTimeout(state.reconnectTimer);
  } else {
    state.playing = false;
    refreshPlayIcon();
    setStatus('اتصال قطع شد — آخرین اطلاعات و کاور نمایش داده می‌شود', true);
    // اتصال دوبارهٔ خودکار برای نمایش پایداری حالت جایگزین
    clearTimeout(state.reconnectTimer);
    state.reconnectTimer = setTimeout(() => { setConnected(true); state.playing = true; refreshPlayIcon(); }, 7000);
  }
}

/* ---------- کنترل پخش ---------- */
function togglePlay() {
  if (!state.connected) { setConnected(true); state.playing = true; refreshPlayIcon(); return; }
  state.playing = !state.playing;
  refreshPlayIcon();
  setStatus(state.playing ? 'در حال پخش — همگام با اسپاتیفای' : 'متوقف شده', false);
}
function seekBy(sec) {
  const tr = TRACKS[state.idx];
  state.t = clamp(state.t + sec, 0, tr.duration);
  updateProgress();
  syncLyrics();
  positionLyrics(false);
}
function seekToRatio(r) {
  const tr = TRACKS[state.idx];
  state.t = clamp(r * tr.duration, 0, tr.duration - 0.2);
  updateProgress();
  syncLyrics();
  positionLyrics(false);
}

/* ---------- تعویض آهنگ ---------- */
function setTrack(i) {
  state.idx = (i + TRACKS.length) % TRACKS.length;
  const tr = TRACKS[state.idx];
  state.t = 0;

  el.title.textContent = tr.title;
  el.artist.textContent = tr.artist;
  el.album.textContent = tr.album + ' · ' + tr.year;
  el.cover.src = tr.cover;
  el.coverRefl.src = tr.cover;
  el.artistPhoto.src = tr.artistImg;

  // کراس‌فید پس‌زمینه
  const showEl = bgFlip ? el.bgA : el.bgB;
  const hideEl = bgFlip ? el.bgB : el.bgA;
  showEl.src = tr.cover;
  showEl.classList.add('show');
  hideEl.classList.remove('show');
  bgFlip = !bgFlip;

  buildLyrics();
  buildChips();
  updateProgress();
  setStatus(state.playing ? 'در حال پخش — همگام با اسپاتیفای' : 'متوقف شده', false);
}

/* ---------- حلقهٔ زمان ---------- */
setInterval(() => {
  if (state.playing && state.connected) {
    const tr = TRACKS[state.idx];
    state.t += 0.25;
    if (state.t >= tr.duration) { setTrack(state.idx + 1); return; }
    updateProgress();
    syncLyrics();
  }
}, 250);

/* ---------- نوار پیشرفت: کلیک و درگ ---------- */
let dragging = false;
function barRatio(e) {
  const rect = el.progressBar.getBoundingClientRect();
  return clamp((e.clientX - rect.left) / rect.width, 0, 1);
}
el.progressBar.addEventListener('pointerdown', (e) => {
  dragging = true;
  el.progressBar.setPointerCapture(e.pointerId);
  seekToRatio(barRatio(e));
});
el.progressBar.addEventListener('pointermove', (e) => { if (dragging) seekToRatio(barRatio(e)); });
el.progressBar.addEventListener('pointerup', () => { dragging = false; });

/* ---------- پنل تنظیمات ---------- */
const SET_CONTROLS = [
  ['rngSzL', 'szL', 'valSzL', (v) => toFa(v) + ' px'],
  ['rngSzR', 'szR', 'valSzR', (v) => toFa(v) + ' px'],
  ['rngSzT', 'szT', 'valSzT', (v) => toFa(v) + ' px'],
  ['rngSzB', 'szB', 'valSzB', (v) => toFa(v) + ' px'],
  ['rngScale', 'scale', 'valScale', (v) => toFa(v) + '٪'],
  ['rngLyric', 'lyric', 'valLyric', (v) => toFa(v) + ' px'],
  ['rngOffset', 'offset', 'valOffset', (v) => (v > 0 ? '+' : '') + toFa(v.toFixed(1)) + ' ثانیه'],
];
function fillSettingsUI() {
  SET_CONTROLS.forEach(([rid, key, vid, fmtV]) => {
    const inp = $(rid);
    inp.value = S[key];
    $(vid).textContent = fmtV(S[key]);
  });
  $('chkGuides').checked = !!S.guides;
  $('chkCurve').checked = !!S.curve;
  $('chkBgblur').checked = !!S.bgblur;
  $('segAccentGreen').classList.toggle('on', S.accent === 'green');
  $('segAccentAmber').classList.toggle('on', S.accent === 'amber');
}
SET_CONTROLS.forEach(([rid, key, vid, fmtV]) => {
  $(rid).addEventListener('input', () => {
    S[key] = parseFloat($(rid).value);
    $(vid).textContent = fmtV(S[key]);
    applySettings();
    saveSettings();
  });
});
$('chkGuides').addEventListener('change', () => { S.guides = $('chkGuides').checked; applySettings(); saveSettings(); });
$('chkCurve').addEventListener('change', () => { S.curve = $('chkCurve').checked; applySettings(); saveSettings(); });
$('chkBgblur').addEventListener('change', () => { S.bgblur = $('chkBgblur').checked; applySettings(); saveSettings(); });
$('segAccentGreen').addEventListener('click', () => { S.accent = 'green'; fillSettingsUI(); applySettings(); saveSettings(); });
$('segAccentAmber').addEventListener('click', () => { S.accent = 'amber'; fillSettingsUI(); applySettings(); saveSettings(); });
$('btnReset').addEventListener('click', () => {
  S = Object.assign({}, DEFAULTS);
  fillSettingsUI();
  applySettings();
  saveSettings();
});

function openSettings() { el.settings.classList.add('open'); el.backdrop.classList.add('open'); }
function closeSettings() { el.settings.classList.remove('open'); el.backdrop.classList.remove('open'); }
el.btnSettings.addEventListener('click', openSettings);
el.btnCloseSettings.addEventListener('click', closeSettings);
el.backdrop.addEventListener('click', closeSettings);

/* ---------- تمام‌صفحه ---------- */
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}
el.btnFullscreen.addEventListener('click', toggleFullscreen);

/* ---------- دکمه‌های نوار دمو ---------- */
$('btnPrev').addEventListener('click', () => setTrack(state.idx - 1));
$('btnNext').addEventListener('click', () => setTrack(state.idx + 1));
el.playBtn.addEventListener('click', togglePlay);
$('barPrev').addEventListener('click', () => seekBy(-10));
$('barNext').addEventListener('click', () => seekBy(10));
el.btnDisconnect.addEventListener('click', () => setConnected(!state.connected));

/* ---------- کلیدهای میانبر ---------- */
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  switch (e.code) {
    case 'Space':      e.preventDefault(); togglePlay(); break;
    case 'ArrowRight': seekBy(5); break;
    case 'ArrowLeft':  seekBy(-5); break;
    case 'KeyN':       setTrack(state.idx + 1); break;
    case 'KeyP':       setTrack(state.idx - 1); break;
    case 'KeyF':       toggleFullscreen(); break;
    case 'KeyS':       el.settings.classList.contains('open') ? closeSettings() : openSettings(); break;
    case 'Escape':     closeSettings(); break;
  }
});

/* ---------- مخفی‌شدن خودکار نوار دمو ---------- */
let idleTimer = null;
function wake() {
  document.body.classList.remove('idle');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => document.body.classList.add('idle'), 4200);
}
['mousemove', 'pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
  document.addEventListener(ev, wake, { passive: true })
);
wake();

/* ---------- شروع ---------- */
fillSettingsUI();
applySettings();
setTrack(0);
state.playing = true;
refreshPlayIcon();
