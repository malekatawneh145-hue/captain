(function () {
  var O = '#ff8800';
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
  function msg(t, ok) { var m = $('m'); m.textContent = t; m.style.color = ok ? '#080' : '#d00'; }
  function view(title, html) {
    app.innerHTML = '<div class="w"><h2>' + title + '</h2>' + html + '<div class="m" id="m"></div></div>';
  }

  function login() {
    view('🚖 كابتن يلا توصيله',
      inp('e', 'الإيميل', 'email') + inp('p', 'كلمة السر', 'password')
      + '<button class="p" id="go">دخول</button><button id="new">تسجيل كابتن جديد</button><button id="fg" style="border:none">نسيت كلمة السر؟</button>');
    $('go').onclick = async function () {
      var r = await sb.auth.signInWithPassword({ email: $('e').value.trim(), password: $('p').value });
      if (r.error) msg(r.error.message.indexOf('not confirmed') > -1 ? 'اضغط رابط التأكيد اللي وصلك على الإيميل أول' : 'الإيميل أو كلمة السر غلط');
    };
    $('new').onclick = signup;
    $('fg').onclick = forgot;
  }

  function signup() {
    view('تسجيل كابتن جديد',
      inp('fn', 'الاسم الأول') + inp('ln', 'الاسم الثاني') + inp('ph', 'رقم الهاتف', 'tel')
      + inp('ct', 'نوع السيارة (مثال: تيوتا كورولا 2018)') + inp('pl', 'رقم اللوحة')
      + inp('e', 'الإيميل', 'email')
      + inp('p1', 'كلمة السر (6 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">إنشاء الحساب</button><button id="back">رجوع</button>');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var d = { first_name: $('fn').value.trim(), last_name: $('ln').value.trim(), phone: $('ph').value.trim(), car_type: $('ct').value.trim(), plate: $('pl').value.trim() };
      var em = $('e').value.trim(), a = $('p1').value, b = $('p2').value;
      if (!d.first_name || !d.last_name || !d.phone || !d.car_type || !d.plate || !em) return msg('عبّي كل الحقول');
      if (a.length < 6) return msg('كلمة السر لازم 6 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      msg('جاري الإنشاء...', true);
      var r = await sb.auth.signUp({
        email: em, password: a,
        options: { data: { role: 'driver', first_name: d.first_name, last_name: d.last_name, phone: d.phone, car_type: d.car_type, plate: d.plate }, emailRedirectTo: location.origin + location.pathname }
      });
      if (r.error) return msg(r.error.message);
      if (r.data.user && r.data.user.identities && r.data.user.identities.length === 0) return msg('هذا الإيميل مسجّل من قبل، جرّب تسجل دخول');
      if (r.data.session) return;
      sent(em);
    };
  }

  function sent(em) {
    view('تأكد من إيميلك 📧',
      '<p style="text-align:center;line-height:1.8">بعتنا رابط تأكيد على<br><b>' + em + '</b><br>اضغط الرابط وارجع للتطبيق.<br><small>إذا ما وصل شوف مجلد Spam</small></p>'
      + '<button id="back">رجوع لتسجيل الدخول</button>');
    $('back').onclick = login;
  }

  function forgot() {
    view('نسيت كلمة السر',
      '<p style="text-align:center">اكتب إيميلك وبنبعتلك رابط</p>'
      + inp('e', 'الإيميل', 'email')
      + '<button class="p" id="go">إرسال الرابط</button><button id="back">رجوع</button>');
    $('back').onclick = login;
    $('go').onclick = async function () {
      var em = $('e').value.trim();
      if (!em) return msg('اكتب الإيميل');
      msg('جاري الإرسال...', true);
      var r = await sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
      if (r.error) return msg(r.error.message);
      view('تأكد من إيميلك 📧',
        '<p style="text-align:center;line-height:1.8">إذا الإيميل مسجّل بعتنا رابط على<br><b>' + em + '</b></p><button id="back">رجوع</button>');
      $('back').onclick = login;
    };
  }

  var recovering = false;

  function newpass() {
    view('كلمة السر الجديدة',
      inp('p1', 'كلمة السر الجديدة (6 أحرف على الأقل)', 'password') + inp('p2', 'تأكيد كلمة السر', 'password')
      + '<button class="p" id="go">حفظ</button>');
    $('go').onclick = async function () {
      var a = $('p1').value, b = $('p2').value;
      if (a.length < 6) return msg('كلمة السر لازم 6 أحرف على الأقل');
      if (a !== b) return msg('كلمتا السر غير متطابقتين');
      var r = await sb.auth.updateUser({ password: a });
      if (r.error) return msg(r.error.message);
      recovering = false;
      home();
    };
  }

  async function ensureProfile(user) {
    var r = await sb.from('drivers').select('id').eq('id', user.id).maybeSingle();
    if (r.data) return true;
    var m = user.user_metadata || {};
    if (m.role !== 'driver') { window.lastErr = 'role=' + m.role; return false; }
    var ins = await sb.from('drivers').insert({
      id: user.id, first_name: m.first_name, last_name: m.last_name,
      phone: m.phone, car_type: m.car_type, plate: m.plate
    });
    window.lastErr = ins.error ? ins.error.message : null; return !ins.error;
  }

  async function uploadDoc(uid, key, id) {
    var f = $(id).files[0];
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
    $('lo').onclick = function () { sb.auth.signOut(); };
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
        }).eq('id', u.id);
        if (up.error) throw up.error;
        home();
      } catch (e) {
        $('send').disabled = false;
        $('msg').textContent = 'صار خطأ: ' + (e.message || e);
      }
    };
  }

  function sent(em) {
    view('أدخل رمز التأكيد',
      '<p style="text-align:center">بعتنا رمز على<br><b id="otpem"></b></p>' +
      '<input id="otp" inputmode="numeric" autocomplete="one-time-code" placeholder="الصق الرمز هون">' +
      '<button id="okc">تأكيد</button>' +
      '<p id="otpmsg" style="text-align:center"></p>' +
      '<button id="again">إرسال الرمز من جديد</button>' +
      '<button id="back">رجوع لتسجيل الدخول</button>');
    $('otpem').textContent = em;
    $('back').onclick = function () { login(); };
    $('again').onclick = async function () {
      var r = await sb.auth.resend({ type: 'signup', email: em });
      $('otpmsg').textContent = r.error ? r.error.message : 'بعتنا رمز جديد';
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
    $('lo').onclick = function () { sb.auth.signOut(); };
  }

  async function home() {
    var u = (await sb.auth.getUser()).data.user;
    if (!u) return login();
    var ok = await ensureProfile(u);
    if (!ok) {
      msgScreen('حساب غير مسجل ككابتن', 'هذا الحساب مش مسجل ككابتن.<br><small>' + (window.lastErr || '') + '</small>', '#fff');
      return;
    }
    var d = (await sb.from('drivers').select('*').eq('id', u.id).single()).data;
    var nm = d.first_name || d.name || '';
    if (d.approval === 'approved') { var s = document.createElement('script'); s.src = 'ride.js?v=1'; s.onload = function () { rideHome(sb, d); }; document.body.appendChild(s); return;
      view('أهلاً ' + nm + ' 🚕',
        '<p style="text-align:center;line-height:1.8">' + (d.car_type || '') + '<br>' + (d.plate || '') + '</p>' +
        '<p style="text-align:center;color:#4c4">حسابك مفعّل ✓</p>' +
        '<button id="lo">تسجيل الخروج</button>');
      $('lo').onclick = function () { sb.auth.signOut(); };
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

  sb.auth.onAuthStateChange(function (ev, session) {
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; newpass(); return; }
    if (recovering) return;
    if (session) setTimeout(home, 0); else login();
  });
  sb.auth.getSession().then(function (r) {
    if (!r.data.session && !recovering) login();
  });
})();
