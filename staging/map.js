// خريطة الكابتن: MapLibre (بتلفّ بالإصبعين والأسماء بتضل عدلة). موبايل قديم بلا WebGL: خريطة صور عادية (Leaflet) بلا لفّ.
// بترجع فوراً وبتشتغل قبل ما الخريطة تخلص تحميل: آخر مكان والعلامات والخط بينحفظوا وبينرسموا لما تجهز، فالطلبات ما بتستنى الخريطة.
window.capMap = function (box, load) {
  var impl = null, view = null, items = [], rot = [];
  var api = {
    canRotate: false,
    setView: function (ll, z) { view = ['at', ll, z]; if (impl) impl.at(ll, z); },
    fit: function (pts) { view = ['fit', pts]; if (impl) impl.fit(pts); },
    // علامة بعنصر HTML. ax/ay: نقطة العنصر اللي بتقعد عالمكان
    mark: function (ll, html, w, h, ax, ay) {
      var el = document.createElement('div'); el.style.cssText = 'width:' + w + 'px;height:' + h + 'px'; el.innerHTML = html;
      return put({ t: 'mark', ll: ll, el: el, w: w, h: h, ax: ax, ay: ay, setLatLng: function (n) { this.ll = n; if (this.on) this.on.move(n); } });
    },
    line: function (pts) { return put({ t: 'line', pts: pts }); },
    // دواير: [lat, lng, نصف القطر بالمتر, الشفافية]
    circles: function (list) { return put({ t: 'circles', list: list }); },
    remove: function (x) { if (!x) return; items = items.filter(function (i) { return i !== x; }); if (x.on) x.on.off(); x.on = null; },
    resize: function () { if (impl) impl.resize(); },
    bearing: function () { return impl && impl.bearing ? impl.bearing() : 0; },
    // o: {bearing, center} بحركة ناعمة
    ease: function (o) { if (impl && impl.ease) impl.ease(o); },
    onRotate: function (f) { rot.push(f); }
  };
  function put(x) { items.push(x); if (impl) x.on = impl[x.t](x); return x; }
  function use(i) {
    impl = i;
    if (view) i[view[0]](view[1], view[2], true);
    items.forEach(function (x) { x.on = i[x.t](x); });
  }
  function drop() { items.forEach(function (x) { if (x.on) x.on.off(); x.on = null; }); impl = null; api.canRotate = false; }
  function P(ll) { return [ll[1], ll[0]]; }

  function gl() {
    var M = window.maplibregl;
    if (M.getRTLTextPluginStatus() === 'unavailable') M.setRTLTextPlugin(new URL('vendor/mapbox-gl-rtl-text.min.js', location.href).href, true);
    var m = new M.Map({ container: box, style: 'https://tiles.openfreemap.org/styles/bright', center: [38.9, 34.8], zoom: 5.2, attributionControl: false, pitchWithRotate: false, maxPitch: 0, dragRotate: true, fadeDuration: 150 });
    m.touchPitch.disable(); m.keyboard.disableRotation();
    if (window.calmMap) m.once('styledata', function () { calmMap(m); });
    var ready = false, wait = [], n = 0;
    m.once('style.load', function () { ready = true; wait.splice(0).forEach(function (f) { f(); }); });
    function layer(data, type, paint) {
      var id = 'yl' + (++n), dead = false;
      function go() { if (dead) return; m.addSource(id, { type: 'geojson', data: data }); m.addLayer({ id: id, type: type, source: id, paint: paint, layout: type === 'line' ? { 'line-cap': 'round', 'line-join': 'round' } : {} }); }
      if (ready) go(); else wait.push(go);
      return { off: function () { dead = true; if (m.getLayer(id)) { m.removeLayer(id); m.removeSource(id); } } };
    }
    m.on('rotate', function (e) { rot.forEach(function (f) { f(!!e.originalEvent); }); });
    m.on('dragstart', function () { rot.forEach(function (f) { f(true); }); });
    // قرصة بإصبعين: originalEvent موجود = المستخدم عمل التكبير، نفس معاملة السحب
    m.on('zoomstart', function (e) { if (e && e.originalEvent) rot.forEach(function (f) { f(true); }); });
    api.canRotate = true;
    use({
      at: function (ll, z) { m.jumpTo({ center: P(ll), zoom: z - 1 }); },
      fit: function (pts) {
        var b = new M.LngLatBounds(); pts.forEach(function (p) { b.extend(P(p)); });
        m.fitBounds(b, { padding: { top: 64, bottom: 44, left: 34, right: 34 }, maxZoom: 16, bearing: m.getBearing(), duration: 500 });
      },
      mark: function (x) {
        var k = new M.Marker({ element: x.el, anchor: 'top-left', offset: [-x.ax, -x.ay] }).setLngLat(P(x.ll)).addTo(m);
        return { move: function (ll) { k.setLngLat(P(ll)); }, off: function () { k.remove(); } };
      },
      line: function (x) { return layer({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: x.pts.map(P) } }, 'line', { 'line-color': '#12A150', 'line-width': 5 }); },
      circles: function (x) {
        return layer({ type: 'FeatureCollection', features: x.list.map(function (c) {
          var r = [], k = Math.PI / 180; for (var i = 0; i <= 32; i++) { var a = i / 16 * Math.PI; r.push([c[1] + c[2] * Math.cos(a) / (111320 * Math.cos(c[0] * k)), c[0] + c[2] * Math.sin(a) / 111320]); }
          return { type: 'Feature', properties: { o: c[3] }, geometry: { type: 'Polygon', coordinates: [r] } };
        }) }, 'fill', { 'fill-color': '#12A150', 'fill-opacity': ['get', 'o'] });
      },
      resize: function () { m.resize(); }, bearing: function () { return m.getBearing(); },
      ease: function (o) { var q = { duration: 300 }; if (o.bearing != null) q.bearing = o.bearing; if (o.center) q.center = P(o.center); if (o.zoom != null) q.zoom = o.zoom - 1; m.easeTo(q); }
    });
    // خريطة الشوارع ما إجت (سيرفرها واقف): منرجع للعادية بدل شاشة فاضية
    setTimeout(function () { if (!ready && navigator.onLine) { drop(); m.remove(); flat().catch(function () {}); } }, 20000);
  }
  async function flat() {
    await capLeaflet(load);
    var m = L.map(box, { zoomControl: false, attributionControl: false }).setView([34.8, 38.9], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(m);
    function l(x) { x.addTo(m); return { off: function () { m.removeLayer(x); } }; }
    // دعم ease + كشف السحب للـLeaflet (موبايل قديم بلا WebGL)
    m.on('dragstart', function () { rot.forEach(function (f) { f(true); }); });
    m.on('zoomstart', function (e) { if (e && e.sourceTarget === m && m._hasUserGesture) rot.forEach(function (f) { f(true); }); });
    m._hasUserGesture = false;
    m.getContainer().addEventListener('touchstart', function () { m._hasUserGesture = true; setTimeout(function () { m._hasUserGesture = false; }, 1000); });
    use({
      at: function (ll, z) { m.setView(ll, z); },
      fit: function (pts) { m.fitBounds(pts, { paddingTopLeft: [34, 64], paddingBottomRight: [34, 44], maxZoom: 17 }); },
      mark: function (x) { var k = L.marker(x.ll, { keyboard: false, icon: L.divIcon({ className: '', html: x.el, iconSize: [x.w, x.h], iconAnchor: [x.ax, x.ay] }) }), o = l(k); o.move = function (ll) { k.setLatLng(ll); }; return o; },
      line: function (x) { return l(L.polyline(x.pts, { color: '#12A150', weight: 5 })); },
      circles: function (x) { return l(L.layerGroup(x.list.map(function (c) { return L.circle([c[0], c[1]], { radius: c[2], stroke: false, fillColor: '#12A150', fillOpacity: c[3], interactive: false }); }))); },
      resize: function () { m.invalidateSize(); },
      bearing: function () { return 0; },
      ease: function (o) {
        // Leaflet: panTo + setZoom. duration مش مدعومة بكل الإصدارات القديمة فنستعمل flyTo لو متوفرة
        if (o.zoom != null && o.center && m.flyTo) m.flyTo(o.center, o.zoom, { duration: 0.3 });
        else if (o.center && o.zoom != null) m.setView(o.center, o.zoom);
        else if (o.center) m.panTo(o.center);
      }
    });
  }
  (async function () {
    try {
      var c = document.createElement('canvas');
      if (!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))) throw new Error('no webgl');
      await Promise.all([load('link', { rel: 'stylesheet', href: 'vendor/maplibre-gl.css' }), load('script', { src: 'vendor/maplibre-gl.js' })]);
      gl();
    } catch (e) { drop(); box.innerHTML = ''; await flat(); }
  })().catch(function () {});
  return api;
};
// Leaflet: للخريطة العادية ولنطاق الاستقبال (radius.js) وطريق الرحلات السابقة (routemap.js)
window.capLeaflet = function (load) {
  if (window.L) return Promise.resolve();
  return capLeaflet.p || (capLeaflet.p = Promise.all([load('link', { rel: 'stylesheet', href: 'vendor/leaflet.css' }), load('script', { src: 'vendor/leaflet.js' }).then(function () { return load('script', { src: 'vendor/leaflet-maplibre-gl.js' }).catch(function () {}); })]).catch(function (e) { capLeaflet.p = null; throw e; }));
};
