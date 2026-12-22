(function(){
const get=()=>{try{return JSON.parse(localStorage.getItem('trip'))}catch(e){return null}};
const set=v=>{try{localStorage.setItem('trip',JSON.stringify(v))}catch(e){}};
const has=t=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes(t));
const km=()=>{const e=document.getElementById('rkm');return e?parseFloat(e.textContent)||0:0};
setInterval(()=>{const t=get();if(t&&has('إنهاء الرحلة')&&km()>t.km){t.km=km();set(t);}},1000);
function show(d){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:100000;background:#121614;color:#F2F5F3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:20px Cairo,sans-serif';
  o.innerHTML='<div>الإجمالي</div><div style="font-size:56px;font-weight:700;color:#3DDC84">'+d.fare+'</div><div style="font-size:15px;opacity:.75">بالليرة السورية الجديدة</div><div>المسافة: '+d.km+' كم</div><div>الوقت: '+(window.fmtMin&&d.min!=='-'?fmtMin(d.min):d.min+' دقيقة')+'</div><div style="margin-top:30px;padding:14px 70px;border-radius:30px;background:#12A150;color:#fff;font-weight:bold">تم</div>';
  o.lastChild.onclick=()=>{o.remove();if(window.showRate)showRate(d);};
  document.body.appendChild(o);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b.textContent.includes('بدء الرحلة')) set({t0:Date.now(),km:0});
  if(!b.textContent.includes('إنهاء الرحلة')) return;
  const t=get();
  const m=document.body.textContent.match(/الأجرة:\s*([\d.]+)/);
  const d={fare:m?m[1]:'-',km:t&&t.km?t.km.toFixed(1):'-',min:t?Math.max(1,Math.round((Date.now()-t.t0)/60000)):'-'};
  let n=0;
  const w=setInterval(()=>{
    if(!has('إنهاء الرحلة')){
      clearInterval(w);
      const p=document.getElementById('rpanel');
      if(p&&p.textContent.includes('صار خطأ')) return;
      // بدون نت أو مع نت ضعيف: ما نطلع شاشة "الإجمالي -" فوق رسالة ride.js
      // الفحص الأشمل من مجرد navigator.onLine: الطابور عنده نهاية رحلة بعد (cap_q)
      // أو rpanel عنده رسالة عن انتظار النت
      try{
        const q=JSON.parse(localStorage.getItem('cap_q')||'null');
        if(Array.isArray(q)&&q.length) return;
      }catch(e){}
      if(!navigator.onLine) return;
      if(p){const txt=p.textContent;
        if(txt.includes('ما في نت')||txt.includes('انحفظت نهاية الرحلة')||txt.includes('ناطرين يرجع النت')||txt.includes('رح تنبعت لما يرجع النت')) return;
      }
      // لو ما قدرنا نقرأ مبلغ من النص، لا نظهر "الإجمالي -" (ride.js بيوصل الرسالة الصحيحة)
      if(d.fare==='-') return;
      // فاتورة السيرفر (المبلغ النهائي) بتطلع لحالها، وبعد "استلمت المبلغ" منفتح تقييم الزبون
      const bill=document.getElementById('capBill');
      if(bill){if(window._lastBill!=null)d.fare=window._lastBill;window._afterBill=()=>{if(window.showRate)showRate(d);};}
      else show(d);
    } else if(++n>40) clearInterval(w);
  },500);
},true);
})();
