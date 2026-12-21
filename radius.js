// نطاق الاستقبال: زر يعرض المسافة الحالية، كبسة = شاشة مع خريطة ودائرة وأزرار سريعة
(function () {
  var sb = window.sb; if (!sb) return;
  var radius = 10, waiting = null;

  function paintBtn() {
    var btn = document.getElementById('rradius');
    if (btn) btn.textContent = Math.round(radius) + ' كم';
  }

  // الزر على الشاشة الرئيسية (جنب زر الخريطة)
  function ensureBtn() {
    var holder = document.getElementById('rmap'); if (!holder) return;
    if (document.getElementById('rradius')) return;
    var b = document.createElement('button');
    b.id = 'rradius'; b.type = 'button';
    b.setAttribute('aria-label', 'نطاق الاستقبال');
    b.style.cssText = 'position:absolute;left:12px;bottom:58px;z-index:500;border-radius:999px!important;padding:8px 14px!important;background:#121614!important;border:1px solid #2A312D!important;color:#fff;font:700 14px Cairo,sans-serif';
    b.textContent = Math.round(radius) + ' كم';
    holder.appendChild(b);
    if (window.L) L.DomEvent.disableClickPropagation(b);
    b.onclick = openSheet;
  }

  function openSheet() {
    var cur = radius;
    var ov = document.createElement('div');
    ov.id = 'ylRad';
    ov.style.cssText = 'position:fixed;inset:0;background:#000A;z-index:10000;display:flex;align-items:flex-end;justify-content:center';
    var c = document.createElement('div');
    c.style.cssText = 'background:#1a1f1c;color:#fff;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box';
    c.innerHTML = '<div style="width:44px;height:5px;border-radius:9px;background:#333;margin:0 auto 10px"></div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">'
      + '<b style="font:800 18px Cairo,sans-serif">نطاق الاستقبال</b>'
      + '<button id="rclose" style="background:transparent;border:0;color:#aaa;font-size:22px">✕</button></div>'
      + '<div id="rmini" style="height:200px;border-radius:14px;margin-bottom:10px;background:#0a0d0b"></div>'
      + '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px">'
      + '<button id="rminus" style="width:44px;height:44px;border-radius:12px;background:#2A312D;border:0;color:#fff;font:700 22px Cairo">−</button>'
      + '<div id="rval" style="flex:1;text-align:center;font:800 26px Cairo,sans-serif;color:#3DDC84"></div>'
      + '<button id="rplus" style="width:44px;height:44px;border-radius:12px;background:#2A312D;border:0;color:#fff;font:700 22px Cairo">+</button></div>'
      + '<div id="rpre" style="display:flex;gap:8px;margin-bottom:10px"></div>'
      + '<button id="rsave" style="width:100%;height:50px;border:0;border-radius:14px;background:#12A150;color:#fff;font:800 18px Cairo,sans-serif">حفظ</button>';
    ov.appendChild(c); document.body.appendChild(ov);

    var m = null, circ = null;
    function repaint() {
      document.getElementById('rval').textContent = Math.round(cur) + ' كم';
      Array.prototype.forEach.call(ov.querySelectorAll('[data-pre]'), function (p) {
        p.style.background = (+p.dataset.pre === cur) ? '#12A150' : '#2A312D';
      });
      if (circ) circ.setRadius(cur * 1000);
      if (m && circ) { try { m.fitBounds(circ.getBounds(), { padding: [20, 20] }); } catch (e) {} }
    }

    [1, 3, 5, 10].forEach(function (k) {
      var b = document.createElement('button');
      b.textContent = k + ' كم'; b.dataset.pre = k;
      b.style.cssText = 'flex:1;height:40px;border:0;border-radius:10px;color:#fff;font:700 14px Cairo,sans-serif;background:#2A312D';
      b.onclick = function () { cur = k; repaint(); };
      document.getElementById('rpre').appendChild(b);
    });
    document.getElementById('rminus').onclick = function () { if (cur > 1) { cur = Math.max(1, Math.round(cur - 1)); repaint(); } };
    document.getElementById('rplus').onclick = function () { if (cur < 10) { cur = Math.min(10, Math.round(cur + 1)); repaint(); } };
    document.getElementById('rclose').onclick = function () { ov.remove(); };

    document.getElementById('rsave').onclick = async function () {
      var btn = this; btn.disabled = true; btn.textContent = 'عم يحفظ…';
      var r = await sb.rpc('set_my_radius', { p_km: cur });
      if (r.error) { btn.disabled = false; btn.textContent = 'حفظ'; alert('ما قدرنا نحفظ، جرّب كمان مرة'); return; }
      radius = +r.data || cur; paintBtn(); ov.remove();
    };

    // خريطة مصغّرة عند الموقع الحالي + دائرة
    setTimeout(function () {
      if (!window.L) return;
      var mini = document.getElementById('rmini'); if (!mini) return;
      m = L.map(mini, { zoomControl: false, attributionControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 15 }).addTo(m);
      var ll = window.myLatLng || [34.8, 38.9];
      circ = L.circle(ll, { radius: cur * 1000, color: '#3DDC84', weight: 2, fillColor: '#3DDC84', fillOpacity: 0.12 }).addTo(m);
      m.setView(ll, 11);
      repaint();
    }, 50);
    repaint();
  }

  // أول تحميل: جلب القيمة من السيرفر
  function load() {
    sb.rpc('my_car').then(function (r) {
      if (!r || r.error || !r.data) return;
      var v = +r.data.max_radius_km; if (v >= 1 && v <= 10) radius = v;
      paintBtn();
    });
  }

  function tick() {
    ensureBtn();
    if (waiting == null) { waiting = 1; load(); }
  }
  // عم نحاول نركّب الزر لحتى #rmap يظهر
  var iv = setInterval(function () { if (document.getElementById('rmap')) { tick(); clearInterval(iv); } }, 500);
})();
