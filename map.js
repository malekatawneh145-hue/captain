window.niceMap = async function (map, load) {
  var cdn = 'https://cdn.jsdelivr.net/npm/';
  try {
    await load('link', { rel: 'stylesheet', href: cdn + 'maplibre-gl@5.24.0/dist/maplibre-gl.css' });
    await load('script', { src: cdn + 'maplibre-gl@5.24.0/dist/maplibre-gl.js' });
    await load('script', { src: cdn + '@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js' });
    maplibregl.setRTLTextPlugin(cdn + '@mapbox/mapbox-gl-rtl-text@0.3.0/dist/mapbox-gl-rtl-text.js', true);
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
