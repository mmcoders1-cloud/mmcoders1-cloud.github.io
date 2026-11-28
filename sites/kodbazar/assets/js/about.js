/* ============================================================
   کدبازار — درباره ما
   ============================================================ */

/* ---------- ویژوال ---------- */
function initAboutVisual() {
  const box = $('#aboutVisual'); if (!box) return;
  box.innerHTML = `
  <div class="av-card">
    <div class="av-row">${avatar('امیرحسین رضایی', 0, 46)}<div><b>امیرحسین رضایی</b><small>بنیان‌گذار و مدیرعامل</small></div>${stars(5, 13)}</div>
    <div class="av-row">${avatar('سارا محمدی', 1, 46)}<div><b>سارا محمدی</b><small>مدیر فنی</small></div>${stars(5, 13)}</div>
    <div class="av-row">${avatar('نگار کریمی', 2, 46)}<div><b>نگار کریمی</b><small>سرپرست طراحی رابط کاربری</small></div>${stars(5, 13)}</div>
    <div class="av-row">${avatar('علی شریفی', 3, 46)}<div><b>علی شریفی</b><small>توسعه‌دهنده ارشد</small></div>${stars(5, 13)}</div>
    <div class="av-row">${avatar('مریم صادقی', 4, 46)}<div><b>مریم صادقی</b><small>مدیر پشتیبانی و رضایت مشتری</small></div>${stars(5, 13)}</div>
  </div>`;
}

/* ---------- ارزش‌ها ---------- */
function initValues() {
  const g = $('#valuesGrid'); if (!g) return;
  const values = [
    { icon: 'verified', title: 'کیفیت بدون مصالحه', desc: 'هر محصول پیش از انتشار، بازبینی کد، سنجش عملکرد و بررسی مستندات می‌شود. اگر استاندارد ما را نداشته باشد، هر قدر هم پرفروش باشد، عرضه نمی‌شود.' },
    { icon: 'users', title: 'مشتری، همکار ماست', desc: 'پیشنهادها و انتقادهای مشتریان، نقشه راه ما را می‌سازد. بخش بزرگی از امکانات فروشگاه مستقیماً از بازخورد جامعه کاربران به آن اضافه شده است.' },
    { icon: 'infinity', title: 'دسترسی منصفانه', desc: 'باور داریم ابزار حرفه‌ای باید برای همه قابل تهیه باشد؛ همین فلسفه، مدل قیمت‌گذاری دوگانه و عضویت ویژه کدبازار را شکل داده است.' }
  ];
  g.innerHTML = values.map((v, i) => `
    <div class="value-card reveal" style="--d:${i * .08}s">
      <span class="ic">${icon(v.icon, 30)}</span>
      <h3>${v.title}</h3>
      <p>${v.desc}</p>
    </div>`).join('');
}

/* ---------- مسیر زمانی ---------- */
function initTimeline() {
  const box = $('#timeline'); if (!box) return;
  box.innerHTML = KB.timeline.map((t, i) => `
    <div class="tl-item reveal" style="--d:${i * .07}s">
      <div class="tl-year">${t.year}</div>
      <h3>${t.title}</h3>
      <p>${t.desc}</p>
    </div>`).join('');
}

/* ---------- تیم ---------- */
function initTeam() {
  const g = $('#teamGrid'); if (!g) return;
  g.innerHTML = KB.team.map((m, i) => `
    <div class="team-card reveal" style="--d:${(i % 3) * .07}s">
      ${avatar(m.name, m.i, 84)}
      <b>${m.name}</b>
      <small>${m.role}</small>
    </div>`).join('');
}

initAboutVisual();
initValues();
initTimeline();
initTeam();
scanReveal();
