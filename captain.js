// رقم سوري بأي شكل (09.. / +963.. / 00963.. / أرقام عربية) ← 09XXXXXXXX، وغلط = null. نفس الدالة بتطبيق الزبون (auth.js)
window.normSyPhone = function (v) {
  var d = String(v || '').replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
  d = d.replace(/^00/, '').replace(/^963/, '0').replace(/^00/, '0');
  if (/^9\d{8}$/.test(d)) d = '0' + d;
  return /^09\d{8}$/.test(d) ? d : null;
};
(function () {
  var O = '#12A150';
  var css = 'body{direction:rtl;font-family:sans-serif}'
    + '#app{min-height:100vh;display:flex;align-items:center;justify-content:center}'
    + '#app .w{width:100%;max-width:420px;padding:24px;box-sizing:border-box}'
    + '#app h2{text-align:center;margin:0 0 20px}'
    + '#app input{width:100%;box-sizing:border-box;padding:16px;margin-bottom:12px;border:1px solid #ccc;border-radius:16px;font-size:17px;text-align:center}'
    + '#app button{width:100%;padding:16px;margin-bottom:12px;border-radius:16px;font-size:18px;cursor:pointer;border:1px solid ' + O + ';background:#fff;color:' + O + '}'
    + '#app button.p{background:' + O + ';color:#fff}'
    + '#app .m{text-align:center;min-height:22px;margin-bottom:8px;font-size:15px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var app = document.getElementById('app');
  var S = {};

  function inp(id, ph, type) { return '<input id="' + id + '" placeholder="' + ph + '" type="' + (type || 'text') + '">'; }
  function $(id) { return app.querySelector('#' + id); }
  // رسائل Supabase بالإنجليزي -> عربي
  var AR = [[/already registered|already been registered|already exists/i, 'هالإيميل مسجّل قبل، جرّب تسجّل دخول أو "نسيت كلمة السر"'],
    [/password should be at least|weak_password|password is too weak|weak password/i, 'كلمة السر ضعيفة، لازم 8 أحرف على الأقل'],
    [/same password|different from the old/i, 'كلمة السر الجديدة لازم تكون غير القديمة'],
    [/invalid.*email|email.*invalid|unable to validate email/i, 'الإيميل مش مكتوب صح'],
    [/rate limit|too many|security purposes|seconds/i, 'حاول بعد 60 ثانية'],
    [/email.*send|smtp|email.*not.*sent|provider/i, 'ما قدرنا نبعت الرمز هلأ، حاول بعد 60 ثانية'],
    [/expired|invalid.*(otp|token)|token.*(expired|invalid)/i, 'الرمز غلط أو انتهت مدته'],
    [/network|fetch|failed to fetch|timeout/i, 'النت ضعيف أو مقطوع، جرّب كمان مرة'],
    [/signups not allowed|signup.*disabled/i, 'التسجيل موقّف هلأ، جرّب بعدين']];
  function ar(t) { t = String(t || ''); if (/[\u0600-\u06FF]/.test(t)) return t; for (var i = 0; i < AR.length; i++) if (AR[i][0].test(t)) return AR[i][1]; return t ? 'صار خطأ، جرّب كمان مرة' : t; }
  function msg(t, ok) { var m = $('m'); m.textContent = ok ? t : ar(t); m.style.color = ok ? '#080' : '#d00'; }
  function view(title, html) {
    app.innerHTML = '<div class="w"><h2>' + title + '</h2>' + html + '<div class="m" id="m"></div></div>';
  }

  function login() {
    view('<span class="cap-logo">🚕</span>يلا توصيله · كابتن<span class="cap-tag">اشتغل بوقتك، واربح من كل مشوار</span>',
      inp('e', 'الإيميل', 'email') + inp('p', 'كلمة السر', 'password')
      + '<button class="p" id="go">دخول</button><button id="new">تسجيل كابتن جديد</button><button id="fg" style="border:none">نسيت كلمة السر؟</button><button id="lng" data-nolang="1" style="border:none;font-size:13px;opacity:.8">' + ((window.ylLang || 'ar') === 'en' ? 'عربي' : 'English') + '</button>');
    $('lng').onclick = function () { if (window.setLang) setLang((window.ylLang || 'ar') === 'en' ? 'ar' : 'en'); };
    $('go').onclick = async function () {
      // الزر بيتعطّل وقت الدخول، وغلط النت ما بيطلع "كلمة السر غلط"
      var go = $('go'), t0 = go.textContent; go.disabled = true; go.textContent = 'جاري الدخول…';
      var r;
      try { r = await sb.auth.signInWithPassword({ email: $('e').value.trim(), password: $('p').value, options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) } }); }
      catch (e) { r = { error: { message: 'network ' + (e && e.message || '') } }; }
      go.disabled = false; go.textContent = t0;
      if (r.error) {
        var em = String(r.error.message || '');
        msg(/not confirmed/i.test(em) ? 'اضغط رابط التأكيد اللي وصلك على الإيميل أول'
          : /invalid login|invalid credentials|invalid_grant/i.test(em) ? 'الإيميل أو كلمة السر غلط' : ar(em));
      }
    };
    $('new').onclick = signup;
    $('fg').onclick = forgot;
  }

  function signup() {
    view('تسجيل كابتن جديد',
      inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + inp('ph', 'رقم الهاتف', 'tel')
      + inp('ct', 'نوع السيارة (مثال: تيوتا كورولا 2018)') + inp('pl', 'رقم اللوحة')
      + inp('e', 'الإيميل', 'email')
      + inp('p1', 'كلمة السر (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back">رجوع</button>'
      + '<div style="text-align:center;font-size:13px;opacity:.75;margin-top:8px">بإنشاء الحساب إنت موافق على <a href="terms.html" style="color:#3DDC84">شروط الاستخدام والخصوصية</a></div>');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var d = { first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), phone: $('ph').value.trim(), car_type: $('ct').value.trim(), plate: $('pl').value.trim() };
      var em = $('e').value.trim(), a = $('p1').value, b = $('p2').value;
      if (!d.first_name || !d.last_name || !d.phone || !d.car_type || !d.plate || !em) return msg('عبّي كل الحقول');
      if (!(d.phone = normSyPhone(d.phone))) return msg('رقم الموبايل لازم يكون سوري مثل 0944123456');
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      msg('جاري الإنشاء...', true);
      var r = await sb.auth.signUp({
        email: em, password: a,
        options: { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined), data: { role: 'driver', first_name: d.first_name, last_name: d.last_name, phone: d.phone, car_type: d.car_type, plate: d.plate }, emailRedirectTo: location.origin + location.pathname.replace(/\/$/, '/index.html') }
      });
      if (r.error && /already registered|already been registered|already exists/i.test(r.error.message)) return sent(em);
      if (r.error) return msg(r.error.message);
      // ما منكشف إذا الإيميل مسجّل قبل (نفس الشاشة دايماً)
      if (r.data.session) return;
      sent(em);
    };
  }

  // حساب زبون بدّه يصير كابتن: معلومات السيارة، وبعدين بيكمّل متل التسجيل العادي (الأوراق والموافقة)
  function becomeCaptain(u) {
    var m = u.user_metadata || {};
    view('سجّل ككابتن',
      inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + inp('ph', 'رقم الهاتف', 'tel')
      + inp('ct', 'نوع السيارة (مثال: تيوتا كورولا 2018)') + inp('pl', 'رقم اللوحة')
      + '<button class="p" id="go">متابعة</button><button id="back">رجوع</button>');
    $('fn').value = m.first_name || ''; $('ln').value = m.last_name || ''; $('ph').value = m.phone || '';
    $('back').onclick = home;
    $('go').onclick = async function () {
      var d = { role: 'driver', first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), phone: $('ph').value.trim(), car_type: $('ct').value.trim(), plate: $('pl').value.trim() };
      if (!d.first_name || !d.last_name || !d.phone || !d.car_type || !d.plate) return msg('عبّي كل الحقول');
      if (!(d.phone = normSyPhone(d.phone))) return msg('رقم الموبايل لازم يكون سوري مثل 0944123456');
      msg('جاري الحفظ...', true);
      var r = await sb.auth.updateUser({ data: d });
      if (r.error) return msg('ما زبط، جرّب كمان مرة');
      home();
    };
  }

  function forgot() {
    view('نسيت كلمة السر',
      '<p style="text-align:center">اكتب إيميلك وبنبعتلك رمز</p>'
      + inp('e', 'الإيميل', 'email')
      + '<button class="p" id="go">إرسال الرمز</button><button id="back">رجوع</button>');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var em = $('e').value.trim();
      if (!em) return msg('اكتب الإيميل');
      var go = $('go'); go.disabled = true; msg('جاري الإرسال...', true);
      var r = await sb.auth.resetPasswordForEmail(em, { captchaToken: (window.ylCaptcha ? await ylCaptcha() : undefined) });
      go.disabled = false;
      if (r.error) return msg(r.error.message);
      resetOtp(em);
    };
  }

  function resetOtp(em) {
    view('أدخل الرمز',
      '<p style="text-align:center">بعتنا رمز على<br><b id="rem"></b><br><small style="opacity:.8">إذا ما وصل شوف مجلد Spam</small></p>'
      + '<input id="rotp" inputmode="numeric" autocomplete="one-time-code" placeholder="الصق الرمز هون">'
      + '<button class="p" id="rok">تأكيد الرمز</button>'
      + '<p id="rmsg" style="text-align:center"></p>'
      + '<button id="ragain">إرسال الرمز من جديد</button>'
      + '<button id="rback">رجوع</button>');
    $('rem').textContent = em;
    $('rback').onclick = login;
    $('ragain').onclick = async function () {
      var r = await sb.auth.resetPasswordForEmail(em);
      $('rmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رمز جديد';
    };
    $('rok').onclick = async function () {
      var code = $('rotp').value.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '');
      if (!code) { $('rmsg').textContent = 'اكتب الرمز'; return; }
      $('rok').disabled = true;
      var r = await sb.auth.verifyOtp({ email: em, token: code, type: 'recovery' });
      $('rok').disabled = false;
      if (r.error) { $('rmsg').textContent = 'الرمز غلط أو انتهت مدته'; return; }
      newpass();
    };
  }

  var recovering = false;

  function newpass() {
    view('كلمة السر الجديدة',
      inp('p1', 'كلمة السر الجديدة (8 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">حفظ</button>');
    $('go').onclick = async function () {
      var a = $('p1').value, b = $('p2').value;
      if (a.length < 8) return msg('كلمة السر لازم 8 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      var r = await sb.auth.updateUser({ password: a });
      // إذا السيرفر طلب تأكيد الهوية (تغيير كلمة السر الآمن): منبعت رمز على الإيميل ومنطلبه
      if (r.error && /reauthenticat|nonce/i.test(r.error.message || '')) {
        await sb.auth.reauthenticate();
        var code = window.ylPrompt ? await ylPrompt('بعتنالك رمز على إيميلك لتأكيد تغيير كلمة السر. اكتبه هون:') : null;
        if (!code) return msg('ما تغيّرت كلمة السر');
        r = await sb.auth.updateUser({ password: a, nonce: String(code).trim() });
      }
      if (r.error) return msg(r.error.message);
      recovering = false;
      home();
    };
  }

  async function ensureProfile(user) {
    var r = await sb.from('drivers').select('id').eq('auth_id', user.id).maybeSingle();
    if (r.data) return true;
    var m = user.user_metadata || {};
    if (m.role !== 'driver') { window.lastErr = 'role=' + m.role; return false; }
    var ins = await sb.from('drivers').insert({
      id: user.id, auth_id: user.id, first_name: m.first_name, last_name: m.last_name,
      phone: normSyPhone(m.phone) || m.phone, car_type: m.car_type, plate: m.plate
    });
    window.lastErr = ins.error ? ins.error.message : null; return !ins.error;
  }

  // تصغير صورة الورقة قبل الرفع (أسرع وأوفر نت): أطول ضلع 1600 بكسل، JPEG
  function shrink(f) {
    return new Promise(function (ok) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 400000 || !window.createImageBitmap) return ok(f);
      createImageBitmap(f).then(function (bm) {
        var k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
        c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
        c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
        c.toBlob(function (b) { ok(b && b.size < f.size ? new File([b], 'doc.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.82);
      }).catch(function () { ok(f); });
    });
  }
  window.capShrink = shrink; // صفحة المستندات بالقائمة بتستعمله كمان
  async function uploadDoc(uid, key, id) {
    var f = await shrink($(id).files[0]);
    var ext = (f.name.split('.').pop() || 'jpg').toLowerCase();
    var path = uid + '/' + key + '_' + Date.now() + '.' + ext;
    var r = await sb.storage.from('captain-docs').upload(path, f);
    if (r.error) throw r.error;
    return path;
  }

  function docsForm(u, note) {
    view('وثّق حسابك',
      (note || '') +
      '<p style="text-align:center">ارفع صور واضحة للأوراق التالية</p>' +
      '<label>صورة الهوية</label><input type="file" id="f1" accept="image/*">' +
      '<label>صورة الرخصة</label><input type="file" id="f2" accept="image/*">' +
      '<label>صورة ترخيص السيارة</label><input type="file" id="f3" accept="image/*">' +
      '<p id="msg" style="text-align:center"></p>' +
      '<button class="p" id="send">إرسال للمراجعة</button>' +
      '<button id="lo">تسجيل الخروج</button>');
    $('lo').onclick = async function () { if (!window.ylAsk || !await ylAsk('بدك تطلع من حسابك؟', 'آه، اطلع', 'لا')) return; try { if (window.ylPushOff) await Promise.race([ylPushOff(), new Promise(function(r){setTimeout(r,3000)})]); } catch(e){} sb.auth.signOut({ scope: 'local' }); };
    $('send').onclick = async function () {
      if (!$('f1').files[0] || !$('f2').files[0] || !$('f3').files[0]) {
        $('msg').textContent = 'لازم ترفع الصور الثلاث';
        return;
      }
      $('send').disabled = true;
      $('msg').textContent = 'جاري الرفع...';
      try {
        var p1 = await uploadDoc(u.id, 'id', 'f1');
        var p2 = await uploadDoc(u.id, 'license', 'f2');
        var p3 = await uploadDoc(u.id, 'vehicle', 'f3');
        var up = await sb.from('drivers').update({
          id_url: p1, license_url: p2, vehicle_url: p3
        }).eq('auth_id', u.id);
        if (up.error) throw up.error;
        home();
      } catch (e) {
        $('send').disabled = false;
        $('msg').textContent = window.ylErr ? ylErr(e, 'ما انرفعت الصور، جرّب كمان مرة') : 'صار خطأ، جرّب كمان مرة';
      }
    };
  }

  function sent(em) {
    view('أدخل رمز التأكيد',
      '<p style="text-align:center">بعتنا رمز على<br><b id="otpem"></b><br><small style="opacity:.8">وإذا عندك حساب بهالإيميل من قبل ما رح يوصلك رمز: ارجع وادخل أو استعمل "نسيت كلمة السر"</small></p>' +
      '<input id="otp" inputmode="numeric" autocomplete="one-time-code" placeholder="الصق الرمز هون">' +
      '<button id="okc">تأكيد</button>' +
      '<p id="otpmsg" style="text-align:center"></p>' +
      '<button id="again">إرسال الرمز من جديد</button>' +
      '<button id="back">رجوع لتسجيل الدخول</button>');
    $('otpem').textContent = em;
    $('back').onclick = function () { login(); };
    $('again').onclick = async function () {
      var r = await sb.auth.resend({ type: 'signup', email: em });
      $('otpmsg').textContent = r.error ? ar(r.error.message) : 'بعتنا رمز جديد';
    };
    $('okc').onclick = async function () {
      var code = $('otp').value
        .replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); })
        .replace(/\D/g, '');
      var r = await sb.auth.verifyOtp({ email: em, token: code, type: 'email' });
      if (r.error) $('otpmsg').textContent = 'الرمز غلط أو انتهت مدته';
      else home();
    };
  }

  function msgScreen(title, text, color) {
    view(title,
      '<p style="text-align:center;line-height:1.8;color:' + color + '">' + text + '</p>' +
      '<button id="lo">تسجيل الخروج</button>');
    $('lo').onclick = async function () { if (!window.ylAsk || !await ylAsk('بدك تطلع من حسابك؟', 'آه، اطلع', 'لا')) return; try { if (window.ylPushOff) await Promise.race([ylPushOff(), new Promise(function(r){setTimeout(r,3000)})]); } catch(e){} sb.auth.signOut({ scope: 'local' }); };
  }

  // الكابتن بيضل شغّال لو فتح التطبيق بلا نت (من آخر نسخة محفوظة بالموبايل)
  function startRide(d) { var s = document.createElement('script'); s.src = 'ride.js?v=45'; s.onload = function () { rideHome(sb, d); }; document.body.appendChild(s); }
  function cachedDriver(uid) { try { var d = JSON.parse(localStorage.getItem('cap_driver')); return d && d.auth_id === uid && d.approval === 'approved' ? d : null; } catch (e) { return null; } }
  async function offlineStart() {
    var sess = (await sb.auth.getSession()).data.session;
    var d = sess && cachedDriver(sess.user.id);
    if (d) { startRide(d); return true; }
    return false;
  }
  async function home() {
    var gu = await Promise.race([sb.auth.getUser(), new Promise(function (ok) { setTimeout(function () { ok({ data: {}, error: { message: 'timeout' } }); }, 10000); })]);
    var u = gu.data && gu.data.user;
    if (!u && gu.error && (!navigator.onLine || /fetch|network|load failed|timeout/i.test(gu.error.message || '')) && await offlineStart()) return;
    if (!u) return login();
    var ok = await ensureProfile(u);
    if (!ok && await offlineStart()) return;
    if (!ok) {
      var isRole = /^role=/.test(window.lastErr || '');
      var isPhoneDup = /drivers_phone_key/i.test(window.lastErr || '');
      msgScreen(isPhoneDup ? 'رقم الموبايل مستعمل' : 'هالحساب مش حساب كابتن',
        isPhoneDup ? 'رقم الموبايل مسجّل بحساب كابتن ثاني. إذا الرقم إلك، تواصل مع خدمة العملاء.'
          : isRole ? 'إنت داخل بحساب زبون. فيك تسجّل ككابتن بنفس الحساب، أو تطلع وتدخل بحساب الكابتن.'
          : 'ما قدرنا نجهّز حسابك ككابتن، جرّب كمان مرة أو تواصل مع خدمة العملاء.', '#fff');
      if (isRole) {
        var bc = document.createElement('button'); bc.className = 'p'; bc.textContent = 'سجّل ككابتن بهالحساب';
        bc.onclick = function () { becomeCaptain(u); };
        $('lo').parentNode.insertBefore(bc, $('lo'));
        $('lo').textContent = 'ادخل بحساب ثاني';
      }
      return;
    }
    var d = (await sb.from('drivers').select('*').eq('auth_id', u.id).single()).data;
    if (!d && await offlineStart()) return;
    if (!d) { // ما وصلت معلومات الحساب (نت ضعيف): بدل ما يعلق التطبيق
      msgScreen('ما في نت 📶', 'ما قدرنا نجيب معلومات حسابك. تأكد من النت وجرّب كمان مرة.', '#fff');
      var rb = document.createElement('button'); rb.className = 'p'; rb.textContent = 'جرّب كمان مرة';
      rb.onclick = function () { home(); };
      $('lo').parentNode.insertBefore(rb, $('lo'));
      return;
    }
    try { localStorage.setItem('cap_driver', JSON.stringify(d && d.approval === 'approved' ? d : null)); } catch (e) {}
    if (d.approval === 'approved') {
      startRide(d);
    } else if (d.approval === 'suspended') {
      msgScreen('الحساب موقوف', 'تم إيقاف حسابك. تواصل مع الإدارة.', '#f66');
    } else if (!d.id_url || !d.license_url || !d.vehicle_url) {
      docsForm(u, '');
    } else if (d.approval === 'rejected') {
      docsForm(u, '<p style="text-align:center;color:#f66">تم رفض طلبك: ' + (d.reject_reason || '') + '<br>ارفع الأوراق من جديد.</p>');
    } else {
      msgScreen('طلبك قيد المراجعة ⏳', 'استلمنا أوراقك وبنراجعها. رح تقدر تشتغل بعد موافقة الإدارة.', '#fff');
    }
  }

  // منعيد بناء الشاشة بس لما يتغيّر المستخدم (دخول/خروج). تجديد الجلسة (كل ساعة، أو لما يرجع من الكاميرا/المعرض)
  // كان يعيد بناء نموذج الأوراق ويضيّع الصور اللي اختارها
  var homeUid = null;
  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; newpass(); return; }
    if (recovering) return;
    if (ev === 'TOKEN_REFRESHED' || ev === 'USER_UPDATED') return;
    if (session) { if (session.user && session.user.id === homeUid) return; homeUid = session.user && session.user.id; setTimeout(home, 0); }
    else { homeUid = null; login(); }
  });
  sb.auth.getSession().then(function (r) {
    if (!r.data.session && !recovering) login();
  });
})();
