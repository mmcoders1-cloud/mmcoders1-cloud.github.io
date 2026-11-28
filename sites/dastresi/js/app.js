const KEY = "portal-access-mm-v1";

const seed = {
  users: [
    { id: "u1", name: "کامران مرادی", username: "admin", password: "admin123", role: "admin", active: true, groupIds: ["g1"], avatar: "img/avatar-admin.webp" },
    { id: "u2", name: "سارا نوری", username: "sara", password: "sara123", role: "user", active: true, groupIds: ["g2"], avatar: "img/avatar-sara.webp" },
    { id: "u3", name: "رضا کیانی", username: "reza", password: "reza123", role: "user", active: true, groupIds: ["g3"], avatar: "img/avatar-reza.webp" }
  ],
  groups: [
    { id: "g1", name: "مدیران", desc: "دسترسی کامل سامانه" },
    { id: "g2", name: "بازاریابی", desc: "ابزارهای کمپین و محتوا" },
    { id: "g3", name: "پشتیبانی", desc: "سرویس‌های پاسخگویی" }
  ],
  links: [
    { id: "l1", title: "پنل حسابداری", desc: "گزارش مالی و فاکتورها", url: "https://example.com/finance", category: "مالی", groupIds: ["g1"] },
    { id: "l2", title: "CRM فروش", desc: "پیگیری سرنخ و قرارداد", url: "https://example.com/crm", category: "فروش", groupIds: ["g1", "g2"] },
    { id: "l3", title: "کاتالوگ برند", desc: "دارایی‌های بصری کمپین", url: "https://example.com/brand", category: "بازاریابی", groupIds: ["g2"] },
    { id: "l4", title: "تیکتینگ", desc: "صف درخواست مشتریان", url: "https://example.com/tickets", category: "پشتیبانی", groupIds: ["g1", "g3"] },
    { id: "l5", title: "پایگاه دانش", desc: "راهنماهای داخلی تیم", url: "https://example.com/kb", category: "پشتیبانی", groupIds: ["g3"] },
    { id: "l6", title: "تحلیل وب", desc: "داشبورد ترافیک سایت", url: "https://example.com/analytics", category: "بازاریابی", groupIds: ["g1", "g2"] }
  ]
};

function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(seed));
    return structuredClone(seed);
  }
  return JSON.parse(raw);
}

function save(db) { localStorage.setItem(KEY, JSON.stringify(db)); }

let db = load();
let session = JSON.parse(sessionStorage.getItem("portal-session") || "null");
let view = "links";
let filterCat = "همه";
let query = "";

const $ = (s) => document.querySelector(s);

function toast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function uid(p) { return p + Math.random().toString(36).slice(2, 8); }

function currentUser() {
  return db.users.find((u) => u.id === session?.id);
}

function allowedLinks(user) {
  if (user.role === "admin") return db.links;
  const set = new Set(user.groupIds);
  return db.links.filter((l) => l.groupIds.some((g) => set.has(g)));
}

function cats() {
  return ["همه", ...new Set(db.links.map((l) => l.category))];
}

function login() {
  const username = $("#username").value.trim();
  const password = $("#password").value;
  const user = db.users.find((u) => u.username === username && u.password === password);
  $("#login-err").textContent = "";
  if (!user) {
    $("#login-err").textContent = "نام کاربری یا رمز عبور نادرست است.";
    return;
  }
  if (!user.active) {
    $("#login-err").textContent = "حساب شما غیرفعال شده است.";
    return;
  }
  session = { id: user.id };
  sessionStorage.setItem("portal-session", JSON.stringify(session));
  resetUserView();
  render();
}

function resetUserView() {
  view = "links";
  filterCat = "همه";
  query = "";
}

function logout() {
  session = null;
  sessionStorage.removeItem("portal-session");
  resetUserView();
  const content = $("#content");
  if (content) content.innerHTML = "";
  render();
}

function setView(v) {
  if (!v) return;
  view = v;
  renderApp();
}

function render() {
  const user = currentUser();
  if (!user) {
    $("#screen-login").classList.remove("hidden");
    $("#screen-app").classList.add("hidden");
    return;
  }
  $("#screen-login").classList.add("hidden");
  $("#screen-app").classList.remove("hidden");
  renderApp();
}

function renderApp() {
  const user = currentUser();
  const admin = user.role === "admin";
  $("#who-name").textContent = user.name;
  $("#who-role").textContent = admin ? "مدیر سامانه" : "کاربر";
  $("#who-avatar").src = user.avatar || "img/avatar-admin.webp";

  $("#nav-admin").classList.toggle("hidden", !admin);
  if (!admin && view !== "links") view = "links";

  document.querySelectorAll(".nav-item").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === view);
  });

  const root = $("#content");
  if (view === "links") root.innerHTML = viewLinks(user);
  if (view === "dash") root.innerHTML = viewDash();
  if (view === "users") root.innerHTML = viewUsers();
  if (view === "groups") root.innerHTML = viewGroups();
  if (view === "mlinks") root.innerHTML = viewManageLinks();
  bindContent();
}

function viewLinks(user) {
  const list = allowedLinks(user).filter((l) => {
    const q = query.trim();
    const okQ = !q || (l.title + l.desc + l.category).includes(q);
    const okC = filterCat === "همه" || l.category === filterCat;
    return okQ && okC;
  });
  const chips = cats().map((c) => `<button class="chip ${c === filterCat ? "on" : ""}" data-cat="${c}">${c}</button>`).join("");
  const cards = list.length
    ? list.map((l) => `
      <article class="card">
        <div class="cat">${l.category}</div>
        <h3 class="serif">${l.title}</h3>
        <p>${l.desc}</p>
        <div class="foot">
          <a class="link-open" href="${l.url}" target="_blank" rel="noopener">گشودن لینک</a>
          <span style="font-size:11px;color:var(--muted)">${l.groupIds.map((id) => db.groups.find((g) => g.id === id)?.name).filter(Boolean).join(" · ")}</span>
        </div>
      </article>`).join("")
    : `<div class="empty" style="grid-column:1/-1"><img src="img/empty-state.webp" alt=""><div>لینکی مطابق فیلتر شما یافت نشد.</div></div>`;

  return `
    <div class="topbar">
      <div>
        <h1 class="serif">لینک‌های شما</h1>
        <p>فقط سرویس‌هایی که گروه شما به آن‌ها دسترسی دارد.</p>
      </div>
    </div>
    <div class="tools">
      <div class="search"><input id="q" placeholder="جستجو در عنوان و توضیح" value="${query}"></div>
      <div class="chips">${chips}</div>
    </div>
    <div class="grid">${cards}</div>`;
}

function viewDash() {
  return `
    <div class="topbar">
      <div>
        <h1 class="serif">داشبورد</h1>
        <p>نمای کلی فاز اول سامانه دسترسی.</p>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><span>کاربران</span><b>${db.users.length}</b></div>
      <div class="stat"><span>گروه‌ها</span><b>${db.groups.length}</b></div>
      <div class="stat"><span>لینک‌ها</span><b>${db.links.length}</b></div>
    </div>
    <div class="card">
      <div class="cat">وضعیت</div>
      <h3 class="serif">فاز اول عملیاتی است</h3>
      <p>مدیریت کاربر، گروه و لینک روی مرورگر ذخیره می‌شود. در نسخه نهایی همین معماری روی ASP.NET Core ۸، Angular و SQL Server پیاده می‌شود.</p>
    </div>`;
}

function viewUsers() {
  const rows = db.users.map((u) => `
    <tr>
      <td style="display:flex;gap:10px;align-items:center"><img class="avatar" src="${u.avatar || "img/avatar-admin.webp"}" alt=""><div>${u.name}<br><small style="color:var(--muted)">${u.username}</small></div></td>
      <td>${u.role === "admin" ? "مدیر" : "کاربر"}</td>
      <td>${u.groupIds.map((id) => db.groups.find((g) => g.id === id)?.name).filter(Boolean).join("، ") || "—"}</td>
      <td><span class="pill ${u.active ? "" : "off"}">${u.active ? "فعال" : "غیرفعال"}</span></td>
      <td class="row-actions">
        <button class="btn ghost" data-edit-user="${u.id}">ویرایش</button>
        <button class="btn ghost" data-toggle-user="${u.id}">${u.active ? "غیرفعال" : "فعال"}</button>
        <button class="btn ghost" data-del-user="${u.id}">حذف</button>
      </td>
    </tr>`).join("");
  return `
    <div class="topbar">
      <div><h1 class="serif">کاربران</h1><p>ایجاد، ویرایش، حذف و تغییر وضعیت.</p></div>
      <button class="btn" id="add-user">کاربر جدید</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>نام</th><th>نقش</th><th>گروه‌ها</th><th>وضعیت</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
}

function viewGroups() {
  const rows = db.groups.map((g) => `
    <tr>
      <td>${g.name}</td>
      <td>${g.desc}</td>
      <td>${db.users.filter((u) => u.groupIds.includes(g.id)).length} نفر</td>
      <td class="row-actions">
        <button class="btn ghost" data-edit-group="${g.id}">ویرایش</button>
        <button class="btn ghost" data-del-group="${g.id}">حذف</button>
      </td>
    </tr>`).join("");
  return `
    <div class="topbar">
      <div><h1 class="serif">گروه‌های دسترسی</h1><p>هر کاربر می‌تواند عضو چند گروه باشد.</p></div>
      <button class="btn" id="add-group">گروه جدید</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>نام</th><th>توضیح</th><th>اعضا</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
}

function viewManageLinks() {
  const rows = db.links.map((l) => `
    <tr>
      <td>${l.title}</td>
      <td>${l.category}</td>
      <td>${l.groupIds.map((id) => db.groups.find((g) => g.id === id)?.name).filter(Boolean).join("، ")}</td>
      <td class="row-actions">
        <button class="btn ghost" data-edit-link="${l.id}">ویرایش</button>
        <button class="btn ghost" data-del-link="${l.id}">حذف</button>
      </td>
    </tr>`).join("");
  return `
    <div class="topbar">
      <div><h1 class="serif">مدیریت لینک‌ها</h1><p>عنوان، توضیح، آدرس، دسته و گروه‌های مجاز.</p></div>
      <button class="btn" id="add-link">لینک جدید</button>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>عنوان</th><th>دسته</th><th>دسترسی</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>`;
}

function bindContent() {
  $("#q")?.addEventListener("input", (e) => {
    query = e.target.value;
    const user = currentUser();
    const list = allowedLinks(user).filter((l) => {
      const q = query.trim();
      const okQ = !q || (l.title + l.desc + l.category).includes(q);
      const okC = filterCat === "همه" || l.category === filterCat;
      return okQ && okC;
    });
    const grid = document.querySelector(".grid");
    if (!grid) return;
    grid.innerHTML = list.length
      ? list.map((l) => `
      <article class="card">
        <div class="cat">${l.category}</div>
        <h3 class="serif">${l.title}</h3>
        <p>${l.desc}</p>
        <div class="foot">
          <a class="link-open" href="${l.url}" target="_blank" rel="noopener">گشودن لینک</a>
          <span style="font-size:11px;color:var(--muted)">${l.groupIds.map((id) => db.groups.find((g) => g.id === id)?.name).filter(Boolean).join(" · ")}</span>
        </div>
      </article>`).join("")
      : `<div class="empty" style="grid-column:1/-1"><img src="img/empty-state.webp" alt=""><div>لینکی مطابق فیلتر شما یافت نشد.</div></div>`;
  });
  document.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => { filterCat = b.dataset.cat; renderApp(); }));
  $("#add-user")?.addEventListener("click", () => openUser());
  $("#add-group")?.addEventListener("click", () => openGroup());
  $("#add-link")?.addEventListener("click", () => openLink());
  document.querySelectorAll("[data-edit-user]").forEach((b) => b.addEventListener("click", () => openUser(b.dataset.editUser)));
  document.querySelectorAll("[data-toggle-user]").forEach((b) => b.addEventListener("click", () => {
    const u = db.users.find((x) => x.id === b.dataset.toggleUser);
    if (u.id === session.id) return toast("نمی‌توانید حساب جاری را غیرفعال کنید.");
    u.active = !u.active; save(db); toast("وضعیت کاربر به‌روز شد."); renderApp();
  }));
  document.querySelectorAll("[data-del-user]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.delUser === session.id) return toast("حذف حساب جاری ممکن نیست.");
    db.users = db.users.filter((x) => x.id !== b.dataset.delUser); save(db); toast("کاربر حذف شد."); renderApp();
  }));
  document.querySelectorAll("[data-edit-group]").forEach((b) => b.addEventListener("click", () => openGroup(b.dataset.editGroup)));
  document.querySelectorAll("[data-del-group]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.delGroup;
    db.groups = db.groups.filter((g) => g.id !== id);
    db.users.forEach((u) => { u.groupIds = u.groupIds.filter((x) => x !== id); });
    db.links.forEach((l) => { l.groupIds = l.groupIds.filter((x) => x !== id); });
    save(db); toast("گروه حذف شد."); renderApp();
  }));
  document.querySelectorAll("[data-edit-link]").forEach((b) => b.addEventListener("click", () => openLink(b.dataset.editLink)));
  document.querySelectorAll("[data-del-link]").forEach((b) => b.addEventListener("click", () => {
    db.links = db.links.filter((x) => x.id !== b.dataset.delLink); save(db); toast("لینک حذف شد."); renderApp();
  }));
}

function modal(html) {
  closeModal();
  const bg = document.createElement("div");
  bg.className = "modal-bg";
  bg.id = "modal";
  bg.innerHTML = `<div class="modal">${html}</div>`;
  bg.addEventListener("click", (e) => { if (e.target === bg) closeModal(); });
  document.body.appendChild(bg);
}

function closeModal() { document.getElementById("modal")?.remove(); }

function checks(name, selected) {
  return db.groups.map((g) => `
    <label class="check"><input type="checkbox" name="${name}" value="${g.id}" ${selected.includes(g.id) ? "checked" : ""}>${g.name}</label>`).join("");
}

function picked(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map((i) => i.value);
}

function openUser(id) {
  const u = db.users.find((x) => x.id === id) || { name: "", username: "", password: "", role: "user", active: true, groupIds: [], avatar: "img/avatar-admin.webp" };
  modal(`
    <h2 class="serif">${id ? "ویرایش کاربر" : "کاربر جدید"}</h2>
    <div class="field"><label>نام</label><input id="f-name" value="${u.name}"></div>
    <div class="field"><label>نام کاربری</label><input id="f-user" value="${u.username}"></div>
    <div class="field"><label>رمز عبور ${id ? "(خالی = بدون تغییر / مدیر می‌تواند عوض کند)" : ""}</label><input id="f-pass" type="password"></div>
    <div class="field"><label>نقش</label>
      <select id="f-role"><option value="user" ${u.role === "user" ? "selected" : ""}>کاربر</option><option value="admin" ${u.role === "admin" ? "selected" : ""}>مدیر</option></select>
    </div>
    <div class="field"><label>گروه‌ها</label><div class="check-list">${checks("ug", u.groupIds)}</div></div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn ghost" id="m-cancel">انصراف</button>
      <button class="btn" id="m-save">ذخیره</button>
    </div>`);
  $("#m-cancel").onclick = closeModal;
  $("#m-save").onclick = () => {
    const name = $("#f-name").value.trim();
    const username = $("#f-user").value.trim();
    if (!name || !username) return toast("نام و نام کاربری لازم است.");
    if (db.users.some((x) => x.username === username && x.id !== id)) return toast("این نام کاربری تکراری است.");
    if (id) {
      Object.assign(u, { name, username, role: $("#f-role").value, groupIds: picked("ug") });
      if ($("#f-pass").value) u.password = $("#f-pass").value;
    } else {
      if (!$("#f-pass").value) return toast("رمز عبور لازم است.");
      db.users.push({ id: uid("u"), name, username, password: $("#f-pass").value, role: $("#f-role").value, active: true, groupIds: picked("ug"), avatar: "img/avatar-sara.webp" });
    }
    save(db); closeModal(); toast("ذخیره شد."); renderApp();
  };
}

function openGroup(id) {
  const g = db.groups.find((x) => x.id === id) || { name: "", desc: "" };
  modal(`
    <h2 class="serif">${id ? "ویرایش گروه" : "گروه جدید"}</h2>
    <div class="field"><label>نام گروه</label><input id="f-name" value="${g.name}"></div>
    <div class="field"><label>توضیح</label><textarea id="f-desc">${g.desc}</textarea></div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn ghost" id="m-cancel">انصراف</button>
      <button class="btn" id="m-save">ذخیره</button>
    </div>`);
  $("#m-cancel").onclick = closeModal;
  $("#m-save").onclick = () => {
    const name = $("#f-name").value.trim();
    const desc = $("#f-desc").value.trim();
    if (!name) return toast("نام گروه لازم است.");
    if (id) Object.assign(g, { name, desc });
    else db.groups.push({ id: uid("g"), name, desc });
    save(db); closeModal(); toast("ذخیره شد."); renderApp();
  };
}

function openLink(id) {
  const l = db.links.find((x) => x.id === id) || { title: "", desc: "", url: "https://", category: "", groupIds: [] };
  modal(`
    <h2 class="serif">${id ? "ویرایش لینک" : "لینک جدید"}</h2>
    <div class="field"><label>عنوان</label><input id="f-title" value="${l.title}"></div>
    <div class="field"><label>توضیح</label><textarea id="f-desc">${l.desc}</textarea></div>
    <div class="field"><label>آدرس</label><input id="f-url" value="${l.url}"></div>
    <div class="field"><label>دسته‌بندی</label><input id="f-cat" value="${l.category}"></div>
    <div class="field"><label>دسترسی گروه‌ها</label><div class="check-list">${checks("lg", l.groupIds)}</div></div>
    <div style="display:flex;gap:8px;justify-content:flex-end">
      <button class="btn ghost" id="m-cancel">انصراف</button>
      <button class="btn" id="m-save">ذخیره</button>
    </div>`);
  $("#m-cancel").onclick = closeModal;
  $("#m-save").onclick = () => {
    const title = $("#f-title").value.trim();
    const url = $("#f-url").value.trim();
    if (!title || !url) return toast("عنوان و آدرس لازم است.");
    const rec = { title, desc: $("#f-desc").value.trim(), url, category: $("#f-cat").value.trim() || "عمومی", groupIds: picked("lg") };
    if (id) Object.assign(l, rec);
    else db.links.push({ id: uid("l"), ...rec });
    save(db); closeModal(); toast("ذخیره شد."); renderApp();
  };
}

document.addEventListener("DOMContentLoaded", () => {
  $("#login-form").addEventListener("submit", (e) => { e.preventDefault(); login(); });
  $("#logout").addEventListener("click", logout);
  document.querySelectorAll(".nav-item[data-view]").forEach((b) => {
    b.addEventListener("click", () => setView(b.dataset.view));
  });
  render();
});
