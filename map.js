window.niceMap = async function (map, load) {
  var KEY = 'AIzaSyD7Y2tlvNzdbibCmn3_BfNNXuns6OdrRag';
  try {
    await load('script', { src: 'https://unpkg.com/leaflet.gridlayer.googlemutant@0.14.1/dist/Leaflet.GoogleMutant.js' });
    await new Promise(function (ok, fail) {
      window.__gmInit = ok;
      var s = document.createElement('script');
      s.src = 'https://maps.googleapis.com/maps/api/js?key=' + KEY + '&language=ar&callback=__gmInit';
      s.onerror = fail;
      document.head.appendChild(s);
    });
    L.gridLayer.googleMutant({ type: 'roadmap' }).addTo(map);
  } catch (e) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  }
};
