/* اسکریپت اصلی دمو پارسا — سبد خرید با localStorage، رندر داده‌ها، منو، لایت‌باکس */
(function(){
'use strict';

/* ---------- سبد خرید ---------- */
const CART_KEY = 'parsa_cart_demo';
function getCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY))||[]; }catch(e){ return []; } }
function setCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateCartBadge(); }
function cartCount(){ return getCart().reduce((s,i)=>s+i.qty,0); }
function cartTotal(){ return getCart().reduce((s,i)=>{ const p=productById(i.id); return s+(p?p.price*i.qty:0); },0); }
function addToCart(id, qty){
  const c=getCart(); const it=c.find(i=>i.id===id);
  if(it) it.qty+=qty; else c.push({id,qty});
  setCart(c); toast('به سبد خرید اضافه شد ✓');
}
function updateCartBadge(){
  document.querySelectorAll('.cart-count').forEach(el=>{
    const n=cartCount(); el.textContent=toFa(n); el.style.display=n?'flex':'none';
  });
}
function toast(msg){
  let t=document.querySelector('.toast');
  if(!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.innerHTML=msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),2600);
}

/* ---------- سربرگ و فوتر مشترک ---------- */
const portalSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
const cartSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.6"/><circle cx="19" cy="21" r="1.6"/><path d="M2.5 3h2l2.6 12.5a2 2 0 0 0 2 1.5h9.4a2 2 0 0 0 2-1.6L22 7H6"/></svg>';
const burgerSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

function buildHeader(){
  const here=location.pathname.split('/').pop()||'index.html';
  const nav=NAV.map(n=>`<a href="${n.href}" class="${here===n.href?'active':''}">${n.label}</a>`).join('');
  const el=document.getElementById('site-header');
  if(!el) return;
  el.innerHTML=`
  <div class="topbar"><div class="container">
    <span class="dot"></span>
    <span class="msg">ثبت‌نام ترم زمستان آغاز شد — کتاب‌های ترم در فروشگاه موجود است و تحویل همه خریدها حضوری در آموزشگاه انجام می‌شود.</span>
    <a href="news.html">اطلاعیه‌ها</a>
  </div></div>
  <header class="site-header"><div class="container header-row">
    <a class="brand" href="index.html" aria-label="آموزشگاه پارسا">
      <img src="assets/img/logo.png" alt="لوگوی آموزشگاه پارسا" width="46" height="46">
      <span class="name">پارسا<small>آموزشگاه زبان کودکان و نوجوانان</small></span>
    </a>
    <nav class="main-nav" id="main-nav">${nav}</nav>
    <div class="header-cta">
      <a href="cart.html" class="cart-btn" aria-label="سبد خرید">
        ${cartSvg}<span class="cart-count">۰</span>
      </a>
      <a href="portal.html" class="btn-portal">${portalSvg} ورود به پورتال</a>
      <button class="menu-toggle" id="menu-toggle" aria-label="باز کردن منو">${burgerSvg}</button>
    </div>
  </div></header>`;
  const tg=document.getElementById('menu-toggle');
  if(tg) tg.addEventListener('click',()=>document.getElementById('main-nav').classList.toggle('open'));
}

function buildFooter(){
  const el=document.getElementById('site-footer');
  if(!el) return;
  el.innerHTML=`
  <div class="footer-top container">
    <div class="about">
      <div class="fbrand"><img src="assets/img/logo.png" alt="لوگوی پارسا"><b>آموزشگاه زبان پارسا</b></div>
      <p>آموزش زبان برای کودکان و نوجوانان با کلاس‌های کوچک، بازی‌محور و گزارش ماهانه برای والدین. همه خریدهای فروشگاه به‌صورت حضوری در آموزشگاه تحویل داده می‌شود.</p>
    </div>
    <div>
      <h4>دسترسی سریع</h4>
      <ul>
        <li><a href="shop.html">فروشگاه کتاب و محصولات</a></li>
        <li><a href="courses.html">دوره‌های آموزشی</a></li>
        <li><a href="achievements.html">دستاوردهای زبان‌آموزان</a></li>
        <li><a href="gallery.html">گالری تصاویر</a></li>
        <li><a href="portal.html">ورود به پورتال والدین</a></li>
      </ul>
    </div>
    <div>
      <h4>اطلاعیه‌ها</h4>
      <ul>
        <li><a href="news.html">اخبار و اطلاعیه‌ها</a></li>
        <li><a href="articles.html">مقالات آموزشی والدین</a></li>
        <li><a href="about.html">معرفی آموزشگاه</a></li>
        <li><a href="about.html#method">شیوه آموزشی</a></li>
      </ul>
    </div>
    <div>
      <h4>تماس با آموزشگاه</h4>
      <ul>
        <li>تلفن: <span class="en">${SITE.phone}</span></li>
        <li>همراه آموزشگاه: <span class="en">${SITE.mobile}</span></li>
        <li>${SITE.address}</li>
        <li>ساعت کاری: ${SITE.hours}</li>
      </ul>
    </div>
  </div>
  <div class="footer-bottom container">
    <span>© ۱۴۰۵ آموزشگاه زبان پارسا — تمامی حقوق محفوظ است.</span>
    <span class="demo-note">این صفحه یک پیش‌نمایش دمو برای پروژه طراحی سایت است.</span>
  </div>`;
}

/* ---------- رندر کارت محصول ---------- */
function productCard(p, feature){
  return `
  <a class="show-card ${feature?'feature':''}" href="product.html?id=${p.id}">
    <div class="ph"><img src="assets/img/${p.img}" alt="${p.name}" loading="lazy"></div>
    <div class="info">
      <span class="tag">${p.tag}</span>
      <h3>${p.name}</h3>
      <div class="price">${priceFa(p.price)} <small>تومان</small></div>
      <span class="go">مشاهده و خرید</span>
    </div>
  </a>`;
}
function shopCard(p){
  return `
  <a class="card" href="product.html?id=${p.id}">
    <div class="ph"><img src="assets/img/${p.img}" alt="${p.name}" loading="lazy"></div>
    <div class="body">
      <div class="meta"><span>${p.cat}</span></div>
      <h3>${p.name}</h3>
      <div class="foot"><span class="price">${priceFa(p.price)} تومان</span><span class="more-link">جزئیات ←</span></div>
    </div>
  </a>`;
}

/* ---------- لایت‌باکس ویدئو ---------- */
function openVideo(id){
  const v=ACHIEVEMENTS.find(x=>x.id===id); if(!v) return;
  let lb=document.getElementById('lightbox');
  if(!lb){
    lb=document.createElement('div'); lb.className='lightbox'; lb.id='lightbox';
    lb.innerHTML=`<button class="close" aria-label="بستن">×</button><div class="box">
      <video controls playsinline preload="metadata"></video>
      <div class="cap"><span class="cap-txt"></span><span class="cap-study"></span></div>
    </div>`;
    document.body.appendChild(lb);
    lb.querySelector('.close').addEventListener('click',closeLB);
    lb.addEventListener('click',e=>{ if(e.target===lb) closeLB(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeLB(); });
  }
  const vid=lb.querySelector('video');
  vid.src=`assets/video/${v.video}`; vid.poster=`assets/img/${v.poster}`;
  lb.querySelector('.cap-txt').textContent=v.title;
  lb.querySelector('.cap-study').textContent=`مدت آموزش تا این ویدئو: ${v.study}`;
  lb.classList.add('open'); document.body.style.overflow='hidden';
  vid.play().catch(()=>{});
}
function closeLB(){
  const lb=document.getElementById('lightbox'); if(!lb) return;
  lb.classList.remove('open'); lb.querySelectorAll('video').forEach(v=>v.pause());
  document.body.style.overflow='';
}

/* ---------- لایت‌باکس گالری ---------- */
let galIdx=0, galList=[];
function openGallery(list, idx){
  galList=list; galIdx=idx; renderGal();
  let lb=document.getElementById('galbox');
  if(!lb){
    lb=document.createElement('div'); lb.className='lightbox'; lb.id='galbox';
    lb.innerHTML=`<button class="close" aria-label="بستن">×</button>
      <div class="box galview"><img src="" alt="تصویر گالری">
      <div class="navbtns"><button id="gal-prev">تصویر بعدی</button><span class="gal-count" style="color:#ccc;align-self:center"></span><button id="gal-next">تصویر قبلی</button></div></div>`;
    document.body.appendChild(lb);
    lb.querySelector('.close').addEventListener('click',closeGal);
    lb.addEventListener('click',e=>{ if(e.target===lb) closeGal(); });
    document.getElementById('gal-prev').addEventListener('click',()=>{galIdx=(galIdx+1)%galList.length;renderGal();});
    document.getElementById('gal-next').addEventListener('click',()=>{galIdx=(galIdx-1+galList.length)%galList.length;renderGal();});
    document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeGal(); });
  }
  lb.classList.add('open'); document.body.style.overflow='hidden';
}
function renderGal(){
  const lb=document.getElementById('galbox'); const it=galList[galIdx];
  lb.querySelector('img').src=`assets/img/${it.img}`; lb.querySelector('img').alt=it.cap;
  lb.querySelector('.gal-count').textContent=`${toFa(galIdx+1)} از ${toFa(galList.length)}`;
}
function closeGal(){
  const lb=document.getElementById('galbox'); if(!lb) return;
  lb.classList.remove('open'); document.body.style.overflow='';
}

/* ---------- راه‌اندازی صفحه ---------- */
document.addEventListener('DOMContentLoaded',()=>{
  buildHeader(); buildFooter(); updateCartBadge();
  const fn=window.pageInit; if(typeof fn==='function') fn();
});
window.Parsa={addToCart,getCart,setCart,cartTotal,cartCount,openVideo,openGallery,toast};
window.productCard=productCard; window.shopCard=shopCard;
})();
