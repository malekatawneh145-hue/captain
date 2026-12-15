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
    if (m.role !== 'driver') return false;
    var ins = await sb.from('drivers').insert({
      id: user.id, first_name: m.first_name, last_name: m.last_name,
      phone: m.phone, car_type: m.car_type, plate: m.plate
    });
    return !ins.error;
  }

  async function home() {
    var u = (await sb.auth.getUser()).data.user;
    if (!u) return login();
    var ok = await ensureProfile(u);
    if (!ok) {
      view('حساب غير مسجّل كابتن',
        '<p style="text-align:center">هذا الحساب مش مسجّل ككابتن.</p><button class="p" id="lo">تسجيل الخروج</button>');
      $('lo').onclick = function () { sb.auth.signOut(); };
      return;
    }
    var d = (await sb.from('drivers').select('*').eq('id', u.id).single()).data;
    view('أهلاً ' + d.first_name + ' 🚖',
      '<p style="text-align:center;line-height:1.8">' + d.car_type + '<br>' + d.plate + '</p>'
      + '<p style="text-align:center;color:#080">تم تسجيلك ككابتن ✔</p>'
      + '<button id="lo">تسجيل الخروج</button>');
    $('lo').onclick = function () { sb.auth.signOut(); };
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
