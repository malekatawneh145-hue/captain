// تطبيق شحن البطاقات: owner-only + 2FA. جميع العمليات بـUUID idempotency.
(function () {
  // ⭐ حد أقصى للعملية (قابل للتعديل من هون — تغيّره وخلاص)
  var MAX_AMOUNT = 50000;
  var SB_URL = 'https://lwlnavdeagdosnmbjiyr.supabase.co';
  var SB_KEY = 'sb_publishable_ypeV9zEHKCUhDEq2_EmLqA_qVZxtlRY';
  var sb = supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: 'yl-topup-auth' } });
  var app = document.getElementById('app');
  var state = { tab: 'direct', selected: null };

  function h(tag, text, cls) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function money(n) { return (Math.round(Number(n) || 0)).toLocaleString('en'); }
  function uuid() { return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, function(c){return (c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16)}); }

  // عمليات معلّقة: UUID يتم تثبيته قبل الإرسال، وما ينمسح إلا بردّ صريح من السيرفر
  // أغلاط الشبكة/الانقطاع لا تمسحه — المرة الجاية بنعيد نفس الـUUID (idempotent)
  function getPending(k) { try { return JSON.parse(localStorage.getItem('yl-topup-pending-' + k) || 'null'); } catch (e) { return null; } }
  function setPending(k, v) { localStorage.setItem('yl-topup-pending-' + k, JSON.stringify(v)); }
  function clearPending(k) { localStorage.removeItem('yl-topup-pending-' + k); }
  // هل الخطأ "صريح" من السيرفر (DB رفضت) أم "مش قاطع" (شبكة، 502، timeout)؟
  function isSettledError(e) {
    if (!e) return false;
    var m = String(e.message || e || '');
    return /operation_mismatch|owner_only|bad_amount|captain_not_found|captain_required|code_not_found|code_already_|promo_invalid|operation_id_required/.test(m);
  }
  function fmtDate(s) { return new Date(s).toLocaleString('ar-SY-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }); }

  function view(html) { app.innerHTML = html; }

  function login() {
    view('<div class="hd"><h1>🔐 شحن بطاقات</h1><div class="sub">لصاحب التطبيق فقط</div></div>'
      + '<div class="card"><b>تسجيل الدخول</b>'
      + '<label>الإيميل</label><input id="e" type="email" dir="ltr">'
      + '<label>كلمة السر</label><input id="p" type="password" dir="ltr">'
      + '<button class="p" id="go">دخول</button>'
      + '<div class="err" id="msg"></div></div>');
    document.getElementById('go').onclick = async function () {
      var btn = this, em = document.getElementById('e').value.trim(), pw = document.getElementById('p').value;
      if (!em || !pw) return document.getElementById('msg').textContent = 'عبّي الحقول';
      btn.disabled = true; btn.textContent = 'جاري الدخول...';
      var r = await sb.auth.signInWithPassword({ email: em, password: pw });
      btn.disabled = false; btn.textContent = 'دخول';
      if (r.error) return document.getElementById('msg').textContent = /invalid|credentials/i.test(r.error.message) ? 'الإيميل أو كلمة السر غلط' : 'صار خطأ';
      // 2FA (TOTP)
      var mfa = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (mfa.data && mfa.data.nextLevel === 'aal2' && mfa.data.currentLevel === 'aal1') return mfaChallenge();
      afterLogin();
    };
  }

  async function mfaChallenge() {
    var f = await sb.auth.mfa.listFactors();
    var totp = (f.data && f.data.all || []).find(function (x) { return x.factor_type === 'totp' && x.status === 'verified'; });
    if (!totp) return msgScreen('حسابك ما فيه 2FA مفعّل. فعّل التحقق بخطوتين من لوحة الإدارة أول.', true);
    view('<div class="hd"><h1>🔐 التحقق بخطوتين</h1></div>'
      + '<div class="card"><b>اكتب رمز التحقق</b>'
      + '<input id="c" inputmode="numeric" placeholder="000000" dir="ltr" autocomplete="one-time-code">'
      + '<button class="p" id="go">تأكيد</button>'
      + '<button class="g" id="lo">إلغاء</button>'
      + '<div class="err" id="msg"></div></div>');
    document.getElementById('lo').onclick = async function () { await sb.auth.signOut(); login(); };
    document.getElementById('go').onclick = async function () {
      var code = document.getElementById('c').value.replace(/\D/g, '');
      if (code.length !== 6) return document.getElementById('msg').textContent = 'الرمز 6 أرقام';
      var ch = await sb.auth.mfa.challenge({ factorId: totp.id });
      if (ch.error) return document.getElementById('msg').textContent = 'ما قدرنا نتحقق';
      var v = await sb.auth.mfa.verify({ factorId: totp.id, challengeId: ch.data.id, code: code });
      if (v.error) return document.getElementById('msg').textContent = 'الرمز غلط';
      afterLogin();
    };
  }

  function msgScreen(text, red) {
    view('<div class="hd"><h1>🔐 شحن بطاقات</h1></div>'
      + '<div class="card"><p class="' + (red ? 'err' : 'ok') + '" style="margin:10px 0">' + esc(text) + '</p>'
      + '<button class="g" id="lo">تسجيل الخروج</button></div>');
    document.getElementById('lo').onclick = async function () { await sb.auth.signOut(); login(); };
  }

  async function afterLogin() {
    // فحص إنه owner
    var r = await sb.rpc('admin_role');
    if (r.error || r.data !== 'owner') return msgScreen('هذا التطبيق لصاحب التطبيق فقط. حسابك ما مسموح له.', true);
    // فحص 2FA مفعّل — إذا لا، منبّه شديد (ممنوع من الشغل الحقيقي بدون 2FA)
    var mfa = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (mfa.data && mfa.data.currentLevel !== 'aal2') {
      return msgScreen('⚠️ 2FA غير مفعّل على حسابك. فعّله من لوحة الإدارة أول (الأسعار والإعدادات → التحقق بخطوتين) قبل استخدام تطبيق الشحن. الوضع الحالي خطر — أي حساب ومرّة سر لحالهم بيسرقوا الرصيد.', true);
    }
    home();
  }

  function home() {
    view('<div class="hd"><h1>شحن بطاقات</h1><button class="g" id="lo" style="width:auto;padding:6px 12px;margin:0">خروج</button></div>'
      + '<div class="tabs">'
      + '<button data-t="direct" class="' + (state.tab === 'direct' ? 'on' : '') + '">شحن</button>'
      + '<button data-t="code" class="' + (state.tab === 'code' ? 'on' : '') + '">حوالة</button>'
      + '<button data-t="reverse" class="' + (state.tab === 'reverse' ? 'on' : '') + '">تصحيح</button>'
      + '<button data-t="log" class="' + (state.tab === 'log' ? 'on' : '') + '">السجل</button>'
      + '</div>'
      + '<div id="body"></div>');
    document.getElementById('lo').onclick = async function () { if (confirm('تسجيل خروج؟')) { await sb.auth.signOut(); login(); } };
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) {
      b.onclick = function () { state.tab = b.dataset.t; home(); };
    });
    if (state.tab === 'direct') tabDirect();
    else if (state.tab === 'code') tabCode();
    else if (state.tab === 'reverse') tabReverse();
    else tabLog();
  }

  // ==================== تبويب: شحن مباشر ====================
  function tabDirect() {
    var body = document.getElementById('body');
    body.innerHTML = '<div class="card"><b>ابحث عن الكابتن</b>'
      + '<input id="q" placeholder="اسم / رقم / لوحة">'
      + '<div id="res" style="margin-top:10px"></div></div>';
    var q = document.getElementById('q'), res = document.getElementById('res'), t = null;
    q.oninput = function () {
      clearTimeout(t);
      t = setTimeout(async function () {
        var v = q.value.trim();
        if (v.length < 2) { res.innerHTML = ''; return; }
        var r = await sb.rpc('topup_search_captain', { p_q: v });
        if (r.error) return res.innerHTML = '<p class="err">خطأ بالبحث</p>';
        res.innerHTML = (r.data || []).length ? (r.data || []).map(function (c) {
          return '<div class="cap" data-id="' + esc(c.id) + '">'
            + '<b>' + esc(c.name || '-') + '</b>'
            + '<div class="mut">' + esc(c.phone || '-') + ' · ' + esc(c.plate || '-') + ' · ' + esc(c.car_type || '-') + '</div>'
            + '<div style="margin-top:6px">الرصيد: <span class="bal">' + money(c.balance) + '</span></div></div>';
        }).join('') : '<p class="mut">ما في نتائج</p>';
        Array.prototype.forEach.call(res.querySelectorAll('.cap'), function (el) {
          el.onclick = function () { state.selected = (r.data || []).find(function (x) { return x.id === el.dataset.id; }); chargeForm(); };
        });
      }, 300);
    };
  }

  function chargeForm() {
    var c = state.selected;
    var body = document.getElementById('body');
    body.innerHTML = '<div class="card"><b>شحن مباشر</b>'
      + '<div class="cap"><b>' + esc(c.name) + '</b>'
      + '<div class="mut">' + esc(c.phone) + ' · ' + esc(c.plate) + '</div>'
      + '<div style="margin-top:6px">الرصيد الحالي: <span class="bal">' + money(c.balance) + '</span></div></div>'
      + '<label>المبلغ (ل.س جديدة)</label><input id="amt" type="number" inputmode="numeric" min="1" dir="ltr">'
      + '<label>ملاحظة (اختيارية)</label><input id="note">'
      + '<button class="p" id="go">تأكيد الشحن</button>'
      + '<button class="g" id="bk">رجوع</button>'
      + '<div class="err" id="msg"></div></div>';
    document.getElementById('bk').onclick = function () { state.selected = null; tabDirect(); };
    var pending = getPending('direct-' + c.id);
    if (pending) {
      document.getElementById('amt').value = pending.amount;
      document.getElementById('note').value = pending.note || '';
      document.getElementById('amt').readOnly = true;
      document.getElementById('note').readOnly = true;
      document.getElementById('msg').textContent = '⚠️ في عملية معلّقة. المبلغ والملاحظة مقفلين — اكبس "تأكيد" لإكمالها بأمان.';
    }
    document.getElementById('go').onclick = async function () {
      var amt = Math.round(Number(document.getElementById('amt').value) || 0);
      if (amt <= 0 || amt > MAX_AMOUNT) return document.getElementById('msg').textContent = 'المبلغ لازم يكون بين 1 و ' + money(MAX_AMOUNT);
      var noteV = document.getElementById('note').value.trim() || null;
      var p = getPending('direct-' + c.id);
      if (p && (p.amount !== amt || p.note !== noteV)) return document.getElementById('msg').textContent = 'ممنوع تغيّر القيم. اكبس "تأكيد" بنفس المبلغ لإكمال العملية المعلّقة.';
      if (!confirm('شحن ' + money(amt) + ' للكابتن ' + c.name + '؟')) return;
      // بعد الموافقة بس: نحفظ المعلّقة
      if (!p) { p = { opId: uuid(), amount: amt, note: noteV }; setPending('direct-' + c.id, p); }
      var btn = this; btn.disabled = true; btn.textContent = 'عم يشحن...';
      var r = await sb.rpc('charge_captain', { p_operation_id: p.opId, p_captain_id: c.id, p_amount: amt, p_note: noteV });
      btn.disabled = false; btn.textContent = 'تأكيد الشحن';
      if (r.error) {
        if (isSettledError(r.error)) clearPending('direct-' + c.id);
        return document.getElementById('msg').textContent = 'فشل: ' + r.error.message + (isSettledError(r.error) ? '' : ' (اضغط "تأكيد" من جديد عند استعادة النت)');
      }
      clearPending('direct-' + c.id);
      var d = r.data || {};
      body.innerHTML = '<div class="card"><b class="ok">✅ تم الشحن</b>'
        + '<div class="row"><span>الكابتن</span><b>' + esc(c.name) + '</b></div>'
        + '<div class="row"><span>المبلغ</span><b>' + money(amt) + '</b></div>'
        + '<div class="row"><span>الرصيد الجديد</span><b class="bal">' + money(d.balance) + '</b></div>'
        + (d.duplicate ? '<p class="mut">⚠️ العملية كانت مسجّلة من قبل، ما تم خصم إضافي.</p>' : '')
        + '<button class="p" id="bk">شحن كابتن ثاني</button></div>';
      document.getElementById('bk').onclick = function () { state.selected = null; tabDirect(); };
    };
  }

  // ==================== تبويب: كود شحن ====================
  function tabCode() {
    var body = document.getElementById('body');
    body.innerHTML = '<div class="card"><b>إصدار كود حوالة</b>'
      + '<label>المبلغ (ل.س جديدة)</label><input id="amt" type="number" inputmode="numeric" min="1" dir="ltr">'
      + '<button class="p" id="go">ولّد كود الحوالة</button>'
      + '<div class="err" id="msg"></div></div>'
      + '<div class="card"><b>إلغاء كود</b>'
      + '<label>الكود</label><input id="cx" dir="ltr" style="text-transform:uppercase">'
      + '<label>سبب الإلغاء (اختياري)</label><input id="cnote">'
      + '<button class="p" id="cancel" style="background:#ef6a6a;border-color:#ef6a6a">إلغاء الكود</button>'
      + '<div class="err" id="cmsg"></div></div>';
    var pendingCode = getPending('code-new');
    if (pendingCode) {
      document.getElementById('amt').value = pendingCode.amount;
      document.getElementById('amt').readOnly = true;
      document.getElementById('msg').textContent = '⚠️ في عملية معلّقة — المبلغ مقفل. اضغط "ولّد" لإكمالها (نفس الكود).';
    }
    document.getElementById('go').onclick = async function () {
      var amt = Math.round(Number(document.getElementById('amt').value) || 0);
      if (amt <= 0 || amt > MAX_AMOUNT) return document.getElementById('msg').textContent = 'المبلغ لازم يكون بين 1 و ' + money(MAX_AMOUNT);
      var p = getPending('code-new');
      if (p && p.amount !== amt) return document.getElementById('msg').textContent = 'ممنوع تغيّر المبلغ. اكبس "ولّد" بنفس المبلغ لإكمال المعلّقة.';
      if (!confirm('إصدار كود حوالة بقيمة ' + money(amt) + '؟')) return;
      if (!p) { p = { opId: uuid(), amount: amt }; setPending('code-new', p); }
      var btn = this; btn.disabled = true; btn.textContent = 'عم يولّد...';
      var r = await sb.rpc('issue_topup_code', { p_operation_id: p.opId, p_amount: amt });
      btn.disabled = false; btn.textContent = 'ولّد الكود';
      if (r.error) {
        if (isSettledError(r.error)) clearPending('code-new');
        return document.getElementById('msg').textContent = 'فشل: ' + r.error.message;
      }
      clearPending('code-new');
      var d = r.data || {};
      var waText = encodeURIComponent('كود حوالة محفظة يلا توصيله:\n\n' + d.code + '\n\nقيمته ' + money(amt) + ' ل.س جديدة.\n\nافتح تطبيق الكابتن ← ☰ ← المحفظة ← "عندك كود شحن؟" ← الصق الكود ← فعّل.\nالكود مرة وحدة بس، صالح 30 يوم.');
      body.innerHTML = '<div class="card"><b class="ok">✅ الكود جاهز</b>'
        + '<div class="code">' + esc(d.code) + '</div>'
        + '<div class="row"><span>القيمة</span><b class="bal">' + money(amt) + '</b></div>'
        + '<button class="p" id="cp">نسخ الكود</button>'
        + '<a class="p" style="display:block;text-align:center;text-decoration:none;padding:12px;background:#25D366;border:0;color:#fff;margin-top:8px;border-radius:10px" href="https://wa.me/?text=' + waText + '">واتساب</a>'
        + '<button class="g" id="again">كود جديد</button></div>';
      document.getElementById('cp').onclick = function () { navigator.clipboard.writeText(d.code); this.textContent = 'تم النسخ ✅'; };
      document.getElementById('again').onclick = tabCode;
    };
    document.getElementById('cancel').onclick = async function () {
      var code = document.getElementById('cx').value.trim().toUpperCase();
      if (!code) return document.getElementById('cmsg').textContent = 'اكتب الكود';
      if (!confirm('إلغاء الكود ' + code + '؟')) return;
      var opId = uuid();
      var r = await sb.rpc('cancel_topup_code', { p_operation_id: opId, p_code: code, p_note: document.getElementById('cnote').value.trim() || null });
      document.getElementById('cmsg').className = r.error ? 'err' : 'err ok';
      document.getElementById('cmsg').textContent = r.error ? ('فشل: ' + r.error.message) : '✅ تم الإلغاء';
      if (!r.error) { document.getElementById('cx').value = ''; document.getElementById('cnote').value = ''; }
    };
  }

  // ==================== تبويب: تصحيح (خصم) ====================
  function tabReverse() {
    var body = document.getElementById('body');
    body.innerHTML = '<div class="card"><b>⚠️ خصم تصحيح</b>'
      + '<p class="mut">يستعمل لتصحيح غلط. بيخصم من محفظة الكابتن بدون رجوع.</p>'
      + '<label>ابحث عن الكابتن</label><input id="q" placeholder="اسم / رقم / لوحة">'
      + '<div id="res" style="margin-top:10px"></div>'
      + '<div id="rvForm" style="display:none"></div></div>';
    var q = document.getElementById('q'), res = document.getElementById('res'), t = null;
    q.oninput = function () {
      clearTimeout(t);
      t = setTimeout(async function () {
        if (q.value.trim().length < 2) { res.innerHTML = ''; return; }
        var r = await sb.rpc('topup_search_captain', { p_q: q.value.trim() });
        if (r.error) return res.innerHTML = '<p class="err">' + esc(r.error.message) + '</p>';
        res.innerHTML = (r.data || []).map(function (c) {
          return '<div class="cap" data-id="' + esc(c.id) + '"><b>' + esc(c.name || '-') + '</b>'
            + '<div class="mut">' + esc(c.phone || '-') + ' · ' + esc(c.plate || '-') + '</div>'
            + '<div>الرصيد: <span class="bal">' + money(c.balance) + '</span></div></div>';
        }).join('') || '<p class="mut">ما في نتائج</p>';
        Array.prototype.forEach.call(res.querySelectorAll('.cap'), function (el) {
          el.onclick = function () {
            var c = (r.data || []).find(function (x) { return x.id === el.dataset.id; });
            res.innerHTML = ''; q.value = '';
            document.getElementById('rvForm').style.display = '';
            var pendRv = getPending('reverse-' + c.id);
            document.getElementById('rvForm').innerHTML = '<div class="cap"><b>' + esc(c.name) + '</b><div class="mut">' + esc(c.phone) + ' · ' + esc(c.plate) + '</div><div>الرصيد: <span class="bal">' + money(c.balance) + '</span></div></div>'
              + '<label>المبلغ المخصوم</label><input id="amt" type="number" inputmode="numeric" min="1" dir="ltr"' + (pendRv ? ' value="' + esc(pendRv.amount) + '" readonly' : '') + '>'
              + '<label>السبب (إجباري، 3 أحرف على الأقل)</label><input id="reason"' + (pendRv ? ' value="' + esc(pendRv.note) + '" readonly' : '') + '>'
              + (pendRv ? '<p class="err" style="margin:6px 0">⚠️ في عملية معلّقة. القيم مقفلة — اكبس "تأكيد" لإكمالها.</p>' : '')
              + '<button class="p" id="go" style="background:#ef6a6a;border-color:#ef6a6a">تأكيد الخصم</button>'
              + '<div class="err" id="msg"></div>';
            document.getElementById('go').onclick = async function () {
              var amt = Math.round(Number(document.getElementById('amt').value) || 0);
              var reason = document.getElementById('reason').value.trim();
              if (amt <= 0 || amt > MAX_AMOUNT) return document.getElementById('msg').textContent = 'المبلغ لازم يكون بين 1 و ' + money(MAX_AMOUNT);
              if (reason.length < 3) return document.getElementById('msg').textContent = 'اكتب سبب (3 أحرف على الأقل)';
              var p = getPending('reverse-' + c.id);
              if (p && (p.amount !== amt || p.note !== reason)) return document.getElementById('msg').textContent = 'في عملية معلّقة بقيم ثانية. اكبس بنفس المبلغ والسبب.';
              if (!confirm('خصم ' + money(amt) + ' من ' + c.name + '؟')) return;
              if (!p) { p = { opId: uuid(), amount: amt, note: reason }; setPending('reverse-' + c.id, p); }
              this.disabled = true; this.textContent = 'عم يخصم...';
              var r2 = await sb.rpc('reverse_charge', { p_operation_id: p.opId, p_captain_id: c.id, p_amount: amt, p_note: reason });
              this.disabled = false; this.textContent = 'تأكيد الخصم';
              if (r2.error) {
                if (isSettledError(r2.error)) clearPending('reverse-' + c.id);
                return document.getElementById('msg').textContent = 'فشل: ' + r2.error.message;
              }
              clearPending('reverse-' + c.id);
              document.getElementById('msg').className = 'err ok';
              document.getElementById('msg').textContent = '✅ تم الخصم. الرصيد الجديد: ' + money((r2.data || {}).balance || 0);
            };
          };
        });
      }, 300);
    };
  }

  // ==================== تبويب: السجل ====================
  async function tabLog() {
    var body = document.getElementById('body');
    body.innerHTML = '<div class="card"><p class="mut">جاري التحميل...</p></div>';
    var r = await sb.rpc('topup_history', { p_from: null, p_to: null, p_limit: 100 });
    if (r.error) return body.innerHTML = '<div class="card"><p class="err">خطأ: ' + esc(r.error.message) + '</p></div>';
    var d = r.data || {}, items = d.items || [];
    var labels = { direct: 'شحن مباشر', code_issued: 'كود صادر', code_redeemed: 'كود استُعمل', code_cancelled: 'كود ملغي', reverse: 'تصحيح' };
    body.innerHTML = '<div class="card"><b>مجموع اليوم</b><div class="sum">' + money(d.today_total) + ' ل.س جديدة</div></div>'
      + '<div class="card"><b>آخر العمليات (' + items.length + ')</b>'
      + (items.length ? items.map(function (x) {
          var isMoney = x.kind === 'direct' || x.kind === 'code_redeemed';
          var cls = x.kind === 'code_cancelled' ? ' r' : '';
          return '<div class="row"><span>'
            + '<span class="pill' + cls + '">' + labels[x.kind] + '</span><br>'
            + (x.captain_name ? '<b>' + esc(x.captain_name) + '</b>' : (x.code ? '<code dir="ltr">' + esc(x.code) + '</code>' : ''))
            + '<div class="mut">' + fmtDate(x.at || x.created_at) + '</div></span>'
            + '<b class="' + (isMoney ? 'bal' : 'mut') + '">' + money(x.amount) + '</b></div>';
        }).join('') : '<p class="mut">ما في عمليات لسا</p>')
      + '</div>';
  }

  // ==================== إقلاع ====================
  sb.auth.getSession().then(function (r) {
    if (r.data.session) afterLogin();
    else login();
  });
  sb.auth.onAuthStateChange(function (ev, s) { if (!s) login(); });
})();
