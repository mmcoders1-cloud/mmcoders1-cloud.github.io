(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function param(name) {
    return new URLSearchParams(window.location.search).get(name) || "";
  }

  function setMetaDescription(text) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta && text) meta.setAttribute("content", text);
  }

  const blogList = document.querySelector("[data-blog-list]");
  if (blogList) {
    const posts = window.RAHYAR_POSTS || {};
    blogList.innerHTML = Object.entries(posts)
      .map(
        ([slug, post]) => `
                <article class="blog-item">
                    <a class="blog-thumb" href="post.html?slug=${encodeURIComponent(slug)}">
                        <img src="${escapeHtml(post.image)}" alt="" width="800" height="550" loading="lazy">
                    </a>
                    <div>
                        <div class="blog-date">${escapeHtml(post.date)}</div>
                        <h2><a href="post.html?slug=${encodeURIComponent(slug)}">${escapeHtml(post.title)}</a></h2>
                        <p>${escapeHtml(post.excerpt)}</p>
                        <a href="post.html?slug=${encodeURIComponent(slug)}" class="text-link">ادامه مطلب</a>
                    </div>
                </article>`
      )
      .join("");
  }

  const jobsList = document.querySelector("[data-jobs-list]");
  if (jobsList) {
    const jobs = window.RAHYAR_JOBS || {};
    const countEl = document.getElementById("jobs-count");
    const entries = Object.entries(jobs);
    if (countEl) countEl.textContent = `${entries.length.toLocaleString("fa-IR")} موقعیت شغلی`;
    jobsList.innerHTML = entries
      .map(
        ([id, job]) => `
                    <a
                        class="job-row"
                        href="job.html?id=${encodeURIComponent(id)}"
                        data-state="${escapeHtml(job.state)}"
                        data-skill="${escapeHtml(job.skill)}"
                    >
                        <div style="display:flex; flex-wrap:wrap; gap:0.5rem; align-items:center;">
                            <h3>${escapeHtml(job.title)}</h3>
                            <span class="job-tag">${escapeHtml(job.tag)}</span>
                        </div>
                        <div class="job-meta">
                            <span>${escapeHtml(job.city)} · ${escapeHtml(job.state)}</span>
                            <span>${escapeHtml(job.skill)}</span>
                            <span>${escapeHtml(job.salary)}</span>
                        </div>
                    </a>`
      )
      .join("");
  }

  const postRoot = document.querySelector("[data-post-root]");
  if (postRoot) {
    const posts = window.RAHYAR_POSTS || {};
    const slug = param("slug");
    const post = posts[slug];
    if (!post) {
      window.location.replace("blog.html");
      return;
    }

    document.title = post.title + " — رهیار";
    setMetaDescription(post.excerpt);

    const slugs = Object.keys(posts);
    const idx = slugs.indexOf(slug);
    const prev = idx > 0 ? slugs[idx - 1] : null;
    const next = idx >= 0 && idx < slugs.length - 1 ? slugs[idx + 1] : null;

    const relatedLinks = [
      prev
        ? `<a href="post.html?slug=${encodeURIComponent(prev)}">← ${escapeHtml(posts[prev].title)}</a>`
        : "",
      prev && next ? " · " : "",
      next
        ? `<a href="post.html?slug=${encodeURIComponent(next)}">${escapeHtml(posts[next].title)} →</a>`
        : "",
    ].join("");

    postRoot.innerHTML = `
<section class="page-hero">
    <div class="container" data-reveal>
        <span class="eyebrow">${escapeHtml(post.date)}</span>
        <h1>${escapeHtml(post.title)}</h1>
        <p>${escapeHtml(post.excerpt)}</p>
    </div>
</section>

<section class="section">
    <div class="container" style="max-width: 760px;">
        <div class="split-visual revealed" style="aspect-ratio: 16 / 9; margin-bottom: 2rem;" data-reveal>
            <img src="${escapeHtml(post.image)}" alt="" width="1200" height="675">
        </div>
        <article data-reveal>
            ${post.body
              .map(
                (para) =>
                  `<p class="section-lead" style="margin-bottom: 1.25rem; max-width: none;">${escapeHtml(para)}</p>`
              )
              .join("")}
            <div class="cta-group" style="margin-top: 2rem;">
                <a href="assessment.html" class="btn btn-primary">ارزیابی رایگان شرایط</a>
                <a href="consultation.html" class="btn btn-outline">رزرو مشاوره</a>
            </div>
        </article>

        <div class="download-row" style="margin-top: 3rem;" data-reveal>
            <div>
                <h3>مقالات مرتبط</h3>
                <p>${relatedLinks}</p>
            </div>
            <a href="blog.html" class="btn btn-outline btn-sm">بازگشت به وبلاگ</a>
        </div>
    </div>
</section>`;
  }

  const jobRoot = document.querySelector("[data-job-root]");
  if (jobRoot) {
    const jobs = window.RAHYAR_JOBS || {};
    const id = param("id");
    const job = jobs[id];
    if (!job) {
      window.location.replace("jobs.html");
      return;
    }

    document.title = job.title + " — رهیار";
    setMetaDescription(job.summary);

    jobRoot.innerHTML = `
<section class="page-hero">
    <div class="container" data-reveal>
        <span class="eyebrow">${escapeHtml(job.city)} · ${escapeHtml(job.state)}</span>
        <h1>${escapeHtml(job.title)}</h1>
        <p>${escapeHtml(job.summary)}</p>
    </div>
</section>

<section class="section">
    <div class="container" style="max-width: 760px;" data-reveal>
        <div class="pathway">
            <div class="pathway-item">
                <span class="pathway-num">حوزه</span>
                <div>
                    <h3>${escapeHtml(job.tag)} · ${escapeHtml(job.skill)}</h3>
                    <p>بازه حقوق تقریبی: ${escapeHtml(job.salary)}</p>
                </div>
            </div>
            <div class="pathway-item">
                <span class="pathway-num">شرایط</span>
                <div>
                    <h3>آنچه معمولاً انتظار می‌رود</h3>
                    <div class="dest-list" style="margin-top: 0.75rem;">
                        ${job.requirements.map((req) => `<span>${escapeHtml(req)}</span>`).join("")}
                    </div>
                </div>
            </div>
        </div>

        <div class="cta-group" style="margin-top: 2.5rem;">
            <a href="consultation.html" class="btn btn-primary">مشاوره درباره این مسیر</a>
            <a href="assessment.html" class="btn btn-outline">ارزیابی شرایط من</a>
            <a href="jobs.html" class="btn btn-outline">بازگشت به مشاغل</a>
        </div>
    </div>
</section>`;
  }

  const watchRoot = document.querySelector("[data-watch-root]");
  if (watchRoot) {
    const stories = window.RAHYAR_STORIES || {};
    const id = param("v");
    const story = stories[id];
    if (!story) {
      window.location.replace("testimonials.html");
      return;
    }

    document.title = story.title + " — رهیار";
    setMetaDescription(story.quote);

    watchRoot.innerHTML = `
<section class="page-hero">
    <div class="container" data-reveal>
        <span class="eyebrow">داستان موکل · ${escapeHtml(story.duration)}</span>
        <h1>${escapeHtml(story.title)}</h1>
        <p>${escapeHtml(story.quote)}</p>
    </div>
</section>

<section class="section">
    <div class="container" style="max-width: 720px;" data-reveal>
        <div class="video-placeholder" style="margin-bottom: 2rem; pointer-events: none;">
            <span>خلاصه داستان · ${escapeHtml(story.duration)}</span>
        </div>
        <p class="section-lead" style="max-width: none; margin-bottom: 1.5rem;">${escapeHtml(story.body)}</p>
        <div class="cta-group">
            <a href="assessment.html" class="btn btn-primary">شروع ارزیابی مشابه</a>
            <a href="testimonials.html" class="btn btn-outline">بازگشت به نظرات</a>
        </div>
    </div>
</section>`;
  }
})();
