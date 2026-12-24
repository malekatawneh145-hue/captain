(function(){
const get=()=>{try{return JSON.parse(localStorage.getItem('trip'))}catch(e){return null}};
const set=v=>{try{localStorage.setItem('trip',JSON.stringify(v))}catch(e){}};
// فحص بوجود الزر — بالعربي أو الإنجليزي
const BTN_END=['إنهاء الرحلة','End trip'];
const BTN_START=['بدء الرحلة','Start trip'];
const hasAny=arr=>[...document.querySelectorAll('button')].some(b=>arr.some(t=>b.textContent.includes(t)));
const has=t=>Array.isArray(t)?hasAny(t):[...document.querySelectorAll('button')].some(b=>b.textContent.includes(t));
const km=()=>{const e=document.getElementById('rkm');return e?parseFloat(e.textContent)||0:0};
setInterval(()=>{const t=get();if(t&&has(BTN_END)&&km()>t.km){t.km=km();set(t);}},1000);
function show(d){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:100000;background:#121614;color:#F2F5F3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font:20px Cairo,sans-serif';
  var en=(window.ylLang==='en');
  o.innerHTML='<div>'+(en?'Total':'الإجمالي')+'</div><div style="font-size:56px;font-weight:700;color:#3DDC84">'+d.fare+'</div><div style="font-size:15px;opacity:.75">'+(en?'In new Syrian pounds':'بالليرة السورية الجديدة')+'</div><div>'+(en?'Distance':'المسافة')+': '+d.km+' '+(en?'km':'كم')+'</div><div>'+(en?'Time':'الوقت')+': '+(window.fmtMin&&d.min!=='-'?fmtMin(d.min):d.min+' '+(en?'min':'دقيقة'))+'</div><div style="margin-top:30px;padding:14px 70px;border-radius:30px;background:#12A150;color:#fff;font-weight:bold">'+(en?'Done':'تم')+'</div>';
  o.lastChild.onclick=()=>{o.remove();if(window.showRate)showRate(d);};
  document.body.appendChild(o);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  const bt=b.textContent;
  if(BTN_START.some(s=>bt.includes(s))) set({t0:Date.now(),km:0});
  if(!BTN_END.some(s=>bt.includes(s))) return;
  const t=get();
  const m=document.body.textContent.match(/(?:الأجرة|Fare):\s*([\d.]+)/);
  const d={fare:m?m[1]:'-',km:t&&t.km?t.km.toFixed(1):'-',min:t?Math.max(1,Math.round((Date.now()-t.t0)/60000)):'-'};
  let n=0;
  const w=setInterval(()=>{
    if(!has(BTN_END)){
      clearInterval(w);
      const p=document.getElementById('rpanel');
      if(p&&(p.textContent.includes('صار خطأ')||p.textContent.includes('Something went wrong'))) return;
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
      // فاتورة السيرفر (المبلغ النهائي) بتطلع لحالها، وبعد "استلمت المبلغ" منفتح تقييم الزبون
      // فحص capBill أول: التقييم لازم يطلع عادي حتى لو d.fare='-' (المبلغ بيجي من _lastBill)
      const bill=document.getElementById('capBill');
      if(bill){if(window._lastBill!=null)d.fare=window._lastBill;window._afterBill=()=>{if(window.showRate)showRate(d);};}
      // show(d) الفالباك: لا نظهر 'الإجمالي -' فوق رسالة ride.js
      else if(d.fare!=='-') show(d);
    } else if(++n>40) clearInterval(w);
  },500);
},true);
})();
