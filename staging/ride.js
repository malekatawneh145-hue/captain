window.rideHome = async function (sb, driver) {
  if (document.getElementById('ride')) return;
  function load(tag, attr) {
    return new Promise(function (ok, no) {
      var e = document.createElement(tag);
      Object.assign(e, attr);
      e.onload = ok; e.onerror = no;
      document.head.appendChild(e);
    });
  }
  var root = document.createElement('div');
  root.id = 'ride';
  root.dir = 'rtl';
  root.innerHTML =
    '<style>' +
    // ألوان فاتحة متل تطبيق الزبون، والخريطة لآخر الشاشة
    '#ride{--bg:#F4F7F5;--card:#fff;--card2:#F4F7F5;--line:#E1E9E4;--ink:#1A2B21;--muted:#5B6B62;--brand:#0B5D2E;--gold:#0B5D2E;--ok:#12A150}' +
    '#ride{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;font-family:Cairo,sans-serif}' +
    '#rtop{display:none}' +
    '#rmap{flex:1;min-height:0;background:#EEF1EF;position:relative}#rmapc{position:absolute!important;inset:0}#rmapc .maplibregl-canvas{outline:none}#rattr{position:absolute;right:12px;bottom:24px;font:9px/1 sans-serif;color:rgba(0,0,0,.45);direction:ltr}' +
    '#ride.trip #rfoot{display:none}#ride.trip #rpanel{padding-bottom:calc(16px + env(safe-area-inset-bottom))}#rpanel{padding:16px 16px 14px;max-height:58%;overflow:auto;position:relative;z-index:601;margin-top:-22px;background:var(--card);border-radius:22px 22px 0 0;box-shadow:0 -4px 20px rgba(16,40,26,.12)}' +
    '#ride button,#ride a.b{width:auto;margin:0;border:0;border-radius:14px;padding:10px 14px;background:var(--card2);color:var(--ink);font:700 15px Cairo,sans-serif;text-decoration:none;display:inline-flex;align-items:center;gap:6px}' +
    // زر الاتصال تحت، قريب من الإبهام. وقت الرحلة بيختفي
    '#rfoot{position:relative;z-index:601;background:var(--card);padding:0 16px calc(16px + env(safe-area-inset-bottom))}#ride #ronline{width:100%;min-height:54px;justify-content:center;border-radius:16px;font-size:17px;font-weight:800;background:#0B5D2E;color:#fff}' +
    '#ride #ronline.on{background:#fff;color:#1A2B21;border:1.5px solid var(--line)}#ride #ronline.bad{background:#FFF3E8;color:#B54708;border:1.5px solid #F3C9A5}' +
    // أزرار الخريطة: نطاق الاستقبال وأماكن الطلبات بصف واحد، وزر موقعي عالطرف التاني
    '#rtools{position:absolute;left:12px;right:12px;bottom:34px;z-index:500;display:flex;gap:8px;align-items:center;direction:rtl}' +
    '#ride #rtools button{min-height:44px;padding:0 14px;border-radius:999px;background:#fff;color:#1A2B21;font-size:14px;box-shadow:0 2px 10px rgba(16,40,26,.18)}#rtools svg{width:18px;height:18px;flex:none;stroke:#0B5D2E;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#ride #rtools #rme{width:44px;padding:0;justify-content:center;margin-inline-start:auto}#ride #rtools #rheat.on{background:#0B5D2E;color:#fff}#rheat.on svg{stroke:#fff}' +
    // البوصلة: فوق زر موقعي (وقت الرحلة بتنزل مكانه). الإبرة الحمرا عالشمال
    '#ride #rcomp{position:absolute;bottom:88px;left:12px;z-index:500;width:44px;height:44px;padding:0;justify-content:center;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(16,40,26,.18)}#ride.trip #rcomp{bottom:34px}#rcomp svg{width:30px;height:30px}#ride #rcomp.on{background:#0B5D2E}#rcomp .s{fill:#B9C4BE}#ride #rcomp.on .s{fill:#fff}' +
    '.carIc>div{position:relative;width:64px;height:64px;display:grid;place-items:center;border-radius:50%;background:rgba(11,93,46,.13)}.carIc .dir{position:relative;width:64px;height:64px;display:grid;place-items:center;transition:transform .25s linear}.carIc .dir>svg{filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}@media (prefers-reduced-motion:reduce){.carIc .dir{transition:none}}' +
    '.rgps{text-align:center}.rgps>span{display:grid;place-items:center;width:76px;height:76px;margin:2px auto 10px;border-radius:50%;background:#FDECEA}.rgps svg{width:40px;height:40px;fill:none;stroke:#B3372B;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.rgps b{display:block;font-size:20px;font-weight:800;margin-bottom:2px}' +
    '.rwait{display:flex;align-items:center;gap:14px}.rwait>span{flex:none;width:44px;height:44px;border-radius:50%;background:rgba(18,161,80,.12);display:grid;place-items:center}.rwait>span:before{content:"";width:12px;height:12px;border-radius:50%;background:#12A150;animation:rpulse 1.8s ease-out infinite}' +
    '.rwait.off>span{background:#EDF0EE}.rwait.off>span:before{background:#98A39D;animation:none}@keyframes rpulse{0%{box-shadow:0 0 0 0 rgba(18,161,80,.45)}100%{box-shadow:0 0 0 16px rgba(18,161,80,0)}}@media (prefers-reduced-motion:reduce){.rwait>span:before{animation:none}}' +
    '#ride button.big{width:100%;justify-content:center;background:var(--brand);color:#fff;padding:18px;margin-top:12px;font-size:18px}' +
    '.rrow{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.rh{font-size:18px;margin-bottom:4px}' +
    '.rbox{flex:1;background:var(--card2);border-radius:16px;padding:10px;text-align:center;color:var(--muted);font-size:13px}' +
    '.rbox b{display:block;color:var(--gold);font-size:22px;margin-top:2px}' +
    '.rcard{background:var(--card2);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:12px;line-height:1.9}' +
    '.rprice{font-size:26px;font-weight:700;color:var(--gold)}' +
    '.rmut{color:var(--muted);font-size:14px}' +
    '.rnote{margin-top:6px;padding:8px 10px;border-radius:12px;background:rgba(61,220,132,.10);color:var(--ink);font-size:14px;font-weight:700;white-space:pre-wrap}' +
    '.rmeter{margin-top:12px;padding:14px;border-radius:18px;background:var(--card2);border:1px solid var(--line)}' +
    '.rfare{font:800 44px Cairo,sans-serif;color:var(--ink);line-height:1.2}' +
    '.rbar{height:6px;border-radius:6px;background:var(--line);margin:8px 0 6px;overflow:hidden}.rbar i{display:block;height:100%;width:0;background:#12A150;transition:width .6s}' +
    '.rns{display:block;width:100%;margin-top:10px;padding:14px;border-radius:14px;border:1.5px solid var(--brand);background:transparent;color:var(--brand);font:800 15px Cairo,sans-serif}.rns:disabled{opacity:.5;border-color:var(--line);color:var(--muted)}' +
    '#ylChat{--chat-bg:#fff;--chat-ink:#1A2B21;--chat-line:#E1E9E4;--chat-soft:#F4F7F5;--brand:#0B5D2E}' +
    '.rpt{display:flex;gap:10px;align-items:flex-start}.rpt i{width:10px;height:10px;border-radius:50%;margin-top:10px;flex:none}' +
    '.rpt.a i{background:var(--ok)}.rpt.b i{background:var(--brand)}' +
    '#ride a.wa{background:#1FA855;color:#fff}' +
    '</style>' +
    '<div id="rtop"><b id="rname"></b><button id="rout">تسجيل الخروج</button></div>' +
    '<div id="rmap"><div id="rmapc"></div></div><div id="rpanel">جاري التحميل...</div><div id="rfoot"><button type="button" id="ronline"></button></div>';
  document.body.appendChild(root);
  var q = function (id) { return document.getElementById(id); };
  q('rname').textContent = 'أهلاً ' + (driver.first_name || driver.name || '') + ' 🚕';

  // تحديث فوري: لما كابتن يقبل طلب أو زبون يطلب/يلغي، الكل بيحدّث قائمته بنفس اللحظة
  // (الرسالة بس بتقول "حدّث"، والقائمة نفسها دايماً بتيجي من السيرفر)
  // قناة الكابتن: 'drivers' للطلبات الجديدة، و'u:' + حسابه لرحلته
  var lastLive = 0, liveT = null;
  function hit() { var now = Date.now(), go = function () { lastLive = Date.now(); liveT = null; shown = null; refresh(); };
    if (liveT) return; if (now - lastLive < 2000) { liveT = setTimeout(go, 2000 - (now - lastLive)); return; } go(); }
  (async function () {
    var u = (await sb.auth.getUser()).data.user; if (!u) return;
    sb.channel('drivers', { config: { private: true } }).on('broadcast', { event: 'orders' }, hit).subscribe();
    sb.channel('u:' + u.id, { config: { private: true } }).on('broadcast', { event: 'ride' }, hit).subscribe();
  })();
  window.ylPing = function () {}; function ping() {} // السيرفر بيبعت الإشارة، التطبيق ما بيبعت

  var timer, watch, map, meMark, goalMark, line, me, shown, routed, busy, alive = true, lastSent = 0, lastTs = 0, lastTsAt = 0, meAt = 0, meAcc = 0, lastSentMe = null, locReqAt = 0, locReqPromise = null, curStarted = false, curTrip = null, fitted = null, srvOffset = 0;
  // ساعة السيرفر: ما يعتمد على ساعة الموبايل (قد تكون غلط).
  // نستعمل HEAD على fare_settings (مسموح + CORS) ونقرأ Date header. الاستجابة الأطول من 3ث تُتجاهل.
  function syncSrvClock() {
    try {
      var url = (sb && sb.supabaseUrl) || 'https://lwlnavdeagdosnmbjiyr.supabase.co';
      var key = (sb && sb.supabaseKey) || '';
      if (!key) return;
      var t0 = Date.now();
      var ctl = window.AbortController ? new AbortController() : null;
      var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
      fetch(url + '/rest/v1/fare_settings?select=id&limit=1',
        { method: 'HEAD', headers: { apikey: key, Authorization: 'Bearer ' + key }, signal: ctl ? ctl.signal : undefined }
      ).then(function (r) {
        clearTimeout(tm);
        var elapsed = Date.now() - t0;
        if (elapsed > 3000) return;
        var d = r.headers.get('Date');
        if (!d) return; // CORS ما سمح، نتجاهل
        var rtt = elapsed / 2;
        srvOffset = new Date(d).getTime() - (Date.now() - rtt);
      }).catch(function () { clearTimeout(tm); });
    } catch (e) {}
  }
  syncSrvClock();
  // أعد المزامنة لما التطبيق يرجع للشاشة
  document.addEventListener('visibilitychange', function () { if (!document.hidden) syncSrvClock(); });
  function srvNow() { return Date.now() + srvOffset; }
  // طلب موقع مشترك: لو sendLoc فتح طلب بالخلفية والمستخدم ضغط "إنهاء" فوراً، يستنوا نفس الطلب (بدل ما يتخطّى)
  function requestFreshLoc() {
    if (locReqPromise && (Date.now() - locReqAt) < 6000) return locReqPromise;
    locReqAt = Date.now();
    var thisPromise = new Promise(function (resolve) {
      var done = false;
      var finish = function (v) { if (!done) { done = true; resolve(v); } };
      setTimeout(function () { finish(null); }, 5000);
      try {
        navigator.geolocation.getCurrentPosition(
          function (pp) { finish(pp); },
          function () { finish(null); },
          { timeout: 4500, enableHighAccuracy: true, maximumAge: 0 }
        );
      } catch (e) { finish(null); }
    });
    locReqPromise = thisPromise;
    // لا تصفّر إلا إذا الـpromise لسه نفسه (منع مسح طلب أحدث)
    thisPromise.then(function () { setTimeout(function () { if (locReqPromise === thisPromise) locReqPromise = null; }, 6000); });
    return thisPromise;
  }
  // حركة وهمية وقوف: لو الحركة من آخر نقطة انبعتت أصغر من minMove، نبعت نفس النقطة القديمة
  function stableCoords(lat, lng) {
    if (!curStarted || !lastSentMe) return [lat, lng];
    var d = Math.hypot((lat - lastSentMe[0]) * 111320, (lng - lastSentMe[1]) * 111320 * Math.cos(lat * Math.PI / 180));
    var minMove = Math.min(60, Math.max(20, 1.5 * (meAcc || 20)));
    return d < minMove ? [lastSentMe[0], lastSentMe[1]] : [lat, lng];
  }

  // ===== النت الضعيف: الرحلة بتكمّل والكبسات بتنحفظ وبتنبعت لما يرجع النت =====
  window.YL_CHAT_QUICK = ['أنا بالطريق', 'وصلت، أنا ناطرك', 'دقيقتين وبكون عندك', 'وين بالضبط؟'];
  load('script', { src: 'chat.js?v=4' }).catch(function () {});
  function isNet(e) { var m = String((e && (e.message || e)) || ''); return !navigator.onLine || /fetch|network|load failed|timeout|ERR_|offline/i.test(m); }
  function withTimeout(pr, ms) { return Promise.race([pr, new Promise(function (ok) { setTimeout(function () { ok({ error: { message: 'timeout' } }); }, ms); })]); }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var NEXT = { coming: 'arrived', arrived: 'started', started: 'finished' };
  function queue() { return lsGet('cap_q') || []; }
  function net(ok) { if (window.ylNet) ylNet(ok); }
  var flushing = false;
  async function flush() {
    if (flushing) return !queue().length;
    flushing = true;
    try {
      var qq = queue();
      while (qq.length) {
        var a = qq[0];
        var r = await withTimeout(sb.rpc('set_trip_status', { p_trip: a.trip, p_status: a.status, p_wait_seconds: 0, p_km: a.km, p_at: a.at }), 15000);
        if (r.error && isNet(r.error)) { net(false); return false; }
        // كبسة انضافت للطابور ونحن ناطرين السيرفر؟ منشيل بس اللي خلصت، مش نسخة قديمة من الطابور كله
        qq = queue();
        for (var qi = 0; qi < qq.length; qi++) { if (qq[qi].trip === a.trip && qq[qi].status === a.status && qq[qi].at === a.at) { qq.splice(qi, 1); break; } }
        lsSet('cap_q', qq.length ? qq : null);
        if (r.error) {
          if (window.logErr) logErr('queued set_trip_status ' + a.status + ': ' + r.error.message);
          // السيرفر صار يرد بنجاح على إعادة إرسال حالة منطبقة أصلاً، فtrip_not_found هون = الرحلة فعلاً انلغت.
          // منشيل كبسات هالرحلة بس — مش الطابور كله (ممكن يكون فيه رحلة ثانية)
          if (/trip_not_found/.test(r.error.message)) {
            qq = queue().filter(function (x) { return x.trip !== a.trip; });
            lsSet('cap_q', qq.length ? qq : null);
            var cr0 = lsGet('cap_ride'); if (!cr0 || cr0.trip_id === a.trip) lsSet('cap_ride', null);
            showBill('الرحلة كانت انلغت قبل ما يرجع النت');
          }
          continue;
        }
        ping('ride');
        if (a.status === 'finished' && window.sendPath) sendPath(a.trip);
        if (a.status === 'finished' && r.data != null && Math.round(+r.data) !== Math.round(+a.shown || 0))
          showBill('رجع النت ✅\nالمبلغ النهائي من الزبون: ' + Number(r.data).toLocaleString('en') + '\nبالليرة السورية الجديدة');
      }
      return true;
    } finally { flushing = false; }
  }
  window.addEventListener('online', function () { flush().then(function () { shown = null; refresh(); }); });
  // متصل / غير متصل: غير المتصل ما بيستلم طلبات وما بيطلع للزبائن
  var online = localStorage.getItem('cap_online') !== '0';
  // التحديث الصامت (netbar.js) بيستنى الكابتن يصير غير متصل قبل ما يعيد التحميل
  Object.defineProperty(window, 'capOnline', { get: function () { return online; } });
  // الزر بيبيّن الحالة الحقيقية: متصل بس إذا السيرفر سجّلها (srvOn)
  var srvOn = null;
  function goOnline() {
    function done(ok) { var ch = (srvOn === false) !== !ok; srvOn = ok; paintOnline(); if (ch && map) { shown = null; refresh(); } }
    return sb.rpc('set_my_online', { p_online: online }).then(function (r) { done(!r.error); }, function () { done(false); });
  }
  function paintOnline() {
    var b = q('ronline'), bad = online && srvOn === false && !(window.capGpsOff && capGpsOff()); // الموقع مطفي: زر الموقع لحاله، بلا زر النت
    b.className = !online ? '' : bad ? 'bad' : 'on'; b.textContent = !online ? 'ابدأ استقبال الطلبات' : bad ? 'جرّب الاتصال كمان مرة' : 'وقّف استقبال الطلبات';
  }
  paintOnline();
  goOnline();
  // الشاشة بتضل شغّالة وهو متصل، مشان يوصله الطلب ويرن
  var lock = null;
  function keepAwake() {
    if (!online || document.hidden || !navigator.wakeLock || lock) return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {});
  }
  document.addEventListener('visibilitychange', keepAwake);
  // رجع عالتطبيق (من الخرائط أو بعد ما سكّر الشاشة): منرجع نقول للسيرفر إنه متصل ومنبعت موقعه فوراً
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !alive) return;
    walAt = 0;
    if (online && !curTrip) goOnline();
    sendLoc(0);
  });
  keepAwake();
  q('ronline').onclick = function () {
    if (online && srvOn === false) { goOnline(); sendLoc(0); shown = null; refresh(); return; } // إعادة محاولة
    online = !online;
    if (online) { window.ylAskNotify && ylAskNotify(); keepAwake(); }
    else { if (lock) { lock.release(); lock = null; } if (window.ylStopOrderTone) ylStopOrderTone(); }
    localStorage.setItem('cap_online', online ? '1' : '0');
    if (window.ylPushDuty) ylPushDuty(online);
    paintOnline();
    goOnline();
    shown = null; refresh();
  };

  q('rout').onclick = async function () {
    await sb.rpc('set_my_online', { p_online: false });
    if (window.ylPushOff) await ylPushOff();
    alive = false;
    clearInterval(timer);
    await sb.auth.signOut();
    location.reload();
  };

  try { await load('script', { src: 'map.js?v=6' }); } catch (e) {
    q('rpanel').textContent = 'ما تحملت الخريطة، افحص النت وحدّث الصفحة';
    return;
  }
  map = capMap(q('rmapc'), load);
  setTimeout(function () { capLeaflet(load).catch(function () {}); }, 6000);
  // تنبيه قبل ما تنتهي الرخصة أو أوراق السيارة (مرة باليوم)
  sb.rpc('my_car').then(function (r) {
    var c = r.data || {}, msgs = [];
    [['license_expires', 'رخصتك'], ['papers_expires', 'أوراق سيارتك']].forEach(function (f) {
      if (!c[f[0]]) return; var d = Math.ceil((new Date(c[f[0]]) - Date.now()) / 864e5);
      if (d <= 30) msgs.push(f[1] + (d < 0 ? ' منتهية' : ' بتنتهي بعد ' + d + ' يوم'));
    });
    var k = 'cap_exp_' + new Date().toDateString();
    if (msgs.length && !localStorage.getItem(k)) { try { localStorage.setItem(k, '1'); } catch (e) {} showBill('⚠️ ' + msgs.join('\n') + '\nجدّدها وارفعها من "المستندات" مشان ما يتوقف حسابك.'); }
  });
  // خريطة أماكن الطلبات (آخر 7 أيام): دواير خضرا، كل ما كانت أكبر في طلبات أكثر
  var heat = null, heatBtn = document.createElement('button');
  function ico(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
  heatBtn.id = 'rheat'; heatBtn.type = 'button'; heatBtn.innerHTML = ico('<path d="M12 21s7-6.1 7-11.5A7 7 0 0 0 5 9.5C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
  add(heatBtn, 'span', 'أماكن الطلبات');
  heatBtn.setAttribute('aria-label', 'عرض أماكن الطلبات الكثيرة على الخريطة');
  var tools = add(q('rmap'), 'div'); tools.id = 'rtools'; tools.appendChild(heatBtn);
  add(q('rmap'), 'div', '© OpenStreetMap').id = 'rattr';
  var meBtn = add(tools, 'button'); meBtn.id = 'rme'; meBtn.type = 'button'; meBtn.setAttribute('aria-label', 'رجّعني لموقعي');
  meBtn.innerHTML = ico('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>');
  meBtn.onclick = function () { if (me) map.setView(me, 16); };
  // زر "رجّعني لموقعي" ثاني مرئي أثناء المشوار فقط (tools مخفي أثناء الرحلة)
  var tripMeBtn = add(q('rmap'), 'button'); tripMeBtn.id = 'rtripme'; tripMeBtn.type = 'button';
  tripMeBtn.setAttribute('aria-label', 'رجّعني لموقعي');
  tripMeBtn.innerHTML = ico('<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>');
  tripMeBtn.style.cssText = 'position:absolute;bottom:14px;right:14px;z-index:2;display:none;background:#fff;border:0;border-radius:50%;width:44px;height:44px;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer';
  tripMeBtn.onclick = function () { if (me) { setFollow(true); map.setView(me, 16); tripMeBtn.classList.remove('off'); } };
  // البوصلة. الخريطة ملفوفة: كبسة بترجّعها للشمال. الخريطة عالشمال: كبسة بتخلّيها تلفّ مع اتجاه السيارة (الطريق اللي قدامه لفوق)
  var follow = false, comp = add(q('rmap'), 'button'); comp.id = 'rcomp'; comp.type = 'button'; comp.setAttribute('aria-label', 'بوصلة');
  comp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l5 13H11z" fill="#E5322D"/><path class="s" d="M16 29l5-13H11z"/></svg>';
  function setFollow(on) { follow = on; comp.className = on ? 'on' : ''; }
  comp.onclick = function () {
    if (!map.canRotate) return showBill('هالموبايل ما بيدعم لفّ الخريطة. الشمال دايماً لفوق.');
    if (follow || Math.abs(map.bearing()) > 1) { setFollow(false); map.ease({ bearing: 0 }); return; }
    if (dirNow == null || !me) return showBill('لسا ما عرفنا اتجاهك. امشي شوي وجرّب كمان مرة.\nوفيك تلفّ الخريطة بإصبعينك، وهالزر بيرجّعها للشمال.');
    setFollow(true); map.ease({ bearing: dirNow, center: me });
  };
  map.onRotate(function (user) {
    if (user && follow) setFollow(false); // لفّها أو حرّكها بإيده
    comp.firstChild.style.transform = 'rotate(' + -map.bearing() + 'deg)';
    paintDir(true);
  });
  heatBtn.onclick = async function () {
    if (heat) { map.remove(heat); heat = null; heatBtn.className = ''; return; }
    var r = await sb.rpc('demand_points');
    if (r.error || !r.data) return showBill('ما قدرنا نجيب أماكن الطلبات');
    if (!r.data.length) return showBill('لسا ما في طلبات كفاية لنرسم الخريطة');
    var mx = r.data[0].n;
    heat = map.circles(r.data.map(function (p) { return [+p.lat, +p.lng, 120 + 280 * p.n / mx, 0.15 + 0.45 * p.n / mx]; }));
    heatBtn.className = 'on';
  };

  // سيارة من فوق (نفس رسمة تطبيق الزبون، بالأخضر)
  var CAR = '<svg width="24" height="42" viewBox="0 0 24 42"><rect x="3" y="2" width="18" height="38" rx="7" fill="#0B5D2E" stroke="#fff" stroke-width="2"/><path d="M6 5.6q2-1.8 4-1.9M18 5.6q-2-1.8-4-1.9" stroke="#FFD84D" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M5.5 13C6 9 18 9 18.5 13l-1 6h-11z" fill="#DCEBE2"/><rect x="6.5" y="19.5" width="11" height="10" rx="2" fill="#12A150"/><path d="M6.5 30h11l.7 4C18 36 6 36 5.8 34z" fill="#DCEBE2"/></svg>';
  // اتجاه السيارة على الخريطة
  var gpsDirAt = 0, dirNow = null, cmp = null, cmpAt = 0, lastDirPt = null;
  function turn(h) {
    if (!meMark) return;
    // من أقرب جهة (من 350 لـ 10 بتلف 20 درجة، مش 340)
    dirNow = dirNow == null ? h : dirNow + ((h - dirNow) % 360 + 540) % 360 - 180;
    if (follow) map.ease({ bearing: dirNow, center: me });
    paintDir(false);
  }
  // السيارة بتلفّ بالنسبة للخريطة. now: الخريطة عم تلفّ، بدون حركة ناعمة حتى ما تتأخر عنها
  function paintDir(now) {
    var d = meMark && meMark.el.querySelector('.dir'); if (!d || dirNow == null) return;
    d.style.transition = now ? 'none' : ''; d.style.transform = 'rotate(' + Math.round(dirNow - map.bearing()) + 'deg)';
  }
  // بوصلة الموبايل: وهو نايم من alpha، وهو واقف بالحامل من الجهة اللي ورا الشاشة (معادلة W3C)
  function heading(e) {
    if (e.webkitCompassHeading != null) return e.webkitCompassHeading;
    if (e.alpha == null || !(e.absolute || e.type === 'deviceorientationabsolute')) return null;
    var k = Math.PI / 180, a = e.alpha * k, b = (e.beta || 0) * k, g = (e.gamma || 0) * k, h = 360 - e.alpha;
    if (Math.abs(e.beta || 0) > 30) h = Math.atan2(-Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g), -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g)) / k;
    var o = window.screen && screen.orientation; return (h + (o && o.angle || 0) + 720) % 360;
  }
  function onCompass(e) {
    // ❗ أثناء الرحلة (curTrip)، البوصلة ممنوعة — تنقلب السيارة من حديد السيارة والحامل
    // نعتمد على GPS heading وقت السرعة، ومن لِحركة ≥12م وقت الوقوف
    if (curTrip) return;
    var h = heading(e); if (h == null || isNaN(h)) return;
    // تنعيم: الحساس بيرجف
    var x = Math.cos(h * Math.PI / 180), y = Math.sin(h * Math.PI / 180);
    cmp = cmp ? [cmp[0] * .8 + x * .2, cmp[1] * .8 + y * .2] : [x, y];
    var now = Date.now(); if (now - cmpAt < 200 || now - gpsDirAt < 5000) return;
    h = (Math.atan2(cmp[1], cmp[0]) * 180 / Math.PI + 360) % 360;
    if (dirNow != null && Math.abs(((h - dirNow) % 360 + 540) % 360 - 180) < 4) return;
    cmpAt = now; turn(h);
  }
  // بس والشاشة ظاهرة (توفير بطارية)
  var cmpEv = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
  function compass() { window.removeEventListener(cmpEv, onCompass); cmp = null; if (alive && !document.hidden) window.addEventListener(cmpEv, onCompass); }
  document.addEventListener('visibilitychange', compass); compass();
  window.capGpsChanged = function () { paintOnline(); if (curTrip) return; shown = null; if (busy) setTimeout(refresh, 500); else refresh(); };
  onCaptainPos(function (p) {
      // (1,4) عمر الموقع بوقت الوصول (وليس ساعة الموبايل): إذا ts جاي أقدم من آخر ts وصل
      //   خلال آخر 15ث، نتجاهله. بعد 15ث نقبله (في حالة ساعة الموبايل رجعت لورا بعد تصحيح).
      var ts = p.timestamp || 0;
      var now = Date.now();
      if (ts && lastTs && ts <= lastTs && (now - lastTsAt) < 15000) return;
      if (ts) { lastTs = ts; lastTsAt = now; }
      // (5) أثناء الرحلة الشغّالة (started فقط، مش "بالطريق للزبون"): تجاهل الدقة السيئة
      if (curStarted && p.coords && p.coords.accuracy != null && p.coords.accuracy > 50) return;
      var first = !me;
      me = [p.coords.latitude, p.coords.longitude];
      meAt = now;
      meAcc = (p.coords && p.coords.accuracy) || 0;
      window.myLatLng = me; // radius.js
      if (!meMark) meMark = map.mark(me, '<div class=carIc><div><div class=dir>' + CAR + '</div></div></div>', 64, 64, 32, 32);
      else meMark.setLatLng(me);
      if (follow) map.ease({ center: me });
      // ماشي: الاتجاه من الـ GPS (أدق). واقف أو heading فاضي: من آخر نقطة مؤكَّدة للجديدة
      // الحد: max(12م, الدقة) — ما يمسك JITTER وقت الـGPS الضعيف
      // bearing: longitude تُضرَب بـ cos(lat) حتى تطابق المسافة الحقيقية
      var hd = p.coords.heading;
      var sp = p.coords.speed;
      // سرعة < 0.8 م/ث: واقف — لا نلفّ السيارة من GPS jitter
      if (sp != null && sp < 0.8) {
        // تحديث النقطة فقط، لا لفّ
        lastDirPt = me;
      } else if (hd != null && !isNaN(hd) && sp > 1.5) {
        gpsDirAt = Date.now(); turn(hd); lastDirPt = me;
      } else if (lastDirPt) {
        var d = kmTo(lastDirPt, me) * 1000;
        if (d >= Math.max(12, meAcc)) {
          var brg = (Math.atan2((me[1] - lastDirPt[1]) * Math.cos(me[0] * Math.PI / 180), me[0] - lastDirPt[0]) * 180 / Math.PI + 360) % 360;
          gpsDirAt = Date.now(); turn(brg); lastDirPt = me;
        }
      } else {
        lastDirPt = me;
      }
      if (first) { map.setView(me, 15); shown = null; refresh(); }
      sendLoc(10000);
  });

  // بنبعت الموقع كل 10 ثواني وقت الحركة، وكل 30 ثانية لو الكابتن واقف (ليضل ظاهر للزبائن)
  function sendLoc(gap) {
    if (!me || !(online || curTrip) || Date.now() - lastSent < gap) return;
    if (!curTrip && capGpsOff()) return; // ما منبعت موقع قديم على إنه جديد
    // (1) برحلة شغّالة: إذا me قديم (>15ث)، اطلب موقع جديد (مشترك) قبل الإرسال. فشل → ما تبعت.
    if (curStarted && (Date.now() - meAt) > 15000) {
      if (!navigator.onLine || srvOn === false) return;
      requestFreshLoc().then(function (p) {
        if (!p || !p.coords || (p.coords.accuracy != null && p.coords.accuracy > 50)) return;
        // اقفل lastSent قبل capFeedPos: posListeners → sendLoc(10000) → يُرفض بالgap
        lastSent = Date.now();
        if (window.capFeedPos) window.capFeedPos(p); // يحدّث me و meAt عبر onCaptainPos
        var sc = stableCoords(p.coords.latitude, p.coords.longitude);
        lastSentMe = sc;
        sb.rpc('update_my_location', { p_lat: sc[0], p_lng: sc[1] }).then(function () {});
      });
      return;
    }
    lastSent = Date.now();
    var sc = stableCoords(me[0], me[1]);
    lastSentMe = sc;
    sb.rpc('update_my_location', { p_lat: sc[0], p_lng: sc[1] }).then(function () {});
  }

  // المسافة بين الكابتن والزبون: "350 متر" أو "1.2 كم"، ووقت تقريبي (25 كم/س جوا المدينة)
  function distTxt(km) {
    km = Math.max(0, +km || 0);
    var d = km < 1 ? Math.max(10, Math.round(km * 100) * 10) + ' متر' : km.toFixed(1) + ' كم';
    var m = Math.max(1, Math.round(km / 25 * 60));
    return d + (km < 0.15 ? '' : ' · تقريباً ' + m + (m === 1 ? ' دقيقة' : m <= 10 ? ' دقايق' : ' دقيقة'));
  }
  function add(parent, tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }

  // سطر الحالة تحت: دائرة + عنوان + شرح
  function state(p, t, sub, off) {
    var w = add(p, 'div', '', 'rwait' + (off ? ' off' : '')); add(w, 'span');
    var d = add(w, 'div'); add(d, 'b', t).style.cssText = 'display:block;font-size:18px'; add(d, 'div', sub, 'rmut');
  }
  function clearRoute() {
    map.remove(goalMark); map.remove(line);
    goalMark = line = routed = null;
    // fitted لا يُصفَّر داخل الرحلة (map.fit مرة واحدة لكل وجهة)
    // لكن إذا ما في رحلة (curTrip==null)، نصفّره حتى الرحلة الجديدة لنفس المكان تنقرّب عليها
    if (!curTrip) {
      fitted = null;
      if (tripMeBtn) tripMeBtn.style.display = 'none';
      // فقط لما رحلة تنتهي فعلاً (_lastKey موجود) — مش مع كل رسم لقائمة الطلبات
      if (showRide._lastKey) {
        showRide._lastKey = null;
        setFollow(false);
        if (map && map.ease) map.ease({ bearing: 0 });
      }
    }
  }

  async function drawRoute(goal) {
    var key = goal.join();
    if (routed === key) return;
    clearRoute();
    routed = key;
    goalMark = map.mark(goal, '<svg width="30" height="40" viewBox="0 0 28 38"><path d="M14 1C7.4 1 2 6.4 2 13c0 9.2 12 24 12 24s12-14.8 12-24C26 6.4 20.6 1 14 1z" fill="#12A150" stroke="#fff" stroke-width="2"/><circle cx="14" cy="13" r="4.5" fill="#fff"/></svg>', 30, 40, 15, 40);
    if (!me) { map.setView(goal, 15); routed = null; return; }
    var pts = [me, goal], km = kmTo(me, goal), min = null;
    try {
      var j = await (await fetch('https://router.project-osrm.org/route/v1/driving/' +
        me[1] + ',' + me[0] + ';' + goal[1] + ',' + goal[0] + '?overview=full&geometries=geojson')).json();
      pts = j.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
      km = j.routes[0].distance / 1000;
      min = Math.ceil(j.routes[0].duration / 60);
    } catch (e) {}
    if (routed !== key) return;
    map.remove(line);
    line = map.line(pts);
    // ❗ fit مرة واحدة لكل وجهة (مش كل ما يتغيّر meter_km)
    if (fitted !== key) { map.fit(pts); fitted = key; }
    // ❗ أثناء الرحلة (started)، p._meter مركّب والعداد هو من يحدّث rkm/rmin
    // drawRoute كانت تكتب عليهم طول الطريق ووقته الباقي، فينطّوا بين قيمتين كل ما ينرسم من جديد
    if (q('rpanel') && q('rpanel')._meter) return;
    if (q('rkm')) q('rkm').textContent = km.toFixed(1) + ' كم';
    if (q('rmin')) q('rmin').textContent = min === null ? '-' : (window.fmtMin ? fmtMin(min, min >= 60) : min + ' دقيقة');
  }

  // تفاصيل الطلب: ملاحظة، عدد الركاب، الشنط، وتقييم الزبون
  function extrasLine(o) {
    var bits = [];
    if (o.for_other || o.booked_by) bits.push('طالبها لشخص ثاني' + (o.booked_by ? ' (' + o.booked_by + ')' : ''));
    if (+o.passengers > 1) bits.push(o.passengers + ' ركاب');
    if (+o.bags > 0) bits.push(o.bags + (o.bags > 1 ? ' شنط' : ' شنطة'));
    var c = o.cust || {};
    bits.push(+c.trips ? 'الزبون: ' + c.trips + ' رحلة' + (c.rating != null ? ' · ⭐\u00A0' + c.rating : '') : 'زبون جديد');
    return bits.join(' · ');
  }
  function addExtras(parent, o) {
    add(parent, 'div', extrasLine(o), 'rmut').style.marginTop = '6px';
    if (o.note) { var n = add(parent, 'div', 'ملاحظة: ' + o.note, 'rnote'); }
  }
  // السعر وقت الرحلة: نفس حسبة السيرفر الحالية (final_price) — est كبديل لما الـGPS ضعيف وسقف 1.2
  // (القاعدة الجديدة "بلا سقف" ما انطبقت على السيرفر بعد؛ لما تنطبق منرجع نعرض العداد الصافي)
  function liveFare(est, k) {
    var f = window.meterFare ? meterFare(k) : 0;
    if (est == null) return f;
    est = +est;
    if (!(k > 0) || f < est * 0.5) return est;
    return Math.min(f, Math.round(est * 1.2));
  }
  function kmTo(a, b) {
    var R = 6371, r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2);
    return 2 * R * Math.asin(Math.sqrt(x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y));
  }
  function clock(sec) {
    sec = Math.max(0, Math.floor(sec)); var p = function (n) { return String(n).padStart(2, '0'); };
    return sec >= 3600 ? Math.floor(sec / 3600) + ':' + p(Math.floor(sec / 60) % 60) + ':' + p(sec % 60) : p(Math.floor(sec / 60)) + ':' + p(sec % 60);
  }
  var liveH = null;
  setInterval(function () { if (alive && online && !curTrip && document.visibilityState === 'visible') goOnline(); }, 180000);
  function showRide(t) {
    clearInterval(liveH);
    var p = q('rpanel');
    p.innerHTML = ''; p._meter = null;
    // أثناء المشوار: الخريطة تتبّع الكابتن تلقائياً + زر رجوع مرئي
    if (tripMeBtn) tripMeBtn.style.display = 'block';
    // تقريب + تتبّع مرة واحدة لكل رحلة + حالة (مش مع كل تحديث meter_km)
    var tripKey = (t && t.trip_id) + ':' + (t && t.status);
    if (tripKey !== showRide._lastKey) {
      showRide._lastKey = tripKey;
      if (me) { setFollow(true); map.ease({ center: me }); }
      // بعد 4ث نتقرّب على السيارة (زووم 17) إذا الكابتن ما حرّك الخريطة
      setTimeout(function () {
        if (showRide._lastKey === tripKey && follow && me) map.ease({ center: me, zoom: 17 });
      }, 4000);
    }
    var top = add(p, 'div', '', 'rrow');
    add(top, 'b', (t.name || 'زبون'), 'rh');
    var links = add(top, 'div', '', 'rrow');
    var phone = String(t.phone || '').replace(/\D/g, '');
    if (phone) {
      [['واتساب', 'https://wa.me/' + phone.replace(/^00/, '').replace(/^0/, '963')],
       ['اتصال', 'tel:' + phone]].forEach(function (x) {
        var a = add(links, 'a', x[0], 'b');
        a.href = x[1];
        if (x[0] === 'واتساب') { a.target = '_blank'; a.classList.add('wa'); }
      });
    }
    var started = t.status === 'started';
    curStarted = started; // (5) فلاتر GPS بس أثناء الرحلة الشغّالة
    // t.fare_snapshot من current_ride (بعد تطبيق ملف الأجرة الكبير — قبلها = null، فـfallback آمن لـLIVE)
    waitTrip(started ? t.trip_id : null, t.price == null, t.meter_km, t.fare_snapshot);
    // كل معلومة بسطر لحالها (بدل سطر واحد مفصول بـ |)
    var info = add(p, 'div', '', 'rcard');
    add(info, 'div', started ? 'الوجهة: ' + (t.dest_name || '-') : 'مكان الزبون: ' + (t.pickup_name || '-')).style.fontWeight = '800';
    if (!started) add(info, 'div', 'الأجرة: ' + (t.price == null ? 'بالعداد' : t.price)); // وقت الرحلة الأجرة بلوحة العداد تحت (ومشان زر الإنهاء يضل بالشاشة)
    if (t.promo_code) add(info, 'div', 'الزبون معه كود خصم' + (+t.discount ? ': بيدفعلك ' + (t.price - t.discount) + ' والباقي على التطبيق' : ' (بينحسب آخر الرحلة)'), 'rmut');
    if (!started) addExtras(info, t); // وقت الرحلة منخفف الشاشة مشان يبيّن العداد وزر الإنهاء
    if (window.ylChat && t.trip_id) {
      ylChat.watch(t.trip_id);
      var cb = ylChat.button('رسالة'); cb.className += ' b'; links.insertBefore(cb, links.firstChild);
      cb.onclick = function () { ylChat.open('رسائل مع ' + (t.name || 'الزبون')); };
      ylChat.badge();
    }
    // لوحة العداد وقت الرحلة: الأجرة لهلأ والمسافة والوقت والباقي
    if (started) {
      var mp = add(p, 'div', '', 'rmeter');
      add(mp, 'div', 'الأجرة لهلأ · بالليرة الجديدة', 'rmut');
      var big = add(mp, 'div', '', 'rfare');
      var bar = add(add(mp, 'div', '', 'rbar'), 'i');
      var lim = add(mp, 'div', '', 'rmut');
      var est = t.est_price != null ? +t.est_price : (t.price != null ? +t.price : null);
      var st0 = t.started_at ? new Date(t.started_at).getTime() : Date.now();
      var paint = function () {
        var k = meterKm(t.trip_id) || +t.meter_km || 0, f = liveFare(est, k);
        // k = 0: بانتظار GPS. f == null: الأسعار لسا ما وصلت
        big.textContent = (k <= 0) ? 'بانتظار GPS' : (f == null ? 'عم نحسب السعر' : f);
        // est يُعرَض كمرجع فقط — بلا سقف 1.2، القاعدة الجديدة: الكم × السعر
        if (est != null) { lim.textContent = 'السعر اللي شافه الزبون: ' + est + ' · الكم: ' + k.toFixed(1) + ' كم'; }
        else { lim.textContent = 'رحلة بالعداد: ' + k.toFixed(1) + ' كم'; }
        bar.parentNode.style.display = 'none';
        var rk = q('rkm'), rm = q('rmin');
        if (rm) rm.textContent = clock((srvNow() - st0) / 1000);
        if (rk) rk.textContent = k.toFixed(1) + ' كم';
        var left = q('rleft');
        if (left) left.textContent = me && t.dest_lat != null ? (kmTo(me, [+t.dest_lat, +t.dest_lng]) * 1.3).toFixed(1) + ' كم' : '-';
      };
      p._meter = paint;
    }
    var boxes = add(p, 'div', '', 'rrow');
    boxes.style.marginTop = '10px';
    (started ? [['المسافة', 'rkm'], ['الوقت', 'rmin'], ['باقي تقريبًا', 'rleft']] : [['الوقت', 'rmin'], ['المسافة', 'rkm']]).forEach(function (x) {
      var b = add(boxes, 'div', x[0], 'rbox');
      add(b, 'b', '-').id = x[1];
    });
    if (p._meter) { p._meter(); liveH = setInterval(p._meter, 1000); }
    var lat = started ? t.dest_lat : t.pickup_lat, lng = started ? t.dest_lng : t.pickup_lng;
    clearRoute();
    if (lat != null && lng != null) {
      var nav = add(started ? p : boxes, 'a', 'ملاحة', 'b');
      if (started) nav.style.cssText = 'display:flex;justify-content:center;margin-top:10px';
      nav.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
      nav.target = '_blank';
      nav.addEventListener('click', function (ev) {
        try { if (sessionStorage.getItem('cap_navtip')) return; sessionStorage.setItem('cap_navtip', '1'); } catch (e) {}
        // أول مرة: منبيّن التنبيه قبل ما تنفتح الخرائط (وبعد "تمام" منفتحها)
        if (!window.ylMsg) return;
        ev.preventDefault(); var href = nav.href;
        ylMsg('لما تكون بالخرائط، تطبيقنا ما بيقدر يبعت موقعك. ارجع عالتطبيق كل شوي، وخصوصاً لما توصل.').then(function () { window.open(href, '_blank'); });
      });
      drawRoute([Number(lat), Number(lng)]);
    }
    var step = t.status === 'coming' ? ['وصلت للزبون', 'arrived']
      : t.status === 'arrived' ? ['بدء الرحلة', 'started'] : ['إنهاء الرحلة', 'finished'];
    var btn = add(p, 'button', step[0], 'big');
    btn.onclick = async function () {
      btn.disabled = true;
      var act = { trip: t.trip_id, status: step[1], km: meterKm(t.trip_id), at: new Date().toISOString() };
      if (step[1] === 'finished') {
        window._rateTrip = t.trip_id; // لتقييم الزبون بعد الرحلة
        // (3,4) قبل الإنهاء: اطلب موقع جديد (مشترك مع sendLoc إذا طلب شغّال) → track() + update_my_location → أعد act.km
        // بدون نت، أو srvOn=false، أو مع طلبات معلّقة بالطابور: ما نستنى — نكمل فوراً
        if (navigator.onLine && srvOn !== false && !queue().length) {
          var _oldText = btn.textContent;
          // ❗ منضيف للنص بدل ما نبدّله: summary.js بيدوّر على زر "إنهاء الرحلة"، ولو اختفى النص بيعتبر الرحلة خلصت وبينطفي تقييم الزبون (CAP-04)
          btn.textContent = _oldText + ' …';
          try {
            var freshLoc = await requestFreshLoc();
            if (freshLoc && freshLoc.coords && freshLoc.coords.accuracy != null && freshLoc.coords.accuracy <= 50) {
              // اقفل lastSent قبل capFeedPos: posListeners → sendLoc(10000) → يُرفض بالgap
              lastSent = Date.now();
              // مرّره بنفس مسار watchPosition: track() يحدث km المحلي + posListeners يحدث me
              if (window.capFeedPos) window.capFeedPos(freshLoc);
              var sc2 = stableCoords(freshLoc.coords.latitude, freshLoc.coords.longitude);
              lastSentMe = sc2;
              try { await sb.rpc('update_my_location', { p_lat: sc2[0], p_lng: sc2[1] }); } catch (e) {}
              // (2) أعد حساب act.km بعد تحديث العداد
              act.km = meterKm(t.trip_id);
            }
          } catch (e) {}
          btn.textContent = _oldText;
        }
      }
      var r = queue().length ? { error: { message: 'offline' } }
        : await withTimeout(sb.rpc('set_trip_status', { p_trip: t.trip_id, p_status: step[1], p_wait_seconds: waitSecs(t.trip_id), p_km: act.km, p_at: act.at }), 12000);
      if (r.error && isNet(r.error)) {
        // ما في نت: منحفظ الكبسة ومنكمّل الرحلة عادي
        net(false);
        if (step[1] === 'finished') {
          // ❗ 1) احفظ الرحلة أولاً — أي غلط بحساب العرض ما يضيّع الرحلة
          lsSet('cap_q', queue().concat([act])); lsSet('cap_ride', null);
          // 2) احسب est. waitDone يُؤجَّل لأنه يصفّر SNAP (عبر waitTrip(null))
          var est = null;
          try {
            est = (t.fare_snapshot && window.meterFare) ? meterFare(act.km) : null;
            if (est != null) est = Math.max(0, est - (+t.discount || 0));
            else est = t.price != null ? t.price - (+t.discount || 0) : (window.meterFare ? meterFare(act.km) : null);
            act.shown = est;
          } catch (e) {}
          // 3) حدّث act الموجود بالطابور (مش concat ثاني — يسبب طلبين عند flush)
          lsSet('cap_q', queue().map(function (a) { return a.trip === act.trip && a.status === act.status ? act : a; }));
          // 4) الآن waitDone يصفّر SNAP — بعد أن est حُسبت
          curTrip = null; curStarted = false; lastSentMe = null; waitDone(t.trip_id, null, t.promo_code); shown = 'queued'; queuedPanel();
          showBill('ما في نت، بس الرحلة انحفظت ✅' + (est != null ? '\nالمبلغ التقريبي من الزبون: ' + Math.round(est).toLocaleString('en') + ' (بالليرة السورية الجديدة)' : '\nالمبلغ رح يحسبه السيرفر لما يرجع النت') + '\nرح تنبعت للسيرفر لحالها لما يرجع النت');
        } else {
          lsSet('cap_q', queue().concat([act]));
          var nt = Object.assign({}, t, { status: step[1] }); lsSet('cap_ride', nt);
          shown = null; showRide(nt);
        }
        return;
      }
      ping('ride');
      if (r.error) { btn.disabled = false; return showBill(/too_far_from_customer/.test(r.error.message) ? 'إنت لسا بعيد عن مكان الزبون (أكتر من 500 متر). لما توصل جرّب كمان مرة' : /location_stale/.test(r.error.message) ? 'موقعك ما وصل للسيرفر من شوي. تأكد إن الموقع (GPS) والنت شغّالين، واستنى ثواني وجرّب كمان مرة' : (window.ylErr ? ylErr(r.error) : 'صار خطأ، جرّب كمان مرة')); }
      net(true);
      if (step[1] === 'finished') { if (window.sendPath) sendPath(t.trip_id); window._billInfo = { trip: t.trip_id, km: act.km, from: t.pickup_name, to: t.dest_name, min: t.started_at ? Math.round((Date.now() - new Date(t.started_at).getTime()) / 60000) : null, name: t.name, phone: t.phone, car: t.car }; curTrip = null; curStarted = false; lastSentMe = null; lsSet('cap_ride', null); waitDone(t.trip_id, r.data != null ? r.data : t.price, t.promo_code); }
      refresh();
    };
    if (t.status === 'arrived') {
      // الزبون ما إجا: بيصير متاح بعد 5 دقايق من الوصول
      var ns = add(p, 'button', '', 'rns');
      var at = t.arrived_at ? new Date(t.arrived_at).getTime() : Date.now();
      var tickNs = function () {
        var left = 300 - (Date.now() - at) / 1000;
        ns.disabled = left > 0;
        ns.textContent = left > 0 ? 'الزبون ما إجا (بعد ' + clock(left) + ')' : 'الزبون ما إجا، إلغاء بدون ما ينحسب عليك';
      };
      tickNs(); liveH = setInterval(tickNs, 1000);
      ns.onclick = async function () {
        ns.disabled = true;
        var r = await sb.rpc('driver_cancel_trip', { p_reason: 'no_show' });
        ping('ride');
        if (r.error) { ns.disabled = false; return showBill(/wait_5/.test(r.error.message) ? 'لازم تستنى 5 دقايق من وصولك' : 'ما زبط، جرّب كمان مرة'); }
        curTrip = null; curStarted = false; lastSentMe = null; waitTrip(null); lsSet('cap_ride', null); showBill('انلغت الرحلة لأن الزبون ما إجا ✅'); shown = null; refresh();
      };
    }
    if (t.status === 'coming' || t.status === 'arrived') {
      var cx = add(p, 'button', 'إلغاء الرحلة');
      cx.style.cssText = 'width:100%;justify-content:center;margin-top:10px;background:transparent;border:1.5px solid var(--line);color:var(--muted)';
      cx.onclick = askCancel;
    }
    // طوارئ: اتصال بـ 112 + تنبيه فوري للإدارة مع موقع الكابتن
    var sos = add(p, 'button', '🚨 طوارئ');
    sos.style.cssText = 'width:100%;justify-content:center;margin-top:10px;background:transparent;border:1.5px solid #d92d20;color:#d92d20';
    sos.onclick = async function () {
      if (!(await ylAsk('بدك تتصل بالطوارئ (112) وتبعت تنبيه للإدارة مع موقعك؟'))) return;
      sb.rpc('report_sos_captain', { p_lat: me ? me[0] : null, p_lng: me ? me[1] : null }).then(function () {}, function () {});
      location.href = 'tel:112';
    };
  }

  // تنبيه لما يوصل طلب جديد ما شفناه قبل
  var seenOrders = {};
  function alertNew(list) {
    var fresh = list.filter(function (o) { return !seenOrders[o.id]; });
    list.forEach(function (o) { seenOrders[o.id] = 1; });
    // الطلب اللي رن صار مش بالقائمة؟ (كابتن ثاني أخده، أو انتهت مهلته) — سكّت حتى لو في طلبات تانية
    if (window.ylRingingOrderId) {
      var rId = ylRingingOrderId();
      if (rId && !list.find(function (o) { return o.id === rId; }) && window.ylStopOrderTone) ylStopOrderTone();
    }
    if (fresh.length && window.ylAlert) {
      var o = fresh[0];
      ylAlert({ title: 'طلب جديد 🚕', tag: 'order', orderId: o.id, body: (o.price == null ? 'بدون وجهة (بالعداد)' : o.price) + ' · من ' + (o.pickup_name || '-') });
    }
  }

  // الكابتن بيلغي الرحلة مع السبب
  var CANCEL_REASONS = ['الزبون ما طلع / ما إجا', 'ما قدرت أتواصل مع الزبون', 'الزبون طلب مني ألغي', 'العنوان غلط أو بعيد كثير', 'عطل بالسيارة', 'سبب ثاني'];
  function askCancel() {
    var bg = document.createElement('div');
    bg.id = 'rcx';
    bg.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;direction:rtl;font-family:Cairo,sans-serif';
    var bx = add(bg, 'div');
    bx.style.cssText = 'width:100%;max-height:88vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:24px 24px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom))';
    add(bx, 'b', 'ليش بدك تلغي الرحلة؟').style.cssText = 'display:block;font-size:20px';
    add(bx, 'div', 'الزبون رح يشوف السبب', 'rmut').style.marginBottom = '10px';
    var pick = null, other = document.createElement('textarea'), ok = document.createElement('button');
    CANCEL_REASONS.forEach(function (t) {
      var b = add(bx, 'button', t);
      b.setAttribute('data-r', '1');
      b.style.cssText = 'display:block;width:100%;text-align:right;margin:0 0 8px;padding:14px;border-radius:14px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font:700 15px Cairo,sans-serif';
      b.onclick = function () {
        pick = t;
        bx.querySelectorAll('button[data-r]').forEach(function (x) { x.style.borderColor = 'var(--line)'; });
        b.style.borderColor = 'var(--gold)';
        other.style.display = t === 'سبب ثاني' ? 'block' : 'none';
        ok.disabled = false; ok.style.opacity = 1;
      };
    });
    other.placeholder = 'اكتب السبب...'; other.maxLength = 150;
    other.style.cssText = 'display:none;width:100%;box-sizing:border-box;min-height:60px;margin-bottom:8px;padding:10px;border-radius:14px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font:600 15px Cairo,sans-serif';
    bx.appendChild(other);
    ok.className = 'rok'; ok.textContent = 'تأكيد إلغاء الرحلة'; ok.disabled = true;
    ok.style.cssText = 'display:block;width:100%;padding:16px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:800 17px Cairo,sans-serif;opacity:.45';
    bx.appendChild(ok);
    var no = add(bx, 'button', 'رجوع');
    no.style.cssText = 'display:block;width:100%;padding:14px;margin-top:8px;border:0;background:none;color:var(--ink);font:800 16px Cairo,sans-serif';
    no.onclick = function () { bg.remove(); };
    ok.onclick = async function () {
      ok.disabled = true; ok.textContent = 'عم نلغي...';
      var reason = pick === 'سبب ثاني' && other.value.trim() ? other.value.trim() : pick;
      var r = await sb.rpc('driver_cancel_trip', { p_reason: reason });
      ping('ride');
      bg.remove();
      if (r.error) { showBill(r.error.message.indexOf('nothing_to_cancel') > -1 ? 'ما بتقدر تلغي، الرحلة بلشت أو خلصت' : 'ما زبط الإلغاء، جرّب كمان مرة'); }
      else { curTrip = null; curStarted = false; lastSentMe = null; waitTrip(null); showBill('انلغت الرحلة ✅ وصار فيك تستلم طلبات'); }
      shown = null; refresh();
    };
    document.body.appendChild(bg);
  }

  function showOrders(list) {
    clearInterval(liveH);
    if (window.ylChat) ylChat.stop();
    waitTrip(null);
    // الطلبات اختفت: سكّت نغمة الطلب
    if (!list.length && window.ylStopOrderTone) ylStopOrderTone();
    alertNew(list);
    var p = q('rpanel');
    p.innerHTML = '';
    clearRoute();
    if (list.length) add(p, 'b', 'طلبات قريبة منك (' + list.length + ')', 'rh');
    else if (srvOn === false) state(p, 'ما في اتصال', 'النت ضعيف أو مقطوع. ما رح توصلك طلبات لحد ما يرجع.', 1);
    else if (me) state(p, 'إنت متصل', 'بانتظار طلبات قريبة، ورح يرن أول ما يجيك طلب.');
    else if (capGpsState() === 'weak') {
      state(p, 'إشارة الموقع ضعيفة', 'موقعك شغّال بس ما عم يلقط. اطلع لمكان مكشوف أو قرّب من الشباك.', 1);
      askBtn(p, 'جرّب كمان مرة', 0);
    } else state(p, 'عم نحدد موقعك...', 'ثواني وبتبلّش توصلك الطلبات.');
    list.forEach(function (o) {
      var c = add(p, 'div', '', 'rcard'); c.setAttribute('data-oid', o.id);
      var hd = add(c, 'div', '', 'rrow');
      add(hd, 'span', o.price == null ? 'بالعداد' : o.price, 'rprice');
      if (o.km != null) {
        var dk = add(c, 'div', 'الزبون بعيد عنك ' + distTxt(o.km), 'rdist');
        dk.style.cssText = 'font-weight:800;font-size:16px;color:var(--brand);margin:6px 0 2px';
      }
      var pa = add(c, 'div', '', 'rpt a'); add(pa, 'i'); add(pa, 'span', 'من: ' + (o.pickup_name || '-'));
      var pb = add(c, 'div', '', 'rpt b'); add(pb, 'i'); add(pb, 'span', 'إلى: ' + (o.dest_name || '-'));
      addExtras(c, o);
      var btn = add(c, 'button', 'قبول الرحلة', 'big');
      btn.onclick = async function () {
        btn.disabled = true;
        if (window.ylStopOrderTone) ylStopOrderTone();
        var r = await sb.rpc('accept_order', { p_order_id: o.id });
        ping('orders'); ping('ride');
        if (r.error) {
          var m = r.error.message;
          showBill(m.indexOf('own_order') > -1 ? 'هاد طلبك إنت، ما بتقدر تقبله' : m.indexOf('order_taken') > -1 ? 'الطلب أخده كابتن ثاني' : m.indexOf('order_expired') > -1 ? 'هاد الطلب انتهت مهلته' : m.indexOf('driver_busy') > -1 ? 'عندك رحلة شغّالة، خلّصها أول' : m.indexOf('no_car') > -1 ? 'ما في سيارة مسجّلة على حسابك، تواصل مع الإدارة' : m.indexOf('driver_offline') > -1 ? 'لازم تكون متصل لتقبل طلبات' : m.indexOf('location_stale') > -1 ? 'موقعك ما وصل للسيرفر من شوي. تأكد إن الموقع والنت شغّالين وجرّب كمان مرة' : m.indexOf('not_your_turn') > -1 ? 'هالطلب لسا لكابتن أقرب منك. إذا ما أخده خلال ثواني بيوصلك' : m.indexOf('too_far') > -1 ? 'إنت بعيد كتير عن هالزبون' : m.indexOf('wallet_low') > -1 ? 'رصيد محفظتك خلص. اشحنها لترجع توصلك الطلبات' : (window.ylErr ? ylErr(m) : 'صار خطأ، جرّب كمان مرة'));
          shown = null;
        }
        refresh();
      };
    });
  }

  function askBtn(p, t, main) {
    var b = add(p, 'button', t, main ? 'big' : ''); b.type = 'button';
    b.style.cssText = main ? 'min-height:54px;padding:12px;margin-top:14px;font-weight:800' : 'width:100%;justify-content:center;min-height:48px;margin-top:12px;border:1.5px solid var(--line)';
    b.onclick = async function () {
      b.disabled = true; b.textContent = 'عم نجرّب...';
      var before = capGpsState(), now = await capGpsAsk();
      if (b.isConnected) { b.disabled = false; b.textContent = t; }
      // لسا مطفي أو ممنوع: ما بيقدر التطبيق يفعّله لحاله، فمندلّه وين
      if (now === before && capGpsOff()) { gpsHelp = true; shown = null; refresh(); }
    };
    return b;
  }
  // الموقع مطفي أو ممنوع: ما بتوصله طلبات (الطلب بيروح لأقرب كابتن)
  var gpsHelp = false;
  function gpsPanel(st) {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    var w = add(p, 'div', '', 'rgps'); w.setAttribute('role', 'alert');
    var ic = add(w, 'span'); ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/><path d="M3 3l18 18"/></svg>';
    add(w, 'b', st === 'off' ? 'موقعك مطفي' : 'التطبيق ممنوع من الموقع');
    add(w, 'div', 'فعّله لتستلم الطلبات. الطلب بيروح لأقرب كابتن، وبدون موقعك ما منعرف وينك.', 'rmut');
    askBtn(p, 'فعّل الموقع', 1);
    if (!gpsHelp) return;
    var h = add(p, 'div', '', 'rcard'); add(h, 'b', 'كيف بفعّله؟');
    var apk = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
    var o = add(h, 'ol'); o.style.cssText = 'margin:4px 0 0;padding-inline-start:20px';
    (st === 'off' ? ['انزل بإصبعك من فوق الشاشة لتحت', 'اكبس على "الموقع" أو "Location" ليصير شغّال', 'ارجع للتطبيق، وبيكمّل لحاله']
      : apk ? ['افتح إعدادات الموبايل ← التطبيقات', 'اختار Yalla Captain ← الأذونات ← الموقع', 'اختار "السماح أثناء استخدام التطبيق"، وارجع لهون']
      : ['اكبس على العلامة جنب عنوان الموقع فوق', 'الأذونات ← الموقع ← سماح', 'حدّث الصفحة']).forEach(function (t) { add(o, 'li', t); });
  }
  // الرحلة خلصت بلا نت: شاشة واضحة بدل ما تضل شاشة الرحلة القديمة
  function queuedPanel() {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    var c = add(p, 'div', '', 'rcard');
    add(c, 'b', '✅ انحفظت نهاية الرحلة').style.cssText = 'display:block;font-size:17px';
    add(c, 'div', 'ناطرين يرجع النت لنبعتها للسيرفر. ما بتوصلك طلبات جديدة لحد ما تنبعت. 📶');
    var b = add(c, 'button', 'جرّب ابعتها هلأ');
    b.type = 'button';
    b.style.cssText = 'display:block;width:100%;margin-top:10px;padding:12px;border:0;border-radius:14px;background:var(--brand);color:#fff;font:800 15px Cairo,sans-serif';
    b.onclick = function () { shown = null; refresh(); };
  }
  // رصيده وصل لحد التوقيف: ما بيوصله طلبات لحد ما يشحن
  var wal = null, walAt = 0;
  var sentOffers = {}; // الطلبات اللي سجّلنا عرضها (mark_offers_shown)
  function walletLow(w) {
    waitTrip(null); clearRoute();
    var p = q('rpanel'); p.innerHTML = '';
    add(p, 'b', 'ما رح توصلك طلبات هلأ', 'rh');
    var c = add(p, 'div', '', 'rcard');
    add(c, 'b', 'رصيد محفظتك خلص').style.cssText = 'display:block;font-size:17px';
    var r = add(c, 'div', '', 'rrow'); add(r, 'span', 'رصيدك هلأ'); add(r, 'b', Math.round(+w.balance || 0).toLocaleString('en')).dir = 'ltr';
    add(c, 'div', 'اشحن محفظتك لترجع توصلك الطلبات. لازم يصير رصيدك أكتر من ' + Math.round(+w.stop || 0).toLocaleString('en') + '.');
    [['تواصل معنا للشحن', 'support', 1], ['عندي كود شحن', 'wallet', 0]].forEach(function (x) {
      var b = add(c, 'button', x[0]); b.type = 'button';
      b.style.cssText = 'display:block;width:100%;margin-top:10px;padding:12px;min-height:48px;border-radius:14px;font:800 15px Cairo,sans-serif;' + (x[2] ? 'border:0;background:var(--brand);color:#fff' : 'border:1.5px solid var(--line);background:none;color:var(--ink)');
      b.onclick = function () { var m = window.cmRoot && cmRoot.querySelector('[data-go=' + x[1] + ']'); if (m) m.click(); };
    });
  }
  async function refresh() {
    if (!alive || busy) return;
    busy = true;
    try {
      if (!(await flush())) throw { message: 'offline' };
      var r = await withTimeout(sb.rpc('current_ride'), 15000);
      if (r.error) throw r.error;
      net(true);
      var data = r.data, render = showRide;
      lsSet('cap_ride', data || null);
      window.capOnTrip = !!data;
      if (window.capGps) capGps(online || !!data);
      if (online && !data) capGpsProbe(); // بيكشف إذا طفّى الموقع وهو متصل
      if (data) curTrip = data.trip_id;
      else if (curTrip) { curTrip = null; curStarted = false; lastSentMe = null; showBill('الزبون ألغى الرحلة ❌'); window.ylAlert && ylAlert({ title: 'الزبون ألغى الرحلة', tones: [660, 440], tag: 'trip' }); }
      if (!data && !online) {
        data = 'offline';
        render = function () {
          waitTrip(null); clearRoute();
          var p = q('rpanel'); p.innerHTML = '';
          state(p, 'إنت غير متصل', 'ما بتوصلك طلبات لحد ما تتصل.', 1);
        };
      } else if (!data && capGpsOff()) {
        data = 'gps:' + capGpsState() + gpsHelp; render = function () { gpsPanel(capGpsState()); };
      } else if (!data) {
        gpsHelp = false;
        var o = await withTimeout(sb.rpc('available_orders', { p_lat: me ? me[0] : null, p_lng: me ? me[1] : null }), 15000);
        if (o.error) throw o.error;
        data = o.data || [];
        render = showOrders;
        // ما في طلبات: يمكن لأنو رصيده خلص (السيرفر ما بيبعتله). منسأل كل 20 ثانية مش كل مرة
        if (data.length) wal = null;
        else if (Date.now() - walAt > 20000) {
          walAt = Date.now();
          var ws = await withTimeout(sb.rpc('my_wallet_state'), 15000).catch(function () { return {}; });
          if (!ws.error && ws.data) wal = ws.data.ok ? null : ws.data;
        }
        if (wal) { data = wal; render = walletLow; }
        // تسجيل العرض (للإحصائيات): sb.rpc ما ببعت إلا مع then، ومنبعت كل طلب مرة وحدة
        if (data.length) try {
          var offIds = data.map(function (x) { return x.id; }).filter(function (oid) { return oid && !sentOffers[oid]; });
          if (offIds.length) sb.rpc('mark_offers_shown', { p_order_ids: offIds }).then(function (rr) { if (!rr.error) offIds.forEach(function (oid) { sentOffers[oid] = 1; }); }, function () {});
        } catch (e) {}
      }
      // قائمة الطلبات: المسافة لحالها ما بتعيد رسم الكروت (كانت تنرسم تحت الإصبع كل ما يتحرك الكابتن)
      // الرحلة: meter_km و drv_seen_s يتحدّثون كل ثانية عبر _meter، فنُلغيهم من المقارنة حتى showRide لا تنرسم من جديد
      var isList = render === showOrders;
      var sign;
      if (isList) {
        sign = 'L' + JSON.stringify(data.map(function (o) { var c = Object.assign({}, o); delete c.km; return c; }));
      } else if (data && typeof data === 'object' && data.trip_id) {
        var copy = Object.assign({}, data); delete copy.meter_km; delete copy.drv_seen_s;
        sign = JSON.stringify(copy);
      } else {
        sign = JSON.stringify(data);
      }
      if (sign !== shown) { shown = sign; render(data); map.resize(); }
      else if (isList) data.forEach(function (o) {
        var e = o.km != null && document.querySelector('[data-oid="' + o.id + '"] .rdist');
        if (e) e.textContent = 'الزبون بعيد عنك ' + distTxt(o.km);
      });
    } catch (e) {
      if (isNet(e)) {
        net(false);
        // الرحلة بتضل على الشاشة (من آخر نسخة محفوظة بالموبايل)
        var saved = lsGet('cap_ride');
        if (saved && shown !== 'saved:' + JSON.stringify(saved)) { curTrip = saved.trip_id; shown = 'saved:' + JSON.stringify(saved); showRide(saved); }
        else if (!saved && queue().length) { if (shown !== 'queued') { shown = 'queued'; queuedPanel(); } }
        else if (!saved && !curTrip && !shown) q('rpanel').textContent = queue().length ? 'نهاية الرحلة محفوظة، ورح تنبعت لما يرجع النت 📶' : 'ما في نت هلأ 📶 رح نجيب الطلبات لما يرجع';
        return;
      }
      shown = null;
      // الحساب توقف أو رجع للمراجعة: منرجع لشاشة الحالة الصحيحة بدل خطأ عام للأبد
      if (/driver_not_approved/.test(String((e && e.message) || '')) && !sessionStorage.getItem('cap_na_reload')) {
        try { sessionStorage.setItem('cap_na_reload', '1'); localStorage.removeItem('cap_driver'); } catch (e2) {}
        location.reload();
        return;
      }
      q('rpanel').textContent = window.ylErr ? ylErr(e) : 'صار خطأ، جرّب كمان مرة';
    } finally {
      busy = false;
      // وقت الرحلة زر "أماكن الطلبات" بيختفي (كان يغطي على السيارة والطريق)
      tools.style.display = curTrip ? 'none' : ''; if ((root.className === 'trip') !== !!curTrip) { root.className = curTrip ? 'trip' : ''; if (map) map.resize(); }
      if (curTrip && heat) { map.remove(heat); heat = null; heatBtn.className = ''; }
    }
  }
  refresh();
  // الشاشة ظاهرة: كل 5 ثواني. بالخلفية: كل 15 ثانية (أوفر للنت والبطارية)
  var lastRef = 0;
  timer = setInterval(function () { if (!document.hidden || Date.now() - lastRef >= 15000) { lastRef = Date.now(); refresh(); } sendLoc(30000); }, 5000);
};

(function () {
  var id = null, pos = null, anchor = null, still = 0, total = 0, last = Date.now();
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:60px;left:10px;z-index:9999;background:#222;color:#fff;padding:8px 12px;border-radius:10px;display:none;white-space:pre-line';
  document.body.appendChild(box);
  function load(i, k) { try { return +localStorage.getItem((k || 'wait_') + i) || 0; } catch (e) { return 0; } }
  function save() { try { localStorage.setItem('wait_' + id, total); localStorage.setItem('km_' + id, km); } catch (e) {} }
  // العداد: كيلومترات من الـ GPS وقت الرحلة (لطلبات بدون وجهة بينحسب السعر منها)
  var km = 0, meter = false, kmPt = null, reportedKm = -1;
  // طريق الرحلة: نقطة كل 30 متر تقريبًا، بتنحفظ بالموبايل وبتنبعت آخر الرحلة (حتى لو بعد ما يرجع النت)
  var path = [];
  function loadPath(i) { try { return JSON.parse(localStorage.getItem('path_' + i) || '[]'); } catch (e) { return []; } }
  function addPt(la, lo) {
    var l = path[path.length - 1];
    if (l && Math.hypot((la - l[0]) * 111320, (lo - l[1]) * 111320 * Math.cos(la * Math.PI / 180)) < 30) return;
    path.push([+la.toFixed(5), +lo.toFixed(5)]);
    if (path.length > 2500) path = path.filter(function (p, k) { return k % 2 === 0 || k === path.length - 1; });
    try { localStorage.setItem('path_' + id, JSON.stringify(path)); } catch (e) {}
  }
  window.sendPath = function (i) {
    var pts = i === id ? path : loadPath(i);
    if (!pts.length || !window._sb) return;
    _sb.rpc('save_trip_path', { p_trip: i, p_path: pts }).then(function (r) {
      if (!r.error || !/fetch|network|Failed/i.test(r.error.message || '')) { try { localStorage.removeItem('path_' + i); } catch (e) {} }
    }, function () {});
  };
  // مسارات علقت بالموبايل (النت انقطع وقت الإرسال): منبعتها مرة لما يفتح التطبيق، والسيرفر بيرفض القديم فبتنمسح
  setTimeout(function () {
    if (!navigator.onLine) return;
    try {
      // ما منلمس الرحلة الحالية ولا رحلة لسا إنهاؤها مستني النت
      var busy = {}, r = JSON.parse(localStorage.getItem('cap_ride') || 'null'), q = JSON.parse(localStorage.getItem('cap_q') || '[]') || [];
      if (r && r.trip_id) busy[r.trip_id] = 1;
      q.forEach(function (a) { if (a && a.trip) busy[a.trip] = 1; });
      if (id) busy[id] = 1;
      var ids = Object.keys(localStorage).filter(function (k) { return k.indexOf('path_') === 0 && !busy[k.slice(5)]; }).map(function (k) { return k.slice(5); });
      if (!ids.length || !window._sb) return;
      // بنسأل السيرفر: المخلّصة منبعت مسارها، والملغية منمسحها، والشغّالة منتركها
      _sb.from('trips').select('id,status').in('id', ids).then(function (res) {
        (res.data || []).forEach(function (t) {
          if (t.status === 'finished') window.sendPath(t.id);
          else if (t.status === 'cancelled') { try { localStorage.removeItem('path_' + t.id); } catch (e) {} }
        });
      }, function () {});
    } catch (e) {}
  }, 20000);
  // أسعار العداد: LIVE من fare_settings الحي، SNAP من snapshot الطلب (يحل محل LIVE لما يكون موجود)
  // LIVE يبدأ null إذا ما وصلت، أو من آخر نسخة محفوظة بالموبايل (لمنع 140/200/2/140 الغلط)
  var LIVE = null; try { var _ls = localStorage.getItem('yl_cap_live_fare'); if (_ls) LIVE = JSON.parse(_ls); } catch (e) {}
  var SNAP = null; // { opening_fee, min_fare, free_km, per_km } — قفل طلب نشط، غير هيك null
  function F_val(k) {
    if (SNAP && SNAP[k] != null) return SNAP[k];
    return LIVE ? LIVE[k] : null;
  }
  function fare(k) {
    // أي خانة ناقصة → null (العرض يكتب 'عم نحسب السعر')
    var keys = ['opening_fee', 'min_fare', 'free_km', 'per_km'];
    for (var i = 0; i < keys.length; i++) if (F_val(keys[i]) == null) return null;
    return Math.round(Math.max(F_val('min_fare'), F_val('opening_fee') + Math.max(0, k - F_val('free_km')) * F_val('per_km')));
  }
  window.meterFare = function (k) { return fare(+k || 0); };
  window.meterKm = function (i) { return i === id ? Math.round(km * 1000) / 1000 : load(i, 'km_'); };
  function track(p) {
    if (!id) return;
    var c = p.coords;
    if (c.accuracy && c.accuracy > 50) return;                                // (3) 40 → 50
    if (!kmPt) { kmPt = { la: c.latitude, lo: c.longitude, t: p.timestamp }; if (started) addPt(c.latitude, c.longitude); return; }
    var d = Math.hypot((c.latitude - kmPt.la) * 111320, (c.longitude - kmPt.lo) * 111320 * Math.cos(c.latitude * Math.PI / 180));
    // (2) تجاهل حركة أصغر من max(20م, 1.5×accuracy, سقف 60م) — ولا تحدّث kmPt، ليتجمّع الحركة البطيئة الحقيقية
    var minMove = Math.min(60, Math.max(20, 1.5 * (c.accuracy || 20)));
    if (d < minMove) return;
    var dt = Math.max(1, (p.timestamp - kmPt.t) / 1000);
    if (d / dt < 55) { km += d / 1000; save(); if (started) addPt(c.latitude, c.longitude); }
    kmPt = { la: c.latitude, lo: c.longitude, t: p.timestamp };
  }
  var liveRate = null, snapRate = null, reported = 0, reportedAt = 0;
  try { var _lr = localStorage.getItem('yl_cap_live_rate'); if (_lr) liveRate = +_lr; } catch (e) {}
  function rate_val() { return snapRate != null ? snapRate : (liveRate != null ? liveRate : 0); }
  // تحميل fare_settings مع إعادة محاولة: 5ث إذا فشل، ثم 5د بعد النجاح. حفظ بـlocalStorage لمحاولات لاحقة.
  (function loadFare() {
    if (!window._sb) { setTimeout(loadFare, 5000); return; }
    _sb.from('fare_settings').select('*').limit(1).maybeSingle().then(function (r) {
      if (r && r.data) {
        LIVE = LIVE || {};
        if (r.data.wait_per_minute != null) { liveRate = +r.data.wait_per_minute; try { localStorage.setItem('yl_cap_live_rate', String(liveRate)); } catch (e) {} }
        ['opening_fee', 'min_fare', 'free_km', 'per_km'].forEach(function (k) { if (r.data[k] != null) LIVE[k] = +r.data[k]; });
        try { localStorage.setItem('yl_cap_live_fare', JSON.stringify(LIVE)); } catch (e) {}
        setTimeout(loadFare, 300000); // نجح → 5 دقايق
      } else {
        setTimeout(loadFare, 5000); // فشل → 5 ثواني
      }
    }).catch(function () { setTimeout(loadFare, 5000); });
  })();
  function fee(s) { return Math.floor(s / 60) * rate_val(); }
  // بنبعت عداد الانتظار للسيرفر مشان الزبون يشوفه
  function report() {
    var s = Math.floor(total);
    var k = Math.round(km * 1000) / 1000;
    if (!id || !window._sb || (s === reported && k === reportedKm) || Date.now() - reportedAt < 20000) return;
    reported = s; reportedKm = k; reportedAt = Date.now();
    _sb.rpc('report_wait', { p_trip: id, p_seconds: s, p_km: k }).then(function () {});
  }
  function awake() { if (id && navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }
  window.waitSecs = function (i) { return Math.floor(i === id ? total : load(i)); };
  var started = false;
  window.waitTrip = function (i, m, serverKm, snap) {
    // قفل/فتح أسعار snapshot — قبل i === id لأن الرحلة قد تُستدعى مرتين بـsnap بعد null أول مرة.
    //   رحلة جديدة فيها snap → SNAP يُقفَل. رحلة جديدة بلا snap أو انتهت → SNAP يُصفَّر.
    SNAP = null; snapRate = null;
    if (i && snap && typeof snap === 'object') {
      SNAP = {
        opening_fee: snap.opening_fee != null ? +snap.opening_fee : null,
        min_fare:    snap.min_fare    != null ? +snap.min_fare    : null,
        free_km:     snap.free_km     != null ? +snap.free_km     : null,
        per_km:      snap.per_km      != null ? +snap.per_km      : null
      };
      if (snap.wait_per_minute != null) snapRate = +snap.wait_per_minute;
    }
    if (i === id) return;
    started = !!i; path = i ? loadPath(i) : [];
    id = i; anchor = null; still = 0; total = i ? load(i) : 0;
    meter = !!m; reportedKm = -1;
    kmPt = i && lastPos ? { la: lastPos.coords.latitude, lo: lastPos.coords.longitude, t: lastPos.timestamp } : null; km = i ? Math.max(load(i, 'km_'), +serverKm || 0) : 0;
    box.style.display = 'none'; // العداد صار بلوحة الرحلة
    awake();
  };
  window.waitDone = function (i, price, promo) {
    waitTrip(null);
    try { localStorage.removeItem('wait_' + i); localStorage.removeItem('km_' + i); } catch (e) {}
    // السعر النهائي من السيرفر (فيه الوقوف، ولطلبات العداد فيه الكيلومترات)
    if (price != null) finalBill(Number(price), promo, window._billInfo);
    window._billInfo = null;
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awake(); });
  // متابعة موقع وحدة للتطبيق كله (متابعتين بنفس الوقت ممكن الثانية ما يوصلها موقع إذا الكابتن واقف)
  var posListeners = [], lastPos = null;
  window.onCaptainPos = function (f) { posListeners.push(f); if (lastPos) f(lastPos); };
  // توفير البطارية: GPS دقيق بس وهو متصل أو برحلة، وغير هيك موقع تقريبي
  var gpsId = null, gpsHigh = null;
  window.capGps = function (high, force) {
    if (!navigator.geolocation || (high === gpsHigh && !force)) return;
    gpsHigh = high;
    if (gpsId != null) navigator.geolocation.clearWatch(gpsId);
    gpsId = navigator.geolocation.watchPosition(function (p) {
      pos = p.coords; lastPos = p; track(p); window.capGpsErr = 0; setGps('ok');
      posListeners.forEach(function (f) { try { f(p); } catch (e) {} });
    }, function (e) {
      window.capGpsErr = e && e.code; capGpsProbe(true);
    }, high ? { enableHighAccuracy: true, maximumAge: 5000 } : { enableHighAccuracy: false, maximumAge: 120000 });
  };
  // ضخّ موقع يدوي بنفس مسار watchPosition: يُحدّث العداد (track) وكل مستمعي الموقع
  window.capFeedPos = function (p) {
    if (!p || !p.coords) return;
    pos = p.coords; lastPos = p;
    try { track(p); } catch (e) {}
    posListeners.forEach(function (f) { try { f(p); } catch (e) {} });
  };
  // حالة الموقع: ok شغّال · wait عم ندوّر · weak إشارة ضعيفة · off الـ GPS مطفي بالموبايل · denied التطبيق ممنوع
  var gps = 'wait', gpsAt = Date.now(), probeAt = 0;
  window.capGpsState = function () { return gps; };
  window.capGpsOff = function () { return gps === 'off' || gps === 'denied'; };
  function setGps(v) {
    if (v === gps) return;
    var back = capGpsOff() && v !== 'ok' && v !== 'off' && v !== 'denied';
    gps = v; if (v === 'wait') gpsAt = Date.now();
    if (back) capGps(gpsHigh, true); // رجع فعّله: المتابعة القديمة ممكن تكون ماتت
    if (window.capGpsChanged) capGpsChanged();
  }
  // بالـ APK: إضافة الموقع بتعرف بالزبط إذا الـ GPS مطفي. بالمتصفح: من الإذن ورقم الخطأ
  var plug = window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() && Capacitor.Plugins && Capacitor.Plugins.Geolocation;
  function granted(x) { return x && (x.location === 'granted' || x.coarseLocation === 'granted'); }
  // الموقع مسموح وشغّال: يا وصل، يا لسا عم ندوّر (15 ثانية)، يا الإشارة ضعيفة
  function searching() { setGps(lastPos && !capGpsOff() && gps === 'ok' ? 'ok' : gps === 'weak' || (gps === 'wait' && Date.now() - gpsAt > 15000) ? 'weak' : 'wait'); }
  window.capGpsProbe = async function (now) {
    if (!now && Date.now() - probeAt < 4500) return; probeAt = Date.now();
    var err = window.capGpsErr;
    if (plug) {
      try { var c = await plug.checkPermissions(); if (granted(c) || (c && c.location === 'prompt' && err !== 1)) searching(); else setGps('denied'); } // prompt: السؤال لسا طالع قدامه
      catch (e) { if (/not enabled|disabled/i.test(e && e.message || '')) setGps('off'); else searching(); }
      return;
    }
    if (!navigator.geolocation) return setGps('denied');
    var st = null; try { st = (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) {}
    if (st === 'denied') return setGps('denied');
    // مسموح للموقع، والموبايل بيرفض (1) أو ما في مزوّد موقع (2): الـ GPS مطفي
    if (err === 1) return setGps(st === 'granted' ? 'off' : 'denied');
    if (err === 2) return setGps('off');
    searching();
  };
  // زر "فعّل الموقع": بيطلب الإذن من جديد وبيجرّب. بيرجّع الحالة بعد المحاولة
  window.capGpsAsk = async function () {
    if (plug) try { await plug.requestPermissions(); } catch (e) {}
    await new Promise(function (ok) {
      if (!navigator.geolocation) return ok();
      var t = setTimeout(ok, 6000);
      navigator.geolocation.getCurrentPosition(function (p) { clearTimeout(t); window.capGpsErr = 0; ok(); }, function (e) { clearTimeout(t); window.capGpsErr = e && e.code !== 3 ? e.code : 0; ok(); }, { enableHighAccuracy: true, timeout: 5500, maximumAge: 0 });
    });
    await capGpsProbe(true);
    if (!capGpsOff()) { gps = 'wait'; gpsAt = Date.now(); capGps(gpsHigh, true); if (window.capGpsChanged) capGpsChanged(); }
    return gps;
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (gps !== 'ok') window.capGpsErr = 0, capGps(gpsHigh, true); setTimeout(function () { capGpsProbe(true); }, 600); } });
  capGps(true); capGpsProbe(true);
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000;
    last = now;
    if (!id || !pos) return;
    if (dt > 10) { anchor = null; still = 0; return; }
    var far = !anchor || Math.hypot((pos.latitude - anchor.latitude) * 111320,
      (pos.longitude - anchor.longitude) * 111320 * Math.cos(pos.latitude * Math.PI / 180)) > 25;
    if (far) { anchor = pos; still = 0; }
    else { still += dt; } // ما في أجرة على الوقف
    report();
    if (meter) box.textContent = '🚕 العداد: ' + km.toFixed(1) + ' كم · ' + fare(km);
  }, 1000);
})();

// فاتورة آخر الرحلة: المبلغ كبير بالنص مع المسافة والوقت
function finalBill(price, promo, info) {
  // إذا ylCapInvoice.js محمَّل، نستعمل الشاشة الجديدة (نفس signature)
  if (window.ylCapInvoice) return window.ylCapInvoice(price, promo, info);
  info = info || {};
  window._lastBill = price;
  var old = document.getElementById('capBill'); if (old) old.remove();
  var bg = document.createElement('div'); bg.id = 'capBill';
  bg.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:Cairo,sans-serif';
  var c = document.createElement('div');
  c.style.cssText = 'width:100%;max-width:380px;background:var(--card,#1B201D);color:var(--ink,#F2F5F3);border:1px solid var(--line,#2A312D);border-radius:22px;padding:22px 18px;text-align:center';
  function row(k, v) { if (v == null || v === '') return; var r = document.createElement('div'); r.style.cssText = 'display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid var(--line,#2A312D);font-weight:700'; var a = document.createElement('span'); a.textContent = k; a.style.color = 'var(--muted,#9AA49E)'; var b = document.createElement('b'); b.textContent = v; r.append(a, b); c.appendChild(r); }
  var ic = document.createElement('div'); ic.textContent = '✓'; ic.style.cssText = 'width:54px;height:54px;margin:0 auto 8px;border-radius:50%;background:rgba(18,161,80,.18);color:#3DDC84;display:grid;place-items:center;font:800 26px Cairo,sans-serif';
  var l = document.createElement('div'); l.textContent = 'المبلغ المطلوب من الزبون'; l.style.cssText = 'color:var(--muted,#9AA49E);font-weight:600';
  var n = document.createElement('div'); n.textContent = Math.round(price).toLocaleString('en'); n.style.cssText = 'font:800 44px Cairo,sans-serif;margin:2px 0';
  var k = document.createElement('div'); k.textContent = 'كاش · بالليرة السورية الجديدة'; k.style.cssText = 'color:var(--muted,#9AA49E);margin-bottom:12px;font-weight:600';
  c.append(ic, l, n, k);
  row('المسافة', info.km != null ? (+info.km).toFixed(1) + ' كم' : null);
  row('الوقت', info.min != null ? (window.fmtMin ? fmtMin(info.min) : info.min + ' دقيقة') : null);
  row('من ← إلى', info.from ? info.from + ' ← ' + (info.to || 'بدون وجهة') : null);
  if (promo) row('كود خصم', 'الفرق على حساب التطبيق');
  var ok = document.createElement('button'); ok.textContent = 'استلمت المبلغ';
  ok.style.cssText = 'width:100%;margin-top:14px;padding:14px;border:0;border-radius:16px;background:#12A150;color:#fff;font:800 17px Cairo,sans-serif';
  ok.onclick = function () { bg.remove(); var f = window._afterBill; window._afterBill = null; if (f) f(); };
  c.appendChild(ok); bg.appendChild(c); document.body.appendChild(bg);
}

function showBill(text) {
  var bg = document.createElement('div');
  bg.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
  var card = document.createElement('div');
  card.style.cssText = 'font:600 17px Cairo,sans-serif;background:#fff;color:#222;border-radius:16px;padding:24px;width:80%;text-align:center;direction:rtl';
  var p = document.createElement('p');
  p.textContent = text; p.style.whiteSpace = 'pre-line';
  var ok = document.createElement('button');
  ok.textContent = 'تم';
  ok.style.cssText = 'width:100%;padding:12px;border:0;border-radius:10px;background:#12A150;color:#fff;font:700 16px Cairo,sans-serif';
  ok.onclick = function () { bg.remove(); };
  card.append(p, ok);
  bg.appendChild(card);
  document.body.appendChild(bg);
}

function makeSwipe(btn) {
  var box = document.createElement('div');
  box.style.cssText = 'background:#BD5F5F;color:#fff;border-radius:12px;padding:12px;text-align:center';
  var label = document.createElement('div');
  label.textContent = 'اسحب: ' + btn.textContent;
  var s = document.createElement('input');
  s.type = 'range'; s.value = 0;
  s.style.cssText = 'width:100%;direction:ltr;accent-color:#fff';
  var from = null;
  s.oninput = function () { if (from === null) from = +s.value; };
  s.onchange = function () {
    if (from !== null && from < 30 && +s.value >= 90 && !btn.disabled) btn.click();
    from = null; s.value = 0;
  };
  box.append(label, s);
  btn.style.display = 'none';
  btn.after(box);
}
