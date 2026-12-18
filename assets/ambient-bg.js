(function () {
  var canvas = document.getElementById('bg-ambient-canvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isElegant = canvas.getAttribute('data-bg-style') === 'elegant';
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var lastTime = 0;
  var pointerX = 0.5;
  var pointerY = 0.5;
  var targetPointerX = 0.5;
  var targetPointerY = 0.5;
  var lastTrailAt = 0;

  var HEART_COLORS = [
    '110, 39, 53',
    '139, 62, 75',
    '194, 96, 112',
    '235, 139, 154',
    '124, 83, 88'
  ];

  var items = [];
  var trails = [];

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeParticle(kind, randomY) {
    var baseY = randomY ? rand(-20, height + 20) : height + rand(12, 80);
    if (kind === 'heart') {
      return {
        kind: 'heart',
        x: rand(0, width),
        y: baseY,
        size: rand(10, 24),
        vy: rand(18, 38),
        swayAmp: rand(12, 34),
        swayFreq: rand(0.5, 1.3),
        phase: rand(0, Math.PI * 2),
        rot: rand(-0.22, 0.22),
        rotSpeed: rand(-0.35, 0.35),
        alpha: rand(0.16, 0.36),
        depth: rand(0.3, 1),
        rgb: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
      };
    }
    if (kind === 'bubble') {
      return {
        kind: 'bubble',
        x: rand(0, width),
        y: baseY,
        size: rand(10, 34),
        vy: rand(12, 26),
        swayAmp: rand(8, 24),
        swayFreq: rand(0.35, 0.9),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.18, 0.38),
        depth: rand(0.25, 0.9)
      };
    }
    return {
      kind: 'sparkle',
      x: rand(0, width),
      y: randomY ? rand(0, height) : rand(height * 0.25, height + 30),
      size: rand(3.5, 8.5),
      vy: rand(6, 16),
      swayAmp: rand(5, 14),
      swayFreq: rand(0.6, 1.5),
      phase: rand(0, Math.PI * 2),
      twinkleSpeed: rand(1.4, 3.0),
      alpha: rand(0.22, 0.55),
      depth: rand(0.4, 1),
      rgb: Math.random() > 0.4 ? '139, 62, 75' : '212, 134, 148'
    };
  }

  function initParticles() {
    items = [];
    var isCompact = width < 640;
    var heartCount = isElegant ? (isCompact ? 10 : 16) : (isCompact ? 14 : 24);
    var bubbleCount = isElegant ? (isCompact ? 8 : 14) : (isCompact ? 10 : 16);
    var sparkleCount = isElegant ? (isCompact ? 22 : 38) : (isCompact ? 14 : 24);
    var i;
    for (i = 0; i < heartCount; i++) items.push(makeParticle('heart', true));
    for (i = 0; i < bubbleCount; i++) items.push(makeParticle('bubble', true));
    for (i = 0; i < sparkleCount; i++) items.push(makeParticle('sparkle', true));
  }

  function drawHeartPath(size) {
    var k = size / 20;
    ctx.beginPath();
    ctx.moveTo(0, 9.35 * k);
    ctx.lineTo(-1.45 * k, 8.03 * k);
    ctx.bezierCurveTo(-6.6 * k, 3.36 * k, -10 * k, 0.28 * k, -10 * k, -3.5 * k);
    ctx.bezierCurveTo(-10 * k, -6.58 * k, -7.58 * k, -9 * k, -4.5 * k, -9 * k);
    ctx.bezierCurveTo(-2.76 * k, -9 * k, -1.09 * k, -8.19 * k, 0, -6.91 * k);
    ctx.bezierCurveTo(1.09 * k, -8.19 * k, 2.76 * k, -9 * k, 4.5 * k, -9 * k);
    ctx.bezierCurveTo(7.58 * k, -9 * k, 10 * k, -6.58 * k, 10 * k, -3.5 * k);
    ctx.bezierCurveTo(10 * k, 0.28 * k, 6.6 * k, 3.36 * k, 1.45 * k, 8.04 * k);
    ctx.closePath();
  }

  function drawSparklePath(r) {
    var inner = r * 0.2;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(inner, -inner, r, 0);
    ctx.quadraticCurveTo(inner, inner, 0, r);
    ctx.quadraticCurveTo(-inner, inner, -r, 0);
    ctx.quadraticCurveTo(-inner, -inner, 0, -r);
    ctx.closePath();
  }

  function drawBubble(x, y, r, alpha) {
    var grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(255, 255, 255, ' + (alpha * 0.75).toFixed(3) + ')');
    grad.addColorStop(0.6, 'rgba(255, 202, 207, ' + (alpha * 0.35).toFixed(3) + ')');
    grad.addColorStop(1, 'rgba(139, 62, 75, ' + (alpha * 0.18).toFixed(3) + ')');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + Math.min(0.65, alpha * 1.4).toFixed(3) + ')';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x - r * 0.34, y - r * 0.34, Math.max(1.5, r * 0.22), Math.PI * 1.05, Math.PI * 1.55);
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, ' + Math.min(0.8, alpha * 1.6).toFixed(3) + ')';
    ctx.stroke();
  }

  function edgeFade(y) {
    var topFade = Math.max(0, Math.min(1, y / 110));
    var bottomFade = Math.max(0, Math.min(1, (height - y + 40) / 110));
    return topFade * bottomFade;
  }

  var cineOverlay = document.getElementById('cine-overlay');
  var introOverlayEl = document.getElementById('intro-overlay');

  function renderFrame(now) {
    var introVisible = introOverlayEl && !introOverlayEl.classList.contains('hidden');
    if (document.hidden || introVisible || (cineOverlay && cineOverlay.classList.contains('is-open'))) {
      lastTime = 0;
      if (!reducedMotion) rafId = window.requestAnimationFrame(renderFrame);
      return;
    }
    if (!lastTime) lastTime = now;
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    var t = now / 1000;

    pointerX += (targetPointerX - pointerX) * Math.min(1, 3.2 * dt);
    pointerY += (targetPointerY - pointerY) * Math.min(1, 3.2 * dt);
    var pxOffset = (pointerX - 0.5) * 28;
    var pyOffset = (pointerY - 0.5) * 18;

    ctx.clearRect(0, 0, width, height);

    for (var i = 0; i < items.length; i++) {
      var p = items[i];
      if (!reducedMotion) {
        p.y -= p.vy * dt;
        if (p.y < -60) {
          items[i] = makeParticle(p.kind, false);
          continue;
        }
      }

      var swayX = Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      var drawX = p.x + swayX + pxOffset * p.depth;
      var drawY = p.y + pyOffset * p.depth;
      var fade = edgeFade(drawY);

      if (p.kind === 'heart') {
        var a = p.alpha * fade;
        if (a <= 0.005) continue;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(p.rot + Math.sin(t * p.rotSpeed + p.phase) * 0.18);
        drawHeartPath(p.size);
        ctx.fillStyle = 'rgba(' + p.rgb + ', ' + a.toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 'bubble') {
        var ba = p.alpha * fade;
        if (ba <= 0.005) continue;
        drawBubble(drawX, drawY, p.size, ba);
      } else {
        var twinkle = 0.45 + 0.55 * Math.sin(t * p.twinkleSpeed + p.phase);
        var sa = p.alpha * twinkle * fade;
        if (sa <= 0.005) continue;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(t * 0.4 + p.phase);
        drawSparklePath(p.size);
        ctx.fillStyle = 'rgba(' + p.rgb + ', ' + sa.toFixed(3) + ')';
        ctx.fill();
        ctx.restore();
      }
    }

    for (var j = trails.length - 1; j >= 0; j--) {
      var tr = trails[j];
      tr.life -= dt;
      if (tr.life <= 0) {
        trails.splice(j, 1);
        continue;
      }
      tr.x += (tr.vx || 0) * dt + Math.sin(t * 2 + tr.phase) * 8 * dt;
      tr.y -= tr.vy * dt;
      var ta = (tr.life / tr.maxLife) * (tr.maxAlpha || 0.32);
      ctx.save();
      ctx.translate(tr.x, tr.y);
      ctx.rotate(tr.rot);
      if (tr.shape === 'sparkle') {
        drawSparklePath(tr.size);
      } else {
        drawHeartPath(tr.size);
      }
      ctx.fillStyle = 'rgba(' + tr.rgb + ', ' + ta.toFixed(3) + ')';
      ctx.fill();
      ctx.restore();
    }

    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener('resize', function () {
    resize();
    if (reducedMotion) renderFrame(performance.now());
  });

  window.addEventListener('pointermove', function (ev) {
    if (!width || !height) return;
    targetPointerX = ev.clientX / width;
    targetPointerY = ev.clientY / height;
    if (reducedMotion) return;
    var now = performance.now();
    if (now - lastTrailAt > 160 && trails.length < 18) {
      lastTrailAt = now;
      trails.push({
        x: ev.clientX + rand(-8, 8),
        y: ev.clientY + rand(-8, 8),
        size: rand(7, 13),
        vy: rand(20, 36),
        rot: rand(-0.3, 0.3),
        phase: rand(0, Math.PI * 2),
        life: 1.5,
        maxLife: 1.5,
        rgb: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
      });
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (reducedMotion) return;
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (!rafId) {
      lastTime = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    }
  });

  window.spawnAmbientBurst = function (cx, cy, count) {
    if (reducedMotion || !width || !height) return;
    var total = Math.min(32, count || 18);
    var originX = typeof cx === 'number' ? cx : width / 2;
    var originY = typeof cy === 'number' ? cy : height / 2;
    for (var i = 0; i < total; i++) {
      var angle = (Math.PI * 2 * i) / total + rand(-0.2, 0.2);
      var speed = rand(28, 86);
      var isSparkle = i % 3 === 0;
      trails.push({
        shape: isSparkle ? 'sparkle' : 'heart',
        x: originX + rand(-10, 10),
        y: originY + rand(-10, 10),
        size: isSparkle ? rand(5, 10) : rand(10, 18),
        vx: Math.cos(angle) * speed,
        vy: rand(24, 64) - Math.sin(angle) * (speed * 0.45),
        rot: rand(-0.35, 0.35),
        phase: rand(0, Math.PI * 2),
        life: rand(1.4, 2.3),
        maxLife: 2.3,
        maxAlpha: isSparkle ? 0.65 : 0.46,
        rgb: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)]
      });
    }
  };

  resize();
  initParticles();
  if (reducedMotion) {
    renderFrame(performance.now());
  } else {
    rafId = window.requestAnimationFrame(renderFrame);
  }
})();
