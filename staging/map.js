window.niceMap = async function (map, load) {
  try {
    await load('link', { rel: 'stylesheet', href: 'vendor/maplibre-gl.css' });
    await load('script', { src: 'vendor/maplibre-gl.js' });
    await load('script', { src: 'vendor/leaflet-maplibre-gl.js' });
    maplibregl.setRTLTextPlugin(new URL('vendor/mapbox-gl-rtl-text.min.js', location.href).href, null, true);
    var gl = L.maplibreGL({ style: 'https://tiles.openfreemap.org/styles/bright' }).addTo(map).getMaplibreMap();
    map.attributionControl.addAttribution('OpenFreeMap © OpenStreetMap');
    gl.once('styledata', function () {
      gl.getStyle().layers.forEach(function (l) {
        var f = l.layout && l.layout['text-field'];
        if (f && JSON.stringify(f).indexOf('name') > -1)
          gl.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:ar'], ['get', 'name']]);
      });
    });
  } catch (e) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  }
};
