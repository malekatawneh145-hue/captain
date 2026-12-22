/* captain-menu.js : القائمة الجانبية (الثلاث شحطات) لتطبيق الكابتن
   بتشتغل لحالها: بتضيف الزر والقائمة والصفحات، وبتستخدم window._sb (Supabase) */
// سجل الرجوع: زر الرجوع تبع الموبايل بيسكّر آخر شي انفتح بدل ما يطلّعك من التطبيق
(function () {
  if (window.Back) return;
  var stack = [], skip = 0, byBack = false;
  window.Back = {
    push: function (name, close) { stack.push({ n: name, c: close }); history.pushState({ b: 1 }, ''); },
    pop: function (name) {
      if (byBack) return;
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].n === name) { stack.splice(i, 1); skip++; history.back(); return; }
    },
    popAll: function (names) {
      if (byBack) return;
      var k = 0;
      names.forEach(function (name) { for (var i = stack.length - 1; i >= 0; i--) if (stack[i].n === name) { stack.splice(i, 1); k++; return; } });
      if (k) { skip += k; history.go(-k); }
    }
  };
  window.addEventListener('popstate', function () {
    if (skip > 0) { skip = 0; return; }
    var it = stack.pop();
    if (it) { byBack = true; try { it.c(); } finally { byBack = false; } }
  });
})();
(function () {
  if (window.__cm) return; window.__cm = 1;
  var PHONE = '+962781972621';
  // رقم الدعم بينقرا من الإعدادات (بيتغير من لوحة الأدمن)
  setTimeout(function () { var c = window._sb; if (c) c.from('app_config').select('value').eq('key', 'support_phone').maybeSingle().then(function (r) { if (r.data && r.data.value) { PHONE = r.data.value; if (window.cmPhone) cmPhone(); } }); }, 3000);
  var uid = null, cap = {}, bal = 0;

  var css = '' +
  '#cm{--drawer:#fff;--ink:#1A2B21;--icon:#5B6B62;--btn:#F1F5F2;--line:#E1E9E4;--accent:#0B5D2E;--soft:#E7F1EB;--bad:#B3372B;font-family:"Cairo",system-ui,Tahoma,sans-serif;direction:rtl;color:var(--ink)}' +
  '#cm *{box-sizing:border-box}#cm button{font-family:inherit}' +
  '#cm .fab{position:fixed;top:6px;right:12px;width:48px;height:48px;border:0;border-radius:50%;background:#fff;color:#1A2B21;display:none;place-items:center;box-shadow:0 2px 10px rgba(16,40,26,.18);cursor:pointer;z-index:99990}' +
  '#cm .scrim{position:fixed;inset:0;background:rgba(16,30,22,.45);opacity:0;pointer-events:none;transition:opacity .25s;z-index:99991}' +
  '#cm.open .scrim{opacity:1;pointer-events:auto}' +
  '#cm .drawer{position:fixed;top:0;bottom:0;right:0;width:84%;max-width:360px;background:var(--drawer);z-index:99992;display:flex;flex-direction:column;padding:calc(18px + env(safe-area-inset-top,0px)) 16px calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(100%);transition:transform .28s ease}' +
  '#cm.open .drawer{transform:none}' +
  '#cm .head{display:flex;align-items:center;gap:12px;width:100%;padding:4px;margin-bottom:12px;border:0;background:none;color:inherit;text-align:start;cursor:pointer}' +
  '#cm .head .sub{font-size:13px;color:var(--icon)}#cm .chev{width:20px;height:20px;flex:none;margin-inline-start:auto;stroke:#98A39D;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#cm [dir=ltr] .chev,html[dir=ltr] #cm .chev,html[dir=ltr] #cm .back svg{transform:scaleX(-1)}' +
  '#cm .avatar{width:54px;height:54px;border-radius:50%;background:var(--soft);overflow:hidden;flex:none;display:grid;place-items:center}' +
  '#cm .avatar img{width:100%;height:100%;object-fit:cover}' +
  '#cm .name{font-size:18px;font-weight:800;line-height:1.4}' +
  // كرت المحفظة: بأول القائمة وبأول صفحة المحفظة
  '#cm .wcard{display:block;width:100%;border:0;border-radius:18px;padding:14px 16px;background:var(--accent);color:#fff;text-align:start}' +
  '#cm .wcard .t{display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:600;opacity:.9}#cm .wcard .v{display:block;font-size:30px;font-weight:800;line-height:1.35}#cm .wcard.low{background:var(--bad)}' +
  '#cm .wcard .n{font-size:13.5px;line-height:1.7;opacity:.95}' +
  '#cm button.wcard{cursor:pointer;margin-bottom:8px}#cm .wcard .chev{stroke:#fff}' +
  '#cm nav{display:flex;flex-direction:column;overflow-y:auto;flex:1;min-height:0}' +
  '#cm .item{display:flex;align-items:center;gap:14px;min-height:52px;padding:6px 4px;background:none;border:0;color:var(--ink);font:inherit;font-size:16px;font-weight:700;text-align:right;cursor:pointer;width:100%;border-radius:12px;flex:none}' +
  '#cm .item .ic{width:38px;height:38px;border-radius:12px;background:var(--soft);display:grid;place-items:center;flex:none}' +
  '#cm .item .ic svg{width:21px;height:21px;stroke:var(--accent);fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
  '#cm .logout{margin-top:10px;border:0;background:var(--btn);color:var(--ink);font:inherit;font-size:16px;font-weight:700;min-height:48px;border-radius:14px;cursor:pointer;width:100%}' +
  '#cm .terms{display:block;text-align:center;margin-top:8px;padding:4px;color:var(--icon);font-size:13px}' +
  '#cm .sheet{position:fixed;left:0;right:0;bottom:0;background:var(--drawer);z-index:99994;border-radius:22px 22px 0 0;box-shadow:0 -6px 30px rgba(16,40,26,.25);padding:20px 16px calc(20px + env(safe-area-inset-bottom,0px));transform:translateY(110%);transition:transform .25s ease;visibility:hidden}' +
  '#cm .sheet.show{transform:none;visibility:visible;box-shadow:0 0 0 100vmax rgba(16,30,22,.45)}' +
  '#cm .sheet h2{margin:0 0 6px;font-size:18px}' +
  '#cm .act{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;padding:10px 14px;margin-top:10px;border-radius:14px;font:inherit;font-weight:800;font-size:16px;text-decoration:none;color:#fff;border:0;cursor:pointer}' +
  '#cm .act.dk{background:#fff;color:var(--ink);border:1.5px solid var(--line)}#cm .act.dk.on{border-color:var(--accent);background:var(--soft);color:var(--accent)}' +
  '#cm .wa{background:#147A41}#cm .call{background:var(--btn);color:var(--ink)}#cm .gold{background:var(--accent);color:#fff}#cm .act:disabled{opacity:.55}' +
  '#cm .toast{position:fixed;left:50%;top:80px;transform:translate(-50%,-20px);background:#14201A;color:#fff;padding:10px 18px;border-radius:12px;font-size:15px;opacity:0;transition:.25s;z-index:99996;pointer-events:none;max-width:88vw;text-align:center}' +
  '#cm .toast.show{opacity:1;transform:translate(-50%,0)}' +
  '#cm .pn{position:fixed;inset:0;background:#F6F9F7;z-index:99993;display:none;flex-direction:column;padding:calc(10px + env(safe-area-inset-top,0px)) 16px 0}' +
  '#cm .pn.show{display:flex}' +
  '#cm .pn .bar{display:flex;align-items:center;gap:12px;margin-bottom:12px}' +
  '#cm .pn .bar h2{margin:0;font-size:20px;font-weight:800}' +
  '#cm .back{width:44px;height:44px;display:grid;place-items:center;background:#fff;color:var(--ink);border:1px solid var(--line);border-radius:50%;padding:0;cursor:pointer;flex:none}#cm .back svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
  '#cm .pb{overflow-y:auto;flex:1;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}' +
  '#cm label{display:block;margin:12px 0 6px;font-size:14px;color:var(--icon)}' +
  '#cm input:not([type=file]){width:100%;min-height:48px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:#fff;color:var(--ink);font:inherit;font-size:16px}#cm input:focus,#cm textarea:focus{outline:none;border-color:var(--accent)}#cm input::placeholder,#cm textarea::placeholder{color:#7C8A82}' +
  '#cm input[type=file]{max-width:100%;font:inherit;font-size:14px;color:var(--icon)}#cm input[type=file]::file-selector-button{min-height:40px;padding:0 14px;margin-inline-end:10px;border:1.5px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font:inherit;font-weight:700}' +
  '#cm .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:10px}' +
  '#cm .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);font-size:15px}#cm .row:last-child{border-bottom:0}' +
  '#cm .plus{color:var(--accent)}#cm .minus{color:var(--bad)}#cm .plus,#cm .minus{direction:ltr;unicode-bidi:isolate;white-space:nowrap}' +
  '#cm .h{font-size:16px;font-weight:800;margin:16px 0 8px}' +
  '#cm .big{font-size:34px;font-weight:800;color:var(--accent);margin:6px 0 14px}' +
  '#cm .mut{color:var(--icon);font-size:14px}' +
  '@media (prefers-reduced-motion:reduce){#cm .drawer,#cm .sheet,#cm .scrim,#cm .toast{transition:none}}';

  var icons = {
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    trips:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    docs:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    invite:'<path d="M3 12l9-9h8v8l-9 9z"/><circle cx="15.5" cy="8.5" r="1.2"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    profit:'<circle cx="12" cy="9" r="3.5"/><path d="M12 7.5v3M3 17h4l4 2h5l5-3"/>',
    wallet:'<path d="M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2z"/><path d="M4 7l12-3v3M16 13h4"/>',
    support:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 15c2 2 5 2 7 0"/>',
    flag:'<path d="M5 21V4h11l-2 4 2 4H5"/>',
    bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',
    download:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14"/>',
    tone:'<path d="M9 18V6l10-3v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="15" r="3"/>'
  };
  var items = [
    ['profit','الأرباح','profit'], ['trips','الرحلات السابقة','trips'], ['bell','الإشعارات','notifications'],
    ['docs','المستندات','docs'], ['settings','الإعدادات والسيارة','settings'], ['invite','رمز الدعوة','invite'],
    ['flag','شكوى أو مشكلة','complaint'], ['support','خدمة العملاء','support'],
    ['tone','نغمة الطلب','tone'],
    ['download','نزّل التطبيق الآن','install']
  ];
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var userSvg = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#0B5D2E" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>';

  function sb() { return window._sb; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function money(n) { return String(Math.round(Number(n || 0))); }

  function start() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var f = document.createElement('link'); f.rel = 'stylesheet';
    f.href = 'vendor/cairo.css'; document.head.appendChild(f);

    var root = document.createElement('div'); root.id = 'cm'; window.cmRoot = root;
    root.innerHTML =
      '<button class="fab" aria-label="فتح القائمة"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '<div class="scrim"></div>' +
      '<aside class="drawer"><button type="button" class="head" data-go="profile"><span class="avatar"></span><span><span class="name"></span><span class="sub" style="display:block">الملف الشخصي</span></span>' + CHEV + '</button>' +
      '<button type="button" class="wcard" data-go="wallet"><span class="t"><span>رصيد المحفظة</span>' + CHEV + '</span><span class="v bal"></span></button>' +
      '<nav></nav><button class="logout">تسجيل خروج</button><a href="terms.html" class="terms">شروط الاستخدام والخصوصية</a></aside>' +
      '<div class="pn"><div class="bar"><button type="button" class="back" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button><h2></h2></div><div class="pb"></div></div>' +
      '<div class="sheet"><h2>خدمة العملاء</h2>' +
      '<div class="mut">منرد عليك بأقرب وقت.</div><a class="act wa" target="_blank" rel="noopener"></a><a class="act call"></a></div>' +
      '<div class="toast"></div>';
    document.body.appendChild(root);

    var $ = function (s) { return root.querySelector(s); };
    var fab = $('.fab'), sheet = $('.sheet'), pn = $('.pn'), pb = $('.pb'), toastEl = $('.toast');

    // الرقم بينقرا من الإعدادات بعد ما تفتح القائمة، فالروابط لازم تتحدّث معه
    window.cmPhone = function () {
      var w = sheet.querySelector('.wa'), c = sheet.querySelector('.call');
      w.href = 'https://wa.me/' + PHONE.replace(/\D/g, ''); c.href = 'tel:' + PHONE;
      w.innerHTML = '<span>واتساب</span> <bdi dir="ltr">' + esc(PHONE) + '</bdi>'; c.innerHTML = '<span>اتصال</span> <bdi dir="ltr">' + esc(PHONE) + '</bdi>';
    };
    cmPhone();
    $('nav').innerHTML = items.map(function (it) {
      var labelClass = it[2] === 'install' ? ' class="mInstallLabel"' : '';
      return '<button type="button" class="item" data-go="' + it[2] + '"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + icons[it[0]] + '</svg></span><span' + labelClass + '>' + it[1] + '</span></button>';
    }).join('');

    // خدمة العملاء: كبسة برّا أو زر الرجوع بيسكّرها
    function support() {
      if (sheet.classList.contains('show')) return;
      sheet.classList.add('show');
      Back.push('cmsup', function () { sheet.classList.remove('show'); });
      setTimeout(function () { document.addEventListener('click', out, true); }, 0);
      function out(e) {
        if (!sheet.classList.contains('show')) { document.removeEventListener('click', out, true); return; }
        if (sheet.contains(e.target)) return;
        e.preventDefault(); e.stopPropagation(); document.removeEventListener('click', out, true);
        sheet.classList.remove('show'); Back.pop('cmsup');
      }
    }
    function say(t) { toastEl.textContent = t; toastEl.classList.add('show'); setTimeout(function () { toastEl.classList.remove('show'); }, 2000); }
    function setOpen(v) {
      var was = root.classList.contains('open');
      if (v && !was) { root.classList.add('open'); Back.push('cmdr', function () { root.classList.remove('open'); sheet.classList.remove('show'); }); }
      else if (!v && was) {
        var names = ['cmdr'];
        if (pn.classList.contains('show')) { hidePanel(); names.unshift('cmpn'); }
        if (sheet.classList.contains('show')) names.unshift('cmsup');
        root.classList.remove('open'); sheet.classList.remove('show'); Back.popAll(names);
      }
    }

    function paint() {
      $('.name').textContent = cap.full_name || 'الكابتن';
      $('.avatar').innerHTML = cap.avatar_url ? '<img alt="" src="' + esc(cap.avatar_url) + '">' : userSvg;
      var b = root.querySelector('.bal'); if (b) b.innerHTML = '<bdi dir="ltr">' + money(bal) + '</bdi>';
    }

    async function load() {
      try {
        var u = (await sb().auth.getUser()).data.user; if (!u) return; uid = u.id;
        var r = await sb().from('captains').select('*').eq('id', uid).maybeSingle();
        window.cmErr = r.error ? r.error.message : (r.data ? 'row' : 'norow');
        if (!r.data) { await sb().from('captains').insert({ id: uid, email: u.email }); r = await sb().from('captains').select('*').eq('id', uid).maybeSingle(); }
        cap = r.data || {}; cap.email = cap.email || u.email;
        try { var dr = await sb().from('drivers').select('approval,name,first_name,last_name,phone').eq('auth_id', uid).maybeSingle(); if (dr.data) { cap.is_approved = (dr.data.approval === 'approved'); cap.drv = dr.data; } } catch (e) {}
        var w = await sb().from('wallet_balance').select('balance').eq('captain_id', uid).maybeSingle();
        bal = w.data ? w.data.balance : 0;
      } catch (e) { window.cmErr = 'EXC ' + e.message; }
      paint();
    }

    // الصفحة بتنفتح فوق القائمة: "رجوع" أو زر الموبايل بيرجعك للقائمة
    var curGo = null;
    function openPanel(title, html) {
      pn.querySelector('h2').textContent = title; pb.innerHTML = html;
      if (!pn.classList.contains('show')) { pn.classList.add('show'); Back.push('cmpn', hidePanel); }
      try { if (curGo) sessionStorage.setItem('cm_pg', curGo); } catch (e) {}
    }
    function hidePanel() { pn.classList.remove('show'); try { sessionStorage.removeItem('cm_pg'); } catch (e) {} }

    async function upload(bucket, path, file) {
      var r = await sb().storage.from(bucket).upload(path, file, { upsert: true, contentType: file.type });
      if (r.error) throw r.error; return path;
    }

    function drvName() { var d = cap.drv; if (!d) return ''; return d.name || ((d.first_name || '') + ' ' + (d.last_name || '')).trim(); }
    var pages = {
      profile: function () {
        openPanel('الملف الشخصي',
          '<div style="text-align:center"><div class="avatar" style="width:96px;height:96px;margin:0 auto">' + (cap.avatar_url ? '<img src="' + esc(cap.avatar_url) + '">' : userSvg) + '</div>' +
          '<label class="mut" style="text-align:center">تغيير الصورة</label><input type="file" accept="image/*" id="cmAv"></div>' +
          '<label>الاسم</label><input type="text" id="cmN" value="' + esc(drvName() || cap.full_name) + '">' +
          '<label>رقم الهاتف</label><input type="tel" id="cmP" value="' + esc((cap.drv && cap.drv.phone) || cap.phone) + '">' +
          (cap.is_approved ? '<div class="mut" style="margin-top:6px">تغيير الاسم أو الرقم بيرجّع حسابك للمراجعة لحتى توافق الإدارة.</div>' : '') +
          '<label>الإيميل</label><input type="email" id="cmE" value="' + esc(cap.email) + '">' +
          '<button class="act gold" id="cmSave">حفظ</button>' +
          '<div class="card" style="margin-top:14px"><b>تغيير كلمة السر</b>' +
          '<label>كلمة السر القديمة</label><input type="password" id="cmPwOld" autocomplete="current-password">' +
          '<label>كلمة السر الجديدة (8 أحرف على الأقل)</label><input type="password" id="cmPwNew" autocomplete="new-password">' +
          '<label>تأكيد كلمة السر الجديدة</label><input type="password" id="cmPwNew2" autocomplete="new-password">' +
          '<button class="act gold" id="cmPwSave">تغيير كلمة السر</button></div>');
        $('#cmPwSave').onclick = async function () {
          var oldP = $('#cmPwOld').value, newP = $('#cmPwNew').value, newP2 = $('#cmPwNew2').value;
          if (!oldP) return say('اكتب كلمة السر القديمة');
          if (newP.length < 8) return say('كلمة السر الجديدة لازم 8 أحرف على الأقل');
          if (newP !== newP2) return say('كلمتا السر غير متطابقتين');
          if (newP === oldP) return say('كلمة السر الجديدة لازم تكون غير القديمة');
          var btn = this; btn.disabled = true; btn.textContent = 'عم يتغيّر…';
          try {
            var chk = await sb().auth.signInWithPassword({ email: cap.email, password: oldP });
            if (chk.error) throw new Error('old_wrong');
            var up = await sb().auth.updateUser({ password: newP });
            if (up.error && /reauthenticat|nonce/i.test(up.error.message || '')) {
              await sb().auth.reauthenticate();
              var code = window.ylPrompt ? await ylPrompt('بعتنالك رمز على إيميلك لتأكيد تغيير كلمة السر. اكتبه هون:') : null;
              if (!code) throw new Error('no_code');
              up = await sb().auth.updateUser({ password: newP, nonce: String(code).trim() });
            }
            if (up.error) throw up.error;
            $('#cmPwOld').value = $('#cmPwNew').value = $('#cmPwNew2').value = '';
            say('تم تغيير كلمة السر');
          } catch (e) {
            say(e.message === 'old_wrong' ? 'كلمة السر القديمة غلط' : e.message === 'no_code' ? 'ما انتغيّرت' : (window.ylErr ? ylErr(e) : 'ما قدرنا نغيّر كلمة السر'));
          } finally { btn.disabled = false; btn.textContent = 'تغيير كلمة السر'; }
        };
        $('#cmSave').onclick = async function () {
          try {
            var up = { full_name: $('#cmN').value.trim(), phone: $('#cmP').value.trim(), email: $('#cmE').value.trim() };
            // الاسم والرقم اللي بيشوفهم الزبون والإدارة محفوظين بجدول drivers
            var dv = cap.drv || {}, nmChanged = up.full_name !== (drvName() || ''), phChanged = up.phone !== (dv.phone || '');
            // الرقم ما بينفحص إلا إذا غيّره (الأرقام القديمة بتضل متل ما هي)
            if (phChanged) { up.phone = normSyPhone(up.phone); if (!up.phone) return say('رقم الموبايل لازم يكون سوري مثل 0944123456'); phChanged = up.phone !== dv.phone; } else delete up.phone;
            if (cap.drv && (nmChanged || phChanged)) {
              if (cap.is_approved && !(await ylAsk('تغيير الاسم أو الرقم بيرجّع حسابك للمراجعة، وما بتوصلك طلبات لحتى توافق الإدارة. متأكد؟'))) return;
              var parts = up.full_name.split(/\s+/), dp = {};
              if (nmChanged) { dp.name = up.full_name; dp.first_name = parts[0] || ''; dp.last_name = parts.slice(1).join(' '); }
              if (phChanged) dp.phone = up.phone;
              var dr2 = await sb().from('drivers').update(dp).eq('auth_id', uid); if (dr2.error) throw dr2.error;
              Object.assign(cap.drv, dp);
            }
            var fl = $('#cmAv').files[0];
            if (fl) { await upload('avatars', uid + '/avatar.jpg', fl); up.avatar_url = sb().storage.from('avatars').getPublicUrl(uid + '/avatar.jpg').data.publicUrl + '?t=' + Date.now(); }
            var r = await sb().from('captains').update(up).eq('id', uid); if (r.error) throw r.error;
            Object.assign(cap, up); paint(); say('تم الحفظ');
          } catch (e) { say('ما انحفظ، جرّب كمان مرة'); if (window.logErr) logErr('profile save: ' + (e.message || e)); }
        };
      },
      docs: async function () {
        // نفس مكان أوراق التسجيل (drivers + مخزن captain-docs) لحتى الإدارة تشوفها وتراجعها
        openPanel('المستندات', '<div class="mut">جاري التحميل...</div>');
        var r = await sb().from('drivers').select('id_url,license_url,vehicle_url,approval,license_expires,papers_expires').eq('auth_id', uid).maybeSingle();
        var d = r.data || {};
        var exp = function (x) { return x ? ' · بتنتهي ' + new Date(x).toLocaleDateString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn')) : ''; };
        var ap = { approved: 'مقبولة', pending: 'قيد المراجعة', rejected: 'مرفوضة، ارفعها من جديد', suspended: 'الحساب موقوف' }[d.approval] || '';
        var list = [['id_url', 'id', 'صورة الهوية', ''], ['license_url', 'license', 'صورة الرخصة', exp(d.license_expires)], ['vehicle_url', 'vehicle', 'صورة ترخيص السيارة', exp(d.papers_expires)]];
        pb.innerHTML = (d.approval === 'approved' ? '<div class="mut" style="margin-bottom:10px">إذا رفعت ورقة جديدة، حسابك بيرجع للمراجعة وما بتوصلك طلبات لحتى توافق الإدارة.</div>' : '') +
          list.map(function (x) {
            return '<div class="card"><b>' + x[2] + '</b><div class="mut" style="margin:6px 0">' + (d[x[0]] ? ap + x[3] : 'لسا ما انرفعت') + '</div>' +
              '<input type="file" accept="image/*" data-k="' + x[0] + '" data-t="' + x[1] + '"></div>';
          }).join('');
        pb.querySelectorAll('input[type=file]').forEach(function (inp) {
          inp.onchange = async function () {
            if (!inp.files[0]) return;
            if (d.approval === 'approved' && !(await ylAsk('حسابك رح يرجع للمراجعة لحتى توافق الإدارة على الورقة الجديدة. متأكد؟'))) { inp.value = ''; return; }
            try {
              say('جاري الرفع...');
              var f = window.capShrink ? await capShrink(inp.files[0]) : inp.files[0];
              var ext = ((f.name || 'x.jpg').split('.').pop() || 'jpg').toLowerCase();
              var p = uid + '/' + inp.getAttribute('data-t') + '_' + Date.now() + '.' + ext;
              var u1 = await sb().storage.from('captain-docs').upload(p, f);
              if (u1.error) throw u1.error;
              var patch = {}; patch[inp.getAttribute('data-k')] = p;
              var x = await sb().from('drivers').update(patch).eq('auth_id', uid);
              if (x.error) throw x.error;
              say('تم رفع المستند، رح تراجعه الإدارة'); pages.docs();
            } catch (e) { say('ما انرفعت، جرّب كمان مرة'); if (window.logErr) logErr('docs upload: ' + (e.message || e)); }
          };
        });
      },
      invite: function () {
        var code = cap.invite_code || '------';
        openPanel('رمز الدعوة',
          '<div class="card" style="text-align:center"><div class="mut">رمزك</div><div class="big" style="letter-spacing:4px">' + esc(code) + '</div>' +
          '<button class="act wa" id="cmSh">مشاركة الرمز</button></div>' +
          '<div class="card"><label style="margin-top:0">عندك رمز دعوة من كابتن؟</label><input type="text" id="cmC" placeholder="أدخل الرمز">' +
          '<button class="act gold" id="cmAp">تفعيل</button></div>');
        $('#cmSh').onclick = function () {
          var t = 'سجّل كابتن أو زبون في يلا توصيلة برمز الدعوة: ' + code;
          if (navigator.share) navigator.share({ text: t }); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
        };
        $('#cmAp').onclick = async function () {
          var r = await sb().rpc('apply_invite_code', { code: $('#cmC').value.trim() });
          var m = { ok: 'تم! أضيف الرصيد لمحفظتك', invalid_code: 'الرمز غير صحيح', own_code: 'هذا رمزك أنت', already_used: 'استخدمت رمز دعوة من قبل', not_captain: 'الرمز بيشتغل بعد ما توافق الإدارة على حسابك', limit: 'هالرمز استُخدم كتير اليوم، جرّب بكرا' };
          say(r.error ? (window.ylErr ? ylErr(r.error) : 'صار خطأ، جرّب كمان مرة') : (m[r.data] || r.data)); load();
        };
      },
      wallet: async function () {
        openPanel('المحفظة', '<div class="mut">جاري التحميل...</div>');
        await load();
        var a = await Promise.all([
          sb().from('wallet_transactions').select('amount,type,note,created_at').eq('captain_id', uid).order('created_at', { ascending: false }).limit(30),
          sb().rpc('my_wallet_state')]);
        var r = a[0], ws = (!a[1].error && a[1].data) || {}, low = ws.ok === false;
        if (ws.balance != null) { bal = ws.balance; paint(); }
        var tl = { topup: 'شحن رصيد', trip_fee: 'عمولة رحلة', referral_bonus: 'مكافأة دعوة', promo_refund: 'فرق كود خصم زبون', adjust: 'تصحيح من الإدارة', captain_promo: 'كود خصم' };
        pb.innerHTML = '<div class="wcard' + (low ? ' low' : '') + '"><span class="t">الرصيد الحالي</span><span class="v"><bdi dir="ltr">' + money(bal) + '</bdi></span>' +
          (ws.stop == null ? '' : '<div class="n">' + (low ? 'رصيدك خلص، وما بتوصلك طلبات. اشحن ليصير أكتر من ' + money(ws.stop) + '.' : 'لما يصير رصيدك ' + money(ws.stop) + ' أو أقل، بتوقف عنك الطلبات لحد ما تشحن.') + '</div>') + '</div>' +
          '<button type="button" class="act ' + (low ? 'gold' : 'dk') + '" id="cmTop" style="margin-bottom:12px">اشحن رصيدك</button>' +
          '<div class="card"><b>عندك كود شحن؟</b><div style="display:flex;gap:8px;margin-top:10px"><input type="text" id="cmPc" placeholder="اكتب الكود" aria-label="كود الشحن" dir="ltr" autocomplete="off" style="text-transform:uppercase;flex:1;min-width:0">' +
          '<button type="button" class="act gold" id="cmPcGo" style="width:auto;margin:0;padding:0 22px">فعّل</button></div></div>' +
          '<div class="h">آخر العمليات</div>' +
          (r.error ? '<div class="mut">ما قدرنا نجيب العمليات، جرّب كمان مرة</div>' : (r.data || []).length ? '<div class="card" style="padding-block:4px">' + r.data.map(function (t) {
            var neg = +t.amount < 0;
            return '<div class="row"><span><b>' + esc(tl[t.type] || t.type) + '</b><div class="mut">' + new Date(t.created_at).toLocaleString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn'), { dateStyle: 'medium', timeStyle: 'short' }) + '</div></span><b class="' + (neg ? 'minus' : 'plus') + '" style="font-size:17px">' + (neg ? '−' : '+') + money(Math.abs(+t.amount)) + '</b></div>';
          }).join('') + '</div>' : '<div class="card mut" style="text-align:center">لسا ما في عمليات. أول ما تشحن أو تخلّص رحلة بتبيّن هون.</div>');
        $('#cmTop').onclick = support;
        // كود الكابتن: المبلغ بينضاف رصيد (التحقق كله بالسيرفر)
        $('#cmPcGo').onclick = async function () {
          var c = $('#cmPc').value.trim(); if (!c) return say('اكتب الكود أول');
          this.disabled = true;
          var x = await sb().rpc('redeem_captain_code', { p_code: c });
          this.disabled = false;
          // السيرفر بيرجّع {ok, amount | reason} (والنسخة القديمة كانت ترجّع رقم أو خطأ)
          var d = x.data, amt = d && typeof d === 'object' ? (d.ok ? d.amount : null) : d;
          if (!x.error && d && typeof d === 'object' && !d.ok) x.error = { message: d.reason || 'promo_invalid' };
          if (x.error) {
            var e = x.error.message || '';
            return say(/promo_already_used/.test(e) ? 'استعملت هالكود قبل' : /promo_used_up/.test(e) ? 'هالكود خلص، ما عاد يشتغل' : /promo_too_many/.test(e) ? 'جرّبت أكواد كتير، استنى ساعة وجرّب' :
              /not_captain/.test(e) ? 'الكود بيشتغل بعد ما توافق الإدارة على حسابك' : /promo_invalid/.test(e) ? 'الكود مش صحيح أو انتهى' : (window.ylErr ? ylErr(x.error) : 'صار خطأ، جرّب كمان مرة'));
          }
          say('تم، انضاف ' + money(amt) + ' لمحفظتك'); pages.wallet();
        };
      },
      notifications: async function () {
        openPanel('الإشعارات', '<div class="mut">جاري التحميل...</div>');
        var r = await sb().from('notifications').select('*').order('created_at', { ascending: false }).limit(40);
        pb.innerHTML = (r.data || []).map(function (n) {
          return '<div class="card"><b>' + esc(n.title) + '</b><div style="margin-top:4px">' + esc(n.body) + '</div><div class="mut" style="margin-top:6px">' + new Date(n.created_at).toLocaleString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn'), { dateStyle: 'short', timeStyle: 'short' }) + '</div></div>';
        }).join('') || '<div class="mut">ما في إشعارات</div>';
        sb().from('notifications').update({ is_read: true }).eq('captain_id', uid).eq('is_read', false).then(function () {});
      },
      trips: async function () {
        openPanel('الرحلات السابقة', '<div class="mut">جاري التحميل...</div>');
        var r = await sb().rpc('my_driver_trips');
        if (r.error) { pb.innerHTML = '<div class="mut">ما قدرنا نجيب الرحلات: ' + esc(r.error.message) + '</div>'; return; }
        var st = { coming: 'رايح للزبون', arrived: 'وصلت للزبون', started: 'بالرحلة', finished: 'منتهية', cancelled: 'ملغاة' };
        var list = r.data || [];
        pb.innerHTML = list.map(function (t, i) {
          return '<div class="card" data-i="' + i + '"' + (t.status === 'finished' ? ' style="cursor:pointer"' : '') + '><div class="row" style="padding-top:0"><b>' + esc(t.customer || 'زبون') + '</b><b style="color:var(--accent)">' + (t.price == null ? '-' : money(t.price)) + '</b></div>' +
            '<div style="margin-top:8px">من: ' + esc(t.pickup_name || '-') + '</div><div>إلى: ' + esc(t.dest_name || '-') + '</div>' +
            '<div class="mut" style="margin-top:6px">' + new Date(t.at).toLocaleString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn'), { dateStyle: 'short', timeStyle: 'short' }) + ' · ' + (st[t.status] || esc(t.status)) + (t.status === 'finished' ? ' · اكبس لتشوف الطريق' : '') + '</div></div>';
        }).join('') || '<div class="mut">ما في رحلات لسا</div>';
        // اكبس على رحلة منتهية: خريطة الطريق والمسافة والوقت
        Array.prototype.forEach.call(pb.querySelectorAll('.card[data-i]'), function (c) {
          var t = list[+c.getAttribute('data-i')]; if (t.status !== 'finished') return;
          c.onclick = function () {
            var x = c.querySelector('.cmx'); if (x) { x.remove(); return; }
            x = document.createElement('div'); x.className = 'cmx'; x.style.marginTop = '10px';
            x.onclick = function (e) { e.stopPropagation(); };
            var info = document.createElement('div'); info.className = 'mut';
            info.textContent = [t.km != null ? (+t.km).toFixed(1) + ' كم' : '', t.minutes != null ? (window.fmtMin ? fmtMin(t.minutes) : t.minutes + ' دقيقة') : ''].filter(Boolean).join(' · ');
            var mb = document.createElement('div'); x.append(mb, info); c.appendChild(x);
            if (window.showRouteMap) showRouteMap(mb, t.id, sb());
          };
        });
      },
      profit: async function () {
        openPanel('الأرباح', '<div class="mut">جاري التحميل…</div>');
        var period = 'day';
        async function render() {
          pb.innerHTML = '<div class="mut">جاري التحميل…</div>';
          var r = await sb().rpc('my_earnings_full', { p_period: period });
          if (r.error) { pb.innerHTML = '<div class="mut">ما قدرنا نجيب الأرباح: ' + esc(r.error.message) + '</div>'; return; }
          var e = r.data || {}, orders = e.orders || {}, inc = e.income || {}, wal = e.wallet || {}, chart = e.chart7 || [];
          function pct(n, d) { d = +d || 0; if (!d) return '0%'; return Math.round(100 * (+n || 0) / d) + '%'; }
          function fmtHrs(s) { s = +s || 0; var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return window.ylLang === 'en' ? (h ? h + ' h ' : '') + m + ' min' : h ? (h + ' س ' + m + ' د') : (m + ' د'); }
          var mx = Math.max.apply(null, chart.map(function (d) { return +d.net || 0; }).concat([1]));
          var bars = chart.slice().reverse().map(function (d) {
            var h = Math.round(80 * (+d.net || 0) / mx);
            return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">'
              + '<div style="font:700 11px Cairo,sans-serif">' + money(+d.net || 0) + '</div>'
              + '<div style="width:100%;height:84px;display:flex;align-items:flex-end;justify-content:center">'
              + '<div style="width:60%;height:' + Math.max(2, h) + 'px;background:#12A150;border-radius:6px 6px 0 0"></div></div>'
              + '<div class="mut" style="font-size:11px">' + esc(d.label || '') + '</div>'
              + '<div class="mut" style="font-size:10px">' + (+d.trips || 0) + ' رحلة</div></div>';
          }).join('');
          var cashOwed = (+wal.balance || 0);
          var owedLine = cashOwed < 0
            ? '<b class="minus">−' + money(-cashOwed) + '</b>'
            : (cashOwed > 0 ? '<b class="plus">' + money(cashOwed) + '</b>'
                            : '<b>0</b>');

          pb.innerHTML =
            '<div style="display:flex;gap:6px;margin-bottom:10px"><button class="act dk' + (period === 'day' ? ' on' : '') + '" id="pd" style="flex:1;margin:0">اليوم</button><button class="act dk' + (period === 'week' ? ' on' : '') + '" id="pw" style="flex:1;margin:0">هالأسبوع</button></div>'

            + '<div class="card"><b>رسم بياني (آخر 7 أيام) · الصافي اليومي</b>'
            + '<div style="display:flex;gap:4px;margin-top:10px;align-items:flex-end">' + bars + '</div></div>'

            + '<div class="card"><b>الإحصائيات</b>'
            + '<div class="row"><span>الوقت أونلاين</span><b>' + fmtHrs(e.online_seconds) + '</b></div>'
            + '<div class="row"><span>الطلبات اللي وصلتك</span><b>' + (+orders.shown || 0) + '</b></div>'
            + '<div class="row"><span>قبلتها</span><b>' + (+orders.accepted || 0) + ' <span class="mut">(' + pct(orders.accepted, orders.shown) + ')</span></b></div>'
            + '<div class="row"><span>كمّلتها</span><b>' + (+orders.completed || 0) + '</b></div>'
            + '<div class="row"><span>تجاهلتها / ما ردّيت</span><b>' + (+orders.ignored || 0) + '</b></div>'
            + '<div class="row"><span>انلغت</span><b>' + (+orders.cancelled || 0) + '</b></div></div>'

            + '<div class="card"><b>دخل الرحلات</b>'
            + '<div class="row"><span>مجموع الأجرة</span><b>' + money(inc.fare) + '</b></div>'
            + '<div class="row"><span>منها أجرة وقت</span><b>' + money(inc.wait) + '</b></div>'
            + '<div class="row"><span>خصم الزبون (برجعلك كتعويض بالمحفظة)</span><b>' + money(inc.discount) + '</b></div>'
            + '<div class="row"><span>العمولة</span><b>−' + money(inc.commission) + '</b></div>'
            + '<div class="row" style="border:0;font-size:17px"><span><b>الصافي</b></span><b class="plus">' + money(inc.net) + '</b></div>'
            + '<div class="mut" style="font-size:12px;margin-top:6px">الصافي = مجموع الأجرة − العمولة. الخصم بينرجعلك بشكل تعويض بالمحفظة، وأجرة الوقت موجودة أصلاً داخل مجموع الأجرة.</div></div>'

            + '<div class="card"><b>حسابك مع الشركة</b>'
            + '<div class="row"><span>كاش استلمته من الزبائن</span><b>' + money(wal.cash_received) + '</b></div>'
            + '<div class="row"><span>انخصم (عمولة)</span><b>−' + money(wal.commission_deducted) + '</b></div>'
            + '<div class="row"><span>انضاف (شحن/أكواد/تعويض)</span><b>+' + money(wal.credits_added) + '</b></div>'
            + '<div class="row" style="border:0;font-size:17px"><span>الرصيد الحالي</span>' + owedLine + '</div></div>'

            + '<div class="card" id="pw-log"><b>سجل المحفظة</b><div class="mut">جاري التحميل…</div></div>';

          $('#pd').onclick = function () { period = 'day'; render(); };
          $('#pw').onclick = function () { period = 'week'; render(); };

          var wl = await sb().rpc('my_wallet_log', { p_limit: 50 });
          var items = wl.data || [], tl = { topup: 'شحن', trip_fee: 'عمولة رحلة', referral_bonus: 'مكافأة دعوة', promo_refund: 'تعويض خصم زبون', adjust: 'تصحيح', captain_promo: 'كود خصم' };
          var box = document.getElementById('pw-log'); if (!box) return;
          box.innerHTML = '<b>سجل المحفظة</b>' + (items.length
            ? items.map(function (t) {
                var neg = (+t.amount) < 0;
                return '<div class="row"><span>' + esc(tl[t.type] || t.type || '-') + '<div class="mut">' + new Date(t.created_at).toLocaleString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn'), { dateStyle: 'short', timeStyle: 'short' }) + '</div></span>'
                     + '<b class="' + (neg ? 'minus' : 'plus') + '">' + (neg ? '−' : '+') + money(Math.abs(+t.amount)) + '</b></div>';
              }).join('')
            : '<div class="mut">ما في حركات لسا</div>');
        }
        render();
      },
      tone: function () {
        var cur = (window.ylGetOrderTone && ylGetOrderTone()) || '1';
        var tones = window.ylOrderTones || { '1': 'نغمة 1', '2': 'نغمة 2', '3': 'نغمة 3' };
        var html = '<div class="mut" style="margin-bottom:12px">اختار النغمة اللي بدك تسمعها لمّا يوصلك طلب جديد. كبس على النغمة لتجرّبها.</div>';
        Object.keys(tones).forEach(function (id) {
          var active = (id === cur);
          var desc = (window.ylOrderToneDesc && ylOrderToneDesc(id)) || '';
          html += '<button class="act' + (active ? ' gold' : '') + ' cm-tone" data-id="' + id + '" style="margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;text-align:right">'
            + '<span><b>' + esc(tones[id]) + '</b><br><small class="mut">' + esc(desc) + '</small></span>'
            + '<span class="mut cm-tag" style="font-size:13px">' + (active ? '✓ محفوظة' : '▶ سمّع') + '</span>'
            + '</button>';
        });
        openPanel('نغمة الطلب', html);
        Array.prototype.forEach.call(document.querySelectorAll('.cm-tone'), function (btn) {
          btn.onclick = function () {
            var id = btn.dataset.id;
            if (window.ylPreviewOrderTone) ylPreviewOrderTone(id);
            if (window.ylSetOrderTone) ylSetOrderTone(id);
            Array.prototype.forEach.call(document.querySelectorAll('.cm-tone'), function (b) {
              var a = (b.dataset.id === id);
              b.className = 'act' + (a ? ' gold' : '') + ' cm-tone';
              var tag = b.querySelector('.cm-tag'); if (tag) tag.textContent = a ? '✓ محفوظة' : '▶ سمّع';
            });
          };
        });
      },
      complaint: function () {
        openPanel('شكوى أو مشكلة',
          '<div class="mut" style="margin-bottom:8px">احكيلنا شو صار (مشكلة مع زبون، بالتطبيق، بالسعر...) ومنرد عليك بأقرب وقت.</div>' +
          '<textarea id="cmCo" maxlength="1000" placeholder="احكيلنا شو صار" style="width:100%;min-height:140px;box-sizing:border-box;background:#fff;color:var(--ink);border:1.5px solid var(--line);border-radius:12px;padding:12px;font:inherit"></textarea>' +
          '<button class="act gold" id="cmCoSend">إرسال</button>');
        $('#cmCoSend').onclick = async function () {
          var t = $('#cmCo').value.trim(); if (t.length < 5) return say('اكتب شوي تفاصيل');
          var x = await sb().rpc('send_complaint', { p_app: 'captain', p_kind: 'من الكابتن', p_body: t, p_trip: null });
          if (x.error) return say(/too_many/.test(x.error.message) ? 'بعتت كثير اليوم، اتصل بخدمة العملاء' : 'ما انبعتت');
          $('#cmCo').value = ''; say('وصلتنا، رقمها ' + x.data);
        };
      },
      settings: async function () {
        openPanel('الإعدادات والسيارة', '<div class="mut">جاري التحميل...</div>');
        var r = await sb().rpc('my_car'); var c = r.data || {};
        var home = c.home_until && new Date(c.home_until) > new Date();
        pb.innerHTML =
          '<div class="card"><b>رايح عالبيت</b><div class="mut" style="margin:6px 0">بتوصلك بس الطلبات اللي وجهتها بتقرّبك من بيتك (لمدة ساعتين).</div>' +
          (home ? '<div style="margin:6px 0;color:var(--accent);font-weight:700">شغّال لحد ' + new Date(c.home_until).toLocaleTimeString((window.ylLang === 'en' ? 'en-GB' : 'ar-SY-u-nu-latn'), { hour: '2-digit', minute: '2-digit' }) + '</div><button class="act dk" id="cmHomeOff">وقّف "رايح عالبيت"</button>'
            : '<button class="act gold" id="cmHomeOn">' + (c.home_lat != null ? 'شغّل (لبيتي المحفوظ)' : 'شغّل (موقعي هلأ هو البيت)') + '</button>' +
              (c.home_lat != null ? '<button class="act dk" id="cmHomeSet" style="margin-top:8px">موقعي هلأ هو البيت</button>' : '')) + '</div>' +
          '<div class="card"><b>سيارتي</b>' +
          '<label>نوع السيارة</label><input type="text" id="cmCt" maxlength="40" value="' + esc(c.type && c.type !== '-' ? c.type : '') + '">' +
          '<label>اللون</label><input type="text" id="cmCc" maxlength="30" value="' + esc(c.color && c.color !== '-' ? c.color : '') + '">' +
          '<label>رقم اللوحة</label><input type="text" id="cmCp" maxlength="20" value="' + esc(c.plate && c.plate !== '-' ? c.plate : '') + '">' +
          '<button class="act gold" id="cmCar">حفظ السيارة</button></div>' +
          '<div class="card"><b>اللغة</b><div style="display:flex;gap:8px;margin-top:8px">' +
            ['ar', 'en'].map(function (l) { return '<button class="act dk' + ((window.ylLang || 'ar') === l ? ' on' : '') + '" data-nolang="1" data-lang="' + l + '" style="margin:0">' + (l === 'ar' ? 'عربي' : 'English') + '</button>'; }).join('') + '</div></div>' +
          '<button id="cmDel" style="display:block;margin:22px auto;border:0;background:none;color:var(--bad);min-height:44px;font:700 14px Cairo,sans-serif;text-decoration:underline">حذف حسابي</button>';
        Array.prototype.forEach.call(pb.querySelectorAll('[data-lang]'), function (b) { b.onclick = function () { var l = b.getAttribute('data-lang'); if (l !== (window.ylLang || 'ar') && window.setLang) setLang(l); }; });
        function here() { return new Promise(function (ok) { navigator.geolocation ? navigator.geolocation.getCurrentPosition(function (p) { ok([p.coords.latitude, p.coords.longitude]); }, function () { ok(null); }, { timeout: 10000 }) : ok(null); }); }
        async function goHome(useSaved) {
          var ll = useSaved && c.home_lat != null ? [c.home_lat, c.home_lng] : await here();
          if (!ll) return say('فعّل الموقع أول');
          var x = await sb().rpc('set_going_home', { p_on: true, p_lat: ll[0], p_lng: ll[1] });
          say(x.error ? 'ما زبط، جرّب كمان مرة' : 'شغّال: رايح عالبيت'); pages.settings();
        }
        if ($('#cmHomeOn')) $('#cmHomeOn').onclick = function () { goHome(true); };
        if ($('#cmHomeSet')) $('#cmHomeSet').onclick = function () { goHome(false); };
        if ($('#cmHomeOff')) $('#cmHomeOff').onclick = async function () { await sb().rpc('set_going_home', { p_on: false }); say('رجعت تستلم كل الطلبات'); pages.settings(); };
        $('#cmCar').onclick = async function () {
          if (cap.is_approved && (($('#cmCt').value.trim() !== (c.type || '')) || ($('#cmCp').value.trim() !== (c.plate || ''))) &&
              !(await ylAsk('إذا غيّرت نوع السيارة أو النمرة، حسابك بيرجع للمراجعة وما بتوصلك طلبات لحتى توافق الإدارة. متأكد؟'))) return;
          var x = await sb().rpc('update_my_car', { p_type: $('#cmCt').value, p_color: $('#cmCc').value, p_plate: $('#cmCp').value });
          say(x.error ? (/missing/.test(x.error.message) ? 'اكتب نوع السيارة ورقم اللوحة' : 'ما انحفظ، جرّب كمان مرة') : 'انحفظت معلومات السيارة');
        };
        $('#cmDel').onclick = async function () {
          if (!(await ylAsk('أكيد بدك تحذف حسابك؟ حسابك بيتوقف هلأ ومنمسح معلوماتك خلال 30 يوم.'))) return;
          var x = await sb().rpc('request_account_deletion', { p_app: 'captain', p_reason: null });
          if (x.error) return say('ما زبط، جرّب كمان مرة');
          await sb().auth.signOut(); await ylMsg('انحذف حسابك.'); location.reload();
        };
      }
    };

    fab.onclick = function () { setOpen(!root.classList.contains('open')); load(); };
    $('.scrim').onclick = function () { setOpen(false); };
    $('.back').onclick = function () { if (!pn.classList.contains('show')) return; hidePanel(); Back.pop('cmpn'); };
    $('.drawer').onclick = function (e) {
      var b = e.target.closest('[data-go]'); if (!b) return;
      var go = b.getAttribute('data-go');
      if (go === 'support') { support(); return; }
      if (go === 'install') { setOpen(false); if (window.ylInstallClick) ylInstallClick(); return; }
      curGo = go; pages[go]();
    };
    // تحديث تسمية زر التحديث (نزّل vs حدّث) عند فتح القائمة
    fab.addEventListener('click', function () {
      setTimeout(function () {
        try {
          var lbl = window.ylInstallLabel && window.ylInstallLabel();
          var el = root.querySelector('[data-go="install"] .mInstallLabel');
          if (lbl && el) el.textContent = lbl;
        } catch (e) {}
      }, 50);
    });
    $('.logout').onclick = function () {
      setOpen(false);
      var old = Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return !root.contains(b) && b.textContent.indexOf('تسجيل الخروج') > -1; });
      if (old) old.click(); else sb().auth.signOut().then(function () { location.reload(); });
    };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

    // بعد التحديث (Refresh) بنرجع لنفس الصفحة
    var restored = false;
    function restore() {
      if (restored) return; restored = true;
      var go; try { go = sessionStorage.getItem('cm_pg'); } catch (e) {}
      if (go && pages[go] && !window.capOnTrip) { setOpen(true); curGo = go; pages[go](); }
    }
    // الزر بيظهر بس لما الكابتن يكون مسجل دخول
    function gate(s) { if (s) { load().then(function () { if (cap.is_approved === true) { window.cmOk = true; fab.style.display = 'grid'; restore(); } else if (window.cmOk === undefined) { fab.style.display = 'none'; } }); } else { window.cmOk = undefined; fab.style.display = 'none'; setOpen(false); pn.classList.remove('show'); } }
    sb().auth.getSession().then(function (r) { gate(r.data && r.data.session); });
    sb().auth.onAuthStateChange(function (_e, s) { gate(s); });
  }

  var tries = 0;
  (function wait() {
    if (window._sb && document.body) return start();
    if (++tries < 100) setTimeout(wait, 100);
  })();
})();


// كان يفحص كل عناصر الشاشة كل 0.4 ثانية؛ هلأ بس لما الشاشة تتغير
(function () { var pend = 0; function scan() { pend = 0; var i, el, all = document.querySelectorAll('body *'); for (i = 0; i < all.length; i++) { el = all[i]; if (window.cmRoot && window.cmRoot.contains(el)) { continue; } var t = el.textContent.trim(); if (el.tagName === 'BUTTON' && t === 'تسجيل الخروج') { el.style.visibility = window.cmOk === true ? 'hidden' : ''; } else if (t.indexOf('أهلاً') > -1 && t.length < 40 && el.querySelector('button') === null && el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') { el.style.visibility = 'hidden'; } } }
  new MutationObserver(function () { if (!pend) pend = setTimeout(scan, 200); }).observe(document.body, { childList: true, subtree: true }); scan(); })();
window.cmHide = 1;
