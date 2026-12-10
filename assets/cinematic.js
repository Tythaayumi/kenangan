/* Cinematic Romantic Film — Lembar Kenangan untuk Princes Tytha
   Timeline disinkronkan dengan assets/lagu-kenangan.mp3 (±73 detik). */
(function () {
  'use strict';

  var overlay = document.getElementById('cine-overlay');
  var stage = document.getElementById('cine-stage');
  var audio = document.getElementById('cine-audio');
  if (!overlay || !stage || !audio) return;

  var captionEl = document.getElementById('cine-caption');
  var progressEl = document.getElementById('cine-progress');
  var petalsEl = document.getElementById('cine-petals');
  var toggleBtn = document.getElementById('cine-toggle');
  var muteBtn = document.getElementById('cine-mute');
  var closeBtn = document.getElementById('cine-close');
  var fab = document.getElementById('music-fab');
  var fabLabel = document.getElementById('music-fab-label');
  var lyricPill = document.getElementById('music-lyric-pill');
  var lyricText = document.getElementById('music-lyric-text');
  var soundHint = document.getElementById('cine-sound-hint');

  var BG_LYRICS = [
    [0,  'Alunan musik untuk Princes Tytha ♪'],
    [10, 'Ada pertemuan sederhana yang selalu ingin diingat...'],
    [20, 'Pelan-pelan saja, tak perlu terburu waktu.'],
    [32, 'Setiap langkah kecilmu selalu punya arti.'],
    [44, 'Tetap tersenyum ya, hari-hari baik sedang menunggumu.'],
    [58, 'Terima kasih sudah hadir di cerita sederhana ini.']
  ];
  var lastLyricIdx = -1;
  function syncBgLyric() {
    if (!lyricPill || !lyricText) return;
    var playing = !isOpen && !audio.paused && !audio.ended;
    lyricPill.classList.toggle('is-visible', playing);
    if (!playing) return;
    var t = audio.currentTime || 0;
    var idx = 0;
    for (var i = 0; i < BG_LYRICS.length; i++) {
      if (t >= BG_LYRICS[i][0]) idx = i;
    }
    if (idx !== lastLyricIdx) {
      lastLyricIdx = idx;
      lyricText.style.opacity = '0';
      setTimeout(function () {
        lyricText.textContent = BG_LYRICS[idx][1];
        lyricText.style.opacity = '1';
      }, 220);
    }
  }

  var HEART = '<svg viewBox="0 0 24 24" fill="currentColor" width="100%" height="100%"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  /* ---------- Naskah film (detik, total 15 detik) ---------- */
  var VIDEO_RATE = 1;
  var PREROLL = 1.0; // video mulai diputar (tersembunyi) sebelum muncul, agar tidak ada frame hitam
  var SCENES = [
    { type: 'title', start: 0, end: 2, tr: 'fade' },
    { type: 'video', src: 'assets/video-01.mp4', start: 2, end: 6.5, tr: 'iris', fx: ['glow', 'heart'], captions: [
      [0.3, 'Ada hari-hari yang ingin kuputar ulang, berkali-kali.'] ] },
    { type: 'video', src: 'assets/video-02.mp4', start: 6.5, end: 11, tr: 'sweep', fx: ['band', 'glow'], captions: [
      [0.3, 'Tawa kecilmu — lagu yang tak pernah bosan kudengar.'] ] },
    { type: 'video', src: 'assets/video-03.mp4', start: 11, end: 15, tr: 'zoom', fx: ['glow', 'heart'], captions: [
      [0.3, 'Semoga setiap langkahmu selalu dipeluk hal-hal baik.'] ] }
  ];
  var FALLBACK_DURATION = 73;
  // Setelah 15 detik selesai, film langsung ditutup & masuk ke lembar kenangan
  var FILM_END = 15;

  /* ---------- Bangun elemen scene ---------- */
  var built = false;
  function buildScenes() {
    if (built) return;
    built = true;
    SCENES.forEach(function (s) {
      var el = document.createElement('div');
      el.className = 'cine-scene';
      if (s.type === 'title') {
        el.innerHTML =
          '<div class="cine-title-card">' +
            '<span class="font-mono" style="font-size:12px;letter-spacing:0.35em;text-transform:uppercase;color:#FFB2BB;">Sebuah film pendek</span>' +
            '<h2 class="font-display" style="font-size:clamp(38px,7vw,84px);line-height:1.05;">Untuk Princes Tytha</h2>' +
            '<div class="cine-rule"></div>' +
            '<span class="font-headline italic" style="font-size:clamp(16px,2vw,22px);color:#FFCACF;">Lembar Kenangan — Desember 2026</span>' +
          '</div>';
      } else if (s.type === 'end') {
        el.innerHTML =
          '<div class="cine-end-card">' +
            '<span style="width:44px;height:44px;color:#FFB2BB;" class="animate-heart-pulse">' + HEART + '</span>' +
            '<h2 class="font-display" style="font-size:clamp(32px,5.5vw,64px);line-height:1.1;">Terima kasih sudah menjadi kamu.</h2>' +
            '<div class="cine-rule"></div>' +
            '<p class="font-headline italic" style="font-size:clamp(17px,2.2vw,24px);color:#FFCACF;max-width:640px;">Selalu ada aku, Mutia, dan yang lain untukmu, Tytha.</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:18px;">' +
              '<button type="button" class="cine-btn cine-btn-solid" data-cine="enter">Buka lembar kenangan</button>' +
              '<button type="button" class="cine-btn" style="height:44px;padding:0 20px;" data-cine="replay"><span class="material-symbols-outlined" style="font-size:18px" aria-hidden="true">replay</span>Putar ulang</button>' +
            '</div>' +
          '</div>';
      } else if (s.type === 'video') {
        el.innerHTML =
          '<div class="cine-video-bg" aria-hidden="true"></div>' +
          '<div class="cine-frame"><video class="cine-media" src="' + s.src + '" muted playsinline webkit-playsinline preload="auto" disablepictureinpicture></video></div>';
      }
      stage.appendChild(el);
      s.el = el;
      s.videos = Array.prototype.slice.call(el.querySelectorAll('video'));
      s.videos.forEach(function (v) {
        v.muted = true;
        v.playsInline = true;
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        v.setAttribute('webkit-playsinline', '');
        v.load();
        v.defaultPlaybackRate = VIDEO_RATE;
        v.playbackRate = VIDEO_RATE;
      });
    });

    stage.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cine]');
      if (!btn) return;
      if (btn.getAttribute('data-cine') === 'replay') startFilm();
      else closeFilm(true);
    });
  }

  function buildPetals() {
    if (!petalsEl || petalsEl.childElementCount) return;
    for (var i = 0; i < 16; i++) {
      var p = document.createElement('span');
      var size = 8 + Math.random() * 14;
      p.className = 'cine-petal';
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.animationDuration = (9 + Math.random() * 10) + 's';
      p.style.animationDelay = (-Math.random() * 18) + 's';
      p.style.setProperty('--drift', (Math.random() * 160 - 80) + 'px');
      p.style.setProperty('--spin', (Math.random() * 520 - 260) + 'deg');
      p.style.opacity = '0';
      p.innerHTML = HEART;
      petalsEl.appendChild(p);
    }
  }

  /* ---------- Caption kata demi kata ---------- */
  var captionTimer = null;
  function showCaption(text) {
    if (!captionEl) return;
    clearTimeout(captionTimer);
    captionEl.classList.add('is-out');
    captionTimer = setTimeout(function () {
      captionEl.innerHTML = '';
      if (!text) return;
      text.split(' ').forEach(function (word, i) {
        var w = document.createElement('span');
        w.className = 'w';
        w.textContent = word;
        w.style.animationDelay = (i * 0.14) + 's';
        captionEl.appendChild(w);
        captionEl.appendChild(document.createTextNode(' '));
      });
      captionEl.classList.remove('is-out');
    }, 650);
  }

  /* ---------- Jam film (pakai waktu lagu, fallback ke jam internal) ---------- */
  var useAudioClock = true;
  var clockStart = 0, clockOffset = 0, paused = false;
  var rafId = null, activeIndex = -1, isOpen = false, captionHidden = false;

  function now() {
    if (useAudioClock) return audio.currentTime;
    return paused ? clockOffset : clockOffset + (performance.now() - clockStart) / 1000;
  }
  function totalDuration() {
    return (useAudioClock && isFinite(audio.duration) && audio.duration > 0) ? audio.duration : FALLBACK_DURATION;
  }

  function activate(index) {
    if (index === activeIndex) return;
    var prev = SCENES[activeIndex];
    activeIndex = index;
    var s = SCENES[index];

    if (prev && prev.el) {
      var pel = prev.el;
      pel.classList.remove('is-active', 'tr-fade', 'tr-iris', 'tr-sweep', 'tr-zoom');
      pel.classList.add('is-leaving');
      var pv = prev.videos;
      // video lama tetap berjalan selama animasi keluar, lalu dijeda
      setTimeout(function () {
        if (SCENES[activeIndex] !== prev) {
          pel.classList.remove('is-leaving');
          pv.forEach(function (v) { v.pause(); });
        }
      }, 1600);
    }
    if (!s || !s.el) return;

    s.el.classList.remove('is-leaving', 'tr-fade', 'tr-iris', 'tr-sweep', 'tr-zoom');
    void s.el.offsetWidth; // restart animasi
    // Tampilkan scene lebih dulu agar browser HP mengizinkan video diputar (visibility: visible)
    s.el.classList.add('is-active', 'tr-' + (s.tr || 'fade'));
    s.videos.forEach(function (v) { prerollVideo(s, v); });
    if (prev) playFx(s.fx || ['glow']);
    captionHidden = false;
    captionStep = -1;
    if (!s.captions) showCaption('');

    if (s.type === 'end' && typeof window.spawnAmbientBurst === 'function') {
      window.spawnAmbientBurst(window.innerWidth / 2, window.innerHeight / 2, 30);
    }
  }

  // Mulai video tanpa seek berulang (seek = penyebab patah-patah)
  function prerollVideo(s, v) {
    if (paused) return;
    if (v.dataset.started !== '1') {
      v.dataset.started = '1';
      var target = Math.max(0, (now() - s.start) * VIDEO_RATE);
      if (Math.abs(v.currentTime - target) > 0.4) { try { v.currentTime = target; } catch (e) {} }
      v.playbackRate = VIDEO_RATE;
    }
    if (v.paused && !v.ended) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }

  function resetVideos() {
    SCENES.forEach(function (s) {
      (s.videos || []).forEach(function (v) {
        v.pause();
        v.dataset.started = '';
        try { v.currentTime = 0; } catch (e) {}
      });
    });
  }

  var captionStep = -1;

  /* ---------- Efek transisi: cahaya, sapuan sinar, hati & percikan ---------- */
  var fxEl = document.getElementById('cine-fx');
  var fxTimer = null;
  function playFx(list) {
    if (!fxEl) return;
    clearTimeout(fxTimer);
    fxEl.className = '';
    void fxEl.offsetWidth;
    list.forEach(function (name) { fxEl.classList.add('play-' + name); });
    fxTimer = setTimeout(function () { fxEl.className = ''; }, 2200);

    var count = 14;
    for (var i = 0; i < count; i++) {
      var sp = document.createElement('span');
      var ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      var dist = 140 + Math.random() * 260;
      var size = 10 + Math.random() * 16;
      sp.className = 'fx-spark';
      sp.style.width = size + 'px';
      sp.style.height = size + 'px';
      sp.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      sp.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      sp.style.setProperty('--rot', (Math.random() * 360 - 180) + 'deg');
      sp.style.animationDelay = (Math.random() * 0.25) + 's';
      sp.innerHTML = HEART;
      fxEl.appendChild(sp);
      sp.classList.add('go');
      (function (node) { setTimeout(function () { node.remove(); }, 2300); })(sp);
    }
  }

  var FLOWER_COLORS = ['#FFB2BB', '#FFCACF', '#E88B9A', '#F6DDDE', '#8B3E4B', '#FFE5E8'];
  var BLOSSOM_SVG = '<svg viewBox="0 0 32 32" width="100%" height="100%" fill="currentColor"><path d="M16 3c2.2 0 4 2.4 4 5.2 0 1.4-.5 2.7-1.3 3.6 1.2-.2 2.6.1 3.7 1 2.2 1.7 2.8 4.6 1.5 6.4-1.3 1.8-4.1 1.9-6.3.2-.6-.5-1.1-1-1.5-1.6-.1 1.3-.7 2.6-1.7 3.5-2.1 1.8-5 1.8-6.4 0-1.4-1.8-.9-4.7 1.2-6.5.9-.8 2-1.2 3.1-1.2-.9-.9-1.5-2.1-1.5-3.6C12 5.4 13.8 3 16 3z" opacity="0.92"/><circle cx="16" cy="16" r="2.6" fill="#FFF0F1"/></svg>';
  var PETAL_SVG = '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="currentColor"><path d="M12 2C8.5 6.2 6 10.5 6 14.5 6 18.2 8.7 21 12 21s6-2.8 6-6.5C18 10.5 15.5 6.2 12 2z"/></svg>';

  function spawnFlowerShower() {
    var layer = document.getElementById('flower-shower-layer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'flower-shower-layer';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    var i;
    var burstCount = 40;
    var rainCount = 65;
    var maxSpread = Math.max(window.innerWidth, window.innerHeight) * 0.55;
    // Gelombang 1: kelopak & bunga mekar menyebar penuh ke seluruh layar
    for (i = 0; i < burstCount; i++) {
      var b = document.createElement('span');
      var bSize = 20 + Math.random() * 26;
      var ang = (Math.PI * 2 * i) / burstCount + (Math.random() * 0.35 - 0.17);
      var dist = 80 + Math.random() * maxSpread;
      var dur = 4.0 + Math.random() * 2.2;
      var delay = Math.random() * 0.45;
      b.className = 'flower-burst-item';
      b.style.width = bSize + 'px';
      b.style.height = bSize + 'px';
      b.style.color = FLOWER_COLORS[i % FLOWER_COLORS.length];
      b.style.setProperty('--bx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      b.style.setProperty('--by', (Math.sin(ang) * dist * 0.85 - 50).toFixed(0) + 'px');
      b.style.setProperty('--ex', (Math.cos(ang) * dist * 1.45).toFixed(0) + 'px');
      b.style.setProperty('--r1', (Math.random() * 200 - 100).toFixed(0) + 'deg');
      b.style.setProperty('--r2', (Math.random() * 520 - 260).toFixed(0) + 'deg');
      b.style.setProperty('--dur', dur.toFixed(2) + 's');
      b.style.setProperty('--delay', delay.toFixed(2) + 's');
      b.innerHTML = i % 2 === 0 ? BLOSSOM_SVG : PETAL_SVG;
      layer.appendChild(b);
      (function (node, ms) { setTimeout(function () { node.remove(); }, ms); })(b, (dur + delay) * 1000 + 250);
    }
    // Gelombang 2: hujan bunga merata memenuhi seluruh lebar layar
    for (i = 0; i < rainCount; i++) {
      var r = document.createElement('span');
      var rSize = 18 + Math.random() * 28;
      var rDur = 4.4 + Math.random() * 2.8;
      var rDelay = Math.random() * 2.8;
      var lane = ((i + Math.random() * 0.85) / rainCount) * 98;
      r.className = 'flower-rain-item';
      r.style.left = lane.toFixed(1) + 'vw';
      r.style.width = rSize + 'px';
      r.style.height = rSize + 'px';
      r.style.color = FLOWER_COLORS[(i + 2) % FLOWER_COLORS.length];
      r.style.setProperty('--sway', ((Math.random() > 0.5 ? 1 : -1) * (30 + Math.random() * 70)).toFixed(0) + 'px');
      r.style.setProperty('--r1', (Math.random() * 240 - 120).toFixed(0) + 'deg');
      r.style.setProperty('--r2', (Math.random() * 540 - 270).toFixed(0) + 'deg');
      r.style.setProperty('--dur', rDur.toFixed(2) + 's');
      r.style.setProperty('--delay', rDelay.toFixed(2) + 's');
      r.innerHTML = i % 3 === 0 ? PETAL_SVG : BLOSSOM_SVG;
      layer.appendChild(r);
      (function (node, ms) { setTimeout(function () { node.remove(); }, ms); })(r, (rDur + rDelay) * 1000 + 250);
    }
  }

  function tick() {
    var t = now();
    if (t >= FILM_END) { closeFilm(true); spawnFlowerShower(); return; }
    var idx = SCENES.length - 1;
    for (var i = 0; i < SCENES.length; i++) {
      if (t >= SCENES[i].start && t < SCENES[i].end) { idx = i; break; }
    }
    activate(idx);

    var s = SCENES[idx];

    // Pastikan video di scene aktif tetap berjalan (jika sempat tertunda buffering di HP)
    if (s && s.videos && !paused) {
      var perfNow = performance.now();
      s.videos.forEach(function (v) {
        if (v.paused && !v.ended && v.readyState >= 2) {
          var lastTry = Number(v.dataset.lastTry || 0);
          if (perfNow - lastTry > 350) {
            v.dataset.lastTry = String(perfNow);
            v.playbackRate = VIDEO_RATE;
            var pr = v.play();
            if (pr && pr.catch) pr.catch(function () {});
          }
        }
      });
    }

    // Pre-roll video berikutnya agar dekoder siap & transisi mulus
    var next = SCENES[idx + 1];
    if (next && next.videos && next.videos.length && t >= next.start - PREROLL) {
      next.videos.forEach(function (v) {
        if (v.readyState === 0) { try { v.load(); } catch (e) {} }
      });
    }

    // Caption bertahap dalam satu video
    if (s && s.captions) {
      var local = t - s.start, step = -1;
      for (var c = 0; c < s.captions.length; c++) { if (local >= s.captions[c][0]) step = c; }
      if (step !== captionStep) {
        captionStep = step;
        captionHidden = false;
        if (step >= 0) showCaption(s.captions[step][1]);
      }
      var nextCap = s.captions[step + 1];
      var capEnd = nextCap ? s.start + nextCap[0] : s.end;
      if (step >= 0 && !captionHidden && t > capEnd - 1.0) {
        captionHidden = true;
        if (captionEl) captionEl.classList.add('is-out');
      }
    }
    if (progressEl) progressEl.style.width = Math.min(100, (t / FILM_END) * 100) + '%';

    if (!useAudioClock && t >= FALLBACK_DURATION) { paused = true; clockOffset = FALLBACK_DURATION; }
    if (isOpen) rafId = requestAnimationFrame(tick);
  }

  /* ---------- Volume fade ---------- */
  var fadeTimer = null;
  function fadeVolume(to, ms, done) {
    clearInterval(fadeTimer);
    var from = audio.volume, steps = Math.max(1, Math.round(ms / 40)), n = 0;
    fadeTimer = setInterval(function () {
      n++;
      audio.volume = Math.min(1, Math.max(0, from + (to - from) * (n / steps)));
      if (n >= steps) { clearInterval(fadeTimer); if (done) done(); }
    }, 40);
  }

  /* ---------- Kontrol ---------- */
  function setToggleIcon() {
    if (!toggleBtn) return;
    toggleBtn.querySelector('.material-symbols-outlined').textContent = paused ? 'play_arrow' : 'pause';
    toggleBtn.setAttribute('aria-label', paused ? 'Lanjutkan film' : 'Jeda film');
  }
  function updateFab() {
    if (!fab) return;
    var playing = !audio.paused && !audio.ended;
    fab.classList.toggle('is-playing', playing);
    if (fabLabel) fabLabel.textContent = playing ? 'Jeda lagu' : 'Putar lagu';
    syncBgLyric();
  }

  function startFilm() {
    buildScenes();
    buildPetals();
    if (typeof window.__hideIntro === 'function') window.__hideIntro();

    isOpen = true;
    paused = false;
    activeIndex = -1;
    captionStep = -1;
    resetVideos();
    audio.loop = false;
    audio.muted = false;
    audio.volume = 0;
    try { audio.currentTime = 0; } catch (e) {}
    useAudioClock = true;

    overlay.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
    if (fab) fab.classList.add('is-hidden');
    setToggleIcon();
    if (muteBtn) muteBtn.querySelector('.material-symbols-outlined').textContent = 'volume_up';

    if (soundHint) soundHint.style.display = 'none';
    var p = audio.play();
    if (p && p.catch) {
      p.then(function () { fadeVolume(1, 2000); })
       .catch(function () {
         useAudioClock = false;
         clockOffset = 0;
         clockStart = performance.now();
         if (soundHint) soundHint.style.display = 'inline-flex';
       });
    } else {
      fadeVolume(1, 2000);
    }
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
    if (closeBtn) setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 400);
  }

  function closeFilm(keepMusic) {
    if (!isOpen) return;
    isOpen = false;
    cancelAnimationFrame(rafId);
    overlay.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    SCENES.forEach(function (s) {
      if (s.videos) s.videos.forEach(function (v) { v.pause(); });
      if (s.el) s.el.classList.remove('is-active', 'is-leaving', 'tr-fade', 'tr-iris', 'tr-sweep', 'tr-zoom');
    });
    activeIndex = -1;
    if (captionEl) { captionEl.innerHTML = ''; captionEl.classList.add('is-out'); }
    if (soundHint) soundHint.style.display = 'none';

    if (fab) fab.classList.remove('is-hidden');
    // Lagu tetap mengalun lembut sebagai latar
    audio.loop = true;
    if (keepMusic !== false && useAudioClock) {
      if (audio.paused || audio.ended) {
        audio.currentTime = 0;
        audio.volume = 0;
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
      }
      fadeVolume(0.55, 1500);
    }
    updateFab();
    if (typeof window.__startHeroTypewriter === 'function') {
      setTimeout(window.__startHeroTypewriter, 450);
    }
  }

  function togglePause() {
    if (!isOpen) return;
    var s = SCENES[activeIndex];
    if (paused) {
      paused = false;
      if (useAudioClock) audio.play(); else clockStart = performance.now();
      if (s && s.videos) s.videos.forEach(function (v) { v.play().catch(function () {}); });
    } else {
      paused = true;
      if (useAudioClock) audio.pause(); else clockOffset = now();
      if (s && s.videos) s.videos.forEach(function (v) { v.pause(); });
    }
    setToggleIcon();
  }

  if (soundHint) soundHint.addEventListener('click', function () {
    var t = now();
    try { audio.currentTime = t; } catch (e) {}
    audio.volume = 0;
    var s = SCENES[activeIndex];
    if (s && s.videos) s.videos.forEach(function (v) { if (v.paused) v.play().catch(function () {}); });
    var p = audio.play();
    if (p && p.then) {
      p.then(function () {
        useAudioClock = true;
        fadeVolume(1, 1000);
        soundHint.style.display = 'none';
      }).catch(function () {});
    }
  });

  if (toggleBtn) toggleBtn.addEventListener('click', togglePause);
  if (muteBtn) muteBtn.addEventListener('click', function () {
    audio.muted = !audio.muted;
    muteBtn.querySelector('.material-symbols-outlined').textContent = audio.muted ? 'volume_off' : 'volume_up';
    muteBtn.setAttribute('aria-label', audio.muted ? 'Nyalakan suara' : 'Matikan suara');
  });
  if (closeBtn) closeBtn.addEventListener('click', function () { closeFilm(true); });

  document.addEventListener('keydown', function (e) {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); closeFilm(true); }
    else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); togglePause(); }
  });

  audio.addEventListener('ended', function () {
    if (isOpen) { closeFilm(true); spawnFlowerShower(); }
    updateFab();
    if (typeof window.__startHeroTypewriter === 'function') {
      setTimeout(window.__startHeroTypewriter, 450);
    }
  });
  audio.addEventListener('play', updateFab);
  audio.addEventListener('pause', updateFab);
  audio.addEventListener('timeupdate', syncBgLyric);

  if (fab) fab.addEventListener('click', function () {
    if (audio.paused) {
      audio.loop = true;
      audio.volume = 0;
      var p = audio.play(); if (p && p.catch) p.catch(function () {});
      fadeVolume(0.55, 1200);
    } else {
      fadeVolume(0, 600, function () { audio.pause(); });
    }
  });

  ['intro-play-cine', 'open-cine-hero'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('click', startFilm);
  });

  // Tampilkan tombol musik setelah intro dilewati tanpa film
  var skip = document.getElementById('skip-intro');
  if (skip && fab) skip.addEventListener('click', function () { fab.classList.remove('is-hidden'); });
  var intro = document.getElementById('intro-overlay');
  if (fab && intro && intro.classList.contains('hidden')) fab.classList.remove('is-hidden');

  // Mulai preload scene & video sejak halaman dibuka agar siap saat film mulai
  buildScenes();

  window.playCinematic = startFilm;
  window.spawnFlowerShower = spawnFlowerShower;
})();
