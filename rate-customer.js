(function(){
const lib=window.supabase;
window.supabase=Object.assign({},lib,{createClient:(...a)=>(window._sb=lib.createClient(...a))});
let cust={name:'زبون',phone:''};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b) return;
  var bt=b.textContent;
  if(!bt.includes('إنهاء الرحلة')&&!bt.includes('End trip')) return;
  // شاشة الرحلة (#ride) مش جوا #app، فبندوّر بالصفحة كلها
  const a=document.querySelector('#rpanel a[href^="tel:"]');
  const n=document.querySelector('#rpanel b.rh');
  cust={name:n?n.textContent.replace('👤','').trim()||'زبون':'زبون',phone:a?a.getAttribute('href').slice(4):''};
},true);
window.showRate=function(d){
  let stars=5,blocked=false;const trip=window._rateTrip;window._rateTrip=null;
  const o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:100001;overflow:auto;background:#121614;color:#F2F5F3;text-align:center;font:18px Cairo,sans-serif;padding:24px;box-sizing:border-box';
  o.innerHTML='<h3>تعليقاتك على الخدمة</h3><div style="width:100px;height:100px;border-radius:50%;background:#eee;margin:auto;font-size:60px;line-height:100px">👤</div><h2></h2><div style="font-size:42px;color:#F5B301;direction:ltr;cursor:pointer" role="group" aria-label="تقييم الزبون"></div><div class="bk" style="display:inline-block;margin:14px;padding:10px 24px;border-radius:30px;background:#2A312D">⚠️ حظر العميل</div><div style="display:flex;justify-content:space-around;margin:10px 0"><div>الوقت<br>'+d.min+' دقيقة</div><div>المسافة<br>'+d.km+' كم</div></div><textarea maxlength="300" placeholder="ما رأيك في الخدمة المقدمة" style="width:100%;height:80px;box-sizing:border-box;background:transparent;color:#fff;border:0;border-bottom:1px solid #777;font:16px sans-serif"></textarea><div class="sd" style="margin-top:20px;padding:14px;border-radius:30px;background:#12A150;color:#fff;font-weight:bold">إرسال</div><div class="sk" style="margin-top:16px;color:#aaa">تخطي</div>';
  o.querySelector('h2').textContent=cust.name;
  const s=o.querySelector('h2').nextElementSibling;
  const draw=()=>{[...s.children].forEach((x,i)=>x.textContent=i<stars?'★':'☆');};
  for(let i=1;i<=5;i++){
    const x=document.createElement('span');
    x.onclick=()=>{stars=i;draw();};
    s.appendChild(x);
  }
  draw();
  const bk=o.querySelector('.bk');
  bk.onclick=()=>{blocked=!blocked;bk.textContent=blocked?'✓ رح ينحظر':'⚠️ حظر العميل';};
  o.querySelector('.sk').onclick=()=>o.remove();
  o.querySelector('.sd').onclick=async()=>{
    if(!trip){o.remove();return;}
    const r=await window._sb.rpc('rate_customer',{p_trip:trip,p_stars:stars,p_note:o.querySelector('textarea').value.trim().slice(0,300),p_block:blocked});
    if(!r.error||/already_rated/.test(r.error.message)) return o.remove();
    alert(/trip_not_found/.test(r.error.message)?'ما انحفظ التقييم: الرحلة لسا ما وصلت للسيرفر (النت مقطوع) أو مرّ عليها أكتر من يوم':'ما انحفظ، جرّب كمان مرة');
  };
  document.body.appendChild(o);
};
})();
