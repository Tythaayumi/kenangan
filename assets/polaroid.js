/* Tumpukan Polaroid Interaktif — Lembar Kenangan untuk Princes Tytha
   Menggunakan audio assets/lagu-highlight.mp3 (39.5 detik). */
(function () {
  'use strict';

  var stage = document.getElementById('polaroid-stage');
  var audio = document.getElementById('polaroid-audio');
  if (!stage || !audio) return;

  var playBtn = document.getElementById('polaroid-play-btn');
  var playIcon = document.getElementById('polaroid-play-icon');
  var playLabel = document.getElementById('polaroid-play-label');
  var shuffleBtn = document.getElementById('polaroid-shuffle-btn');
  var showAllBtn = document.getElementById('polaroid-show-all');
  var progressFill = document.getElementById('polaroid-progress-fill');
  var timeEl = document.getElementById('polaroid-time');
  var statusEl = document.getElementById('polaroid-status');
  var bgAudio = document.getElementById('cine-audio');

  var DURATION = 39.5;
  var CARDS = [
    {
      num: '01',
      src: 'assets/potret-favorit.webp',
      caption: 'Tatapan yang menenangkan',
      noteTitle: 'Awal yang sederhana',
      note: 'Ada hal-hal kecil yang tidak pernah direncanakan, tapi justru paling lama tinggal di ingatan.',
      dropAt: 0.6,
      x: 10, y: 12, rot: -7
    },
    {
      num: '02',
      src: 'assets/galeri-01.jpg',
      caption: 'Ekspresi apa adanya',
      noteTitle: 'Tanpa dibuat-buat',
      note: 'Versi dirimu yang paling jujur dan santai selalu jadi bagian favorit dari hari.',
      dropAt: 7.5,
      x: 34, y: 8, rot: 5
    },
    {
      num: '03',
      src: 'assets/galeri-02.jpg',
      caption: 'Tawa yang bikin hangat',
      noteTitle: 'Hal kecil yang kutunggu',
      note: 'Semoga selalu ada alasan sederhana untuk membuatmu tersenyum selebar ini setiap hari.',
      dropAt: 15.0,
      x: 58, y: 14, rot: -4
    },
    {
      num: '04',
      src: 'assets/galeri-03.jpg',
      caption: 'Senyum sebelum bercerita',
      noteTitle: 'Pendengar setiamu',
      note: 'Cerita panjang atau pendek, aku selalu senang mendengar bagaimana harimu berjalan.',
      dropAt: 22.5,
      x: 22, y: 42, rot: 6
    },
    {
      num: '05',
      src: 'assets/galeri-04.jpg',
      caption: 'Terima kasih sudah hadir',
      noteTitle: 'Untuk Princes Tytha',
      note: 'Semoga waktu memberi kita banyak kesempatan untuk menyimpan lebih banyak polaroid lagi.',
      dropAt: 30.0,
      x: 50, y: 40, rot: -5
    }
  ];

  var cardEls = [];
  var topZ = 10;
  var isPlaying = false;
  var dropMode = false;
  var rafId = null;
  var bgWasPlaying = false;

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    return '00:' + String(s).padStart(2, '0');
  }

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function updatePlayButton() {
    if (!playIcon || !playLabel) return;
    if (isPlaying) {
      playIcon.textContent = 'pause';
      playLabel.textContent = 'Jeda lagu';
    } else if (audio.currentTime > 0 && audio.currentTime < DURATION - 0.5) {
      playIcon.textContent = 'play_arrow';
      playLabel.textContent = 'Lanjutkan lagu';
    } else {
      playIcon.textContent = 'play_arrow';
      playLabel.textContent = 'Putar & jatuhkan polaroid';
    }
  }

  function buildCards() {
    stage.innerHTML = '';
    cardEls = CARDS.map(function (c, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'polaroid-card is-dropped';
      btn.setAttribute('aria-label', 'Polaroid ' + c.num + ': ' + c.caption + '. Ketuk untuk membalik kartu.');
      btn.setAttribute('aria-pressed', 'false');
      btn.style.setProperty('--px', c.x + '%');
      btn.style.setProperty('--py', c.y + '%');
      btn.style.setProperty('--rot', c.rot + 'deg');
      btn.style.zIndex = String(idx + 1);

      btn.innerHTML =
        '<div class="polaroid-inner">' +
          '<div class="polaroid-face polaroid-front">' +
            '<div class="polaroid-photo-wrap">' +
              '<img src="' + c.src + '" alt="' + c.caption + '" loading="lazy">' +
              '<span class="polaroid-num font-mono">' + c.num + '</span>' +
            '</div>' +
            '<div class="polaroid-foot">' +
              '<span class="polaroid-cap font-headline italic">' + c.caption + '</span>' +
              '<span class="polaroid-flip-hint font-mono">ketuk balik ↻</span>' +
            '</div>' +
          '</div>' +
          '<div class="polaroid-face polaroid-back">' +
            '<span class="polaroid-back-tag font-mono">Catatan #' + c.num + '</span>' +
            '<h3 class="polaroid-back-title font-headline italic">' + c.noteTitle + '</h3>' +
            '<div class="polaroid-back-rule"></div>' +
            '<p class="polaroid-back-text font-body">' + c.note + '</p>' +
            '<span class="polaroid-back-heart material-symbols-outlined" aria-hidden="true">favorite</span>' +
          '</div>' +
        '</div>';

      btn.addEventListener('click', function () {
        topZ += 1;
        btn.style.zIndex = String(topZ);
        var flipped = btn.classList.toggle('is-flipped');
        btn.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      });

      stage.appendChild(btn);
      return btn;
    });
  }

  function showAllCards() {
    dropMode = false;
    cardEls.forEach(function (el, idx) {
      el.classList.remove('is-waiting');
      el.classList.add('is-dropped');
      el.style.zIndex = String(idx + 1);
    });
    setStatus('Semua 5 polaroid tampil — ketuk kartu mana saja untuk melihat catatan di baliknya.');
  }

  function shuffleCards() {
    var desktopSpots = [
      { x: 8, y: 10 }, { x: 35, y: 7 }, { x: 61, y: 12 },
      { x: 18, y: 42 }, { x: 49, y: 40 }
    ];
    // Fisher-Yates shuffle on positions
    for (var i = desktopSpots.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = desktopSpots[i];
      desktopSpots[i] = desktopSpots[j];
      desktopSpots[j] = tmp;
    }
    cardEls.forEach(function (el, idx) {
      var spot = desktopSpots[idx];
      var jitterX = (Math.random() * 6 - 3).toFixed(1);
      var jitterY = (Math.random() * 6 - 3).toFixed(1);
      var rot = (Math.random() * 16 - 8).toFixed(1);
      el.style.setProperty('--px', (spot.x + Number(jitterX)) + '%');
      el.style.setProperty('--py', (spot.y + Number(jitterY)) + '%');
      el.style.setProperty('--rot', rot + 'deg');
      el.classList.remove('is-flipped', 'is-waiting');
      el.classList.add('is-dropped');
      el.setAttribute('aria-pressed', 'false');
      topZ += 1;
      el.style.zIndex = String(topZ);
    });
    setStatus('Tumpukan polaroid diacak — ketuk kartu untuk membalik dan membaca catatannya.');
  }

  function tick() {
    if (!isPlaying) return;
    var t = audio.currentTime || 0;
    var pct = Math.min(100, Math.max(0, (t / DURATION) * 100));
    if (progressFill) progressFill.style.width = pct + '%';
    if (timeEl) timeEl.textContent = fmtTime(t) + ' / ' + fmtTime(DURATION);

    if (dropMode) {
      var droppedCount = 0;
      CARDS.forEach(function (c, idx) {
        var el = cardEls[idx];
        if (!el) return;
        if (t >= c.dropAt) {
          if (el.classList.contains('is-waiting')) {
            el.classList.remove('is-waiting');
            el.classList.add('is-dropped');
            topZ += 1;
            el.style.zIndex = String(topZ);
          }
          droppedCount += 1;
        }
      });
      if (droppedCount < CARDS.length) {
        setStatus('Memutar lagu... (' + droppedCount + '/' + CARDS.length + ' polaroid muncul — ketuk untuk membalik)');
      } else {
        setStatus('Semua 5 polaroid sudah jatuh — ketuk kartu mana saja untuk membaca catatan di baliknya.');
      }
    }

    if (t >= DURATION - 0.1 || audio.ended) {
      finishPlayback();
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function finishPlayback() {
    isPlaying = false;
    cancelAnimationFrame(rafId);
    audio.pause();
    try { audio.currentTime = 0; } catch (e) {}
    if (progressFill) progressFill.style.width = '100%';
    if (timeEl) timeEl.textContent = fmtTime(DURATION) + ' / ' + fmtTime(DURATION);
    showAllCards();
    updatePlayButton();
    setStatus('Lagu selesai ♪ Ketuk polaroid mana saja untuk membaca catatan kecil di baliknya.');
    if (typeof window.spawnFlowerShower === 'function') window.spawnFlowerShower();
    if (bgAudio && bgWasPlaying) {
      var pr = bgAudio.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    bgWasPlaying = false;
  }

  function startOrToggle() {
    if (isPlaying) {
      isPlaying = false;
      cancelAnimationFrame(rafId);
      audio.pause();
      updatePlayButton();
      setStatus('Lagu dijeda — kamu tetap bisa mengetuk polaroid untuk membaliknya.');
      return;
    }

    // Jika mulai dari awal, siapkan animasi jatuh berurutan
    var startingFresh = audio.currentTime < 0.3 || audio.currentTime >= DURATION - 0.5;
    if (startingFresh) {
      try { audio.currentTime = 0; } catch (e) {}
      dropMode = true;
      cardEls.forEach(function (el) {
        el.classList.remove('is-dropped', 'is-flipped');
        el.classList.add('is-waiting');
        el.setAttribute('aria-pressed', 'false');
      });
    }

    // Jeda lagu latar utama agar tidak bertabrakan
    if (bgAudio && !bgAudio.paused && !bgAudio.ended) {
      bgWasPlaying = true;
      bgAudio.pause();
    }

    isPlaying = true;
    updatePlayButton();
    var pr = audio.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        isPlaying = false;
        showAllCards();
        updatePlayButton();
      });
    }
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  audio.addEventListener('ended', finishPlayback);
  if (playBtn) playBtn.addEventListener('click', startOrToggle);
  if (shuffleBtn) shuffleBtn.addEventListener('click', shuffleCards);
  if (showAllBtn) showAllBtn.addEventListener('click', showAllCards);

  buildCards();
  updatePlayButton();
})();
