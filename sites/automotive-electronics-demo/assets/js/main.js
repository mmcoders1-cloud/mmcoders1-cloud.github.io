document.addEventListener('DOMContentLoaded',()=>{
  if(window.lucide) lucide.createIcons({attrs:{'stroke-width':1.6}});
  const header=document.querySelector('.site-header');
  const menu=document.querySelector('.menu-btn'),links=document.querySelector('.nav-links');
  const onScroll=()=>header?.classList.toggle('scrolled',scrollY>24); onScroll(); addEventListener('scroll',onScroll,{passive:true});
  menu?.addEventListener('click',()=>{links.classList.toggle('open');menu.setAttribute('aria-expanded',links.classList.contains('open'))});
  links?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>links.classList.remove('open')));
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  const countObs=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,end=+el.dataset.count,duration=1400,start=performance.now();function tick(now){const p=Math.min((now-start)/duration,1),v=Math.round(end*(1-Math.pow(1-p,3)));el.textContent=v.toLocaleString(document.documentElement.lang==='fa'?'fa-IR':'en-US');if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick);countObs.unobserve(el)}),{threshold:.5});
  document.querySelectorAll('[data-count]').forEach(el=>countObs.observe(el));
  const filters=document.querySelectorAll('.filter'),products=document.querySelectorAll('[data-category]');
  filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>b.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;products.forEach(p=>{p.style.display=(f==='all'||p.dataset.category===f)?'block':'none'})}));
  const form=document.querySelector('#contact-form'); form?.addEventListener('submit',e=>{e.preventDefault();const toast=document.querySelector('.toast');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3500);form.reset()});
  const bg=document.querySelector('.hero-bg'); if(bg&&!matchMedia('(prefers-reduced-motion: reduce)').matches)addEventListener('mousemove',e=>{const x=(e.clientX/innerWidth-.5)*8,y=(e.clientY/innerHeight-.5)*8,rtl=document.documentElement.dir==='rtl';bg.style.transform=`scale(1.04) scaleX(${rtl?-1:1}) translate(${x}px,${y}px)`});
});
