/* =========================================================
   نمایشگر لیریک — منطق دمو
   پخش صوت + همگام‌سازی لیریک + حالت‌های جایگزین
   ========================================================= */
'use strict';

const TRACKS = [
  {
    title: 'ستاره میشی',
    artist: 'بهنام بانی',
    album: 'تک‌آهنگ · ۱۴۰۴',
    en: ['Setareh Mishi', 'Behnam Bani', 'Single'],
    audio: 'assets/audio/behnam-bani-setareh-mishi.mp3',
    cover: 'assets/img/cover-1.jpg',
    lyrics: [
      [13.50, 'من همه دنیا رو بگردم مثل تو پیدا نمیشه نه نمیشه'],
      [26.58, 'نه هیشکی توی دنیا عشقم مثه تو زیبا نمیشه نه نمیشه'],
      [38.58, 'یکی اینجاس که تو هرجوری بشی باز تورو دوست داره همیشه'],
      [49.18, 'یکی اینجاست که تو رو تنها نمیذاره نمیذاره همیشه'],
      [60.80, 'دلم از تنهایی انقدر شده خسته که نپرس'],
      [70.10, 'دلم اصلا یه جوری افتاده دستت که نپرس'],
      [77.18, 'این دیوونه یه جوری دل به تو بسته که نپرس'],
      [86.44, 'بگو داری توی چشمام میخونی عاشقتم'],
      [92.96, 'تو که با من بمونی یا نمونی عاشقتم'],
      [101.18, 'حتی با این همه نامربونی عاشقتم', 109.38],
      [124.60, 'ستاره میشی تو آسمونم'],
      [132.38, 'اومدی ماه و دادی نشونم دادی نشونم'],
      [140.38, 'اگه تو امشب پیشم نباشی'],
      [148.64, 'آروم نمیشه دل دیوونه ام دل دیوونه ام'],
      [156.38, 'یادم نمیره اون شبو با تو'],
      [164.22, 'گفتی همیشه دارم هواتو دارم هواتو'],
      [172.12, 'من که به جز دل چیزی ندارم'],
      [180.10, 'بیا عزیزم اونم برا تو اونم برا تو'],
      [187.62, 'دلم از تنهایی انقدر شده خسته که نپرس'],
      [196.00, 'دلم اصلا یه جوری افتاده دستت که نپرس'],
      [203.90, 'این دیوونه یه جوری دل به تو بسته که نپرس'],
      [211.90, 'بگو داری توی چشمام میخونی عاشقتم'],
      [219.66, 'تو که با من بمونی یا نمونی عاشقتم'],
      [227.70, 'حتی با این همه مهربونی عاشقتم', 235.54],
    ],
  },
  {
    title: 'دلارام',
    artist: 'پازل بند و حمید هیراد',
    album: 'تک‌آهنگ',
    en: ['Delaram', 'Puzzle Band & Hamid Hiraad', 'Single'],
    audio: 'assets/audio/puzzle-band-hamid-hiraad-delaram.mp3',
    cover: 'assets/img/cover-2.jpg',
    lyrics: [
      [10.46, 'برد آرام دلم'],
      [13.34, 'یار دل آرام کو'],
      [16.28, 'اون که آرام برد از دلم آرام کو'],
      [21.10, 'آن که آرام برد عشق من و جان کو'],
      [25.92, 'آن که عاشقش شدم جانان جانان کو'],
      [32.81, 'وای وای وای دل من شده عاشق نگاش'],
      [37.92, 'وای که نمیدونستم میشم پریشون چشاش'],
      [42.76, 'وای وای وای دل من شده دیوونه ی او'],
      [47.72, 'دل دیوونه ی من اسیر مست موی اون'],
      [52.56, 'وای وای وای دل من شده عاشق نگاش'],
      [57.44, 'وای که نمیدونستم میشم پریشون چشاش'],
      [62.30, 'وای وای وای دل من شده دیوونه ی او'],
      [67.68, 'دل دیوونه ی من اسیر مست موی اون'],
      [72.64, '♪'],
      [92.02, 'من، یه حس عاشقانه در تو'],
      [99.28, 'تو یه عشق جاودانه در من'],
      [105.60, 'من بی بال و پرم بدون رویات'],
      [111.92, 'بی تاج سرم بدون دنیات'],
      [115.30, 'من با تو خوشم که بی قراره دلم'],
      [120.62, 'من با تو خوشم آروم نداره دلم'],
      [124.40, 'بی قرارتم یار'],
      [126.64, 'من با تو خوشم که بی قراره دلم'],
      [130.42, 'من با تو خوشم آروم نداره دلم'],
      [134.24, 'بی قرارتم یار'],
      [136.92, 'وای وای وای دل من شده عاشق نگاش'],
      [141.96, 'وای که نمیدونستم میشم پریشون چشاش'],
      [146.80, 'وای وای وای دل من شده دیوونه ی او'],
      [152.14, 'دل دیوونه ی من اسیر مست موی اون'],
      [156.66, 'وای وای وای دل من شده عاشق نگاش'],
      [161.60, 'وای که نمیدونستم میشم پریشون چشاش'],
      [166.42, 'وای وای وای دل من شده دیوونه ی او'],
      [171.66, 'دل دیوونه ی من اسیر مست موی اون'],
      [175.45, 'من با تو خوشم که بی قراره دلم'],
      [179.44, 'من با تو خوشم آروم نداره دلم'],
      [183.22, 'بی قرارتم یار'],
      [185.64, 'من با تو خوشم که بی قراره دلم'],
      [189.16, 'من با تو خوشم آروم نداره دلم'],
      [192.82, 'بی قرارتم یار', 195.34],
    ],
  },
];

/* ---------- تنظیمات (در localStorage ذخیره می‌شود) ---------- */
const DEFAULTS = {
  szL: 140, szR: 140, szT: 80, szB: 80,
  scale: 100, lyric: 30, offset: 0,
  guides: false, curve: true, bgblur: true,
  accent: 'green', language: 'fa',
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
const requestedLanguage = new URLSearchParams(location.search).get('lang');
if (requestedLanguage === 'en' || requestedLanguage === 'fa') {
  S.language = requestedLanguage;
  saveSettings();
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  try { history.replaceState(null, '', url); } catch {}
}
let language = S.language === 'en' ? 'en' : 'fa';
const tr = (fa, en) => language === 'en' ? en : fa;

/* ---------- ابزارها ---------- */
const $ = (id) => document.getElementById(id);
const FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const digits = (value) => language === 'fa'
  ? String(value).replace(/\d/g, (digit) => FA_DIGITS[+digit]) : String(value);
const fmtTime = (t) => {
  t = Math.max(0, Math.floor(t));
  const m = Math.floor(t / 60), s = t % 60;
  return digits(m + ':' + String(s).padStart(2, '0'));
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- وضعیت پخش ---------- */
const state = {
  idx: 0,
  t: 0,
  connected: true,
  activeLine: -1,
  visibleLine: -1,
  reconnectTimer: null,
};

/* ---------- ارجاع به عناصر ---------- */
const el = {
  bgA: $('bgA'), bgB: $('bgB'),
  stage: $('stage'),
  title: $('trackTitle'), artist: $('trackArtist'), album: $('trackAlbum'),
  audio: $('audioPlayer'), cover: $('coverImg'), coverRefl: $('coverRefl'),
  liveDot: $('liveDot'), liveText: $('liveText'), statusLine: $('statusLine'),
  playBtn: $('btnPlay'), playIcon: $('playIcon'), pauseIcon: $('pauseIcon'),
  progressFill: $('progressFill'), progressBar: $('progressBar'),
  timeCur: $('timeCur'), timeDur: $('timeDur'),
  lyricsZone: $('lyricsZone'), viewport: $('lyricsViewport'),
  lines: $('lyricsLines'), fallback: $('lyricsFallback'),
  lyricsMode: $('lyricsMode'), lyricsFile: $('lyricsFile'), nextLyric: $('btnNextLyric'),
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
function showTrackDetails() {
  const track = TRACKS[state.idx];
  const details = language === 'en' ? track.en : [track.title, track.artist, track.album];
  [el.title, el.artist, el.album].forEach((node, index) => {
    node.textContent = details[index];
    node.lang = language;
  });
}

function buildChips() {
  el.chipsWrap.innerHTML = '';
  TRACKS.forEach((track, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (i === state.idx ? ' on' : '');
    b.textContent = digits(i + 1) + '. ' + tr(track.title, track.en[0]);
    b.setAttribute('aria-pressed', String(i === state.idx));
    b.addEventListener('click', () => setTrack(i));
    el.chipsWrap.appendChild(b);
  });
}

/* ---------- ساخت خطوط لیریک ---------- */
const loadedLyrics = new Map();
const currentLyrics = () => loadedLyrics.get(state.idx) || TRACKS[state.idx].lyrics;

function parseLrc(text) {
  const offset = Number(text.match(/^\s*\[offset:([+-]?\d+)\]/im)?.[1] || 0) / 1000;
  return text.split(/\r?\n/).flatMap((line) => {
    const stamps = [...line.matchAll(/\[(\d+):([0-5]\d)(?:[.:](\d{1,3}))?\]/g)];
    const last = stamps.at(-1);
    const lyric = last ? line.slice(last.index + last[0].length).trim() : '';
    if (!lyric) return [];
    return stamps.map(([, minutes, seconds, fraction]) => [
      Math.max(0, Number(minutes) * 60 + Number(seconds) + Number('0.' + (fraction || 0)) + offset), lyric,
    ]);
  }).sort((first, second) => first[0] - second[0]);
}

function buildLyrics() {
  const lyrics = currentLyrics();
  el.lines.innerHTML = '';
  el.lines.classList.add('no-anim');
  state.activeLine = -1;
  state.visibleLine = -1;
  el.nextLyric.hidden = !lyrics.length;

  if (!lyrics.length) {
    el.lyricsMode.textContent = tr('آمادهٔ دریافت متن', 'Waiting for lyrics');
    el.viewport.style.display = 'none';
    el.fallback.style.display = 'flex';
    return;
  }
  el.viewport.style.display = 'block';
  el.fallback.style.display = 'none';
  lyrics.forEach(([t, text]) => {
    const d = document.createElement('div');
    d.className = 'lyr';
    d.dir = 'auto';
    if (!loadedLyrics.has(state.idx)) d.lang = 'fa';
    d.dataset.t = t;
    d.textContent = text;
    el.lines.appendChild(d);
  });
  syncLyrics();
  positionLyrics(true);
  requestAnimationFrame(() => el.lines.classList.remove('no-anim'));
}

/* ---------- جای‌گذاری عمودی لیریک روی خط فعال ---------- */
function positionLyrics(instant) {
  if (state.visibleLine < 0) {
    el.lines.style.transform = 'translate3d(0,0,0)';
    return;
  }
  const nodes = el.lines.children;
  const node = nodes[state.visibleLine];
  if (!node) return;
  const vh = el.viewport.clientHeight;
  const anchor = Math.max(node.offsetHeight / 2 + vh * 0.09, vh * 0.32);
  const y = Math.max(0, node.offsetTop + node.offsetHeight / 2 - anchor);
  if (instant) el.lines.classList.add('no-anim');
  el.lines.style.transform = 'translate3d(0,' + (-y) + 'px,0)';
  if (instant) requestAnimationFrame(() => el.lines.classList.remove('no-anim'));
}

/* ---------- پیدا کردن خط فعلی بر اساس زمان ---------- */
function currentLineIndex(t) {
  const lyrics = currentLyrics();
  const tt = t + S.offset;
  let lo = 0, hi = lyrics.length - 1, res = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lyrics[mid][0] <= tt) { res = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  return res;
}

/* ---------- همگام‌سازی لیریک ---------- */
function syncLyrics() {
  const lyrics = currentLyrics();
  if (!lyrics.length) {
    el.lyricsMode.textContent = tr('آمادهٔ دریافت متن', 'Waiting for lyrics');
    return;
  }
  const position = currentLineIndex(state.t);
  const end = lyrics[position]?.[2];
  const active = end !== undefined && state.t + S.offset >= end ? -1 : position;
  const visible = Math.max(0, position);
  const next = lyrics[position + 1];
  if (active >= 0) {
    el.lyricsMode.textContent = tr('همگام با پخش', 'Synced to playback');
  } else if (next) {
    const remaining = Math.max(0, next[0] - state.t - S.offset);
    el.lyricsMode.textContent = tr('خط بعد: ', 'Next line: ') + fmtTime(Math.ceil(remaining));
  } else {
    el.lyricsMode.textContent = tr('پایان متن', 'End of lyrics');
  }
  if (active === state.activeLine && visible === state.visibleLine) return;
  const nodes = el.lines.children;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    n.classList.toggle('active', i === active);
    n.classList.toggle('current', position < 0 && i === 0);
    n.classList.toggle('past', i < visible || (position >= 0 && active < 0 && i === visible));
  }
  state.activeLine = active;
  if (visible !== state.visibleLine) {
    state.visibleLine = visible;
    positionLyrics(false);
  }
}

el.nextLyric.addEventListener('click', () => {
  const lyrics = currentLyrics();
  if (!lyrics.length || !Number.isFinite(el.audio.duration)) return;
  const next = lyrics[currentLineIndex(el.audio.currentTime) + 1] || lyrics[0];
  el.audio.currentTime = clamp(next[0] - S.offset + 0.02, 0, el.audio.duration);
  if (!state.connected) setConnected(true);
  if (el.audio.paused) playAudio();
});

/* ---------- به‌روزرسانی پیشرفت و زمان ---------- */
function updateProgress() {
  const duration = Number.isFinite(el.audio.duration) ? el.audio.duration : 0;
  const pct = duration ? clamp((state.t / duration) * 100, 0, 100) : 0;
  el.progressFill.style.width = pct + '%';
  el.timeCur.textContent = fmtTime(state.t);
  el.timeDur.textContent = duration ? fmtTime(duration) : '—';
}

let statusMessage = ['برای شنیدن آهنگ، پخش را بزنید', 'Press play to listen'];
function setStatus(fa, en, warn) {
  statusMessage = [fa, en];
  el.statusLine.textContent = tr(...statusMessage);
  el.statusLine.classList.toggle('warn', !!warn);
}
function updatePlayLabel() {
  const playing = !el.audio.paused && !el.audio.ended;
  el.playIcon.style.display = playing ? 'none' : 'block';
  el.pauseIcon.style.display = playing ? 'block' : 'none';
  el.playBtn.setAttribute('aria-label', playing ? tr('توقف', 'Pause') : tr('پخش', 'Play'));
  return playing;
}
function refreshPlayback() {
  const playing = updatePlayLabel();
  if (!state.connected) return;
  if (el.audio.error) setStatus('فایل صدا بارگیری نشد؛ صفحه را تازه کنید', 'Audio could not load. Refresh the page.', true);
  else if (playing) setStatus('در حال پخش', 'Now playing', false);
  else setStatus('برای شنیدن آهنگ، پخش را بزنید', 'Press play to listen', false);
}
function updateConnectionLabels() {
  el.liveText.textContent = state.connected ? tr('آماده', 'Ready') : tr('قطع موقت', 'Disconnected');
  el.btnDisconnect.textContent = state.connected ? tr('شبیه‌سازی قطع', 'Simulate disconnect') : tr('اتصال دوباره', 'Reconnect');
  el.btnDisconnect.title = el.btnDisconnect.textContent;
}
function setConnected(on) {
  state.connected = on;
  document.body.classList.toggle('off', !on);
  el.liveDot.classList.toggle('warn', !on);
  updateConnectionLabels();
  el.btnDisconnect.classList.toggle('toggle-on', !on);
  clearTimeout(state.reconnectTimer);
  if (!on) {
    el.audio.pause();
    setStatus('قطع اتصال شبیه‌سازی شد؛ پخش متوقف است', 'Connection interrupted. Playback is paused.', true);
    state.reconnectTimer = setTimeout(() => setConnected(true), 7000);
  }
  refreshPlayback();
}
function playAudio() {
  el.audio.play().catch((error) => {
    if (error.name !== 'AbortError') setStatus('پخش شروع نشد؛ دوباره روی پخش بزنید', 'Playback could not start. Try pressing play again.', true);
  });
}
function togglePlay() {
  if (!state.connected) setConnected(true);
  if (el.audio.paused || el.audio.ended) playAudio();
  else el.audio.pause();
}
function seekBy(seconds) {
  if (Number.isFinite(el.audio.duration)) {
    el.audio.currentTime = clamp(el.audio.currentTime + seconds, 0, el.audio.duration);
  }
}
function seekToRatio(ratio) {
  if (Number.isFinite(el.audio.duration)) el.audio.currentTime = ratio * el.audio.duration;
}

/* ---------- تعویض آهنگ ---------- */
function setTrack(i, autoplay = !el.audio.paused) {
  el.audio.pause();
  setConnected(true);
  state.idx = (i + TRACKS.length) % TRACKS.length;
  const tr = TRACKS[state.idx];
  state.t = 0;
  el.audio.src = tr.audio;

  showTrackDetails();
  el.cover.src = tr.cover;
  el.coverRefl.src = tr.cover;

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
  refreshPlayback();
  if (autoplay) playAudio();
}

['timeupdate', 'loadedmetadata', 'seeking', 'seeked'].forEach((event) => {
  el.audio.addEventListener(event, () => {
    state.t = el.audio.currentTime;
    updateProgress();
    syncLyrics();
  });
});
['play', 'pause', 'error'].forEach((event) => el.audio.addEventListener(event, refreshPlayback));
el.audio.addEventListener('ended', () => setTrack(state.idx + 1, true));

/* ---------- نوار پیشرفت: کلیک و درگ ---------- */
let dragging = false;
function barRatio(e) {
  const rect = el.progressBar.getBoundingClientRect();
  const fraction = (e.clientX - rect.left) / rect.width;
  return clamp(language === 'fa' ? 1 - fraction : fraction, 0, 1);
}
el.progressBar.addEventListener('pointerdown', (e) => {
  dragging = true;
  el.progressBar.setPointerCapture(e.pointerId);
  seekToRatio(barRatio(e));
});
el.progressBar.addEventListener('pointermove', (e) => { if (dragging) seekToRatio(barRatio(e)); });
el.progressBar.addEventListener('pointerup', () => { dragging = false; });
el.progressBar.addEventListener('lostpointercapture', () => { dragging = false; });

/* ---------- پنل تنظیمات ---------- */
const SET_CONTROLS = [
  ['rngSzL', 'szL', 'valSzL', (v) => digits(v) + ' px'],
  ['rngSzR', 'szR', 'valSzR', (v) => digits(v) + ' px'],
  ['rngSzT', 'szT', 'valSzT', (v) => digits(v) + ' px'],
  ['rngSzB', 'szB', 'valSzB', (v) => digits(v) + ' px'],
  ['rngScale', 'scale', 'valScale', (v) => digits(v) + tr('٪', '%')],
  ['rngLyric', 'lyric', 'valLyric', (v) => digits(v) + ' px'],
  ['rngOffset', 'offset', 'valOffset', (v) => (v > 0 ? '+' : '') + digits(v.toFixed(1)) + tr(' ثانیه', ' s')],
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
    syncLyrics();
    saveSettings();
  });
});
$('chkGuides').addEventListener('change', () => { S.guides = $('chkGuides').checked; applySettings(); saveSettings(); });
$('chkCurve').addEventListener('change', () => { S.curve = $('chkCurve').checked; applySettings(); saveSettings(); });
$('chkBgblur').addEventListener('change', () => { S.bgblur = $('chkBgblur').checked; applySettings(); saveSettings(); });
$('segAccentGreen').addEventListener('click', () => { S.accent = 'green'; fillSettingsUI(); applySettings(); saveSettings(); });
$('segAccentAmber').addEventListener('click', () => { S.accent = 'amber'; fillSettingsUI(); applySettings(); saveSettings(); });
$('btnReset').addEventListener('click', () => {
  S = Object.assign({}, DEFAULTS, {language});
  fillSettingsUI();
  applySettings();
  syncLyrics();
  saveSettings();
});

function openSettings() { el.settings.classList.add('open'); el.backdrop.classList.add('open'); }
function closeSettings() { el.settings.classList.remove('open'); el.backdrop.classList.remove('open'); }
el.btnSettings.addEventListener('click', openSettings);
el.btnCloseSettings.addEventListener('click', closeSettings);
el.backdrop.addEventListener('click', closeSettings);

/* ---------- تمام‌صفحه ---------- */
function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else if (document.fullscreenEnabled) {
    document.documentElement.requestFullscreen().catch(toggleFocusMode);
  } else {
    toggleFocusMode();
  }
}
function toggleFocusMode() {
  document.body.classList.toggle('focus-mode');
  updateFullscreenLabel();
  positionLyrics(true);
}
function updateFullscreenLabel() {
  const focused = document.fullscreenElement || document.body.classList.contains('focus-mode');
  el.btnFullscreen.textContent = focused ? tr('خروج از نمایش', 'Exit fullscreen') : tr('تمام‌صفحه', 'Fullscreen');
}
document.addEventListener('fullscreenchange', updateFullscreenLabel);
el.btnFullscreen.addEventListener('click', toggleFullscreen);

/* ---------- دکمه‌های نوار دمو ---------- */
$('btnPrev').addEventListener('click', () => setTrack(state.idx - 1));
$('btnNext').addEventListener('click', () => setTrack(state.idx + 1));
el.playBtn.addEventListener('click', togglePlay);
$('barPrev').addEventListener('click', () => seekBy(-10));
$('barNext').addEventListener('click', () => seekBy(10));
el.btnDisconnect.addEventListener('click', () => setConnected(!state.connected));
$('btnLyricsFile').addEventListener('click', () => el.lyricsFile.click());
el.lyricsFile.addEventListener('change', async () => {
  const file = el.lyricsFile.files[0];
  const trackIndex = state.idx;
  el.lyricsFile.value = '';
  if (!file) return;
  try {
    if (file.size > 1024 * 1024) throw new Error();
    const lyrics = parseLrc(await file.text());
    if (!lyrics.length) throw new Error();
    loadedLyrics.set(trackIndex, lyrics);
    if (state.idx === trackIndex) buildLyrics();
  } catch {
    if (state.idx === trackIndex) setStatus('فایل LRC معتبر نیست یا خط زمان‌بندی‌شده ندارد', 'The LRC file has no valid timed lines.', true);
  }
});

/* ---------- کلیدهای میانبر ---------- */
document.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.code === 'Space' && (tag === 'BUTTON' || tag === 'A'))) return;
  switch (e.code) {
    case 'Space':      e.preventDefault(); togglePlay(); break;
    case 'ArrowRight': seekBy(language === 'fa' ? -5 : 5); break;
    case 'ArrowLeft':  seekBy(language === 'fa' ? 5 : -5); break;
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
const translatedText = [...document.querySelectorAll('[data-en]')].map(node => [node, node.textContent, node.dataset.en]);
const translatedTitles = [...document.querySelectorAll('[data-en-title]')].map(node => [node, node.title, node.dataset.enTitle]);
const languageButton = $('btnLanguage');
function applyLanguage() {
  const root = document.documentElement;
  root.lang = language;
  root.dir = tr('rtl', 'ltr');
  document.title = tr('نمایشگر لیریک زنده — دمو', 'Live Lyrics Display — Demo');
  translatedText.forEach(([node, fa, en]) => { node.textContent = tr(fa, en); });
  translatedTitles.forEach(([node, fa, en]) => { node.title = tr(fa, en); });
  languageButton.textContent = tr('English', 'فارسی');
  languageButton.lang = tr('en', 'fa');
  languageButton.dir = tr('ltr', 'rtl');
  el.btnCloseSettings.setAttribute('aria-label', tr('بستن تنظیمات', 'Close settings'));
  $('barPrev').textContent = '−' + digits(10);
  $('barNext').textContent = '+' + digits(10);
  $('guideLink').href = tr('guide.html', 'guide-en.html');
  $('settingsGuideLink').href = tr('guide.html#settings', 'guide-en.html#settings');
  showTrackDetails();
  buildChips();
  fillSettingsUI();
  updateProgress();
  updatePlayLabel();
  updateConnectionLabels();
  updateFullscreenLabel();
  el.statusLine.textContent = tr(...statusMessage);
  syncLyrics();
  positionLyrics(true);
}
languageButton.addEventListener('click', () => {
  language = tr('en', 'fa');
  S.language = language;
  saveSettings();
  applyLanguage();
});
const lyricLayoutObserver = new ResizeObserver(() => positionLyrics(true));
lyricLayoutObserver.observe(el.viewport);
lyricLayoutObserver.observe(el.lines);
applyLanguage();
applySettings();
setTrack(0);
