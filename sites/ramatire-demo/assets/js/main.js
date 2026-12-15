/* =====================================================
   رام‌تایر — منطق مشتری دمو (سبد خرید، اسلایدر، فرم‌ها)
   ===================================================== */

/* ---------- Cart (localStorage) ---------- */
const RT_CART_KEY = 'rt_cart_v1';
function rtGetCart(){
  try { return JSON.parse(localStorage.getItem(RT_CART_KEY)) || []; } catch(e){ return []; }
}
function rtSaveCart(items){
  localStorage.setItem(RT_CART_KEY, JSON.stringify(items));
  rtUpdateCartBadge();
}
function rtAddToCart(id, year, qty){
  qty = qty || 1; year = year || 1404;
  const items = rtGetCart();
  const row = items.find(r => r.id===Number(id) && r.year===Number(year));
  if(row){ row.qty += qty; } else { items.push({ id:Number(id), year:Number(year), qty:qty }); }
  rtSaveCart(items);
}
function rtCartCount(){
  return rtGetCart().reduce((s,r)=>s+r.qty,0);
}
function rtCartSubtotal(){
  return rtGetCart().reduce((s,r)=>{
    const p = getProduct(r.id);
    return p ? s + priceFor(p, r.year)*r.qty : s;
  },0);
}
function rtUpdateCartBadge(){
  const el = document.getElementById('cartCount');
  if(el){ el.textContent = faNum(rtCartCount()); el.style.display = rtCartCount()? 'flex':'none'; }
}

/* ---------- Toast ---------- */
let _toastTimer = null;
function rtToast(msg, cls){
  let el = document.getElementById('rtToast');
  if(!el){
    el = document.createElement('div');
    el.id = 'rtToast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.className = 'toast ' + (cls||'');
  el.textContent = msg;
  void el.offsetWidth;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(()=>el.classList.remove('show'), 3200);
}

/* ---------- Global "add to cart" buttons ---------- */
document.addEventListener('click', function(e){
  const btn = e.target.closest('[data-add]');
  if(btn){
    const id = Number(btn.getAttribute('data-add'));
    const p = getProduct(id);
    if(!p || p.stock<=0){ rtToast('این کالا در حال حاضر ناموجود است'); return; }
    rtAddToCart(id, 1404, 1);
    rtToast('کالا به سبد خرید اضافه شد ✓', 'success');
    btn.classList.add('added');
    setTimeout(()=>btn.classList.remove('added'), 900);
  }
});

/* ---------- Mobile nav ---------- */
document.addEventListener('DOMContentLoaded', function(){
  rtUpdateCartBadge();

  const tog = document.getElementById('navToggle');
  const mnav = document.getElementById('mobileNav');
  if(tog && mnav){
    tog.addEventListener('click', function(){
      const open = mnav.classList.toggle('open');
      tog.setAttribute('aria-expanded', open ? 'true':'false');
    });
  }

  /* back to top */
  const tt = document.getElementById('toTop');
  if(tt){
    window.addEventListener('scroll', function(){
      tt.classList.toggle('show', window.scrollY > 420);
    }, {passive:true});
    tt.addEventListener('click', ()=>window.scrollTo({top:0, behavior:'smooth'}));
  }

  /* newsletter + demo forms */
  document.querySelectorAll('form[data-demo-form]').forEach(f=>{
    f.addEventListener('submit', function(e){
      e.preventDefault();
      const inp = f.querySelector('input[type=email], input[type=tel]');
      if(inp && !inp.value.trim()){ rtToast('لطفاً اطلاعات را کامل کنید'); return; }
      rtToast('با موفقیت ثبت شد — نمایشی ✓', 'success');
      f.reset();
    });
  });

  /* hero slider */
  const slides = document.querySelectorAll('.hero .slide');
  if(slides.length){
    let idx = 0, timer = null;
    const dots = document.querySelectorAll('.hero-dots button');
    function show(i){
      slides[idx].classList.remove('active');
      if(dots[idx]) dots[idx].classList.remove('active');
      idx = (i + slides.length) % slides.length;
      slides[idx].classList.add('active');
      if(dots[idx]) dots[idx].classList.add('active');
    }
    function play(){ clearInterval(timer); timer = setInterval(()=>show(idx+1), 6000); }
    dots.forEach((d,i)=>d.addEventListener('click', ()=>{ show(i); play(); }));
    const prev = document.querySelector('.hero-arrow.prev');
    const next = document.querySelector('.hero-arrow.next');
    if(prev) prev.addEventListener('click', ()=>{ show(idx-1); play(); });
    if(next) next.addEventListener('click', ()=>{ show(idx+1); play(); });
    play();
  }
});
