// لوحة الإدارة (كانت جوا admin.html، انفصلت لحتى نقدر نمنع أي سكربت مدسوس: CSP بدون unsafe-inline)
function popTxt(lines) { var e = document.createElement('div'); lines.forEach(function (t, i) { if (i) e.appendChild(document.createElement('br')); e.appendChild(document.createTextNode(String(t))); }); return e; }
var sb = supabase.createClient('https://lwlnavdeagdosnmbjiyr.supabase.co', 'sb_publishable_ypeV9zEHKCUhDEq2_EmLqA_qVZxtlRY', { auth: { storageKey: 'yl-admin-auth' } }); // دخول الإدارة لحاله
var app = document.getElementById('app'), body, tab = 'home', auto = null;
var ST = { pending: 'بانتظار كابتن', accepted: 'مقبول', coming: 'الكابتن جاي', arrived: 'الكابتن وصل', started: 'بالرحلة', finished: 'منتهية', cancelled: 'ملغاة' };
function h(tag, text, cls, parent) {
  var e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (cls) e.className = cls;
  (parent || body).appendChild(e);
  return e;
}
function money(n) { return Math.round(Number(n) || 0).toLocaleString('en'); }
function when(t) { return new Date(t).toLocaleString('ar-SY-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }); }
function tag(s, parent) { return h('span', ST[s] || s, 'tag t-' + s, parent); }

function login(note) {
  clearInterval(auto);
  app.innerHTML = '';
  body = h('main', null, null, app);
  h('h2', 'لوحة الإدارة');
  var em = h('input'); em.type = 'email'; em.placeholder = 'الإيميل';
  var pw = h('input'); pw.type = 'password'; pw.placeholder = 'كلمة السر';
  var btn = h('button', 'دخول', 'p');
  var msg = h('p', note || '', 'mut');
  btn.onclick = async function () {
    var r = await sb.auth.signInWithPassword({ email: em.value.trim(), password: pw.value, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } });
    if (r.error) msg.textContent = 'الإيميل أو كلمة السر غلط';
    else start();
  };
}

// التحقق بخطوتين: إذا الحساب مفعّل عليه، منطلب الرمز من التطبيق قبل ما نفتح اللوحة
async function mfaGate() {
  try {
    var l = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (l.error || !l.data || l.data.nextLevel !== 'aal2' || l.data.currentLevel === 'aal2') return true;
  } catch (e) { return true; }
  return new Promise(function (done) {
    app.innerHTML = ''; body = h('main', null, null, app);
    h('h2', 'التحقق بخطوتين');
    h('p', 'افتح تطبيق المصادقة على موبايلك واكتب الرمز (6 أرقام).', 'mut');
    var c = h('input'); c.inputMode = 'numeric'; c.maxLength = 6; c.placeholder = '123456'; c.style.cssText = 'direction:ltr;letter-spacing:6px;text-align:center;font-size:22px';
    var b = h('button', 'تأكيد', 'p'), m = h('p', '', 'mut');
    b.onclick = async function () {
      var f = await sb.auth.mfa.listFactors(), t = f.data && f.data.totp && f.data.totp[0];
      if (!t) { m.textContent = 'ما لقينا التطبيق المربوط'; return; }
      var r = await sb.auth.mfa.challengeAndVerify({ factorId: t.id, code: c.value.trim() });
      if (r.error) { m.textContent = 'الرمز غلط أو انتهى، جرّب الرمز الجديد'; return; }
      done(true);
    };
    h('button', 'خروج', 'sm').onclick = async function () { await sb.auth.signOut(); login(); };
  });
}

async function mfaSetup() {
  body.innerHTML = '';
  h('h3', 'التحقق بخطوتين');
  var f = await sb.auth.mfa.listFactors();
  var on = f.data && f.data.totp && f.data.totp.length;
  if (on) { h('p', '✅ مفعّل. كل مرة بتدخل بيطلب منك الرمز من تطبيق المصادقة.', 'mut'); h('p', 'إذا ضاع الموبايل: من Supabase ← Authentication ← Users ← حسابك ← امسح الـ MFA.', 'mut'); return; }
  h('p', 'بيحمي اللوحة لو حدا عرف كلمة السر. بتحتاج تطبيق مثل Google Authenticator أو Microsoft Authenticator.', 'mut');
  h('button', 'فعّل التحقق بخطوتين', 'p').onclick = async function () {
    var e = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'admin-' + Date.now() });
    if (e.error) return alert(e.error.message);
    body.innerHTML = ''; h('h3', 'امسح الرمز بتطبيق المصادقة');
    var img = h('img'); img.src = e.data.totp.qr_code; img.alt = 'رمز QR'; img.style.cssText = 'width:220px;height:220px;background:#fff;padding:8px;border-radius:12px;display:block;margin:10px auto';
    // المفتاح مكتوب بخط واضح مع زر نسخ (إذا لوحة الإدارة على نفس الموبايل ما فيك تصوّر الـ QR)
    h('p', 'إذا لوحة الإدارة على نفس الموبايل: انسخ المفتاح، وبـ Google Authenticator اختار "إدخال مفتاح الإعداد" والصقه.').style.cssText = 'font-weight:800;margin-top:14px';
    var sec = String(e.data.totp.secret || '');
    var kb = h('div', sec.replace(/(.{4})/g, '$1 ').trim());
    kb.style.cssText = 'direction:ltr;text-align:center;font:800 20px/1.6 monospace;letter-spacing:1px;background:#fff;color:#111;padding:12px;border-radius:12px;word-break:break-all;user-select:all;margin:8px 0';
    var cp = h('button', '📋 نسخ المفتاح', 'p');
    cp.onclick = function () {
      var done = function () { cp.textContent = 'انتسخ ✅'; setTimeout(function () { cp.textContent = '📋 نسخ المفتاح'; }, 2500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(sec).then(done, function () { ylPrompt('انسخ المفتاح:', sec); });
      else ylPrompt('انسخ المفتاح:', sec);
    };
    h('p', 'بعدين اكتب الرمز (6 أرقام) اللي بيطلع بالتطبيق هون تحت:', 'mut');
    var c = h('input'); c.inputMode = 'numeric'; c.maxLength = 6; c.placeholder = 'الرمز من التطبيق';
    var m = h('p', '', 'mut');
    h('button', 'تأكيد وتفعيل', 'p').onclick = async function () {
      var r = await sb.auth.mfa.challengeAndVerify({ factorId: e.data.id, code: c.value.trim() });
      if (r.error) { m.textContent = 'الرمز غلط، جرّب الرمز الجديد'; return; }
      var mw = document.getElementById('mfaWarn'); if (mw) mw.remove();
      // شاشة تذكير الاسترجاع — ضروري لو ضاع الموبايل
      body.innerHTML = '';
      h('h3', '✅ تفعّل التحقق بخطوتين');
      h('p', 'مهم جداً — احفظ المفتاح السرّي هون بمكان آمن لو ضاع الموبايل:', 'mut').style.fontWeight = '800';
      var rec = h('div', sec.replace(/(.{4})/g, '$1 ').trim());
      rec.style.cssText = 'direction:ltr;text-align:center;font:800 20px/1.6 monospace;letter-spacing:1px;background:#fff;color:#111;padding:12px;border-radius:12px;word-break:break-all;user-select:all;margin:8px 0';
      h('p', '• احفظه بمكان آمن، ولا تبعته لحدا ولا تصوّره بمحادثة.', 'mut');
      h('p', '• إذا ضاع الموبايل: ادخل نفس المفتاح بتطبيق مصادقة جديد ترجع تصير بالوضع نفسه.', 'mut');
      h('p', '• ⚠️ لو ضاع الموبايل وما عندك المفتاح، الشحن ينقفل ولازم تمسح الـ MFA من Supabase Dashboard.', 'mut').style.color = '#ff8a8a';
      var ack = h('label'); var ok = h('input', null, null, ack); ok.type = 'checkbox'; h('span', ' أكّدت إني حفظت المفتاح بمكان آمن', null, ack);
      ack.style.cssText = 'display:block;margin:14px 0;font-weight:800';
      var done = h('button', 'تمام', 'p'); done.disabled = true;
      ok.onchange = function () { done.disabled = !ok.checked; };
      done.onclick = function () { show(); };
    };
  };
}

async function start() {
  if (!(await mfaGate())) return;
  var a = await sb.rpc('is_admin');
  if (a.error || !a.data) { await sb.auth.signOut(); return login(a.error ? a.error.message : 'هاد الحساب مش أدمن'); }
  app.innerHTML = '';
  var hd = h('header', null, null, app);
  h('b', '🚕 لوحة الإدارة', null, hd);
  var out = h('button', 'خروج', 'sm', hd); out.style.width = 'auto';
  out.onclick = async function () { await sb.auth.signOut(); login(); };
  var nav = h('nav', null, null, app);
  [['home', 'الرئيسية'], ['orders', 'الطلبات'], ['drivers', 'الكباتن'], ['customers', 'الزبائن'], ['ratings', 'التقييمات'], ['cancels', 'أسباب الإلغاء'], ['settings', 'الأسعار والإعدادات'], ['map', 'الخريطة'], ['wallets', 'المحافظ'], ['promos', 'أكواد الخصم'], ['push', 'إشعارات الموبايل'], ['sos', 'الطوارئ'], ['complaints', 'الشكاوي'], ['news', 'الإعلانات'], ['deletions', 'طلبات حذف'], ['audit', 'السجل'], ['mfa', 'الأمان'], ['errors', 'الأخطاء']].forEach(function (t) {
    var b = h('button', t[1], t[0] === tab ? 'on' : '', nav); b.dataset.t = t[0];
    b.onclick = function () {
      if (tab === t[0]) return;
      var prev = tab; tab = t[0]; markTab(); show();
      // زر الرجوع بيرجّع للتبويب اللي قبل بدل ما يطلّع من اللوحة
      if (window.Back) Back.push('tab', function () { tab = prev; markTab(); show(); });
    };
  });
  body = h('main', null, null, app);
  function markTab() { nav.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.t === tab); }); }
  sb.rpc('admin_role').then(function (r) { if (r.data === 'support') nav.querySelectorAll('button').forEach(function (b) { if (b.textContent === 'الأسعار والإعدادات') b.style.display = 'none'; }); });
  show();
  clearInterval(auto);
  auto = setInterval(function () { if (tab === 'home' && !document.hidden) show(true); sosCheck(); }, 15000);
  sosCheck();
  mfaWarn();
  try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {}
}

// تقييم واحد. full: مين قيّم مين والطريق
function rateRow(x, box, full) {
  if (full) h('b', x.by === 'captain' ? 'الكابتن ' + (x.captain || '-') + ' قيّم الزبون ' + (x.customer || '-') : 'الزبون ' + (x.customer || '-') + ' قيّم الكابتن ' + (x.captain || '-'), null, box).style.display = 'block';
  var st = h('b', '★'.repeat(x.stars) + '☆'.repeat(5 - x.stars), null, box); st.style.cssText = 'color:' + (x.stars <= 3 ? '#ff9c9c' : '#F5B301') + ';letter-spacing:1px;direction:ltr;display:inline-block'; st.setAttribute('aria-label', x.stars + ' من 5');
  h('span', '  ' + when(x.at) + (full ? '' : ' · الكابتن ' + (x.captain || '-')) + (x.blocked ? ' · حظره' : ''), 'mut', box);
  if (x.note) { var n = h('div', x.note, null, box); n.style.cssText = 'white-space:pre-wrap;margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--card2);font-weight:700'; }
  if (full && x.pickup_name) h('div', x.pickup_name + ' ← ' + (x.dest_name || 'بدون وجهة'), 'mut', box);
}

// تحذير أحمر إذا حساب الإدارة بلا تحقق بخطوتين (ما منسكّر اللوحة، بس منبيّن زر للتفعيل)
async function mfaWarn() {
  try {
    var f = await sb.auth.mfa.listFactors();
    var ok = f.data && (f.data.totp || []).some(function (x) { return x.status === 'verified'; });
    if (ok || document.getElementById('mfaWarn')) return;
    var w = document.createElement('div'); w.id = 'mfaWarn';
    w.style.cssText = 'background:#7a1010;color:#fff;padding:12px 14px;font-weight:800;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
    var t = document.createElement('span'); t.textContent = '⚠️ حسابك بلا تحقق بخطوتين. إذا حدا عرف كلمة السر بيفوت على كل بيانات الناس.';
    var b = document.createElement('button'); b.className = 'sm'; b.textContent = 'فعّله هلأ'; b.style.cssText = 'width:auto;background:#fff;color:#7a1010';
    b.onclick = function () { tab = 'mfa'; document.querySelectorAll('nav button').forEach(function (x) { x.classList.toggle('on', x.textContent === 'الأمان'); }); show(); };
    w.append(t, b);
    var hd = app.querySelector('header'); app.insertBefore(w, hd ? hd.nextSibling : app.firstChild);
  } catch (e) {}
}

// إعادة تعيين كلمة السر: الإيميل بيروح للشخص نفسه، والإدارة ما بتشوف ولا بتحط كلمة السر
async function sendReset(email, isCaptain, btn) {
  if (!email) return alert('ما في إيميل لهالحساب');
  if (!(await ylAsk('نبعت رابط تغيير كلمة السر على ' + email + '؟'))) return;
  btn.disabled = true;
  var to = isCaptain ? new URL('index.html', location.href).href : location.origin + '/yalatawseela/index.html';
  var r = await sb.auth.resetPasswordForEmail(email, { redirectTo: to, captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) });
  btn.disabled = false;
  alert(r.error ? (/rate|seconds|limit/i.test(r.error.message) ? 'انبعت كتير مؤخراً، جرّب بعد شوي (Supabase بيحدّد عدد الإيميلات)' : 'ما انبعت: ' + r.error.message) : 'انبعت ✅ الشخص بيوصله إيميل فيه رابط ليغيّر كلمة السر');
}
function fmtDay(x) { return x ? new Date(x).toLocaleDateString('ar-SY-u-nu-latn') : '-'; }

// تنبيه طوارئ فوري: شريط أحمر فوق + صوت + اهتزاز + إشعار (كل 15 ثانية منفحص)
var sosBar = null, sosLast = null, baseTitle = document.title;
async function sosCheck() {
  var r = await sb.rpc('admin_sos_new'); if (r.error || !r.data) return;
  var n = +r.data.n || 0;
  if (!n) { if (sosBar) { sosBar.remove(); sosBar = null; } document.title = baseTitle; sosLast = null; return; }
  if (!sosBar || !sosBar.isConnected) {
    sosBar = document.createElement('button');
    sosBar.style.cssText = 'position:sticky;top:0;z-index:1000;display:block;width:100%;padding:14px;border:0;background:#d92d20;color:#fff;font:900 17px Cairo,sans-serif;cursor:pointer';
    sosBar.onclick = function () { tab = 'sos'; document.querySelectorAll('nav button').forEach(function (b) { b.classList.toggle('on', b.textContent === 'الطوارئ'); }); show(); };
    app.insertBefore(sosBar, app.firstChild);
  }
  sosBar.textContent = '🚨 في ' + n + ' بلاغ طوارئ جديد! اكبس هون';
  document.title = '🚨 (' + n + ') طوارئ';
  if (r.data.last && r.data.last !== sosLast) {
    sosLast = r.data.last;
    try {
      var A = window.AudioContext || window.webkitAudioContext, ac = new A();
      for (var i = 0; i < 6; i++) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = i % 2 ? 660 : 990; o.connect(g); g.connect(ac.destination); g.gain.value = 0.25; o.start(ac.currentTime + i * 0.3); o.stop(ac.currentTime + i * 0.3 + 0.25); }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]); } catch (e) {}
    try { if (window.Notification && Notification.permission === 'granted') new Notification('🚨 بلاغ طوارئ', { body: 'في ' + n + ' بلاغ جديد. افتح لوحة الإدارة', requireInteraction: true, tag: 'yl-sos' }); } catch (e) {}
  }
}

// مسح ملفات الحساب (صور وأوراق) قبل مسح بياناته. بس لصاحب التطبيق
async function purgeFiles(reqId) {
  var u = await sb.rpc('admin_deletion_user', { p_request: reqId });
  if (u.error) throw u.error;
  var uid = u.data;
  for (var b of ['captain-docs', 'documents', 'avatars']) {
    for (var k = 0; k < 20; k++) {
      var l = await sb.storage.from(b).list(uid, { limit: 100 });
      if (l.error) throw l.error;
      var names = (l.data || []).filter(function (f) { return f.id; }).map(function (f) { return uid + '/' + f.name; });
      if (!names.length) break;
      var d = await sb.storage.from(b).remove(names);
      if (d.error) throw d.error;
      if (!d.data || !d.data.length) throw new Error('ما في صلاحية لمسح الملفات');
    }
  }
}

var cache = null, pushDraft = null;
async function overview() {
  var r = await sb.rpc('admin_overview');
  if (r.error) throw r.error;
  return cache = r.data;
}

async function show(quiet) {
  if (!quiet) { body.innerHTML = ''; h('p', 'جاري التحميل...', 'mut'); }
  try { await PAGES[tab](); }
  catch (e) { body.innerHTML = ''; h('p', 'صار خطأ: ' + (e.message || e)); }
}

var PAGES = {
  home: async function () {
    var d = await overview();
    body.innerHTML = '';
    h('h3', 'اليوم');
    var t = h('div', null, 'tiles');
    [['الطلبات', d.today.orders], ['رحلات منتهية', d.today.finished], ['ملغاة', d.today.cancelled], ['الدخل (عمولتك ' + d.commission_percent + '%)', money(d.today.commission != null ? d.today.commission : Math.round(d.today.revenue * d.commission_percent / 100)), 'قيمة الرحلات: ' + money(d.today.revenue)],
     ['كباتن متصلين هلأ', d.online_drivers], ['كباتن بانتظار الموافقة', d.pending_drivers]].forEach(function (x) {
      var b = h('div', x[0], 'tile', t); h('b', String(x[1]), null, b);
      if (x[2]) { var sm = h('div', x[2], 'mut', b); sm.style.fontSize = '12px'; }
    });
    if (d.pending_drivers > 0) {
      var go = h('button', '⏳ في ' + d.pending_drivers + ' كابتن بانتظار موافقتك', 'p');
      go.onclick = function () { document.querySelectorAll('nav button')[2].click(); };
    }
    var low = (d.drivers || []).filter(function (x) { return x.rating != null && +x.rating < 3.5; });
    if (low.length) { var lw = h('button', '⚠️ في ' + low.length + ' كابتن تقييمه تحت 3.5', 'p'); lw.style.background = '#b91c1c'; lw.onclick = function () { document.querySelectorAll('nav button')[2].click(); }; }
    h('button', '⬇️ تنزيل آخر الطلبات (Excel)', 'sm', body).onclick = function () {
      var rows = [['التاريخ', 'الحالة', 'من', 'إلى', 'السعر', 'الزبون', 'الكابتن', 'سبب الإلغاء']];
      (d.recent || []).forEach(function (o) { rows.push([new Date(o.at).toISOString().slice(0, 16).replace('T', ' '), ST[o.status] || o.status, o.pickup_name, o.dest_name, o.price, o.customer, o.driver, o.cancel_reason]); });
      // ' قبل = + - @ وإلا Excel بينفّذ النص كمعادلة (اسم زبون أو سبب إلغاء ممكن يكونوا معادلة)
      var csv = '\ufeff' + rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'orders-' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    };
    h('a', '📞 طلب لزبون بالتلفون', 'sm', body).href = '../yalatawseela/';
    h('p', 'افتح تطبيق الزبون بحساب الإدارة، حدد المكان، واكبس "ملاحظة للكابتن أو طلب لشخص ثاني"، واختار "الطلب لشخص تاني" واكتب اسمه ورقمه.', 'mut');
    h('h3', 'شغّال هلأ (' + d.live.length + ')');
    if (!d.live.length) h('p', 'ما في طلبات شغّالة', 'mut');
    d.live.forEach(function (o) { orderCard(o, true); });
    h('p', 'بتتحدث لحالها كل 15 ثانية', 'mut');
  },
  orders: async function () {
    var d = await overview();
    body.innerHTML = '';
    h('h3', 'آخر 40 طلب');
    d.recent.forEach(function (o) { orderCard(o); });
  },
  drivers: async function () {
    var d = await overview();
    body.innerHTML = '';
    var stats = {}; d.drivers.forEach(function (x) { stats[x.id] = x; });
    h('p', 'الأرقام (دخل وعمولة) لآخر 30 يوم. العمولة محسوبة على نسبة ' + d.commission_percent + '%', 'mut');
    var tools = h('div', null, 'row'); tools.style.cssText = 'gap:8px;flex-wrap:wrap';
    var q = h('input', null, null, tools); q.placeholder = 'دوّر بالاسم، الرقم، الإيميل أو النمرة'; q.style.flex = '1';
    var sel = h('select', null, null, tools);
    [['all', 'الكل'], ['pending', 'بانتظار المراجعة'], ['approved', 'مقبولين'], ['online', 'متصلين هلأ'], ['suspended', 'موقوفين'], ['rejected', 'مرفوضين']].forEach(function (o) { var op = h('option', o[1], null, sel); op.value = o[0]; });
    var list = h('div');
    async function load() {
      list.innerHTML = '';
      var r = await sb.rpc('admin_captains', { p_q: q.value.trim() || null }), rich = !r.error && Array.isArray(r.data);
      if (!rich) r = await sb.from('drivers').select('*'); // قبل تطبيق الدالة الجديدة
      if (r.error) { h('p', r.error.message, null, list); return; }
      var rank = function (x) { return x.approval === 'pending' ? 0 : x.approval === 'approved' ? 1 : 2; };
      var qq = rich ? '' : q.value.trim().toLowerCase();
      var rows = r.data.filter(function (x) { var f = sel.value; return (!qq || [x.name, x.first_name, x.last_name, x.phone, x.plate].join(' ').toLowerCase().indexOf(qq) > -1) && (f === 'all' || (f === 'online' ? x.online || x.status === 'available' : x.approval === f)); });
      rows.sort(function (a, b) { return rank(a) - rank(b); });
      h('p', rows.length + ' كابتن', 'mut', list);
      for (var x of rows) {
        var box = await driverCard(x, stats[x.id], d.commission_percent, list);
        if (rich) {
          var inf = h('div', '📧 ' + (x.email || '-') + ' · سجّل: ' + fmtDay(x.created_at) + ' · آخر دخول: ' + fmtDay(x.last_login), 'mut');
          var inf2 = h('div', 'كل الرحلات: ' + x.trips + ' · التقييم: ' + (x.rating != null ? x.rating + ' ⭐' : '-') + ' · الرصيد: ' + money(x.balance) + (x.online ? ' · 🟢 متصل هلأ' : ''), 'mut');
          box.insertBefore(inf2, box.children[2] || null); box.insertBefore(inf, inf2);
          (function (x, box) { var rb = h('button', '🔑 رابط تغيير كلمة السر', 'sm', box); rb.onclick = function () { sendReset(x.email, true, rb); }; })(x, box);
        }
      }
      if (!rows.length) h('p', 'ما في كباتن', 'mut', list);
    }
    var t; q.oninput = function () { clearTimeout(t); t = setTimeout(load, 400); }; sel.onchange = load;
    load();
  },
  customers: async function () {
    body.innerHTML = '';
    var q = h('input'); q.placeholder = 'دوّر بالاسم، الرقم أو الإيميل';
    var list = h('div');
    async function load() {
      list.innerHTML = '';
      var r = await sb.rpc('admin_customers', { p_q: q.value.trim() || null });
      if (r.error) { h('p', r.error.message, null, list); return; }
      h('p', r.data.length + ' زبون', 'mut', list);
      r.data.forEach(function (c) {
        var box = h('div', null, 'card', list);
        var top = h('div', null, 'row', box);
        h('b', c.name || '-', null, top);
        if (c.blocked) h('span', 'موقوف', 'tag t-cancelled', top);
        h('div', 'الرقم: ' + (c.phone || '-') + (c.email ? ' · 📧 ' + c.email : '') + ' · سجّل: ' + when(c.created_at) + (c.last_login ? ' · آخر دخول: ' + fmtDay(c.last_login) : ''), 'mut', box);
        h('div', 'طلبات: ' + c.orders + ' · منتهية: ' + c.finished + ' · ملغاة: ' + c.cancelled + (c.rating != null ? ' · تقييم الكباتن إلو: ' + c.rating + ' ⭐' : ''), 'mut', box);
        (function (c, box) {
          var tb = h('button', '🧾 سجل رحلاته', 'sm', box), tl = null;
          tb.onclick = async function () {
            if (tl) { tl.remove(); tl = null; return; }
            tl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(tl, tb.nextSibling);
            var x = await sb.rpc('admin_customer_trips', { p_customer: c.id });
            tl.textContent = '';
            if (x.error) { tl.textContent = 'ما قدرنا نجيب الرحلات'; return; }
            if (!x.data.length) { tl.textContent = 'ما في رحلات'; return; }
            x.data.forEach(function (t) {
              var it = h('div', null, null, tl); it.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
              h('div', fmtDay(t.at) + ' · ' + (ST[t.status] || t.status) + (t.price != null && t.status !== 'cancelled' ? ' · ' + money((+t.price || 0) - (+t.discount || 0)) : ''), null, it);
              h('div', (t.pickup_name || '-') + ' ← ' + (t.dest_name || 'بدون وجهة') + (t.driver ? ' · الكابتن: ' + t.driver : '') + (t.cancel_reason ? ' · ' + t.cancel_reason : ''), 'mut', it);
            });
          };
          var nb = h('button', 'شو كتبوا عنه الكباتن', 'sm', box), nl = null;
          nb.onclick = async function () {
            if (nl) { nl.remove(); nl = null; return; }
            var me = nl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(nl, nb.nextSibling);
            var x = await sb.rpc('admin_ratings', { p_by: 'captain', p_customer: c.id });
            me.textContent = '';
            if (x.error) { me.textContent = 'ما قدرنا نجيب التقييمات'; return; }
            if (!x.data.length) { me.textContent = 'ما حدا من الكباتن قيّمه لسا'; return; }
            x.data.forEach(function (t) { var it = h('div', null, null, me); it.style.cssText = 'padding:8px 0;border-bottom:1px solid var(--line)'; rateRow(t, it, false); });
          };
          if (c.email) { var rb = h('button', '🔑 رابط تغيير كلمة السر', 'sm', box); rb.onclick = function () { sendReset(c.email, false, rb); }; }
        })(c, box);
        var b = h('button', c.blocked ? 'فك الإيقاف' : 'إيقاف الحساب', 'sm ' + (c.blocked ? 'ok' : 'no'), box);
        b.onclick = async function () {
          if (!(await ylAsk((c.blocked ? 'فك الإيقاف عن ' : 'إيقاف ') + (c.name || 'الزبون') + '؟'))) return;
          var u = await sb.rpc('admin_set_customer_blocked', { p_id: c.id, p_blocked: !c.blocked });
          if (u.error) return alert(u.error.message);
          load();
        };
      });
    }
    var t; q.oninput = function () { clearTimeout(t); t = setTimeout(load, 400); };
    load();
  },
  // كل التقييمات والملاحظات بمكان واحد: الزباين عن الكباتن، والكباتن عن الزباين
  ratings: async function () {
    body.innerHTML = '';
    h('h3', 'التقييمات والملاحظات');
    var by = h('select'); by.setAttribute('aria-label', 'مين كتب');
    [['', 'الكل'], ['passenger', 'الزباين عن الكباتن'], ['captain', 'الكباتن عن الزباين']].forEach(function (o) { h('option', o[1], null, by).value = o[0]; });
    var fl = h('div', null, 'row'); fl.style.justifyContent = 'flex-start';
    var on = { p_low: false, p_notes: false }, list = h('div'), run = 0;
    [['p_low', '3 نجوم وأقل'], ['p_notes', 'فيها ملاحظة']].forEach(function (f) {
      var b = h('button', f[1], 'sm', fl); b.style.margin = '0'; b.style.minHeight = '40px'; b.setAttribute('aria-pressed', 'false');
      b.onclick = function () { on[f[0]] = !on[f[0]]; b.className = on[f[0]] ? 'sm ok' : 'sm'; b.setAttribute('aria-pressed', String(on[f[0]])); load(); };
    });
    by.onchange = function () { load(); };
    async function load(before, more) {
      var me = ++run; if (!before) { list.innerHTML = ''; h('p', 'عم نجيب...', 'mut', list); }
      var r = await sb.rpc('admin_ratings', { p_by: by.value || null, p_low: on.p_low, p_notes: on.p_notes, p_before: before || null });
      if (me !== run) return; // غيّر الفلتر قبل ما يوصل الجواب
      if (!before) list.innerHTML = ''; if (more) more.remove();
      if (r.error) { h('p', window.ylErr ? ylErr(r.error) : r.error.message, null, list); return; }
      if (!before && !r.data.length) { h('p', on.p_low || on.p_notes || by.value ? 'ما في تقييمات بهالاختيار' : 'ما في تقييمات لسا', 'mut', list); return; }
      r.data.forEach(function (x) { rateRow(x, h('div', null, 'card', list), true); });
      if (r.data.length === 50) { var m = h('button', 'أقدم', null, list); m.onclick = function () { m.disabled = true; load(r.data[49].at, m); }; }
    }
    await load();
  },
  complaints: async function () {
    var r = await sb.rpc('admin_complaints');
    if (r.error) throw r.error;
    body.innerHTML = '';
    var open = r.data.filter(function (x) { return x.status === 'open'; }).length;
    h('h3', 'الشكاوي (' + open + ' مفتوحة)');
    if (!r.data.length) h('p', 'ما في شكاوي 👍', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.kind, null, top);
      h('span', x.status === 'open' ? 'مفتوحة' : 'مسكّرة', 'tag ' + (x.status === 'open' ? 't-pending' : 't-finished'), top);
      h('div', (x.app === 'captain' ? 'كابتن: ' : 'زبون: ') + (x.who || '-') + (x.phone ? ' (' + x.phone + ')' : '') + ' · ' + when(x.at) + ' · رقم ' + x.id, 'mut', c);
      h('div', x.body, null, c).style.whiteSpace = 'pre-wrap';
      if (x.admin_note) h('div', 'الرد: ' + x.admin_note, 'mut', c);
      if (x.status === 'open') {
        var n = h('input', null, null, c); n.placeholder = 'الرد للزبون (اختياري)'; n.style.cssText = 'width:100%;margin-top:8px';
        h('button', 'تسكير الشكوى', 'sm ok', c).onclick = async function () {
          var u = await sb.rpc('admin_close_complaint', { p_id: x.id, p_note: n.value });
          if (u.error) return alert(u.error.message); show();
        };
      }
    });
  },
  news: async function () {
    var r = await sb.from('announcements').select('*').order('at', { ascending: false }).limit(50);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'إعلان جديد');
    var f = h('div', null, 'card');
    var aud = h('select', null, null, f);
    [['all', 'للكل'], ['passenger', 'للزبائن بس'], ['captain', 'للكباتن بس']].forEach(function (o) { var e = h('option', o[1], null, aud); e.value = o[0]; });
    var t = h('input', null, null, f); t.placeholder = 'العنوان'; t.maxLength = 80; t.style.cssText = 'display:block;width:100%;margin:8px 0';
    var b = h('textarea', null, null, f); b.placeholder = 'النص'; b.maxLength = 500; b.style.cssText = 'display:block;width:100%;min-height:70px';
    h('button', 'نشر الإعلان', 'p', f).onclick = async function () {
      if (!t.value.trim()) return alert('اكتب عنوان');
      var u = await sb.from('announcements').insert({ audience: aud.value, title: t.value.trim(), body: b.value.trim() || null });
      if (u.error) return alert(u.error.message); show();
    };
    h('h3', 'الإعلانات');
    if (!r.data.length) h('p', 'ما في إعلانات', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.title, null, top); h('span', x.active ? 'شغّال' : 'موقف', 'tag ' + (x.active ? 't-finished' : 't-cancelled'), top);
      h('div', ({ all: 'للكل', passenger: 'للزبائن', captain: 'للكباتن' })[x.audience] + ' · ' + when(x.at), 'mut', c);
      if (x.body) h('div', x.body, null, c);
      h('button', x.active ? 'وقّف الإعلان' : 'رجّعه', 'sm', c).onclick = async function () {
        var u = await sb.from('announcements').update({ active: !x.active }).eq('id', x.id);
        if (u.error) return alert(u.error.message); show();
      };
    });
  },
  deletions: async function () {
    var r = await sb.from('deletion_requests').select('*').order('at', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'طلبات حذف الحساب');
    h('p', 'الحساب بيتوقف لحاله لما يطلب. خلال 30 يوم اكبس "امسح بياناته": بينشال الاسم والرقم والإيميل والأوراق والأماكن المحفوظة. الرحلات والمبالغ بتضل للحسابات بدون اسم.', 'mut');
    if (!r.data.length) h('p', 'ما في طلبات', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', x.app === 'captain' ? 'كابتن' : 'زبون', null, top); h('span', x.done ? 'تم' : 'بانتظار', 'tag ' + (x.done ? 't-finished' : 't-pending'), top);
      h('div', when(x.at) + ' · user: ' + x.user_id + (x.reason ? ' · السبب: ' + x.reason : ''), 'mut', c);
      if (!x.done) h('button', 'امسح بياناته', 'sm ok', c).onclick = async function () {
        if (!(await ylAsk('أكيد؟ معلومات هالحساب وصوره وأوراقه بتنمسح وما بترجع.'))) return;
        try { await purgeFiles(x.id); } catch (e) { return alert(/owner_only/.test(e.message || '') ? 'هاي بس لصاحب التطبيق' : 'ما انمسحت الملفات، ما كمّلنا: ' + (e.message || e)); }
        var u = await sb.rpc('admin_purge_account', { p_request: x.id });
        if (u.error) return alert(/owner_only/.test(u.error.message) ? 'هاي بس لصاحب التطبيق' : 'ما زبط: ' + u.error.message); show();
      };
    });
  },
  map: async function () {
    body.innerHTML = '';
    h('h3', 'الكباتن هلأ');
    var info = h('p', 'جاري التحميل...', 'mut');
    var box = h('div'); box.style.cssText = 'height:65vh;border-radius:16px;overflow:hidden';
    if (!window.L) {
      await new Promise(function (ok) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'vendor/leaflet.css'; document.head.appendChild(l); var sc = document.createElement('script'); sc.src = 'vendor/leaflet.js'; sc.onload = ok; document.head.appendChild(sc); });
    }
    var m = L.map(box).fitBounds([[32.3, 35.6], [37.35, 42.4]]); m.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
    var layer = L.layerGroup().addTo(m), first = true;
    async function paint() {
      if (tab !== 'map') return clearInterval(mapT);
      var r = await sb.rpc('admin_live_drivers'); if (r.error) { info.textContent = r.error.message; return; }
      layer.clearLayers(); var pts = [];
      var n = { trip: 0, on: 0, off: 0 };
      r.data.forEach(function (d) {
        var k = d.on_trip ? 'trip' : d.status === 'available' && d.seen_s < 180 ? 'on' : 'off'; n[k]++;
        var col = k === 'trip' ? '#f5a623' : k === 'on' ? '#3DDC84' : '#888';
        L.circleMarker([d.lat, d.lng], { radius: 8, color: '#000', weight: 1, fillColor: col, fillOpacity: .95 })
          .bindPopup(popTxt([d.name || 'كابتن', d.phone || '', (k === 'trip' ? 'برحلة' : k === 'on' ? 'متصل' : 'غير متصل') + ' · آخر موقع قبل ' + Math.round(d.seen_s / 60) + ' د'])).addTo(layer);
        pts.push([d.lat, d.lng]);
      });
      info.textContent = '🟢 متصل: ' + n.on + ' · 🟠 برحلة: ' + n.trip + ' · ⚪ غير متصل: ' + n.off + ' (بيتحدث كل 20 ثانية)';
      if (first && pts.length) { m.fitBounds(pts, { padding: [30, 30], maxZoom: 14 }); first = false; }
    }
    var mapT = setInterval(paint, 20000); paint();
    setTimeout(function () { m.invalidateSize(); }, 200);
  },
  wallets: async function () {
    var r = await sb.rpc('admin_wallets');
    if (r.error) throw r.error;
    var ws = await sb.from('app_config').select('value').eq('key', 'wallet_stop').maybeSingle();
    var stop = ws.data && ws.data.value !== '' ? +ws.data.value : null;
    body.innerHTML = '';
    h('h3', 'محافظ الكباتن');
    h('p', 'الكابتن بيدفعلك وإنت بتشحنله هون، والعمولة بتنخصم من رصيده لحالها آخر كل رحلة.' + (stop == null ? '' : ' لما رصيده يصير ' + money(stop) + ' أو أقل ما بيوصله طلبات.'), 'mut');
    var tot = r.data.reduce(function (a, x) { return a + (+x.balance < 0 ? -x.balance : 0); }, 0);
    h('p', 'المجموع اللي على الكباتن: ' + money(tot));

    // حماية ازدواج: عملية معلّقة واحدة لكل اللوحة بـlocalStorage (تبقى بعد تسكير الصفحة)
    var PEND_KEY = 'yl_admin_pending_charge';
    function pendGet() { try { return JSON.parse(localStorage.getItem(PEND_KEY) || 'null'); } catch (e) { return null; } }
    function pendSet(p) { try { localStorage.setItem(PEND_KEY, JSON.stringify(p)); } catch (e) {} }
    function pendClear() { try { localStorage.removeItem(PEND_KEY); } catch (e) {} }
    // أخطاء "محسومة" من السيرفر (العملية ما حصلت) — نمسح pending
    // owner_only لا تنظّف pending: ممكن العملية انحسبت أول مرة والجلسة خلصت بعدها. الحل: نطلب رمز التحقق ونعيد.
    var RESOLVED_ERRS = /bad_amount|captain_not_found|captain_required|operation_id_required|reason_required/;
    // فحص رمز التحقق قبل العملية — ثلاث حالات حسب قرار المدير
    async function mfaGateForCharge() {
      try {
        var l = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
        if (l.error || !l.data) return { status: 'error', msg: 'فشل فحص رمز التحقق — جرّب ثانية' };
        if (l.data.currentLevel === 'aal2') return { status: 'ok' };
        if (l.data.nextLevel === 'aal2' && l.data.currentLevel === 'aal1') {
          // الحساب مفعّل رمز التحقق، بس الجلسة لسا aal1 → اطلب الرمز بنفس الشاشة
          var code = await ylPrompt('اكتب رمز التحقق (6 أرقام) من تطبيق المصادقة:', '');
          if (code == null || !String(code).trim()) return { status: 'cancelled' };
          var f = await sb.auth.mfa.listFactors();
          var totp = f.data && f.data.totp && f.data.totp[0];
          if (!totp) return { status: 'error', msg: 'ما لقينا تطبيق مربوط' };
          var cv = await sb.auth.mfa.challengeAndVerify({ factorId: totp.id, code: String(code).trim() });
          if (cv.error) return { status: 'wrong_code' };
          return { status: 'ok' };
        }
        // nextLevel !== 'aal2' → ما في رمز مفعّل على الحساب
        return { status: 'no_factor' };
      } catch (e) { return { status: 'error', msg: 'فشل فحص رمز التحقق — ' + (e && e.message || '') }; }
    }
    function goToMfaTab() { try { tab = 'mfa'; } catch (e) {} document.querySelectorAll('nav button').forEach(function (x) { x.classList.toggle('on', x.textContent === 'الأمان'); }); show(); }
    function errText(msg) {
      msg = String(msg || '');
      if (/owner_only/.test(msg)) return 'تعديل المحافظ بس لصاحب التطبيق، ولازم تكون داخل برمز التحقق (2FA)';
      if (/bad_amount/.test(msg)) return 'المبلغ غلط أو فوق الحد';
      if (/captain_not_found|captain_required/.test(msg)) return 'الكابتن غير موجود';
      if (/operation_mismatch/.test(msg)) return 'العملية المعلّقة بياناتها اتغيّرت على السيرفر. ما نقدر نحسمها لحالنا — لازم تراجع سجل العمليات';
      if (/reason_required/.test(msg)) return 'للخصم لازم سبب من 3 أحرف فأكثر';
      // أي خطأ آخر (شبكة، 502، timeout، غير معروف) → نوجّه للـbanner
      return 'ما وصلنا رد. لا تعيد الشحن، اكبس "تأكد منها هلأ"، وما رح تنحسب مرتين.';
    }

    var pend = pendGet();
    // banner لو في pending — الطريق الوحيد للحسم
    if (pend) {
      var bn = h('div', null, 'card');
      bn.style.border = '2px solid #B54708'; bn.style.background = '#2a1808';
      h('b', '⚠️ في عملية ما وصلنا ردها', null, bn);
      // الاسم من السيرفر مش من التخزين: محتوى localStorage ممكن ينكتب من أي سكربت بنفس الأصل
      var pendLine = h('div', (pend.kind === 'reverse' ? 'خصم ' : 'شحن ') + money(Math.abs(pend.amount)) + ' لـ …' + (pend.note ? '\nالسبب: ' + pend.note : ''), null, bn);
      (function () {
        var srv = (r.data || []).filter(function (w) { return w.captain_id === pend.auth_id; })[0];
        pendLine.textContent = (pend.kind === 'reverse' ? 'خصم ' : 'شحن ') + money(Math.abs(pend.amount))
          + ' لـ ' + ((srv && srv.name) || 'كابتن غير معروف (' + String(pend.auth_id || '').slice(0, 8) + ')')
          + (pend.note ? '\nالسبب: ' + pend.note : '');
      })();
      if (pend.lastError === 'mismatch') {
        h('div', 'السيرفر رفضها بـoperation_mismatch — بيانات العملية المعلّقة بتختلف عن المخزّنة. راجع سجل العمليات، وإذا متأكد إنها اتسجّلت صح، اكبس "راجعت السجل، امسحها".', 'mut', bn);
      } else {
        h('div', 'ما تقدر تعمل عملية جديدة قبل ما تنحسم. اكبس "تأكد منها هلأ" لإعادة المحاولة بنفس الرقم.', 'mut', bn);
      }
      var brow = h('div', null, 'row', bn); brow.style.gap = '8px';
      var retryBtn = h('button', 'تأكد منها هلأ', 'sm ok', brow);
      retryBtn.onclick = async function () {
        retryBtn.disabled = true; retryBtn.textContent = '…';
        // فحص رمز التحقق قبل RPC (لو الجلسة انتهت 2FA)
        var mfa = await mfaGateForCharge();
        if (mfa.status === 'cancelled' || mfa.status === 'wrong_code') {
          retryBtn.disabled = false; retryBtn.textContent = 'تأكد منها هلأ';
          if (mfa.status === 'wrong_code') await ylMsg('الرمز غلط أو انتهى، جرّب الرمز الجديد');
          return;
        }
        if (mfa.status === 'no_factor') {
          retryBtn.disabled = false; retryBtn.textContent = 'تأكد منها هلأ';
          await ylMsg('لازم تفعّل رمز التحقق أول قبل الشحن');
          goToMfaTab(); return;
        }
        if (mfa.status === 'error') {
          retryBtn.disabled = false; retryBtn.textContent = 'تأكد منها هلأ';
          await ylMsg(mfa.msg); return;
        }
        var rpc = pend.kind === 'reverse' ? 'reverse_charge' : 'charge_captain';
        var u = await sb.rpc(rpc, { p_operation_id: pend.opId, p_captain_id: pend.driver_id, p_amount: Math.abs(pend.amount), p_note: pend.note });
        if (u.error) {
          if (/operation_mismatch/.test(u.error.message)) {
            pendSet(Object.assign({}, pend, { lastError: 'mismatch' }));
            await ylMsg(errText(u.error.message));
            show();
          } else if (/owner_only/.test(u.error.message)) {
            // owner_only: ممكن انحسبت أول مرة والجلسة انتهت — pending يبقى، الزر يرجع ليعيد
            retryBtn.disabled = false; retryBtn.textContent = 'تأكد منها هلأ';
            await ylMsg(errText(u.error.message));
          } else if (RESOLVED_ERRS.test(u.error.message)) {
            pendClear();
            await ylMsg(errText(u.error.message));
            show();
          } else {
            // شبكة/غير معروف: pending يبقى، الزر يرجع يشتغل ليعيد
            retryBtn.disabled = false; retryBtn.textContent = 'تأكد منها هلأ';
            await ylMsg(errText(u.error.message));
          }
        } else {
          var d = u.data || {};
          await ylMsg(d.duplicate ? 'كانت واصلة من أول مرة، وما انحسبت مرة ثانية.\nالرصيد الآن: ' + money(d.balance)
                                  : 'تمّت.\nالرصيد الآن: ' + money(d.balance));
          pendClear(); show();
        }
      };
      if (pend.lastError === 'mismatch') {
        var overrideBtn = h('button', 'راجعت السجل، امسحها', 'sm bad', brow);
        overrideBtn.onclick = async function () {
          var typed = await ylPrompt('اكتب كلمة "راجعت" بالضبط للتأكيد:', '');
          if (typed == null) return;
          if (String(typed).trim() !== 'راجعت') { await ylMsg('ما اتأكد. لازم تكتب "راجعت" بالضبط.'); return; }
          pendClear(); show();
        };
      }
    }

    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', (x.name || 'كابتن') + (x.phone ? ' · ' + x.phone : ''), null, top);
      var bl = h('b', money(x.balance), null, top); bl.style.color = +x.balance < 0 ? '#ff8a8a' : '#3DDC84';
      if (stop != null && +x.balance <= stop) h('span', 'موقوف: ما بيوصله طلبات', 'tag t-cancelled', c);
      if (x.last_topup) h('div', 'آخر شحن: ' + when(x.last_topup), 'mut', c);
      var row = h('div', null, 'row', c); row.style.gap = '8px';
      var amt = h('input', null, null, row); amt.type = 'number'; amt.placeholder = 'المبلغ'; amt.style.flex = '1';
      var chargeBtn = h('button', 'اشحن', 'sm ok', row);
      // لو في عملية معلّقة: عطّل الأزرار، لا عمليات جديدة حتى تنحسم
      if (pend) { chargeBtn.disabled = true; amt.disabled = true; chargeBtn.title = 'لسا في عملية معلّقة فوق'; return; }
      chargeBtn.onclick = async function () {
        var v = Math.round(+amt.value); if (!v) return ylMsg('اكتب المبلغ');
        if (Math.abs(v) > 50000) return ylMsg('المبلغ لازم ≤ 50,000');
        if (chargeBtn.disabled) return;
        chargeBtn.disabled = true; // عطّل قبل نافذة التأكيد
        try {
          var kind = v > 0 ? 'topup' : 'reverse';
          var note = null;
          if (kind === 'reverse') {
            // ylPrompt يشتغل بالتطبيق الـAPK (window.prompt قد لا يشتغل)
            note = await ylPrompt('سبب الخصم (3 أحرف فأكثر):', '');
            if (note == null || String(note).trim().length < 3) return ylMsg('للخصم لازم سبب من 3 أحرف فأكثر');
            note = String(note).trim();
          }
          if (!(await ylAsk((v > 0 ? 'شحن ' : 'خصم ') + money(Math.abs(v)) + (v > 0 ? ' لـ ' : ' من ') + (x.name || 'الكابتن') + (note ? '\nالسبب: ' + note : '') + '؟'))) return;
          // فحص رمز التحقق (قبل أي كتابة pending) — 3 حالات حسب قرار المدير
          var mfa = await mfaGateForCharge();
          if (mfa.status === 'cancelled') return;
          if (mfa.status === 'wrong_code') return ylMsg('الرمز غلط أو انتهى، جرّب الرمز الجديد');
          if (mfa.status === 'no_factor') {
            await ylMsg('لازم تفعّل رمز التحقق أول قبل الشحن');
            goToMfaTab(); return;
          }
          if (mfa.status === 'error') return ylMsg(mfa.msg);
          // ❗ charge_captain/reverse_charge: p_captain_id = drivers.id (مش auth_id).
          var dr = await sb.from('drivers').select('id').eq('auth_id', x.captain_id).maybeSingle();
          if (dr.error || !dr.data) {
            // ما نحفظ pending ولا نرسل — الاستعلام فشل
            return ylMsg('ما قدرنا نحدّد الكابتن (drivers.id) — جرّب ثانية');
          }
          var driver_id = dr.data.id;
          var opId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now() + '-' + Math.random().toString(36).slice(2));
          // فحص صفحة ثانية: إذا في pending من تبويب آخر، لا نعمل عملية جديدة
          var fresh = pendGet();
          if (fresh) { await ylMsg('في عملية معلّقة من صفحة ثانية — أعد التحميل'); show(); return; }
          // احفظ pending بكل البيانات المطلوبة للإعادة المطابقة
          pendSet({ opId: opId, driver_id: driver_id, auth_id: x.captain_id, amount: v, note: note, name: x.name, kind: kind });
          // تأكد إن التخزين اشتغل فعلاً — إذا مقفول، لا نرسل
          var saved = pendGet();
          if (!saved || saved.opId !== opId) { await ylMsg('ما قدرنا نحفظ العملية. تأكد إن التخزين شغّال وجرّب ثانية.'); return; }
          chargeBtn.textContent = '…عم يشحن';
          var rpc = kind === 'reverse' ? 'reverse_charge' : 'charge_captain';
          var u = await sb.rpc(rpc, { p_operation_id: opId, p_captain_id: driver_id, p_amount: Math.abs(v), p_note: note });
          if (u.error) {
            // owner_only: pending يبقى (ممكن انحسبت أول مرة، الجلسة انتهت). banner → "تأكد منها هلأ".
            if (RESOLVED_ERRS.test(u.error.message)) pendClear();
            await ylMsg(errText(u.error.message));
          } else {
            var d = u.data || {};
            await ylMsg(d.duplicate ? 'كانت واصلة من أول مرة، وما انحسبت مرة ثانية.\nالرصيد الآن: ' + money(d.balance)
                                    : 'تمّت.\nالرصيد الآن: ' + money(d.balance));
            pendClear();
          }
        } finally {
          chargeBtn.disabled = false; chargeBtn.textContent = 'اشحن';
          show();
        }
      };
    });
    if (!r.data.length) h('p', 'ما في كباتن', 'mut');
  },
  mfa: async function () { await mfaSetup(); },
  audit: async function () {
    var r = await sb.from('admin_audit').select('*').order('at', { ascending: false }).limit(150);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'سجل الإدارة (آخر 150 تغيير)');
    h('p', 'كل تغيير بيعمله أي حساب إدارة بينسجل هون لحاله.', 'mut');
    var T = { drivers: 'كابتن', customers: 'زبون', fare_settings: 'الأسعار', app_config: 'الإعدادات', announcements: 'إعلان', complaints: 'شكوى', trips: 'رحلة', deletion_requests: 'طلب حذف', promo_codes: 'كود خصم', admins: 'حساب إدارة' };
    var O = { INSERT: 'إضافة', UPDATE: 'تعديل', DELETE: 'حذف' };
    r.data.forEach(function (x) {
      var c = h('div', null, 'card'), top = h('div', null, 'row', c);
      h('b', (O[x.op] || x.op) + ' · ' + (T[x.tbl] || x.tbl), null, top); h('span', when(x.at), 'mut', top);
      var ch = x.changes || {}, lines = [];
      if (x.op === 'UPDATE') Object.keys(ch).forEach(function (k) { lines.push(k + ': ' + JSON.stringify(ch[k][0]) + ' ← ' + JSON.stringify(ch[k][1])); });
      h('div', 'من: ' + String(x.admin_id).slice(0, 8) + ' · السطر: ' + String(x.row_id || '').slice(0, 12), 'mut', c);
      if (lines.length) { var pre = h('div', lines.join('\n'), null, c); pre.style.cssText = 'white-space:pre-wrap;font-size:13px;direction:ltr;text-align:left'; }
    });
    if (!r.data.length) h('p', 'ما في تغييرات لسا', 'mut');
  },
  push: async function () {
    // إشعار خارجي: بيطلع على شاشة الموبايل حتى لو التطبيق مسكّر
    var r = await sb.from('push_log').select('*').order('at', { ascending: false }).limit(50);
    if (r.error) throw r.error;
    var pre = pushDraft || {}; pushDraft = null;
    body.innerHTML = '';
    h('h3', 'إشعار جديد');
    h('p', 'بيطلع على شاشة الموبايل حتى لو التطبيق مسكّر. بيوصل بس للي فعّلوا الإشعارات.', 'mut');
    var f = h('div', null, 'card');
    function fld(label, el) { var l = h('label', label, 'f', f); l.htmlFor = el.id; f.appendChild(el); return el; }
    function mk(t, id) { var e = document.createElement(t); e.id = id; return e; }
    var aud = fld('لمين', mk('select', 'pAud'));
    [['all', 'للكل'], ['passenger', 'للزبائن بس'], ['captain', 'للكباتن بس'], ['one', 'لشخص واحد (للتجربة)']].forEach(function (o) { var e = h('option', o[1], null, aud); e.value = o[0]; });
    var ph = h('input', null, null, f); ph.type = 'tel'; ph.placeholder = 'رقم موبايله المسجّل'; ph.dir = 'ltr'; ph.setAttribute('aria-label', ph.placeholder);
    var t = fld('العنوان', mk('input', 'pT')); t.maxLength = 80; t.placeholder = 'مثلاً: خصم 20% اليوم';
    var b = fld('النص', mk('textarea', 'pB')); b.maxLength = 300; b.placeholder = 'مثلاً: استعمل كود EID20 على رحلتك الجاية';
    b.style.cssText = 'width:100%;min-height:80px;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font:600 15px Cairo,sans-serif';
    var pr = fld('كود خصم للزبون (اختياري): لما يكبس الإشعار بينحط الكود لحاله', mk('input', 'pP')); pr.dir = 'ltr'; pr.maxLength = 30; pr.style.textTransform = 'uppercase'; pr.placeholder = 'EID20';
    var nl = h('label', null, 'f', f); nl.style.cssText = 'display:flex;align-items:center;gap:8px;min-height:44px';
    var nw = h('input', null, null, nl); nw.type = 'checkbox'; nw.style.cssText = 'width:20px;height:20px;margin:0'; h('span', 'كمان اعرضه إعلان جوّا التطبيق', null, nl);
    var cnt = h('p', '', 'mut', f), go = h('button', 'ابعت الإشعار', 'p', f), n = null, seq = 0;
    aud.value = pre.aud || 'all'; t.value = pre.title || ''; b.value = pre.body || ''; pr.value = pre.promo || '';
    async function count() {
      var my = ++seq, one = aud.value === 'one'; n = null;
      ph.style.display = one ? '' : 'none'; nl.style.display = one ? 'none' : 'flex';
      if (one && ph.value.replace(/\D/g, '').length < 9) { cnt.textContent = 'اكتب رقم الموبايل'; return; }
      var c = await sb.rpc('admin_push_count', { p_audience: aud.value, p_phone: one ? ph.value : null });
      if (my !== seq) return;
      if (c.error) { cnt.textContent = 'ما قدرنا نعدّ: ' + c.error.message; return; }
      n = c.data.people;
      cnt.textContent = n ? 'رح يوصل لـ ' + n + (n === 1 ? ' شخص' : ' أشخاص') : one ? 'هالرقم ما فعّل الإشعارات لسا' : 'ما في حدا فعّل الإشعارات لسا';
    }
    aud.onchange = count; ph.oninput = count; count();
    go.onclick = async function () {
      if (!t.value.trim()) return alert('اكتب عنوان');
      if (!n) return alert(cnt.textContent || 'استنى لحظة');
      go.disabled = true;
      try {
        if (!(await ylAsk('نبعت "' + t.value.trim() + '" لـ ' + n + (n === 1 ? ' شخص' : ' أشخاص') + '؟ ما فيك ترجّعه بعد ما ينبعت.'))) return;
        var x = await sb.functions.invoke('push', { body: { audience: aud.value, phone: aud.value === 'one' ? ph.value : null, title: t.value, body: b.value, promo: pr.value || null } });
        if (x.error) {
          var m = ''; try { m = (await x.error.context.json()).error || ''; } catch (e) {}
          return alert(/duplicate/.test(m) ? 'هالإشعار انبعت قبل شوي' : /bad_promo/.test(m) ? 'كود الخصم مش موجود أو موقوف' : /not_admin/.test(m) ? 'لازم تكون داخل كأدمن بالتحقق بخطوتين' : 'ما انبعت. جرّب كمان مرة' + (m ? ' (' + m + ')' : ''));
        }
        var note = '';
        if (nw.checked && aud.value !== 'one') {
          var u = await sb.from('announcements').insert({ audience: aud.value, title: t.value.trim(), body: b.value.trim() || null });
          if (u.error) note = '، بس الإعلان جوّا التطبيق ما انحفظ: ' + u.error.message;
        }
        alert('انبعت لـ ' + x.data.sent + ' موبايل' + (x.data.failed ? '، وما وصل لـ ' + x.data.failed : '') + note);
        show();
      } finally { go.disabled = false; }
    };
    h('h3', 'اللي انبعت');
    if (!r.data.length) h('p', 'ما في إشعارات لسا', 'mut');
    r.data.forEach(function (x) {
      var c = h('div', null, 'card');
      h('b', x.title, null, c);
      if (x.body) h('div', x.body, null, c);
      h('div', ({ all: 'للكل', passenger: 'للزبائن', captain: 'للكباتن', one: 'لرقم ' + x.phone })[x.audience] + (x.promo ? ' · كود ' + x.promo : '') + ' · ' + when(x.at) + ' · ' +
        (x.sent == null ? 'ما اكتمل الإرسال' : 'انبعت لـ ' + x.sent + (x.failed ? '، فشل ' + x.failed : '')), 'mut', c);
    });
  },
  promos: async function () {
    // أكواد الخصم: الإنشاء والتعديل والإيقاف بس هون (التطبيقين فيهم خانة لإدخال الكود بس)
    var r = await sb.rpc('admin_promo_list');
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'أكواد الخصم');
    h('p', 'كود الزبون: خصم على سعر الرحلة (نسبة أو مبلغ)، والخصم بيرجع للكابتن بمحفظته. كود الكابتن: مبلغ بينضاف رصيد بمحفظته.', 'mut');
    var f = h('div', null, 'card');
    function fld(label, el) { var l = h('label', label, 'mut', f); l.style.cssText = 'display:block;margin-top:8px'; f.appendChild(el); return el; }
    var code = fld('الكود (حروف إنجليزي وأرقام)', document.createElement('input')); code.placeholder = 'مثلاً EID2027'; code.style.textTransform = 'uppercase'; code.dir = 'ltr';
    var tg = fld('لمين', document.createElement('select'));
    [['customer', 'للزبون'], ['captain', 'للكابتن']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; tg.appendChild(op); });
    var kd = fld('نوع الخصم', document.createElement('select'));
    [['percent', 'نسبة %'], ['amount', 'مبلغ ثابت']].forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; kd.appendChild(op); });
    var val = fld('القيمة', document.createElement('input')); val.type = 'number'; val.min = '1'; val.inputMode = 'numeric';
    var mx = fld('أقصى خصم بالليرة (اختياري، للنسبة)', document.createElement('input')); mx.type = 'number'; mx.min = '0';
    var mu = fld('عدد الاستعمالات الكلي (اختياري)', document.createElement('input')); mu.type = 'number'; mu.min = '1';
    var pp = fld('كم مرة لكل شخص', document.createElement('input')); pp.type = 'number'; pp.min = '1'; pp.value = '1';
    var ex = fld('بينتهي بتاريخ (اختياري)', document.createElement('input')); ex.type = 'date';
    var nt = fld('ملاحظة (اختياري)', document.createElement('input'));
    function sync() { var cap = tg.value === 'captain'; if (cap) kd.value = 'amount'; kd.disabled = cap; mx.parentNode && (mx.previousSibling.style.display = mx.style.display = (kd.value === 'percent') ? '' : 'none'); }
    tg.onchange = sync; kd.onchange = sync; sync();
    var sv = h('button', 'حفظ الكود', 'p', f); sv.style.marginTop = '12px';
    sv.onclick = async function () {
      var v = Math.round(+val.value);
      if (!code.value.trim() || !v) return alert('اكتب الكود والقيمة');
      if (kd.value === 'percent' && v > 100) return alert('النسبة لازم تكون من 1 لـ 100');
      sv.disabled = true;
      var x = await sb.rpc('admin_promo_save', { p_code: code.value, p_target: tg.value, p_percent: kd.value === 'percent' ? v : 0, p_amount: kd.value === 'amount' ? v : 0,
        p_max_discount: +mx.value || null, p_max_uses: +mu.value || null, p_per_person: +pp.value || 1,
        p_expires: ex.value ? new Date(ex.value + 'T23:59:59').toISOString() : null, p_note: nt.value || null });
      sv.disabled = false;
      if (x.error) return alert(/owner_only/.test(x.error.message) ? 'هاي بس لصاحب التطبيق' : /bad_code/.test(x.error.message) ? 'الكود لازم يكون 3-30 حرف إنجليزي أو رقم' : /captain_amount_only/.test(x.error.message) ? 'كود الكابتن لازم يكون مبلغ ثابت' : 'ما انحفظ: ' + x.error.message);
      ylToast('انحفظ الكود ' + x.data + ' ✅'); show();
    };
    var list = r.data || [];
    h('h3', 'الأكواد (' + list.length + ')');
    if (!list.length) h('p', 'ما في أكواد لسا', 'mut');
    list.forEach(function (p) {
      var c = h('div', null, 'card');
      var top = h('div', null, 'row', c);
      var b = h('b', p.code, null, top); b.style.direction = 'ltr';
      h('span', p.active ? 'شغّال' : 'موقوف', 'tag ' + (p.active ? 't-finished' : 't-cancelled'), top);
      var v = p.percent ? p.percent + '%' + (p.max_discount ? ' (أقصى ' + money(p.max_discount) + ')' : '') : money(p.amount);
      h('div', (p.target === 'captain' ? '🚕 للكابتن: رصيد ' : '👤 للزبون: خصم ') + v, null, c);
      h('div', 'انستعمل ' + p.uses + (p.max_uses ? ' من ' + p.max_uses : '') + ' مرة · ' + (p.target === 'captain' ? 'رصيد انعطى: ' : 'خصم انعطى: ') + money(p.given) +
        ' · ' + p.per_customer + ' مرة للشخص' + (p.expires_at ? ' · بينتهي ' + fmtDay(p.expires_at) : '') + (p.note ? ' · ' + p.note : ''), 'mut', c);
      var row = h('div', null, 'row', c); row.style.gap = '8px';
      h('button', p.active ? 'إيقاف' : 'تشغيل', 'sm ' + (p.active ? 'no' : 'ok'), row).onclick = async function () {
        var x = await sb.rpc('admin_promo_toggle', { p_code: p.code, p_active: !p.active });
        if (x.error) return alert(/owner_only/.test(x.error.message) ? 'هاي بس لصاحب التطبيق' : x.error.message); show();
      };
      h('button', 'تعديل', 'sm', row).onclick = function () {
        code.value = p.code; tg.value = p.target; kd.value = p.percent ? 'percent' : 'amount'; val.value = p.percent || p.amount || '';
        mx.value = p.max_discount || ''; mu.value = p.max_uses || ''; pp.value = p.per_customer || 1; ex.value = p.expires_at ? String(p.expires_at).slice(0, 10) : ''; nt.value = p.note || '';
        sync(); window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      // بيفتح صفحة الإشعارات والنص جاهز للتعديل
      if (p.active) h('button', '🔔 ابعته للناس', 'sm', row).onclick = function () {
        var cap = p.target === 'captain', bal = p.target === 'customer_balance';
        pushDraft = { aud: cap ? 'captain' : 'passenger', promo: cap || bal ? '' : p.code,
          title: cap || bal ? 'رصيد هدية ' + money(p.amount) + ' 🎁' : 'خصم ' + (p.percent ? p.percent + '%' : money(p.amount)) + ' على رحلتك 🎁',
          body: 'استعمل الكود ' + p.code + (p.expires_at ? ' قبل ' + fmtDay(p.expires_at) : '') };
        app.querySelector('nav button[data-t=push]').click();
      };
    });
  },
  sos: async function () {
    var r = await sb.rpc('admin_sos');
    if (r.error) throw r.error;
    var list = r.data || [];
    sb.rpc('admin_sos_seen').then(function () { if (sosBar) { sosBar.remove(); sosBar = null; } document.title = baseTitle; });
    body.innerHTML = '';
    h('h3', 'بلاغات الطوارئ (' + list.length + ')');
    h('p', 'زبون أو كابتن كبس زر الطوارئ وقت الرحلة. تواصل معه بسرعة.', 'mut');
    if (!list.length) h('p', 'ما في بلاغات 👍', 'mut');
    list.forEach(function (x) {
      var c = h('div', null, 'card');
      if (!x.seen_at) c.style.border = '2px solid #d92d20';
      var top = h('div', null, 'row', c);
      h('b', x.who === 'captain' ? '🚨 الكابتن ' + (x.driver || '') + ' كبس طوارئ' : '🚨 الزبون ' + (x.customer || '') + ' كبس طوارئ', null, top); h('span', when(x.at), 'mut', top);
      var l = h('div', null, null, c);
      if (x.customer_phone) { var a = h('a', '📞 الزبون ' + x.customer_phone, null, l); a.href = 'tel:' + x.customer_phone; a.style.cssText = 'color:var(--gold);display:block'; }
      if (x.driver_phone) { var a2 = h('a', '📞 الكابتن ' + (x.driver || '') + ' ' + x.driver_phone, null, l); a2.href = 'tel:' + x.driver_phone; a2.style.cssText = 'color:var(--gold);display:block'; }
      if (x.trip_status) h('div', 'الرحلة: ' + (typeof ST !== 'undefined' && ST[x.trip_status] || x.trip_status), 'mut', c);
      if (x.lat != null) { var m = h('a', '📍 المكان على الخريطة', null, c); m.href = 'https://www.openstreetmap.org/?mlat=' + x.lat + '&mlon=' + x.lng + '#map=17/' + x.lat + '/' + x.lng; m.target = '_blank'; m.rel = 'noopener'; m.style.color = 'var(--gold)'; }
    });
  },
  errors: async function () {
    var r = await sb.from('client_errors').select('at,app,msg,src,line,url,ua,user_id,stack').order('at', { ascending: false }).limit(100);
    if (r.error) throw r.error;
    body.innerHTML = '';
    h('h3', 'آخر الأخطاء عند المستخدمين (' + r.data.length + ')');
    h('p', 'كل خطأ بيصير بالتطبيقين بينسجل هون لحاله. الخطأ نفسه ما بيتكرر من نفس الشخص خلال 10 دقايق. الأقدم من 30 يوم بينمسح.', 'mut');
    if (!r.data.length) { h('p', 'ما في أخطاء 👍', 'mut'); return; }
    var APPS = { passenger: 'الزبون', captain: 'الكابتن', admin: 'الإدارة' };
    var groups = {};
    r.data.forEach(function (e) { var k = e.app + '|' + e.msg; (groups[k] = groups[k] || []).push(e); });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k], e = g[0];
      var c = h('div', null, 'card');
      var top = h('div', null, null, c);
      h('b', APPS[e.app] || e.app, null, top);
      h('span', ' · ' + when(e.at) + (g.length > 1 ? ' · صار ' + g.length + ' مرات' : ''), 'mut', top);
      var m = h('div', e.msg, null, c); m.style.cssText = 'margin:6px 0;direction:ltr;text-align:left;font-family:monospace;font-size:13px;word-break:break-word';
      h('div', (e.src || '') + (e.line ? ':' + e.line : '') + '  ' + (e.url || ''), 'mut', c).style.direction = 'ltr';
      var d = h('details', null, null, c); h('summary', 'تفاصيل', null, d);
      var pre = h('pre', (e.stack || '') + '\n\n' + (e.ua || '') + '\nuser: ' + (e.user_id || 'مش مسجّل'), null, d);
      pre.style.cssText = 'white-space:pre-wrap;direction:ltr;text-align:left;font-size:11px';
    });
  },
  cancels: async function () {
    var d = await overview();
    body.innerHTML = '';
    h('h3', 'أسباب الإلغاء (آخر 30 يوم)');
    var total = d.cancel_reasons.reduce(function (s, x) { return s + x.n; }, 0);
    if (!total) h('p', 'ما في إلغاءات', 'mut');
    d.cancel_reasons.forEach(function (x) {
      var c = h('div', null, 'card');
      var r = h('div', null, 'row', c); h('b', x.reason, null, r); h('span', x.n + ' (' + Math.round(x.n * 100 / total) + '%)', 'mut', r);
      h('div', null, 'bar', c).style.width = Math.max(4, x.n * 100 / total) + '%';
    });
  },
  settings: async function () {
    var f = await sb.from('fare_settings').select('*').limit(1).maybeSingle();
    var cfg = await sb.from('app_config').select('key,value');
    if (cfg.error) throw cfg.error; // بدونها الخانات بتطلع فاضية، والحفظ بيصفّر العمولة وبيلغي حد المحفظة
    if (f.error) throw f.error;
    var fs = f.data || {}, c = {};
    (cfg.data || []).forEach(function (x) { c[x.key] = x.value; });
    body.innerHTML = '';
    h('h3', 'أسعار الرحلة');
    var F = {};
    [['opening_fee', 'فتحة العداد'], ['min_fare', 'أقل أجرة'], ['free_km', 'كيلومترات مشمولة بالفتحة'], ['per_km', 'سعر الكيلو بعدها'],
     ['wait_free_minutes', 'دقايق الوقت المجانية (ما بتنحسب)'], ['wait_per_minute', 'سعر الدقيقة بعد الدقايق المجانية']].forEach(function (x) {
      h('label', x[1], 'f'); var i = h('input'); i.type = 'number'; i.min = 0; i.step = 'any'; i.value = fs[x[0]] != null ? fs[x[0]] : ''; F[x[0]] = i;
    });
    var ex = h('p', '', 'mut');
    function example() {
      var km = 5, mins = 20, v = function (k) { return Number(F[k].value) || 0; };
      var base = Math.max(v('min_fare'), v('opening_fee') + Math.max(0, km - v('free_km')) * v('per_km'));
      var wait = Math.max(0, mins - v('wait_free_minutes')) * v('wait_per_minute');
      ex.textContent = 'مثال: رحلة 5 كم خلال 20 دقيقة = ' + money(base + wait) + (wait ? ' (منها ' + money(wait) + ' أجرة وقت)' : ' (ما في أجرة على الوقت)');
    }
    Object.keys(F).forEach(function (k) { F[k].oninput = example; }); example();
    h('h3', 'العمولة والدعم');
    h('label', 'عمولة التطبيق من كل رحلة (%) — بتنسجل على محفظة الكابتن لحالها آخر كل رحلة', 'f');
    var pct = h('input'); pct.type = 'number'; pct.min = 0; pct.max = 50; pct.value = c.commission_percent || 0;
    h('label', 'رقم خدمة العملاء (واتساب)', 'f');
    var ph = h('input'); ph.type = 'tel'; ph.dir = 'ltr'; ph.value = c.support_phone || '';
    h('label', 'وقّف الطلبات عن الكابتن لما رصيده يصير هالمبلغ أو أقل، لحد ما يشحن. فاضي = ما منوقّف حدا', 'f');
    var wl = h('input'); wl.type = 'number'; wl.min = 0; wl.dir = 'ltr';
    wl.value = c.wallet_stop || '';
    var msg = h('div', '', null); msg.id = 'msg';
    var save = h('button', 'حفظ', 'p');
    save.onclick = async function () {
      if (!(await ylAsk('أكيد؟ الأسعار الجديدة بتنطبق على كل الطلبات الجاية'))) return;
      save.disabled = true;
      var n = function (k) { return Number(F[k].value); };
      var r = await sb.rpc('admin_set_settings', {
        p_opening_fee: Math.round(n('opening_fee')), p_min_fare: Math.round(n('min_fare')), p_free_km: n('free_km'), p_per_km: Math.round(n('per_km')),
        p_wait_free_minutes: n('wait_free_minutes'), p_wait_per_minute: Math.round(n('wait_per_minute')),
        p_commission_percent: Number(pct.value) || 0, p_support_phone: ph.value.trim()
      });
      if (!r.error) r = await sb.rpc('admin_set_wallet_limit', { p_max_debt: wl.value.trim() === '' ? null : Math.max(0, Number(wl.value) || 0) });
      save.disabled = false;
      msg.textContent = r.error ? (r.error.message.indexOf('bad_value') > -1 ? 'في رقم غلط (لازم موجب، والعمولة أقل من 50%)' : r.error.message) : 'انحفظ ✅' + (!ph.value.trim() && c.support_phone ? ' (رقم خدمة العملاء ما انمسح، ضلّ ' + c.support_phone + '. لتغيّره اكتب الجديد)' : '');
    };
  }
};

// اسم المكان الحقيقي بدل "موقعي الحالي" (للطلبات القديمة): من الإحداثيات، طلب واحد بالثانية، وبينحفظ
var placeQ = [], placeBusy = false;
function placeLabel(el, name, lat, lng) {
  name = (name || '').trim();
  if (name && !/^(موقعي الحالي|موقعك الحالي|موقعي|مكان ع(لى)? الخريطة)$/.test(name)) { el.textContent = name; return; }
  if (lat == null || lng == null) { el.textContent = name || '-'; return; }
  var k = 'pl_' + (+lat).toFixed(4) + ',' + (+lng).toFixed(4), c = null;
  try { c = localStorage.getItem(k); } catch (e) {}
  if (c) { el.textContent = c; return; }
  el.textContent = (+lat).toFixed(4) + ', ' + (+lng).toFixed(4);
  placeQ.push({ el: el, k: k, lat: lat, lng: lng }); pump();
}
function pump() {
  if (placeBusy || !placeQ.length) return; placeBusy = true;
  var x = placeQ.shift();
  fetch('https://nominatim.openstreetmap.org/reverse?format=json&accept-language=ar&zoom=16&lat=' + x.lat + '&lon=' + x.lng).then(function (r) { return r.json(); }).then(function (j) {
    var a = (j && j.address) || {};
    var parts = [a.road, a.neighbourhood || a.suburb || a.quarter, a.city || a.town || a.village || a.county].filter(function (v, i, arr) { return v && arr.indexOf(v) === i; }).slice(-2);
    var n = parts.join('، ') || (j && j.display_name ? j.display_name.split(',').slice(0, 2).join('،') : '');
    if (n) { x.el.textContent = n; try { localStorage.setItem(x.k, n); } catch (e) {} }
  }).catch(function () {}).then(function () { setTimeout(function () { placeBusy = false; pump(); }, 1100); });
}

function orderCard(o, live) {
  var c = h('div', null, 'card');
  var top = h('div', null, 'row', c);
  tag(o.status, top);
  h('b', o.price == null ? 'حسب الاتفاق' : money(o.price), null, top).style.color = 'var(--gold)';
  var ft = h('div', '', null, c), fromT = document.createElement('span'), toT = document.createElement('span');
  ft.append('🟢 ', fromT, '  ←  🔴 ', toT);
  placeLabel(fromT, o.pickup_name, o.pickup_lat, o.pickup_lng);
  placeLabel(toT, o.dest_name, o.dest_lat, o.dest_lng);
  if (o.trip_id && o.status === 'finished' && window.showRouteMap) {
    var rb = h('button', '🗺️ الطريق', 'sm', c);
    rb.onclick = function () { rb.remove(); var mb = document.createElement('div'); c.appendChild(mb); showRouteMap(mb, o.trip_id, sb); };
  }
  h('div', 'الزبون: ' + (o.customer || '-') + (live && o.customer_phone ? ' (' + o.customer_phone + ')' : '') +
    ' · الكابتن: ' + (o.driver || '-') + (live && o.driver_phone ? ' (' + o.driver_phone + ')' : '') + ' · ' + when(o.at), 'mut', c);
  if (o.km_flag) h('div', '⚠️ الكيلومترات أكتر من اللي شافه السيرفر (كان النت أو الموقع مقطوع). راجع الطريق', 'mut', c).style.color = '#ffcf6b';
  if (o.cancel_reason) h('div', 'سبب الإلغاء: ' + o.cancel_reason, 'mut', c).style.color = '#ff9c9c';
  // رحلة علقانة: الإدارة بتقدر تنهيها أو تلغيها
  if (live && ['coming', 'arrived', 'started'].indexOf(o.status) > -1) {
    var row = h('div', null, 'row', c);
    [['إنهاء الرحلة', true], ['إلغاء الرحلة', false]].forEach(function (x) {
      h('button', x[0], 'sm', row).onclick = async function () {
        if (!(await ylAsk(x[1] ? 'أكيد بدك تنهي هالرحلة؟ السعر بينحسب لحاله.' : 'أكيد بدك تلغي هالرحلة؟'))) return;
        var r = await sb.rpc('admin_close_order', { p_order: o.id, p_finish: x[1] });
        if (r.error) return alert(/trip_not_found/.test(r.error.message) ? 'الرحلة مسكّرة من قبل' : 'ما زبط: ' + r.error.message);
        show();
      };
    });
  }
}

async function driverCard(d, st, pct, parent) {
  var box = h('div', null, 'card', parent);
  var top = h('div', null, 'row', box);
  h('b', ((d.first_name || d.name || '') + ' ' + (d.last_name || '')).trim() || '-', null, top);
  h('span', d.approval === 'approved' ? 'مقبول' : d.approval === 'rejected' ? 'مرفوض' : d.approval === 'suspended' ? 'موقوف' : 'بانتظار المراجعة',
    'tag ' + (d.approval === 'approved' ? 't-finished' : d.approval === 'pending' ? 't-pending' : 't-cancelled'), top);
  h('div', 'الهاتف: ' + (d.phone || '-') + ' · السيارة: ' + (d.car_type || '-') + ' ' + (d.plate || ''), 'mut', box);
  if (st) h('div', 'رحلات: ' + st.trips + ' · دخل: ' + money(st.revenue) + ' · عمولة (' + pct + '%): ' + money(st.commission) +
    ' · تقييم: ' + (st.rating != null ? st.rating + ' ⭐' : '-') + ' · ' + (d.status === 'available' ? '🟢 متصل' : d.status === 'busy' ? '🟡 برحلة' : '⚫ غير متصل'), null, box);
  // تاريخ انتهاء الرخصة وأوراق السيارة (الكابتن بيتوقف لحاله لما تنتهي)
  var ex = h('div', null, 'row', box); ex.style.cssText = 'flex-wrap:wrap;gap:8px;margin:6px 0';
  [['license_expires', 'انتهاء الرخصة'], ['papers_expires', 'انتهاء أوراق السيارة']].forEach(function (f) {
    var l = h('label', f[1] + ' ', 'mut', ex); var i = h('input', null, null, l); i.type = 'date'; i.value = d[f[0]] || '';
    var soon = d[f[0]] && (new Date(d[f[0]]) - Date.now()) < 30 * 864e5; if (soon) l.style.color = '#ffb4b4';
    i.onchange = async function () { var patch = {}; patch[f[0]] = i.value || null; var u = await sb.from('drivers').update(patch).eq('id', d.id); if (u.error) alert(u.error.message); };
  });
  if (st && st.rating != null && +st.rating < 3.5) { var w = h('div', '⚠️ تقييمه نزل تحت 3.5، تواصل معه', null, box); w.style.cssText = 'color:#ffb4b4;font-weight:800'; box.style.borderColor = '#b91c1c'; }
  // آخر التقييمات مع تعليقات الزبائن (بتنجاب لما تكبس)
  var rb = h('button', '⭐ التقييمات والتعليقات', 'sm', box), rl = null;
  rb.onclick = async function () {
    if (rl) { rl.remove(); rl = null; return; }
    rl = h('div', 'عم نجيب...', 'mut', box); box.insertBefore(rl, rb.nextSibling);
    var q = await sb.rpc('admin_driver_ratings', { p_driver: d.id });
    rl.textContent = '';
    if (q.error) { rl.textContent = q.error.message; return; }
    if (!q.data.length) { rl.textContent = 'ما في تقييمات لسا'; return; }
    q.data.forEach(function (x) {
      var it = h('div', null, null, rl); it.style.cssText = 'padding:6px 0;border-bottom:1px solid var(--line)';
      var st = h('b', '★'.repeat(x.stars) + '☆'.repeat(5 - x.stars), null, it); st.style.cssText = 'color:#F5B301;letter-spacing:1px;direction:ltr;display:inline-block';
      h('span', '  ' + when(x.at) + (x.customer ? ' · ' + x.customer : '') + (x.blocked ? ' · 🚫 حظره' : ''), 'mut', it);
      if (x.note) h('div', x.note, null, it);
    });
  };
  var links = h('div', null, null, box);
  for (var doc of [['الهوية', d.id_url], ['الرخصة', d.license_url], ['السيارة', d.vehicle_url]]) {
    if (!doc[1]) { h('span', doc[0] + ': ما انرفعت  ', 'mut', links); continue; }
    // الورقة لازم تكون بمجلد الكابتن نفسه (ما يحط رابط لورقة كابتن تاني)
    if (!d.auth_id || String(doc[1]).indexOf(d.auth_id + '/') !== 0 || String(doc[1]).indexOf('..') > -1) { var bad = h('span', doc[0] + ': ⚠️ رابط مش إلو  ', null, links); bad.style.color = '#ffb4b4'; continue; }
    var s = await sb.storage.from('captain-docs').createSignedUrl(doc[1], 3600);
    if (s.error) { h('span', doc[0] + ': خطأ  ', 'mut', links); continue; }
    var a = h('a', 'عرض ' + doc[0], null, links); a.href = s.data.signedUrl; a.target = '_blank'; a.style.marginLeft = '14px';
  }
  function action(label, value, cls) {
    h('button', label, 'sm ' + cls, box).onclick = async function () {
      if (value !== 'rejected' && !(await ylAsk(label + '؟'))) return;
      var patch = { approval: value };
      if (value === 'rejected') { var why = await ylPrompt('شو سبب الرفض؟ (بيوصل للكابتن)', 'الأوراق مش واضحة'); if (why == null) return; patch.reject_reason = why.trim().slice(0, 200); }
      var u = await sb.from('drivers').update(patch).eq('id', d.id).select();
      if (u.error || !u.data.length) return alert(u.error ? (/owner_only/.test(u.error.message) ? 'قبول وإيقاف الكباتن بس لصاحب التطبيق' : u.error.message) : 'ما تعدّل إشي، افحص الصلاحيات');
      show();
    };
  }
  if (d.approval !== 'approved') action(d.approval === 'suspended' ? 'رجّعه' : 'موافقة', 'approved', 'ok');
  if (d.approval === 'pending') action('رفض', 'rejected', 'no');
  if (d.approval === 'approved') action('إيقاف الكابتن', 'suspended', 'no');
  return box;
}

sb.auth.getSession().then(function (r) { r.data.session ? start() : login(); });

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
