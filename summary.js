(function(){
const get=()=>{try{return JSON.parse(localStorage.getItem('trip'))}catch(e){return null}};
const set=v=>{try{localStorage.setItem('trip',JSON.stringify(v))}catch(e){}};
const has=t=>[...document.querySelectorAll('button')].some(b=>b.textContent.includes(t));
const km=()=>{const e=document.getElementById('rkm');return e?parseFloat(e.textContent)||0:0};
setInterval(()=>{const t=get();if(t&&has('إنهاء الرحلة')&&km()>t.km){t.km=km();set(t);}},1000);
function show(d){
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:100000;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font:20px sans-serif';
  o.innerHTML='<div>الإجمالي</div><div style="font-size:56px;color:#f5b800">'+d.fare+' ل.س</div><div>المسافة: '+d.km+' كم</div><div>الوقت: '+d.min+' دقيقة</div><div style="margin-top:30px;padding:14px 70px;border-radius:30px;background:#f5b800;color:#000;font-weight:bold">تم</div>';
  o.lastChild.onclick=()=>{o.remove();if(window.showRate)showRate(d);};
  document.body.appendChild(o);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  if(b.textContent.includes('بدء الرحلة')) set({t0:Date.now(),km:0});
  if(!b.textContent.includes('إنهاء الرحلة')) return;
  const t=get();
  const m=document.getElementById('app').textContent.match(/الأجرة:\s*([\d.]+)/);
  const d={fare:m?m[1]:'-',km:t&&t.km?t.km.toFixed(1):'-',min:t?Math.max(1,Math.round((Date.now()-t.t0)/60000)):'-'};
  let n=0;
  const w=setInterval(()=>{
    if(!has('إنهاء الرحلة')){
      clearInterval(w);
      const p=document.getElementById('rpanel');
      if(!p||!p.textContent.includes('صار خطأ')) show(d);
    } else if(++n>40) clearInterval(w);
  },500);
},true);
})();
