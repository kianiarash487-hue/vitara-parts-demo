document.addEventListener('DOMContentLoaded', async () => {
 const $=id=>document.getElementById(id); const fmt=n=>new Intl.NumberFormat('fa-IR').format(Number(n||0));
 const statusNames={pending:'در انتظار بررسی',processing:'در حال پردازش',shipped:'ارسال‌شده',delivered:'تحویل‌شده',cancelled:'لغوشده',completed:'تکمیل‌شده'};
 try{
  const response=await fetch('/api/customer/dashboard',{credentials:'same-origin'});
  if(response.status===401){location.replace('customer-auth.html?next=%2Fcustomer-dashboard.html');return;}
  const data=await response.json();if(!response.ok)throw new Error(data.message||'دریافت اطلاعات ناموفق بود.');
  const c=data.customer||{},orders=data.orders||[];
  $('welcomeText').textContent=`خوش آمدید، ${c.full_name||''}`;
  $('profileName').value=c.full_name||'';$('profilePhone').value=c.phone||'';$('profileEmail').value=c.email||'';$('profileAddress').value=c.address||'';
  $('totalOrders').textContent=fmt(orders.length);
  $('activeOrders').textContent=fmt(orders.filter(o=>!['delivered','completed','cancelled'].includes(String(o.status).toLowerCase())).length);
  $('completedOrders').textContent=fmt(orders.filter(o=>['delivered','completed'].includes(String(o.status).toLowerCase())).length);
  const list=$('orderList');list.innerHTML='';
  if(!orders.length){list.innerHTML='<div class="empty-orders">هنوز سفارشی برای این حساب ثبت نشده است. <a href="Products.html">مشاهده محصولات</a></div>';}
  orders.forEach(o=>{const el=document.createElement('article');el.className='order-card';const itemNames=(o.items||[]).map(i=>`${i.name||i.title||'محصول'} × ${fmt(i.quantity||1)}`).join('، ')||'جزئیات اقلام در دسترس نیست';const date=o.created_at?new Date(o.created_at.replace(' ','T')+'Z').toLocaleDateString('fa-IR'):'—';const status=statusNames[o.status]||o.status||'در حال بررسی';el.innerHTML=`<div class="order-top"><strong>سفارش شماره ${fmt(o.id)}</strong><span class="status-pill">${status}</span></div><div class="order-meta">تاریخ ثبت: ${date} | مبلغ: ${fmt(o.total)} تومان</div><div class="order-items">${itemNames}</div><div class="order-meta">نشانی تحویل: ${o.address||'—'}</div><a href="Tracking.html" class="dash-muted">رفتن به صفحه پیگیری سفارش</a>`;list.appendChild(el);});
 }catch(e){$('welcomeText').textContent=e.message||'خطا در دریافت اطلاعات';$('orderList').innerHTML='<div class="empty-orders">اتصال به سرور برقرار نشد. سرور سایت را اجرا کنید و دوباره صفحه را باز کنید.</div>';}
 $('profileForm').addEventListener('submit',async e=>{e.preventDefault();const msg=$('profileMessage');msg.textContent='در حال ذخیره...';try{const body=Object.fromEntries(new FormData(e.currentTarget).entries());const r=await fetch('/api/customer/profile',{method:'PUT',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.message||'ذخیره انجام نشد');msg.textContent=d.message||'ذخیره شد';$('welcomeText').textContent=`خوش آمدید، ${body.full_name}`;}catch(err){msg.textContent=err.message;}});
 $('logoutButton').addEventListener('click',async()=>{try{await fetch('/api/customer/logout',{method:'POST',credentials:'same-origin'});}finally{location.replace('index.html');}});
});