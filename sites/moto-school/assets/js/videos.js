/* ============================================================
   ایمن‌ران — صفحه گالری فیلم هنرجویان (فیلتر، جستجو، لایک)
   ============================================================ */

(function () {
  'use strict';

  const grid = document.getElementById('videosGrid');
  if (!grid) return;

  const filterBtns = document.querySelectorAll('.filters .chip');
  const searchInput = document.getElementById('videoSearch');
  const emptyBox = document.getElementById('videosEmpty');
  const countNote = document.getElementById('videosCount');
  let activeLevel = 'all';

  function likesOf(id) {
    const l = lsGet(LS.likes, {});
    return l[id] ? 1 : 0;
  }
  function baseLikes(id) {
    const seeds = { slalom: 47, braking: 39, hillstart: 31, balance: 28 };
    return seeds[id] || 0;
  }

  function cardHTML(v) {
    const liked = likesOf(v.id) > 0;
    return (
      '<article class="video-card" data-level="' + v.level + '" data-search="' + (v.title + ' ' + v.student + ' ' + v.desc).replace(/"/g, '') + '">' +
      '<div class="v-thumb" data-video="' + v.id + '" role="button" aria-label="پخش ویدیو ' + v.title + '" tabindex="0">' +
      '<img src="' + v.poster + '" alt="ویدیو تمرین ' + v.title + ' — ' + v.student + '" loading="lazy">' +
      '<div class="v-play"><span>' + ICON.play + '</span></div>' +
      '<span class="v-dur">' + v.duration + '</span>' +
      '</div>' +
      '<div class="v-body">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px">' +
      '<h3 class="v-title">' + v.title + '</h3>' +
      '<span class="course-level ' + v.levelClass + '" style="flex:none">' + v.level + '</span>' +
      '</div>' +
      '<p class="v-desc">' + v.desc + '</p>' +
      '<div class="v-foot">' +
      '<span class="v-student">' + ICON.user + v.student + '</span>' +
      '<span class="v-actions">' +
      '<span style="display:inline-flex;align-items:center;gap:6px">' + ICON.eye + faNum(viewsOf(v.id)) + '</span>' +
      '<button class="v-like' + (liked ? ' liked' : '') + '" data-like="' + v.id + '" aria-label="پسندیدن">' + ICON.like + '<span>' + faNum(baseLikes(v.id) + likesOf(v.id)) + '</span></button>' +
      '<span>' + faDigit(v.date) + '</span>' +
      '</span></div></div></article>'
    );
  }

  function render() {
    const q = (searchInput.value || '').trim();
    const list = VIDEOS.filter(v => {
      const levelOK = activeLevel === 'all' || v.level === activeLevel;
      const hay = (v.title + ' ' + v.student + ' ' + v.desc).toLowerCase();
      const qOK = !q || hay.includes(q.toLowerCase());
      return levelOK && qOK;
    });
    grid.innerHTML = list.map(cardHTML).join('');
    emptyBox.style.display = list.length ? 'none' : 'block';
    grid.style.display = list.length ? '' : 'none';
    countNote.innerHTML = ICON.video + ' ' + faDigit(list.length) + ' فیلم تمرینی از هنرجویان دوره‌های اخیر';
    Array.from(grid.children).forEach((c, i) => {
      c.style.opacity = '0';
      c.style.transform = 'translateY(18px)';
      c.style.transition = 'opacity .5s cubic-bezier(.16,1,.3,1) ' + (i * .07) + 's, transform .5s cubic-bezier(.16,1,.3,1) ' + (i * .07) + 's';
      requestAnimationFrame(() => requestAnimationFrame(() => { c.style.opacity = '1'; c.style.transform = 'none'; }));
    });
  }

  window.refreshLikeButtons = function () {
    document.querySelectorAll('[data-like]').forEach(btn => {
      const id = btn.dataset.like;
      btn.classList.toggle('liked', likesOf(id) > 0);
      btn.querySelector('span').textContent = faNum(baseLikes(id) + likesOf(id));
    });
  };

  filterBtns.forEach(b => b.addEventListener('click', () => {
    filterBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    activeLevel = b.dataset.level;
    render();
  }));

  let deb;
  searchInput.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(render, 160); });

  grid.addEventListener('click', e => {
    const like = e.target.closest('[data-like]');
    if (!like) return;
    e.stopPropagation();
    const id = like.dataset.like;
    const l = lsGet(LS.likes, {});
    l[id] = l[id] ? 0 : 1;
    lsSet(LS.likes, l);
    refreshLikeButtons();
  });

  render();
})();
