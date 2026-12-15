(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="5" height="17" rx="1.2"/><rect x="14" y="3.5" width="5" height="17" rx="1.2"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.75 10h2.1A6 6 0 1 0 12 6v3L7 5l5-4v3z"/></svg>',
    muted: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 4l-8 8 8 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
  };

  /* ---------- videos: play once on view (or loop), with Apple-style controls ---------- */
  var vids = document.querySelectorAll('video[data-inview]');
  vids.forEach(function (v) {
    var wrap = document.createElement('div'); wrap.className = 'vwrap';
    v.parentNode.insertBefore(wrap, v); wrap.appendChild(v);
    var bar = document.createElement('div'); bar.className = 'vbar';
    if (v.hasAttribute('data-sound')) {
      var snd = document.createElement('button'); snd.type = 'button'; snd.className = 'icon-btn';
      var rs = function () { snd.innerHTML = v.muted ? ICON.muted : ICON.sound; snd.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off'); };
      snd.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted && v.paused) { if (v.ended) v.currentTime = 0; v.play().catch(function () {}); } rs(); });
      v.addEventListener('volumechange', rs); rs(); bar.appendChild(snd);
    }
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'icon-btn'; bar.appendChild(btn);
    wrap.appendChild(bar);
    function render() {
      var s = v.ended ? 'replay' : (v.paused ? 'play' : 'pause');
      btn.innerHTML = ICON[s];
      btn.setAttribute('aria-label', s === 'replay' ? 'Replay video' : s === 'play' ? 'Play video' : 'Pause video');
    }
    ['play', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, render); }); render();
    btn.addEventListener('click', function () {
      if (v.ended) { v.currentTime = 0; v.play().catch(function () {}); }
      else if (v.paused) { v.dataset.user = ''; v.play().catch(function () {}); }
      else { v.dataset.user = 'paused'; v.pause(); }
    });
  });
  if (!reduce && hasIO) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        var seen = e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5;
        if (seen) {
          if (v.hasAttribute('data-loop')) { if (v.paused && v.dataset.user !== 'paused') v.play().catch(function () {}); }
          else if (!v.dataset.played) { v.dataset.played = '1'; v.play().catch(function () {}); }
        } else if (!e.isIntersecting && !v.paused) { v.pause(); }
      });
    }, { threshold: [0, 0.25, 0.5, 0.75] });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- scroll reveal ---------- */
  var rev = document.querySelectorAll('.reveal');
  if (reduce || !hasIO) { rev.forEach(function (el) { el.classList.add('in'); }); }
  else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- hero media grows as you scroll ---------- */
  var hm = document.querySelector('.scale-in');
  if (hm && !reduce) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      var r = hm.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      hm.style.setProperty('--s', (0.86 + 0.14 * p).toFixed(4));
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- horizontal galleries with paddles ---------- */
  document.querySelectorAll('.scroller').forEach(function (s) {
    var t = s.querySelector('.scroller-track'), prev = s.querySelector('.prev'), next = s.querySelector('.next');
    prev.innerHTML = ICON.prev; next.innerHTML = ICON.next;
    var upd = function () {
      prev.disabled = t.scrollLeft <= 4;
      next.disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
      s.querySelector('.paddles').hidden = t.scrollWidth <= t.clientWidth + 4;
    };
    prev.addEventListener('click', function () { t.scrollBy({ left: -t.clientWidth * 0.7, behavior: 'smooth' }); });
    next.addEventListener('click', function () { t.scrollBy({ left: t.clientWidth * 0.7, behavior: 'smooth' }); });
    t.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
    t.querySelectorAll('img').forEach(function (i) { i.addEventListener('load', upd); });
    upd();
  });

  /* ---------- "Get the highlights" carousel ---------- */
  var hl = document.querySelector('.highlights');
  if (hl) {
    var track = hl.querySelector('.hl-track'), items = [].slice.call(track.children);
    var dotsEl = hl.querySelector('.hl-dots'), play = hl.querySelector('.hl-play');
    var cur = 0, playing = !reduce, lock = 0;
    var dots = items.map(function (it, i) {
      var d = document.createElement('button'); d.type = 'button'; d.className = 'hl-dot'; d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Highlight ' + (i + 1));
      d.addEventListener('click', function () { go(i); });
      d.addEventListener('animationend', function () { if (i === cur && playing) go((cur + 1) % items.length); });
      dotsEl.appendChild(d); return d;
    });
    function setActive(i) {
      cur = i;
      dots.forEach(function (d, j) { d.classList.remove('active'); d.setAttribute('aria-selected', j === i); });
      void dots[i].offsetWidth; dots[i].classList.add('active');
    }
    function go(i) {
      lock = Date.now();
      var pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: items[i].offsetLeft - pad, behavior: reduce ? 'auto' : 'smooth' });
      setActive(i);
    }
    function renderPlay() {
      hl.classList.toggle('hl-paused', !playing); hl.classList.toggle('hl-static', reduce && !playing);
      play.innerHTML = playing ? ICON.pause : ICON.play;
      play.setAttribute('aria-label', playing ? 'Pause highlights' : 'Play highlights');
    }
    play.addEventListener('click', function () {
      playing = !playing; hl.classList.remove('hl-static');
      if (playing) setActive(cur);
      renderPlay();
    });
    if (hasIO) {
      var iio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (Date.now() - lock < 900) return;
          if (e.isIntersecting) { var i = items.indexOf(e.target); if (i !== cur) setActive(i); }
        });
      }, { root: track, threshold: 0.6 });
      items.forEach(function (it) { iio.observe(it); });
      new IntersectionObserver(function (es) {
        hl.classList.toggle('hl-offscreen', !es[0].isIntersecting);
      }, { threshold: 0.3 }).observe(hl);
    }
    setActive(0); renderPlay();
  }
})();
