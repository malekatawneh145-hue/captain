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
    '#ride{position:fixed;inset:0;z-index:9999;background:#111;color:#fff;display:flex;flex-direction:column;font-family:sans-serif}' +
    '#rtop{display:flex;justify-content:space-between;align-items:center;padding:10px 14px}' +
    '#rmap{flex:1;min-height:0;background:#ddd}' +
    '#rpanel{padding:14px;max-height:55%;overflow:auto;background:#161616;border-radius:18px 18px 0 0}' +
    '#ride button,#ride a.b{width:auto;margin:0;border:0;border-radius:22px;padding:10px 14px;background:#fff;color:#111;font-size:15px;text-decoration:none}' +
    '#ride button.big{width:100%;background:#ffc107;padding:16px;margin-top:12px;font-weight:bold}' +
    '.rrow{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}' +
    '.rbox{flex:1;background:#2a2a2a;border-radius:14px;padding:10px;text-align:center}' +
    '.rbox b{display:block;color:#ffc107;font-size:22px;margin-top:4px}' +
    '.rcard{background:#2a2a2a;border-radius:14px;padding:12px;margin-top:10px;line-height:1.8}' +
    '</style>' +
    '<div id="rtop"><b id="rname"></b><button id="ronline"></button><button id="rout">تسجيل الخروج</button></div>' +
    '<div id="rmap"></div><div id="rpanel">جاري التحميل...</div>';
  document.body.appendChild(root);
  var q = function (id) { return document.getElementById(id); };
  q('rname').textContent = 'أهلاً ' + (driver.first_name || driver.name || '') + ' 🚕';

  var timer, watch, map, meMark, goalMark, line, me, shown, routed, busy, alive = true, lastSent = 0, curTrip = null;
  // متصل / غير متصل: غير المتصل ما بيستلم طلبات وما بيطلع للزبائن
  var online = localStorage.getItem('cap_online') !== '0';
  function paintOnline() {
    var b = q('ronline');
    b.textContent = online ? '🟢 متصل' : '⚫ غير متصل';
    b.style.background = online ? '#1fa855' : '#444';
    b.style.color = '#fff';
  }
  paintOnline();
  sb.rpc('set_my_online', { p_online: online }).then(function () {});
  q('ronline').onclick = function () {
    online = !online;
    localStorage.setItem('cap_online', online ? '1' : '0');
    paintOnline();
    sb.rpc('set_my_online', { p_online: online }).then(function () {});
    shown = null; refresh();
  };

  q('rout').onclick = async function () {
    await sb.rpc('set_my_online', { p_online: false });
    alive = false;
    clearInterval(timer);
    await sb.auth.signOut();
    location.reload();
  };

  try {
    await load('link', { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css' });
    await load('script', { src: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js' });
  } catch (e) {
    q('rpanel').textContent = 'ما تحملت الخريطة، افحص النت وحدّث الصفحة';
    return;
  }
  map = L.map('rmap').setView([33.5138, 36.2765], 13);
  load('script', { src: 'map.js' }).then(function () { niceMap(map, load); });

  onCaptainPos(function (p) {
      var first = !me;
      me = [p.coords.latitude, p.coords.longitude];
      if (!meMark) meMark = L.marker(me, { icon: L.divIcon({ className: 'carIc', html: '<div style=font-size:32px>🚗</div>', iconSize: [32, 32], iconAnchor: [16, 16] }) }).addTo(map);
      else meMark.setLatLng(me);
      if (first) { map.setView(me, 15); shown = null; refresh(); }
      sendLoc(10000);
  });

  // بنبعت الموقع كل 10 ثواني وقت الحركة، وكل 30 ثانية لو الكابتن واقف (ليضل ظاهر للزبائن)
  function sendLoc(gap) {
    if (!me || !(online || curTrip) || Date.now() - lastSent < gap) return;
    lastSent = Date.now();
    sb.rpc('update_my_location', { p_lat: me[0], p_lng: me[1] }).then(function () {});
  }

  function add(parent, tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    parent.appendChild(e);
    return e;
  }

  function clearRoute() {
    if (goalMark) map.removeLayer(goalMark);
    if (line) map.removeLayer(line);
    goalMark = line = routed = null;
  }

  async function drawRoute(goal) {
    var key = goal.join();
    if (routed === key) return;
    clearRoute();
    routed = key;
    goalMark = L.marker(goal).addTo(map);
    if (!me) { map.setView(goal, 15); routed = null; return; }
    var pts = [me, goal], km = map.distance(me, goal) / 1000, min = null;
    try {
      var j = await (await fetch('https://router.project-osrm.org/route/v1/driving/' +
        me[1] + ',' + me[0] + ';' + goal[1] + ',' + goal[0] + '?overview=full&geometries=geojson')).json();
      pts = j.routes[0].geometry.coordinates.map(function (c) { return [c[1], c[0]]; });
      km = j.routes[0].distance / 1000;
      min = Math.ceil(j.routes[0].duration / 60);
    } catch (e) {}
    if (routed !== key) return;
    if (line) map.removeLayer(line);
    line = L.polyline(pts, { color: '#111', weight: 5 }).addTo(map);
    map.fitBounds(line.getBounds(), { padding: [30, 30] });
    if (q('rkm')) q('rkm').textContent = km.toFixed(1) + ' كم';
    if (q('rmin')) q('rmin').textContent = min === null ? '-' : min + ' دقيقة';
  }

  function showRide(t) {
    var p = q('rpanel');
    p.innerHTML = '';
    var top = add(p, 'div', '', 'rrow');
    add(top, 'b', t.name || 'زبون');
    var links = add(top, 'div', '', 'rrow');
    var phone = String(t.phone || '').replace(/\D/g, '');
    if (phone) {
      [['واتساب', 'https://wa.me/' + phone.replace(/^00/, '').replace(/^0/, '963')],
       ['اتصال', 'tel:' + phone], ['رسالة', 'sms:' + phone]].forEach(function (x) {
        var a = add(links, 'a', x[0], 'b');
        a.href = x[1];
        if (x[0] === 'واتساب') a.target = '_blank';
      });
    }
    var started = t.status === 'started';
    waitTrip(started ? t.trip_id : null);
    add(p, 'div', (started ? 'الوجهة: ' + (t.dest_name || '-') : 'مكان الزبون: ' + (t.pickup_name || '-')) +
      ' | الأجرة: ' + (t.price == null ? '-' : t.price + ' ل.س'), 'rcard');
    var boxes = add(p, 'div', '', 'rrow');
    boxes.style.marginTop = '10px';
    [['الوقت', 'rmin'], ['المسافة', 'rkm']].forEach(function (x) {
      var b = add(boxes, 'div', x[0], 'rbox');
      add(b, 'b', '-').id = x[1];
    });
    var lat = started ? t.dest_lat : t.pickup_lat, lng = started ? t.dest_lng : t.pickup_lng;
    clearRoute();
    if (lat != null && lng != null) {
      var nav = add(boxes, 'a', '➤ ملاحة', 'b');
      nav.href = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng;
      nav.target = '_blank';
      drawRoute([Number(lat), Number(lng)]);
    }
    var step = t.status === 'coming' ? ['وصلت للزبون', 'arrived']
      : t.status === 'arrived' ? ['بدء الرحلة', 'started'] : ['إنهاء الرحلة', 'finished'];
    var btn = add(p, 'button', step[0], 'big');
      setTimeout(function () { makeSwipe(btn); });
    btn.onclick = async function () {
      btn.disabled = true;
      var r = await sb.rpc('set_trip_status', { p_trip: t.trip_id, p_status: step[1], p_wait_seconds: waitSecs(t.trip_id) });
      if (r.error) { btn.disabled = false; return showBill(r.error.message); }
      if (step[1] === 'finished') { curTrip = null; waitDone(t.trip_id, t.price); }
      refresh();
    };
  }

  function showOrders(list) {
    waitTrip(null);
    var p = q('rpanel');
    p.innerHTML = '';
    clearRoute();
    add(p, 'b', list.length ? 'طلبات جديدة' : 'بانتظار الطلبات...');
    if (!me) add(p, 'div', 'فعّل الموقع لتشوف الطلبات القريبة منك بس', 'rcard');
    list.forEach(function (o) {
      var c = add(p, 'div', '', 'rcard');
      add(c, 'div', 'من: ' + (o.pickup_name || '-'));
      add(c, 'div', 'إلى: ' + (o.dest_name || '-'));
      add(c, 'div', 'الأجرة: ' + (o.price == null ? '-' : o.price + ' ل.س'));
      var btn = add(c, 'button', 'قبول الرحلة', 'big');
      btn.onclick = async function () {
        btn.disabled = true;
        var r = await sb.rpc('accept_order', { p_order_id: o.id });
        if (r.error) {
          var m = r.error.message;
          alert(m.indexOf('order_taken') > -1 ? 'الطلب أخده كابتن ثاني' : m.indexOf('driver_busy') > -1 ? 'عندك رحلة شغّالة، خلّصها أول' : m.indexOf('no_car') > -1 ? 'ما في سيارة مسجّلة على حسابك، تواصل مع الإدارة' : m);
          shown = null;
        }
        refresh();
      };
    });
  }

  async function refresh() {
    if (!alive || busy) return;
    busy = true;
    try {
      var r = await sb.rpc('current_ride');
      if (r.error) throw r.error;
      var data = r.data, render = showRide;
      if (data) curTrip = data.trip_id;
      else if (curTrip) { curTrip = null; showBill('الزبون ألغى الرحلة ❌'); }
      if (!data && !online) {
        data = 'offline';
        render = function () {
          waitTrip(null); clearRoute();
          var p = q('rpanel'); p.innerHTML = '';
          add(p, 'b', 'أنت غير متصل');
          add(p, 'div', 'اضغط "غير متصل" فوق لتصير متصل وتستلم طلبات', 'rcard');
        };
      } else if (!data) {
        var o = await sb.from('orders').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(10);
        if (o.error) throw o.error;
        data = me && window.filterOrdersWithin2Km ? filterOrdersWithin2Km(me[0], me[1], o.data) : o.data;
        render = showOrders;
      }
      var sign = JSON.stringify(data);
      if (sign !== shown) { shown = sign; render(data); map.invalidateSize(); }
    } catch (e) {
      shown = null;
      q('rpanel').textContent = 'صار خطأ: ' + (e.message || e);
    } finally {
      busy = false;
    }
  }
  refresh();
  timer = setInterval(function () { refresh(); sendLoc(30000); }, 5000);
};

(function () {
  var id = null, pos = null, anchor = null, still = 0, total = 0, last = Date.now();
  var box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:60px;left:10px;z-index:9999;background:#222;color:#fff;padding:8px 12px;border-radius:10px;display:none';
  document.body.appendChild(box);
  function load(i) { try { return +localStorage.getItem('wait_' + i) || 0; } catch (e) { return 0; } }
  function save() { try { localStorage.setItem('wait_' + id, total); } catch (e) {} }
  function fee(s) { return Math.floor(s / 60) * 20; }
  function awake() { if (id && navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {}); }
  window.waitSecs = function (i) { return Math.floor(i === id ? total : load(i)); };
  window.waitTrip = function (i) {
    if (i === id) return;
    id = i; anchor = null; still = 0; total = i ? load(i) : 0;
    box.style.display = i ? 'block' : 'none';
    awake();
  };
  window.waitDone = function (i, price) {
    var f = fee(waitSecs(i));
    waitTrip(null);
    try { localStorage.removeItem('wait_' + i); } catch (e) {}
    if (price != null) showBill('المبلغ المطلوب: ' + (Number(price) + f) + ' ل.س (منها وقوف ' + f + ')');
  };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awake(); });
  // متابعة موقع وحدة للتطبيق كله (متابعتين بنفس الوقت ممكن الثانية ما يوصلها موقع إذا الكابتن واقف)
  var posListeners = [], lastPos = null;
  window.onCaptainPos = function (f) { posListeners.push(f); if (lastPos) f(lastPos); };
  if (navigator.geolocation) navigator.geolocation.watchPosition(function (p) {
    pos = p.coords; lastPos = p;
    posListeners.forEach(function (f) { try { f(p); } catch (e) {} });
  }, function () {}, { enableHighAccuracy: true });
  setInterval(function () {
    var now = Date.now(), dt = (now - last) / 1000;
    last = now;
    if (!id || !pos) return;
    if (dt > 10) { anchor = null; still = 0; return; }
    var far = !anchor || Math.hypot((pos.latitude - anchor.latitude) * 111320,
      (pos.longitude - anchor.longitude) * 111320 * Math.cos(pos.latitude * Math.PI / 180)) > 25;
    if (far) { anchor = pos; still = 0; }
    else { still += dt; if (still > 60) { total += dt; save(); } }
    box.textContent = '⏱ وقوف محسوب: ' + Math.floor(total / 60) + ':' + ('0' + Math.floor(total % 60)).slice(-2) + ' | +' + fee(total) + ' ل.س';
  }, 1000);
})();

function showBill(text) {
  var bg = document.createElement('div');
  bg.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center';
  var card = document.createElement('div');
  card.style.cssText = 'background:#fff;color:#222;border-radius:16px;padding:24px;width:80%;text-align:center;direction:rtl';
  var p = document.createElement('p');
  p.textContent = text;
  var ok = document.createElement('button');
  ok.textContent = 'تم';
  ok.style.cssText = 'width:100%;padding:12px;border:0;border-radius:10px;background:#BD5F5F;color:#fff;font-size:16px';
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
