/* Langit Malam & Bintang Harapan — Spotify Now Playing Edition
   Menggunakan audio assets/lagu-spesial.mp3 (42.8 detik). */
(function () {
  'use strict';

  var wrap = document.getElementById('starry-wrap');
  var canvas = document.getElementById('starry-canvas');
  var audio = document.getElementById('starry-audio');
  if (!wrap || !canvas || !audio) return;

  var ctx = canvas.getContext('2d');
  var playBtn = document.getElementById('starry-play-btn');
  var playIcon = document.getElementById('starry-play-icon');
  var prevBtn = document.getElementById('starry-prev-btn');
  var nextBtn = document.getElementById('starry-next-btn');
  var loopBtn = document.getElementById('starry-loop-btn');
  var shootBtn = document.getElementById('starry-shoot-btn');
  var likeBtn = document.getElementById('starry-like-btn');
  var muteBtn = document.getElementById('starry-mute-btn');
  var seekbar = document.getElementById('starry-seekbar');
  var progressFill = document.getElementById('starry-progress-fill');
  var timeCurEl = document.getElementById('starry-time-cur');
  var timeTotEl = document.getElementById('starry-time-tot');
  var countEl = document.getElementById('starry-count');
  var wishTitle = document.getElementById('starry-wish-title');
  var wishText = document.getElementById('starry-wish-text');
  var wishTag = document.getElementById('starry-wish-tag');
  var eqEl = document.getElementById('starry-eq');
  var coverWrap = document.getElementById('starry-cover-wrap');
  var wishChipsWrap = document.getElementById('starry-wish-chips');
  var bgAudio = document.getElementById('cine-audio');

  var DURATION = 42.8;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 7 Bintang Harapan (koordinat relatif 0..1)
  var WISH_STARS = [
    {
      x: 0.14, y: 0.34, label: 'Bintang 01',
      title: 'Selalu tenang harimu',
      text: 'Semoga setiap pagi yang kamu mulai selalu terasa ringan, tenang, dan penuh alasan kecil untuk tersenyum.'
    },
    {
      x: 0.27, y: 0.20, label: 'Bintang 02',
      title: 'Tawa yang tak pernah pudar',
      text: 'Semoga tawa kecilmu yang selalu menghangatkan suasana tidak pernah hilang oleh lelahnya hari.'
    },
    {
      x: 0.42, y: 0.36, label: 'Bintang 03',
      title: 'Dikelilingi hal-hal baik',
      text: 'Semoga langkahmu selalu dipertemukan dengan orang-orang yang tulus dan menjaga hatimu dengan baik.'
    },
    {
      x: 0.56, y: 0.18, label: 'Bintang 04',
      title: 'Mimpi yang pelan-pelan nyata',
      text: 'Semoga semua hal yang sedang kamu perjuangkan diam-diam, satu per satu datang menghampirimu tepat waktu.'
    },
    {
      x: 0.70, y: 0.33, label: 'Bintang 05',
      title: 'Ruang untuk bercerita',
      text: 'Kapan pun harimu terasa panjang, semoga kamu selalu tahu ada tempat yang siap mendengarkan tanpa menghakimi.'
    },
    {
      x: 0.84, y: 0.22, label: 'Bintang 06',
      title: 'Tetap jadi dirimu sendiri',
      text: 'Kamu tidak perlu jadi siapa-siapa lagi; caramu hadir apa adanya sudah lebih dari cukup untuk membuat hari terasa utuh.'
    },
    {
      x: 0.50, y: 0.53, label: 'Bintang 07',
      title: 'Untuk Princes Tytha',
      text: 'Terima kasih sudah hadir di cerita sederhana ini. Semoga langit malam ini selalu mengingatkanmu betapa berharganya dirimu.'
    }
  ];

  var CONSTELLATION_LINKS = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [4, 6]
  ];

  var width = 600;
  var height = 400;
  var dpr = 1;
  var bgStars = [];
  var shootingStars = [];
  var ripples = [];
  var openedSet = {};
  var activeStarIdx = -1;
  var isPlaying = false;
  var isLoop = false;
  var isLiked = false;
  var bgWasPlaying = false;
  var lastAutoShoot = 0;
  var chipBtns = [];

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function resize() {
    var rect = wrap.getBoundingClientRect();
    width = Math.max(260, Math.floor(rect.width));
    height = Math.max(300, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initBgStars();
  }

  function initBgStars() {
    var count = width < 520 ? 65 : 110;
    bgStars = [];
    for (var i = 0; i < count; i++) {
      bgStars.push({
        x: Math.random() * width,
        y: Math.random() * (height * 0.82),
        r: Math.random() * 1.45 + 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.8,
        tint: Math.random() > 0.72 ? '#FFB2BB' : '#FFF4F6'
      });
    }
  }

  function spawnShootingStar(fromX, fromY) {
    var sx = typeof fromX === 'number' ? fromX : (width * (0.15 + Math.random() * 0.75));
    var sy = typeof fromY === 'number' ? fromY : (height * (0.04 + Math.random() * 0.28));
    var angle = Math.PI * (0.68 + Math.random() * 0.14);
    var speed = 5.5 + Math.random() * 3.8;
    shootingStars.push({
      x: sx, y: sy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 55 + Math.random() * 55,
      life: 1.0,
      decay: 0.015 + Math.random() * 0.01
    });
  }

  function spawnRipple(x, y, color) {
    ripples.push({ x: x, y: y, r: 6, maxR: 54, alpha: 0.85, color: color || '#FFB2BB' });
  }

  function buildWishChips() {
    if (!wishChipsWrap) return;
    wishChipsWrap.innerHTML = '';
    chipBtns = WISH_STARS.map(function (s, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-wish-chip font-mono';
      b.textContent = '✦ 0' + (idx + 1);
      b.setAttribute('aria-label', 'Buka ' + s.label);
      b.addEventListener('click', function () { showWish(idx); });
      wishChipsWrap.appendChild(b);
      return b;
    });
  }

  function updateCountUI() {
    var total = WISH_STARS.length;
    var opened = Object.keys(openedSet).length;
    if (countEl) countEl.textContent = opened + ' / ' + total + ' bintang';
    chipBtns.forEach(function (b, i) {
      b.classList.toggle('is-active', i === activeStarIdx);
      b.classList.toggle('is-opened', !!openedSet[i]);
    });
  }

  function showWish(idx) {
    var s = WISH_STARS[idx];
    if (!s) return;
    activeStarIdx = idx;
    var wasNew = !openedSet[idx];
    openedSet[idx] = true;
    updateCountUI();

    var sx = s.x * width;
    var sy = s.y * height;
    spawnRipple(sx, sy, '#FFD6DC');
    if (wasNew) spawnShootingStar();

    if (wishTag) wishTag.textContent = s.label + ' • Harapan untukmu';
    if (wishTitle) wishTitle.textContent = s.title;
    if (wishText) wishText.textContent = s.text;

    if (wasNew && Object.keys(openedSet).length === WISH_STARS.length) {
      for (var k = 0; k < 4; k++) {
        setTimeout(function () { spawnShootingStar(); }, k * 240);
      }
    }
  }

  function updatePlayUI() {
    if (playIcon) playIcon.textContent = isPlaying ? 'pause' : 'play_arrow';
    if (playBtn) playBtn.setAttribute('aria-label', isPlaying ? 'Jeda lagu' : 'Putar lagu');
    if (eqEl) eqEl.classList.toggle('is-playing', isPlaying);
    if (coverWrap) coverWrap.classList.toggle('is-playing', isPlaying);
  }

  function toggleAudio() {
    if (isPlaying) {
      isPlaying = false;
      audio.pause();
      updatePlayUI();
      return;
    }

    if (audio.currentTime >= DURATION - 0.5) {
      try { audio.currentTime = 0; } catch (e) {}
    }

    if (bgAudio && !bgAudio.paused && !bgAudio.ended) {
      bgWasPlaying = true;
      bgAudio.pause();
    }

    isPlaying = true;
    updatePlayUI();
    spawnShootingStar();
    var pr = audio.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        isPlaying = false;
        updatePlayUI();
      });
    }
  }

  audio.addEventListener('ended', function () {
    if (isLoop) {
      try { audio.currentTime = 0; } catch (e) {}
      audio.play().catch(function () {});
      spawnShootingStar();
      return;
    }
    isPlaying = false;
    try { audio.currentTime = 0; } catch (e) {}
    if (progressFill) progressFill.style.width = '100%';
    if (timeCurEl) timeCurEl.textContent = fmtTime(DURATION);
    updatePlayUI();
    for (var k = 0; k < 5; k++) {
      setTimeout(function () { spawnShootingStar(); }, k * 220);
    }
    if (typeof window.spawnFlowerShower === 'function') window.spawnFlowerShower();
    if (bgAudio && bgWasPlaying) {
      var pr = bgAudio.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    bgWasPlaying = false;
  });

  // Klik / geser seekbar ala Spotify
  if (seekbar) {
    seekbar.addEventListener('click', function (e) {
      var rect = seekbar.getBoundingClientRect();
      var ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      var target = ratio * (audio.duration || DURATION);
      try { audio.currentTime = target; } catch (err) {}
      if (progressFill) progressFill.style.width = (ratio * 100) + '%';
      if (timeCurEl) timeCurEl.textContent = fmtTime(target);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      var prevIdx = activeStarIdx <= 0 ? WISH_STARS.length - 1 : activeStarIdx - 1;
      showWish(prevIdx);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      var nextIdx = (activeStarIdx + 1) % WISH_STARS.length;
      showWish(nextIdx);
    });
  }

  if (loopBtn) {
    loopBtn.addEventListener('click', function () {
      isLoop = !isLoop;
      loopBtn.classList.toggle('is-active', isLoop);
      loopBtn.setAttribute('aria-pressed', isLoop ? 'true' : 'false');
    });
  }

  if (likeBtn) {
    likeBtn.addEventListener('click', function () {
      isLiked = !isLiked;
      likeBtn.classList.toggle('is-liked', isLiked);
      likeBtn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');
      if (isLiked) spawnShootingStar();
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', function () {
      audio.muted = !audio.muted;
      var ic = muteBtn.querySelector('.material-symbols-outlined');
      if (ic) ic.textContent = audio.muted ? 'volume_off' : 'volume_up';
      muteBtn.setAttribute('aria-label', audio.muted ? 'Nyalakan suara' : 'Bisukan suara');
    });
  }

  function handlePointer(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    var px = clientX - rect.left;
    var py = clientY - rect.top;

    var hitRadius = width < 520 ? 34 : 30;
    var bestIdx = -1;
    var bestDist = hitRadius;
    for (var i = 0; i < WISH_STARS.length; i++) {
      var sx = WISH_STARS[i].x * width;
      var sy = WISH_STARS[i].y * height;
      var d = Math.hypot(px - sx, py - sy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0) {
      showWish(bestIdx);
    } else {
      spawnRipple(px, py, 'rgba(255, 224, 230, 0.55)');
      spawnShootingStar(px, py);
    }
  }

  canvas.addEventListener('click', function (e) {
    handlePointer(e.clientX, e.clientY);
  });

  canvas.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    var px = e.clientX - rect.left;
    var py = e.clientY - rect.top;
    var overStar = false;
    for (var i = 0; i < WISH_STARS.length; i++) {
      var d = Math.hypot(px - WISH_STARS[i].x * width, py - WISH_STARS[i].y * height);
      if (d < 28) { overStar = true; break; }
    }
    canvas.style.cursor = overStar ? 'pointer' : 'crosshair';
  });

  if (playBtn) playBtn.addEventListener('click', toggleAudio);
  if (shootBtn) shootBtn.addEventListener('click', function () {
    spawnShootingStar();
    setTimeout(function () { spawnShootingStar(); }, 220);
  });

  function drawStarShape(x, y, spikes, outerR, innerR) {
    var rot = (Math.PI / 2) * 3;
    var step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(x, y - outerR);
    for (var i = 0; i < spikes; i++) {
      ctx.lineTo(x + Math.cos(rot) * outerR, y + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(x + Math.cos(rot) * innerR, y + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.lineTo(x, y - outerR);
    ctx.closePath();
    ctx.fill();
  }

  function render(nowMs) {
    var tSec = nowMs / 1000;

    if (isPlaying) {
      var dur = (audio.duration && isFinite(audio.duration)) ? audio.duration : DURATION;
      var at = audio.currentTime || 0;
      var pct = Math.min(100, Math.max(0, (at / dur) * 100));
      if (progressFill) progressFill.style.width = pct + '%';
      if (timeCurEl) timeCurEl.textContent = fmtTime(at);
      if (timeTotEl) timeTotEl.textContent = fmtTime(dur);

      if (!reduceMotion && nowMs - lastAutoShoot > 2400) {
        lastAutoShoot = nowMs;
        spawnShootingStar();
      }
    } else if (!reduceMotion && nowMs - lastAutoShoot > 6500) {
      lastAutoShoot = nowMs;
      spawnShootingStar();
    }

    ctx.clearRect(0, 0, width, height);

    var pulse = isPlaying ? (0.15 + Math.sin(tSec * 2.4) * 0.05) : 0.11;
    var neb1 = ctx.createRadialGradient(width * 0.25, height * 0.28, 10, width * 0.25, height * 0.28, width * 0.45);
    neb1.addColorStop(0, 'rgba(255, 148, 168, ' + pulse.toFixed(3) + ')');
    neb1.addColorStop(1, 'rgba(255, 148, 168, 0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, width, height);

    var neb2 = ctx.createRadialGradient(width * 0.78, height * 0.35, 10, width * 0.78, height * 0.35, width * 0.42);
    neb2.addColorStop(0, 'rgba(186, 130, 210, ' + (pulse * 0.85).toFixed(3) + ')');
    neb2.addColorStop(1, 'rgba(186, 130, 210, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, width, height);

    for (var i = 0; i < bgStars.length; i++) {
      var b = bgStars[i];
      var alpha = reduceMotion ? 0.55 : (0.28 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * b.speed + b.phase)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = b.tint;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.lineWidth = 1;
    for (var l = 0; l < CONSTELLATION_LINKS.length; l++) {
      var a = WISH_STARS[CONSTELLATION_LINKS[l][0]];
      var c = WISH_STARS[CONSTELLATION_LINKS[l][1]];
      var bothOpened = openedSet[CONSTELLATION_LINKS[l][0]] && openedSet[CONSTELLATION_LINKS[l][1]];
      ctx.strokeStyle = bothOpened ? 'rgba(255, 198, 206, 0.55)' : 'rgba(255, 224, 230, 0.18)';
      ctx.setLineDash(bothOpened ? [] : [4, 5]);
      ctx.beginPath();
      ctx.moveTo(a.x * width, a.y * height);
      ctx.lineTo(c.x * width, c.y * height);
      ctx.stroke();
    }
    ctx.restore();

    for (var s = shootingStars.length - 1; s >= 0; s--) {
      var st = shootingStars[s];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= st.decay;
      if (st.life <= 0) {
        shootingStars.splice(s, 1);
        continue;
      }
      var mag = Math.hypot(st.vx, st.vy) || 1;
      var tx = st.x - (st.vx / mag) * st.len;
      var ty = st.y - (st.vy / mag) * st.len;
      var grad = ctx.createLinearGradient(st.x, st.y, tx, ty);
      grad.addColorStop(0, 'rgba(255, 245, 247, ' + st.life.toFixed(3) + ')');
      grad.addColorStop(0.35, 'rgba(255, 178, 187, ' + (st.life * 0.65).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255, 178, 187, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 250, 250, ' + st.life.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(st.x, st.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    for (var r = ripples.length - 1; r >= 0; r--) {
      var rp = ripples[r];
      rp.r += 1.6;
      rp.alpha *= 0.94;
      if (rp.alpha < 0.02 || rp.r > rp.maxR) {
        ripples.splice(r, 1);
        continue;
      }
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = rp.alpha;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (var w = 0; w < WISH_STARS.length; w++) {
      var ws = WISH_STARS[w];
      var wx = ws.x * width;
      var wy = ws.y * height;
      var isOpened = !!openedSet[w];
      var isActive = w === activeStarIdx;
      var beat = reduceMotion ? 1 : (1 + Math.sin(tSec * (isPlaying ? 3.4 : 2.0) + w * 1.1) * 0.14);

      var haloR = (isActive ? 28 : (isOpened ? 22 : 18)) * beat;
      var halo = ctx.createRadialGradient(wx, wy, 1, wx, wy, haloR);
      if (isActive) {
        halo.addColorStop(0, 'rgba(255, 232, 188, 0.9)');
        halo.addColorStop(0.45, 'rgba(255, 178, 187, 0.42)');
        halo.addColorStop(1, 'rgba(255, 178, 187, 0)');
      } else if (isOpened) {
        halo.addColorStop(0, 'rgba(255, 210, 218, 0.78)');
        halo.addColorStop(0.5, 'rgba(255, 178, 187, 0.25)');
        halo.addColorStop(1, 'rgba(255, 178, 187, 0)');
      } else {
        halo.addColorStop(0, 'rgba(255, 240, 244, 0.7)');
        halo.addColorStop(0.5, 'rgba(255, 178, 187, 0.18)');
        halo.addColorStop(1, 'rgba(255, 178, 187, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(wx, wy, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isActive ? '#FFF3D1' : (isOpened ? '#FFD3DA' : '#FFFFFF');
      var outerR = (isActive ? 9.5 : (isOpened ? 7.8 : 6.6)) * beat;
      drawStarShape(wx, wy, 4, outerR, outerR * 0.34);

      if (!isOpened) {
        ctx.strokeStyle = 'rgba(255, 210, 218, ' + (0.28 + 0.18 * Math.sin(tSec * 2.5 + w)).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(wx, wy, 13 * beat, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  buildWishChips();
  resize();
  updateCountUI();
  updatePlayUI();
  requestAnimationFrame(render);
})();
