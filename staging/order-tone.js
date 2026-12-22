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

  // كل نغمة: مصفوفة طلقات [freq, start, duration, peak]
  // النغمات موّلدة بشكل مميّز (مش منسوخة من تطبيقات ثانية)
  // peak عالي لأن الكابتن بالشارع
  var TONES = {
    '1': {
      name: 'منعش',
      desc: 'نغمتين صاعدة',
      pattern: function (ac, t) {
        return [
          { f: 659, s: t, d: 0.18, p: 0.85 }, { f: 988, s: t + 0.22, d: 0.22, p: 0.90 },
          { f: 659, s: t + 0.55, d: 0.18, p: 0.85 }, { f: 988, s: t + 0.77, d: 0.28, p: 0.95 }
        ];
      },
      cycle: 1.2
    },
    '2': {
      name: 'رنّة سريعة',
      desc: 'ثلاث طلقات',
      pattern: function (ac, t) {
        return [
          { f: 1200, s: t, d: 0.12, p: 0.85 },
          { f: 1200, s: t + 0.18, d: 0.12, p: 0.85 },
          { f: 1500, s: t + 0.36, d: 0.22, p: 0.95 }
        ];
      },
      cycle: 1.0
    },
    '3': {
      name: 'هادي',
      desc: 'نغمة ناعمة',
      pattern: function (ac, t) {
        return [
          { f: 523, s: t, d: 0.3, p: 0.72 },
          { f: 659, s: t + 0.32, d: 0.3, p: 0.80 },
          { f: 784, s: t + 0.64, d: 0.42, p: 0.88 }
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
      g.gain.exponentialRampToValueAtTime(n.p || 0.85, n.s + 0.015);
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
  var _ringOrderId = null;
  window.ylPlayOrderTone = function (orderId) {
    unlock();
    window.ylStopOrderTone();
    _ringOrderId = orderId || null;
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
    showMuteButton();
  };
  window.ylRingingOrderId = function () { return _ringOrderId; };

  window.ylStopOrderTone = function () {
    if (repeater) { clearInterval(repeater); repeater = null; }
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
    scheduledStopBy = 0;
    _ringOrderId = null;
    hideMuteButton();
  };

  // زر "سكّت الرنة" يطلع وقت الرنة
  function showMuteButton() {
    if (document.getElementById('ylMute')) return;
    var b = document.createElement('button');
    b.id = 'ylMute';
    b.type = 'button';
    b.textContent = '🔕 سكّت الرنة';
    b.style.cssText = 'position:fixed;left:12px;top:calc(12px + env(safe-area-inset-top));z-index:100000;background:#1A2B21;color:#fff;border:0;border-radius:999px;padding:10px 18px;font:800 14px Cairo,sans-serif;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.25)';
    b.onclick = function () { window.ylStopOrderTone(); };
    document.body.appendChild(b);
  }
  function hideMuteButton() {
    var b = document.getElementById('ylMute'); if (b) b.remove();
  }

  // لمّا الصفحة تروح للخلفية أو تنقطع الاتصال، نسكّت النغمة
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) window.ylStopOrderTone();
  });
  window.addEventListener('offline', function () { window.ylStopOrderTone(); });

  // صفحة معاينة للمالك (staging فقط): /staging/?ring=1
  // الفحص محكم: المسار (pathname) لازم يحتوي /staging/ بصيغة سلاش-staging-سلاش
  // ما بيشتغل على hash أو query بس — فحص path حقيقي
  function isStagingPath() {
    var p = location.pathname;
    return p.indexOf('/staging/') !== -1;
  }
  (function () {
    if (!isStagingPath()) return;
    if (!/[?&]ring=1(?:&|$)/.test(location.search)) return;
    document.addEventListener('DOMContentLoaded', function () { renderRingPreview(); });
    if (document.readyState !== 'loading') renderRingPreview();
  })();

  function renderRingPreview() {
    var ov = document.createElement('div');
    ov.id = 'ylRingPrev';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0b0f0d;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-family:Cairo,sans-serif;direction:rtl;padding:20px';
    var title = document.createElement('h2');
    title.textContent = '🧪 معاينة نغمة الطلب';
    title.style.cssText = 'margin:0;font:800 20px Cairo,sans-serif';
    ov.appendChild(title);
    var subtitle = document.createElement('p');
    subtitle.textContent = 'كبس على نغمة لتسمعها تمثيل كامل (تكرار 5 ثواني أو كبس "سكّت")';
    subtitle.style.cssText = 'margin:0;color:#aaa;font:600 14px Cairo,sans-serif;text-align:center;max-width:320px';
    ov.appendChild(subtitle);
    ['1', '2', '3'].forEach(function (id) {
      var def = TONES[id];
      var b = document.createElement('button');
      b.textContent = '▶ ' + def.name + ' — ' + def.desc;
      b.style.cssText = 'background:#12A150;color:#fff;border:0;border-radius:14px;padding:14px 22px;font:800 16px Cairo,sans-serif;cursor:pointer;min-width:260px';
      b.onclick = function () {
        window.ylSetOrderTone(id);
        window.ylPlayOrderTone('PREVIEW');
        setTimeout(function () { window.ylStopOrderTone(); }, 5000);
      };
      ov.appendChild(b);
    });
    document.body.appendChild(ov);
  }
})();
