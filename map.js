window.niceMap = async function (map, load) {
  map.attributionControl.setPrefix(false);
  if (!document.getElementById('attrCss')) { var st = document.createElement('style'); st.id = 'attrCss'; st.textContent = '.leaflet-control-attribution{background:none!important;box-shadow:none!important;font:9px/1.2 sans-serif!important;color:rgba(0,0,0,.4)!important;padding:0 4px!important}.leaflet-control-attribution a{color:inherit!important;text-decoration:none!important}'; document.head.appendChild(st); }
  var gl = false;
  try { var c = document.createElement('canvas'); gl = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) {}
  try {
    if (!gl) throw new Error('no webgl'); // موبايل قديم: خريطة صور عادية
    await load('link', { rel: 'stylesheet', href: 'vendor/maplibre-gl.css' });
    await load('script', { src: 'vendor/maplibre-gl.js' });
    await load('script', { src: 'vendor/leaflet-maplibre-gl.js' });
    maplibregl.setRTLTextPlugin(new URL('vendor/mapbox-gl-rtl-text.min.js', location.href).href, null, true);
    var gl = L.maplibreGL({ style: 'https://tiles.openfreemap.org/styles/bright', attribution: '© OpenStreetMap' }).addTo(map).getMaplibreMap();
    if (window.calmMap) calmMap(gl);
  } catch (e) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  }
};
