/* پرامون وندینگ — اسکریپت مشترک فروشگاه (دمو) */
(function(){
'use strict';

/* ---------- ابزار اعداد فارسی ---------- */
var FA = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
function faNum(n){ return String(n).replace(/\d/g, function(d){ return FA[+d]; }); }
function money(n){ return faNum(Number(n||0).toLocaleString('en-US').replace(/,/g,'٬')) + ' <span class="unit">تومان</span>'; }
window.PV_faNum = faNum; window.PV_money = money;

/* ---------- انبار سبد خرید (localStorage → cookie → حافظه) ---------- */
var MEM = {};
function readCookie(){
  try{ var m = document.cookie.match(/(?:^|;\s*)pv_cart=([^;]*)/); if(m) return JSON.parse(decodeURIComponent(m[1])||'{}'); }catch(e){}
  return null;
}
function load(){
  try{ var raw = localStorage.getItem('pv_cart'); if(raw) return JSON.parse(raw); }catch(e){}
  var c = readCookie(); if(c) return c;
  return MEM;
}
function save(c){
  var s = JSON.stringify(c);
  try{ localStorage.setItem('pv_cart', s); }catch(e){
    try{ document.cookie = 'pv_cart=' + encodeURIComponent(s) + ';path=/;max-age=604800'; }catch(e2){}
  }
  MEM = c;
}
var Cart = {
  items: function(){ var c = load(); var out=[]; for(var k in c){ out.push({id:k, qty:c[k]}); } return out; },
  qty: function(id){ var c = load(); return c[id]||0; },
  add: function(id, q){ if(!id) return; var c = load(); c[id]=(c[id]||0)+(q||1); save(c); syncHeader(); toast('محصول به سبد خرید اضافه شد'); },
  set: function(id, q){ var c = load(); if(q<=0){ delete c[id]; } else { c[id]=q; } save(c); syncHeader(); },
  remove: function(id){ var c = load(); delete c[id]; save(c); syncHeader(); },
  count: function(){ var c = load(), n=0; for(var k in c) n += c[k]; return n; },
  total: function(){ var c = load(), t=0; for(var k in c){ var p = (window.PRODUCTS||[]).find(function(x){return x.id===k;}); if(p && p.price) t += p.price*c[k]; } return t; },
  clear: function(){ save({}); syncHeader(); }
};
window.PV_cart = Cart;

/* ---------- هدر ---------- */
function syncHeader(){
  var n = Cart.count();
  document.querySelectorAll('[data-cart-count]').forEach(function(el){ el.textContent = faNum(n); });
  var t = document.querySelector('[data-cart-total]');
  if(t) t.innerHTML = money(Cart.total());
}
window.PV_syncHeader = syncHeader;

function productById(id){ return (window.PRODUCTS||[]).find(function(p){ return p.id===id; }); }
window.PV_productById = productById;

/* ---------- توست ---------- */
var toastTimer;
function toast(msg, ok){
  var t = document.querySelector('.toast');
  if(!t){ t = document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.textContent = msg; t.className = 'toast on' + (ok ? ' ok' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(function(){ t.className='toast'; }, 2600);
}
window.PV_toast = toast;

/* ---------- مودال ---------- */
window.PV_openModal = function(){ var m=document.getElementById('loginModal'); if(m) m.classList.add('on'); };
window.PV_closeModal = function(){ var m=document.getElementById('loginModal'); if(m) m.classList.remove('on'); };

/* ---------- شروع ---------- */
document.addEventListener('DOMContentLoaded', function(){
  syncHeader();

  /* منوی موبایل */
  var nt = document.querySelector('.nav-toggle');
  if(nt){ nt.addEventListener('click', function(){ document.querySelector('.main-nav').classList.toggle('open'); }); }

  /* دکمه‌های افزودن به سبد */
  document.querySelectorAll('[data-add]').forEach(function(b){
    b.addEventListener('click', function(){
      var id = b.getAttribute('data-add');
      var q = parseInt((document.querySelector('[data-qty-input]')||{}).value||'1',10);
      if(b.hasAttribute('data-single')) q = 1;
      if(!productById(id)) return;
      Cart.add(id, q||1);
      b.classList.add('added'); var old = b.textContent;
      b.textContent = '✓ اضافه شد';
      setTimeout(function(){ b.classList.remove('added'); b.textContent = old; }, 1600);
    });
  });

  /* ورود / ثبت‌نام (دمو) */
  document.querySelectorAll('[data-login]').forEach(function(b){ b.addEventListener('click', function(e){ e.preventDefault(); PV_openModal(); }); });
  var lm = document.getElementById('loginModal');
  if(lm){ lm.addEventListener('click', function(e){ if(e.target===lm) PV_closeModal(); }); }
  document.querySelectorAll('[data-modal-close]').forEach(function(b){ b.addEventListener('click', PV_closeModal); });
  var lform = document.getElementById('loginForm');
  if(lform){ lform.addEventListener('submit', function(e){ e.preventDefault(); PV_closeModal(); toast('در نسخه دمو، ورود غیرفعال است', true); }); }

  /* خبرنامه فوتر */
  var nl = document.getElementById('newsForm');
  if(nl){ nl.addEventListener('submit', function(e){ e.preventDefault(); nl.reset(); toast('ایمیل شما در خبرنامه ثبت شد', true); }); }

  /* فرم استعلام / تماس */
  document.querySelectorAll('form[data-demo-submit]').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var ok = f.querySelector('.notice-ok'), err = f.querySelector('.notice-err');
      var phone = (f.querySelector('[type="tel"]')||{}).value || '';
      if(ok){ ok.style.display='block'; err.style.display='none'; }
      toast('درخواست شما ثبت شد', true);
      f.reset();
      if(ok) ok.scrollIntoView({behavior:'smooth', block:'center'});
    });
  });

  /* اسلایدر خانه */
  var slides = document.querySelectorAll('.slide');
  if(slides.length){
    var cur = 0, dots = document.querySelectorAll('.hero-dots span');
    function go(i){ slides[cur].classList.remove('active'); if(dots[cur]) dots[cur].classList.remove('on'); cur=(i+slides.length)%slides.length; slides[cur].classList.add('active'); if(dots[cur]) dots[cur].classList.add('on'); }
    document.querySelectorAll('.hero-arrows button')[0].addEventListener('click', function(){ go(cur+1); });
    document.querySelectorAll('.hero-arrows button')[1].addEventListener('click', function(){ go(cur-1); });
    dots.forEach(function(d,i){ d.addEventListener('click', function(){ go(i); }); });
    setInterval(function(){ go(cur+1); }, 6000);
  }

  /* تب‌های صفحه محصول */
  document.querySelectorAll('.tab-btns button').forEach(function(b){
    b.addEventListener('click', function(){
      document.querySelectorAll('.tab-btns button').forEach(function(x){ x.classList.remove('on'); });
      document.querySelectorAll('.tab-pane').forEach(function(x){ x.classList.remove('on'); });
      b.classList.add('on');
      var p = document.getElementById(b.getAttribute('data-tab')); if(p) p.classList.add('on');
    });
  });

  /* گالری محصول */
  var main = document.querySelector('.gallery .main-img img');
  document.querySelectorAll('.thumbs img').forEach(function(t){
    t.addEventListener('click', function(){
      document.querySelectorAll('.thumbs img').forEach(function(x){ x.classList.remove('on'); });
      t.classList.add('on'); if(main) main.src = t.getAttribute('data-full') || t.src;
    });
  });

  /* فرم جستجو */
  var sf = document.querySelector('.search-box');
  if(sf){ sf.addEventListener('submit', function(e){
    var q = sf.querySelector('input').value.trim();
    if(!q){ e.preventDefault(); toast('عبارت جستجو را وارد کنید'); }
  }); }
});
})();
