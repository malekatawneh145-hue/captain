// نغمات طلب الرحلة الجديدة: 3 نغمات موّلدة بـ WebAudio، الكابتن يختار من القائمة
// يرنّ بتكرار لحد ما يقبل أو يختفي الطلب، أو حد 30 ثانية
(function () {
  var KEY = 'yl_order_tone';
  var ctx = null, repeater = null, maxTimer = null;
  var scheduledStopBy = 0;

  function unlock() {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {}
  }
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });

  // كل نغمة: مصفوفة طلقات [freq, duration, gap]
  // النغمات موّلدة بشكل مميّز (مش منسوخة من تطبيقات ثانية)
  var TONES = {
    '1': { // دوبل ترفيعي: يشبه الرنّة المنعشة
      name: 'منعش',
      desc: 'نغمتين صاعدة',
      pattern: function (ac, t) {
        return [
          { f: 659, s: t, d: 0.18 }, { f: 988, s: t + 0.22, d: 0.22 },
          { f: 659, s: t + 0.55, d: 0.18 }, { f: 988, s: t + 0.77, d: 0.28 }
        ];
      },
      cycle: 1.2
    },
    '2': { // ثلاث طلقات متتالية
      name: 'رنّة سريعة',
      desc: 'ثلاث طلقات',
      pattern: function (ac, t) {
        return [
          { f: 1200, s: t, d: 0.12 },
          { f: 1200, s: t + 0.18, d: 0.12 },
          { f: 1500, s: t + 0.36, d: 0.22 }
        ];
      },
      cycle: 1.0
    },
    '3': { // هارب هادئ
      name: 'هادي',
      desc: 'نغمة ناعمة',
      pattern: function (ac, t) {
        return [
          { f: 523, s: t, d: 0.3 },
          { f: 659, s: t + 0.32, d: 0.3 },
          { f: 784, s: t + 0.64, d: 0.42 }
        ];
      },
      cycle: 1.5
    }
  };

  window.ylOrderTones = { '1': TONES['1'].name, '2': TONES['2'].name, '3': TONES['3'].name };
  window.ylOrderToneDesc = function (id) { return TONES[id] ? TONES[id].desc : ''; };

  function playOnce(id) {
    if (!ctx) return 0;
    var t = ctx.currentTime, def = TONES[id] || TONES['1'];
    def.pattern(ctx, t).forEach(function (n) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = n.f;
      g.gain.setValueAtTime(0.0001, n.s);
      g.gain.exponentialRampToValueAtTime(0.5, n.s + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, n.s + n.d);
      o.connect(g); g.connect(ctx.destination);
      o.start(n.s); o.stop(n.s + n.d + 0.05);
    });
    return def.cycle;
  }

  function currentId() {
    try { var v = localStorage.getItem(KEY); return (v && TONES[v]) ? v : '1'; } catch (e) { return '1'; }
  }

  window.ylSetOrderTone = function (id) {
    if (!TONES[id]) return;
    try { localStorage.setItem(KEY, id); } catch (e) {}
  };
  window.ylGetOrderTone = currentId;

  // تشغيل سريع للعرض بالقائمة (بدون تكرار)
  window.ylPreviewOrderTone = function (id) {
    unlock();
    playOnce(id);
  };

  // تشغيل بتكرار لحين يوقف (طلب جديد): max=30s
  window.ylPlayOrderTone = function () {
    unlock();
    window.ylStopOrderTone();
    var id = currentId();
    var cycle = playOnce(id);
    if (cycle > 0) {
      repeater = setInterval(function () {
        if (Date.now() >= scheduledStopBy) { window.ylStopOrderTone(); return; }
        playOnce(id);
      }, cycle * 1000);
      scheduledStopBy = Date.now() + 30000;
      maxTimer = setTimeout(window.ylStopOrderTone, 30000);
    }
  };

  window.ylStopOrderTone = function () {
    if (repeater) { clearInterval(repeater); repeater = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
    scheduledStopBy = 0;
  };

  // لمّا الصفحة تروح للخلفية أو تنقطع الاتصال، نسكّت النغمة
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) window.ylStopOrderTone();
  });
  window.addEventListener('offline', function () { window.ylStopOrderTone(); });
})();
