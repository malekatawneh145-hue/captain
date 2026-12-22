// كان سكربت مدمج بـ index.html (انفصل لحتى نشيل unsafe-inline من الـ CSP)
(function(){
// نمط عربي وإنجليزي لحتى أزرار السحب تطلع بالاثنتين (ما تنزل تحت الشاشة)
const RE=/قبول|وصلت للزبون|بدء الرحلة|إنهاء الرحلة|Accept trip|At the customer|Start trip|End trip/;
const all=new Map();
function make(b){
  const sw=document.createElement('div');
  sw.className='sw';
  sw.innerHTML='<div class="swk">→</div><span></span>';
  const k=sw.firstChild;
  let x0=null,dx=0;
  const max=()=>sw.clientWidth-64;
  const reset=()=>{x0=null;k.style.transition='transform .3s';k.style.transform='';};
  k.onpointerdown=e=>{x0=e.clientX;dx=0;k.style.transition='';k.setPointerCapture(e.pointerId);};
  k.onpointermove=e=>{
    if(x0===null) return;
    dx=Math.min(max(),Math.max(0,e.clientX-x0));
    k.style.transform='translateX('+dx+'px)';
  };
  k.onpointerup=()=>{
    if(x0!==null&&dx>max()*0.85&&!b.disabled) b.click();
    reset();
  };
  k.onpointercancel=reset;
  return sw;
}
function sync(){
  all.forEach((sw,b)=>{
    if(!b.isConnected||!RE.test(b.textContent)){b.classList.remove('sw-hide');sw.remove();all.delete(b);}
  });
  document.querySelectorAll('button').forEach(b=>{
    if(!RE.test(b.textContent)) return;
    let sw=all.get(b);
    if(!sw){sw=make(b);all.set(b,sw);}
    b.classList.add('sw-hide');
    if(b.nextSibling!==sw) b.after(sw);
    var isEn=(window.ylLang==='en');
    const t=(isEn?'Slide: ':'اسحب: ')+b.textContent.trim();
    if(sw.lastChild.textContent!==t) sw.lastChild.textContent=t;
    const d=b.style.display==='none'?'none':'flex';
    if(sw.style.display!==d) sw.style.display=d;
  });
}
let q=0;new MutationObserver(()=>{if(!q){q=1;requestAnimationFrame(()=>{q=0;sync();});}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style']});
sync();
})();
