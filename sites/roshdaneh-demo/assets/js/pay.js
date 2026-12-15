/* ===== شبیه‌ساز درگاه پرداخت (صفحه دمو) ===== */
'use strict';
(function () {
  const $ = s => document.querySelector(s);
  const toFa = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const money = n => toFa(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
  const order = JSON.parse(sessionStorage.getItem('rd_order') || 'null');
  if (!order) { location.replace('checkout.html'); return; }

  $('#pay-amount').textContent = money(order.total) + ' تومان';
  $('#pay-gw-name').textContent = order.gateway;

  /* شماره کارت: گروه‌های ۴ رقمی */
  const cardIn = $('#ci-card');
  cardIn.addEventListener('input', () => {
    let v = cardIn.value.replace(/\D/g, '').slice(0, 16);
    cardIn.value = v.replace(/(.{4})/g, '$1 ').trim();
  });
  $('#ci-cvv').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
  $('#ci-exp').addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2);
    e.target.value = v;
  });
  $('#ci-otp').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 8); });

  /* شمارش معکوس */
  let left = 600;
  const timerEl = $('#pay-timer');
  const tick = setInterval(() => {
    left--;
    timerEl.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    if (left <= 0) {
      clearInterval(tick);
      $('#pay-submit').disabled = true;
      $('#pay-msg').textContent = 'زمان این تراکنش منقضی شد. لطفاً به سبد خرید برگردید و دوباره تلاش کنید.';
      $('#pay-msg').style.color = '#b0453e';
      $('#pay-back').textContent = 'بازگشت به سبد خرید';
    }
  }, 1000);
  timerEl.textContent = '10:00';

  $('#otp-btn').addEventListener('click', () => {
    const cvv = $('#ci-cvv').value, exp = $('#ci-exp').value;
    if (cvv.length < 3 || exp.length < 5) { $('#pay-msg').textContent = 'برای دریافت رمز پویا، ابتدا اطلاعات کارت را کامل کنید.'; $('#pay-msg').style.color = '#b0453e'; return; }
    $('#ci-otp').value = String(Math.floor(100000 + Math.random() * 900000)).slice(0, 6);
    $('#pay-msg').textContent = 'رمز پویای نمونه تولید شد (در دمو به پیامک واقعی نیازی نیست).';
    $('#pay-msg').style.color = '#3f7a55';
  });

  $('#pay-submit').addEventListener('click', () => {
    const digits = cardIn.value.replace(/\D/g, '');
    const msg = $('#pay-msg');
    const bad = (t) => { msg.textContent = t; msg.style.color = '#b0453e'; };
    if (digits.length !== 16 || !/^(6037|5859|6104|6273|5892|6219|5022|6037)\d*$/.test(digits.slice(0, 4)) && digits.length !== 16) { /* فقط طول بررسی می‌شود */ }
    if (digits.length !== 16) return bad('شماره کارت باید ۱۶ رقم باشد.');
    if ($('#ci-exp').value.length < 5) return bad('تاریخ انقضا را به شکل MM/YY وارد کنید.');
    if ($('#ci-cvv').value.length < 3) return bad('CVV2 معتبر وارد کنید.');
    if ($('#ci-otp').value.length < 6) return bad('رمز پویا (دوم) را وارد کنید؛ با دکمه «دریافت رمز پویا» تولید می‌شود.');
    const btn = $('#pay-submit');
    btn.disabled = true; btn.textContent = 'در حال پردازش تراکنش...';
    msg.textContent = '';
    setTimeout(() => { location.href = 'success.html'; }, 1400);
  });

  const back = () => location.href = 'success.html?status=cancel';
  $('#pay-cancel').addEventListener('click', back);
  $('#pay-back').addEventListener('click', back);
})();
