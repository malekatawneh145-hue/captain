// شاشة فاتورة نهاية الرحلة للكابتن — هوية يلا توصيله (أخضر #0B5D2E + ذهبي #F5B301)
// signature مطابق لـfinalBill القديمة: ylCapInvoice(price, promo, info)
// price: الرقم النهائي من السيرفر (بعد الخصم)
// promo: كود الخصم (لو موجود)
// info: {km, min, from, to, name, phone, car}
//
// ride.js يستدعيها عبر: if (window.ylCapInvoice) return ylCapInvoice(price, promo, info);
// فإذا هذا الملف ما تحمّل، تعود البطاقة القديمة (fallback تلقائي).
//
// يحافظ على:
//   - id = capBill (summary.js يفتح التقييم بناءً عليه)
//   - window._lastBill = price
//   - window._afterBill (callback للتقييم)
(function () {
  var BR = '#0B5D2E', BRS = '#E6F4EC', GOLD = '#F5B301', INK = '#1A2B21', MUTED = '#637A6C', LINE = '#E6ECE8';
  var css = document.createElement('style');
  css.textContent = ''
    + '#capBill{position:fixed;inset:0;z-index:2147483000;background:' + BR + ';overflow:auto;direction:rtl;font-family:Cairo,sans-serif;color:' + INK + '}'
    + '#capBill .hero{background:linear-gradient(145deg,' + BR + ' 0%,#0A4A26 100%);color:#fff;padding:calc(18px + env(safe-area-inset-top)) 18px 64px}'
    + '#capBill .hero .nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}'
    + '#capBill .hero .brand{display:flex;align-items:center;gap:8px;font:800 15px Cairo,sans-serif;color:#fff}'
    + '#capBill .hero .brand span{opacity:.85}'
    + '#capBill .hero .brand b{color:' + GOLD + '}'
    + '#capBill .hero .thanks{text-align:center;font:600 14px Cairo,sans-serif;opacity:.85;margin:0 0 10px}'
    + '#capBill .hero .amt{text-align:center;font:900 60px Cairo,sans-serif;line-height:1;letter-spacing:-1px;color:#fff}'
    + '#capBill .hero .cur{text-align:center;color:' + GOLD + ';font:700 14px Cairo,sans-serif;margin-top:8px;letter-spacing:.5px}'
    + '#capBill .hero .pill{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:5px 14px;font:700 12px Cairo,sans-serif;margin:14px auto 0}'
    + '#capBill .hero .pill:before{content:"";display:inline-block;width:6px;height:6px;background:' + GOLD + ';border-radius:50%}'
    + '#capBill .hero .pillwrap{display:flex;justify-content:center}'
    + '#capBill .sheet{background:#fff;margin:-44px 14px 14px;border-radius:24px;padding:22px 20px;box-shadow:0 20px 40px rgba(0,0,0,.18);position:relative;z-index:1}'
    + '#capBill .sheet h3{margin:0 0 12px;font:800 15px Cairo,sans-serif;color:' + INK + ';display:flex;align-items:center;gap:6px}'
    + '#capBill .sheet h3:before{content:"";width:3px;height:16px;background:' + BR + ';border-radius:2px}'
    + '#capBill .rows{margin:0}'
    + '#capBill .r{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px dashed ' + LINE + '}'
    + '#capBill .r:last-child{border:0}'
    + '#capBill .r .ic{width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:' + BRS + ';display:flex;align-items:center;justify-content:center}'
    + '#capBill .r .ic svg{width:18px;height:18px;fill:none;stroke:' + BR + ';stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
    + '#capBill .r .lb{flex:1;color:' + MUTED + ';font:600 13px Cairo,sans-serif}'
    + '#capBill .r .vl{font:800 15px Cairo,sans-serif;color:' + INK + ';text-align:left}'
    + '#capBill .r .vl small{display:block;color:' + MUTED + ';font:600 11px Cairo,sans-serif}'
    + '#capBill .disc{margin-top:14px;padding:12px 14px;background:' + BRS + ';border-radius:14px;border:1px dashed ' + BR + '}'
    + '#capBill .disc .ln{display:flex;justify-content:space-between;padding:3px 0;font:600 13px Cairo,sans-serif;color:' + INK + '}'
    + '#capBill .disc .ln b{color:' + BR + '}'
    + '#capBill .foot{text-align:center;color:#fff;opacity:.6;padding:6px 18px 84px;font:700 11px "Courier New",monospace;letter-spacing:1px;direction:ltr}'
    + '#capBill .doneWrap{position:sticky;bottom:0;left:0;right:0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(to top,' + BR + ' 60%,rgba(11,93,46,0));z-index:1}'
    + '#capBill .done{background:#fff;color:' + BR + ';border:0;border-radius:16px;min-height:54px;font:800 17px Cairo,sans-serif;cursor:pointer;display:block;width:100%;box-shadow:0 8px 20px rgba(0,0,0,.25)}';
  document.head.appendChild(css);

  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function money(n) { try { return Number(n || 0).toLocaleString('en'); } catch (e) { return String(Math.round(Number(n) || 0)); } }
  function damParts(d) {
    if (!(d instanceof Date)) d = new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Damascus', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
      var y = parts.find(function (p) { return p.type === 'year'; }).value;
      var m = parts.find(function (p) { return p.type === 'month'; }).value;
      var dd = parts.find(function (p) { return p.type === 'day'; }).value;
      return { y: y, m: m, d: dd };
    } catch (e) { return { y: d.getFullYear(), m: String(d.getMonth() + 1).padStart(2, '0'), d: String(d.getDate()).padStart(2, '0') }; }
  }
  function invoiceNo(trip) {
    var p = damParts(new Date());
    var s = String(trip || 'YLA0').replace(/-/g, '').slice(-5).toUpperCase();
    return 'YT-' + p.y + p.m + p.d + '-' + s;
  }
  function fmtWhen() {
    var d = new Date();
    try { return d.toLocaleString('ar-SY-u-nu-latn', { timeZone: 'Asia/Damascus', dateStyle: 'medium', timeStyle: 'short' }); }
    catch (e) { return d.toISOString().slice(0, 16).replace('T', ' '); }
  }

  window.ylCapInvoice = function (price, promo, info) {
    info = info || {};
    window._lastBill = price;
    var old = document.getElementById('capBill'); if (old) old.remove();

    var paid = Math.max(0, Number(price) || 0);
    // الخصم: السيرفر أرجع السعر النهائي بعد الخصم (price). الأجرة قبل الخصم تُجلَب من my_driver_trips.
    // لحد ما تصل: "الفرق على التطبيق".
    var totBefore = 0, disc = 0;

    var w = el('div');
    w.id = 'capBill';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');

    // Hero
    var hero = el('div', 'hero', null, w);
    var nav = el('div', 'nav', null, hero);
    el('div', null, '', nav);
    var brand = el('div', 'brand', null, nav);
    brand.innerHTML = '<span>يلا</span><b>توصيله</b>';
    el('div', null, '', nav);

    el('p', 'thanks', 'شكراً — رحلة انتهت بنجاح', hero);
    el('div', 'amt', money(paid), hero);
    el('div', 'cur', 'ل.س جديدة', hero);
    var pw = el('div', 'pillwrap', null, hero);
    el('div', 'pill', 'كاش من الزبون', pw);

    // Sheet
    var sh = el('div', 'sheet', null, w);
    el('h3', null, 'ملخص الرحلة', sh);
    var rows = el('div', 'rows', null, sh);
    function rowItem(iconSvg, lbl, val, sub) {
      if (!val) return null;
      var r = el('div', 'r', null, rows);
      var ic = el('div', 'ic', null, r);
      ic.innerHTML = '<svg viewBox="0 0 24 24">' + iconSvg + '</svg>';
      el('div', 'lb', lbl, r);
      var v = el('div', 'vl', null, r);
      v.textContent = val;
      if (sub) { var s = document.createElement('small'); s.textContent = sub; v.appendChild(s); }
      return v; // نرجع الـvalue element لتحديثه لاحقاً
    }
    rowItem('<path d="M12 2a7 7 0 017 7c0 5-7 13-7 13S5 14 5 9a7 7 0 017-7z"/><circle cx="12" cy="9" r="2.5"/>', 'من', info.from);
    rowItem('<path d="M5 20l6-12 2 5 3-3 3 10z"/>', 'إلى', info.to || 'بدون وجهة');
    // المسافة بـ2 منزلتين — نحفظ المرجع للتحديث اللاحق (لا نعتمد على textContent للعنوان بعد الترجمة)
    var kmValEl = rowItem('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', 'المسافة', info.km != null ? (+info.km).toFixed(2) + ' كم' : '-');
    // الوقت: "أقل من دقيقة" بدل "0 دقايق"
    var minVal = info.min != null
      ? (Math.round(+info.min) < 1 ? 'أقل من دقيقة' : (window.fmtMin ? fmtMin(Math.round(+info.min)) : (Math.round(+info.min) + ' دقيقة')))
      : null;
    rowItem('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'الوقت', minVal);
    // الزبون بدون رقم الموبايل (ما يفيد بعد الرحلة)
    rowItem('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', 'الزبون', info.name);
    rowItem('<path d="M4 15l2-6h12l2 6v4H4z"/><circle cx="8" cy="18" r="1.5"/><circle cx="16" cy="18" r="1.5"/>', 'السيارة', info.car);

    // الخصم: box احتياطي (قد يُحدَّث لاحقاً من my_driver_trips)
    // نفصل الكود (promo) بعنصر مستقل حتى الترجمة ما تكسره
    var discBox = null;
    function renderDisc() {
      if (discBox) discBox.remove(); discBox = null;
      if (!promo) return;
      discBox = el('div', 'disc', null, sh);
      if (disc > 0) {
        var l1 = el('div', 'ln', null, discBox);
        el('span', null, 'سعر الرحلة قبل الخصم', l1);
        el('b', null, money(totBefore) + ' ل.س', l1);
        var l2 = el('div', 'ln', null, discBox);
        var sp2 = el('span', null, null, l2);
        sp2.appendChild(document.createTextNode('كود خصم '));
        var code2 = document.createElement('bdi'); code2.textContent = promo; sp2.appendChild(code2);
        el('b', null, '- ' + money(disc) + ' ل.س', l2);
      } else {
        var l3 = el('div', 'ln', null, discBox);
        var sp3 = el('span', null, null, l3);
        sp3.appendChild(document.createTextNode('كود خصم '));
        var code3 = document.createElement('bdi'); code3.textContent = promo; sp3.appendChild(code3);
        el('b', null, 'الفرق على التطبيق', l3);
      }
    }
    renderDisc();

    // Footer
    var foot = el('div', 'foot', null, w);
    var b1 = document.createElement('bdi');
    b1.textContent = '#' + invoiceNo(info.trip);
    var b2 = document.createElement('bdi');
    b2.textContent = fmtWhen();
    foot.appendChild(b1);
    foot.appendChild(document.createTextNode(' · '));
    foot.appendChild(b2);

    // Sticky button wrapper
    var doneWrap = el('div', 'doneWrap', null, w);
    var done = el('button', 'done', 'استلمت المبلغ', doneWrap);
    done.type = 'button';
    done.onclick = function () {
      w.remove();
      var f = window._afterBill; window._afterBill = null;
      if (f) f();
    };

    document.body.appendChild(w);

    // تحديث من السيرفر لكل رحلة: المسافة (أدق)، والخصم فقط إذا في promo.
    // my_driver_trips.price = السعر قبل الخصم من orders.price. الخصم = price - paid.
    // ملاحظة: my_driver_trips يرجع `id` وليس `trip_id`.
    // الرسم والزر ما بيستنوا هذا النداء. إذا الرد وصل بعد سكّر الفاتورة، نفحص DOM قبل أي تحديث.
    if (window.sb && info.trip) {
      (async function () {
        try {
          var r = await window.sb.rpc('my_driver_trips');
          // لو الفاتورة انسكّرت قبل ما يرد السيرفر — ما نفعل شي
          if (!document.body.contains(w)) return;
          if (!r || !r.data) return;
          var t = r.data.find(function (x) { return x.id === info.trip; });
          if (!t) return;
          // المسافة (لكل رحلة): نستعمل kmValEl المحفوظ وقت الرسم (ما يعتمد على textContent للعنوان بعد الترجمة)
          if (t.km != null && kmValEl && kmValEl.firstChild) {
            kmValEl.firstChild.nodeValue = (+t.km).toFixed(2) + ' كم';
          }
          // الخصم (فقط إذا في promo)
          if (promo && t.price != null) {
            var serverPrice = +t.price;
            if (serverPrice > paid) {
              totBefore = serverPrice;
              disc = serverPrice - paid;
              renderDisc();
            }
          }
        } catch (e) {}
      })();
    }
  };
})();
