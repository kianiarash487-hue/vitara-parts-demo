(async function(){
 const links=[...document.querySelectorAll('[data-customer-account]')]; if(!links.length)return;
 try{const r=await fetch('/api/customer/me',{credentials:'same-origin'});if(!r.ok)return;const d=await r.json();if(!d.success||!d.customer)return;
 links.forEach(a=>{a.href='customer-dashboard.html';a.innerHTML='<span class="action-icon" aria-hidden="true">👤</span><span class="action-label">حساب کاربری</span>';a.setAttribute('aria-label','رفتن به داشبورد حساب کاربری');});
 }catch(e){/* در صورت قطع ارتباط، لینک ورود همچنان فعال می‌ماند */}
})();