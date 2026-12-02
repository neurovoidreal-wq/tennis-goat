/* The Tennis GOAT — comportamento das landings
   1. Hawk-Eye: a rolagem conduz a bola pela quadra (explica o "every metric")
   2. Barra fixa do celular: aparece só quando nenhum botão principal está visível
   3. Cartão do jogador: inclina com o mouse, com mola (só desktop, só decoração) */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- 1. Hawk-Eye ---------- */
  document.querySelectorAll('[data-hawk]').forEach(function (sec) {
    var pin = sec.querySelector('.hawk-pin');
    var flight = sec.querySelector('.hk-path');
    var bounce = sec.querySelector('.hk-bounce');
    var ground = sec.querySelector('.hk-ground');
    var ball = sec.querySelector('.hk-ball');
    var bshadow = sec.querySelector('.hk-ballshadow');
    var pts = sec.querySelectorAll('.hk-pt');
    var notes = sec.querySelectorAll('.hawk-notes li');
    var marks = [0.08, 0.34, 0.8]; // bola sai · ponto alto · quique
    var LAND = 0.8, BOUNCE_END = 0.9;
    var L1 = flight.getTotalLength(), L2 = bounce.getTotalLength(), LG = ground.getTotalLength();
    flight.style.strokeDasharray = L1; bounce.style.strokeDasharray = L2;
    var last = -1, ticking = false;

    function render(p) {
      if (Math.abs(p - last) < 0.0005) return;
      last = p;
      var f = clamp(p / LAND, 0, 1);
      var b = clamp((p - LAND) / (BOUNCE_END - LAND), 0, 1);
      flight.style.strokeDashoffset = L1 * (1 - f);
      bounce.style.strokeDashoffset = L2 * (1 - b);
      var pt = b > 0 ? bounce.getPointAtLength(L2 * b) : flight.getPointAtLength(L1 * f);
      ball.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
      var g = ground.getPointAtLength(LG * f);
      bshadow.setAttribute('transform', 'translate(' + g.x.toFixed(1) + ' ' + g.y.toFixed(1) + ')');
      bshadow.style.opacity = b > 0 ? 0 : 1;
      ball.style.opacity = p > 0.005 ? 1 : 0;
      sec.classList.toggle('landed', p >= LAND);
      marks.forEach(function (m, i) {
        var on = p >= m;
        if (notes[i]) notes[i].classList.toggle('on', on);
        if (pts[i]) pts[i].classList.toggle('on', on);
      });
    }

    function progress() {
      var r = sec.getBoundingClientRect();
      var top = parseFloat(getComputedStyle(pin).top) || 0;
      var travel = r.height - pin.offsetHeight;
      return travel > 0 ? clamp((top - r.top) / travel, 0, 1) : 1;
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; render(progress()); });
    }

    if (reduce) { render(1); return; }
    render(progress());
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  });

  /* ---------- 2. barra fixa do celular ---------- */
  var dock = document.querySelector('[data-dock]');
  if (dock && 'IntersectionObserver' in window) {
    var watched = document.querySelectorAll('[data-dock-hide]');
    var visible = new Set();
    var first = watched[0];
    function update() {
      var pastFirst = first ? first.getBoundingClientRect().bottom < 0 : true;
      dock.classList.toggle('show', pastFirst && visible.size === 0);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      update();
    });
    watched.forEach(function (w) { io.observe(w); });
    window.addEventListener('scroll', update, { passive: true });
  }

  /* ---------- 3. cartão que inclina com o mouse ---------- */
  var tilt = document.querySelector('[data-tilt]');
  if (tilt && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var area = tilt.closest('[data-tilt-area]') || tilt;
    var sheen = tilt.querySelector('.sheen');
    var cur = { x: 0, y: 0 }, tgt = { x: 0, y: 0 }, raf = null;
    function step() {
      cur.x += (tgt.x - cur.x) * 0.12;
      cur.y += (tgt.y - cur.y) * 0.12;
      tilt.style.transform = 'perspective(1100px) rotateX(' + (-cur.y * 7).toFixed(2) + 'deg) rotateY(' + (cur.x * 9).toFixed(2) + 'deg)';
      if (sheen) sheen.style.transform = 'translate(' + (cur.x * 30).toFixed(1) + '%, ' + (cur.y * 30).toFixed(1) + '%)';
      if (Math.abs(tgt.x - cur.x) > 0.001 || Math.abs(tgt.y - cur.y) > 0.001) raf = requestAnimationFrame(step); else raf = null;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(step); }
    area.addEventListener('pointermove', function (e) {
      var r = tilt.getBoundingClientRect();
      tgt.x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width), -0.6, 0.6);
      tgt.y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height), -0.6, 0.6);
      kick();
    });
    area.addEventListener('pointerleave', function () { tgt.x = 0; tgt.y = 0; kick(); });
  }
})();
