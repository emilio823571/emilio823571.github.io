// Apple-style inline video: plays once when scrolled into view, with Pause/Play/Replay (and optional sound) controls.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids = document.querySelectorAll('video[data-inview]');
  var icons = { pause: '❚❚', play: '►', replay: '↺' };

  vids.forEach(function (v) {
    var wrap = document.createElement('div');
    wrap.className = 'vwrap';
    v.parentNode.insertBefore(wrap, v);
    wrap.appendChild(v);

    var bar = document.createElement('div');
    bar.className = 'vbar';
    var btn = document.createElement('button');
    btn.className = 'vbtn';
    btn.type = 'button';
    bar.appendChild(btn);

    var snd = null;
    if (v.hasAttribute('data-sound')) {
      snd = document.createElement('button');
      snd.className = 'vbtn vsnd';
      snd.type = 'button';
      snd.textContent = 'Sound off';
      snd.setAttribute('aria-label', 'Turn sound on');
      snd.addEventListener('click', function () {
        v.muted = !v.muted;
        snd.textContent = v.muted ? 'Sound off' : 'Sound on';
        snd.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
        if (v.paused) v.play().catch(function () {});
      });
      bar.appendChild(snd);
    }
    wrap.appendChild(bar);

    function render() {
      var state = v.ended ? 'replay' : (v.paused ? 'play' : 'pause');
      btn.textContent = icons[state];
      btn.setAttribute('aria-label', state === 'replay' ? 'Replay' : state === 'play' ? 'Play' : 'Pause');
    }
    ['play', 'pause', 'ended'].forEach(function (e) { v.addEventListener(e, render); });
    render();

    btn.addEventListener('click', function () {
      if (v.ended) { v.currentTime = 0; v.play().catch(function () {}); }
      else if (v.paused) v.play().catch(function () {});
      else v.pause();
    });
  });

  if (reduce || !('IntersectionObserver' in window)) return;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      var seen = e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5;
      if (seen && !v.dataset.played) {
        v.dataset.played = '1';
        v.play().catch(function () {});
      } else if (!e.isIntersecting && !v.paused) {
        v.pause();
      }
    });
  }, { threshold: [0, 0.25, 0.5, 0.75] });
  vids.forEach(function (v) { io.observe(v); });
})();
