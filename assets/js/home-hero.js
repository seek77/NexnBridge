/* Home hero scroll scene. 66 slices start scattered, then converge into the Nex & Bridge mark as the page scrolls.
   Mark geometry (100x100): piers x6-26 and x74-94, span = diagonal wedge (26,6)-(74,94)-(74,60). */
(function () {
  var root = document.querySelector('.bs-hero');
  if (!root) return;
  var svg = root.querySelector('.bs-svg');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  var SLICES = 22, H = 88 / SLICES;
  var items = [];
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function place(el, x, y, w, h) {
    var ang = (rnd() - 0.5) * 160, sx = (rnd() - 0.5) * 100, sy = (rnd() - 0.5) * 100;
    items.push({ el: el, tx: x, ty: y, sx: sx + 50 - w / 2, sy: sy + 50 - h / 2, ang: ang, delay: rnd() * 0.28, cw: w / 2, ch: h / 2 });
  }
  function addRect(x, y, w, h, color) {
    var r = document.createElementNS(NS, 'rect');
    r.setAttribute('width', w.toFixed(3)); r.setAttribute('height', (h + 0.2).toFixed(3));
    r.setAttribute('fill', color); svg.appendChild(r); place(r, x, y, w, h);
  }
  function addPoly(pts, color) {
    // pts: absolute points; stored relative to the polygon's top-left so transform positions it
    var minx = Math.min.apply(null, pts.map(function (q) { return q[0]; }));
    var miny = Math.min.apply(null, pts.map(function (q) { return q[1]; }));
    var maxx = Math.max.apply(null, pts.map(function (q) { return q[0]; }));
    var maxy = Math.max.apply(null, pts.map(function (q) { return q[1]; }));
    var g = document.createElementNS(NS, 'polygon');
    g.setAttribute('points', pts.map(function (q) { return (q[0] - minx).toFixed(3) + ',' + (q[1] - miny).toFixed(3); }).join(' '));
    g.setAttribute('fill', color); svg.appendChild(g); place(g, minx, miny, maxx - minx, maxy - miny);
  }
  var SPAN_TOP = 6, SPAN_BOT = 94;
  function xl(y) { return 26 + (y - 6) * (48 / 88); }                        // long diagonal edge
  function xr(y) { return y <= 6 ? 26 : (y < 60 ? 26 + (y - 6) * (48 / 54) : 74); } // short diagonal edge
  for (var i = 0; i < SLICES; i++) {
    var y0 = 6 + i * H, y1 = y0 + H;
    addRect(6, y0, 20, H, '#0B1020');
    addRect(74, y0, 20, H, '#0B1020');
    var pts = [[xl(y0), y0], [xr(y0), y0], [xr(y1), y1], [xl(y1), y1]];
    if (xr(y0) - xl(y0) > 0.01 || xr(y1) - xl(y1) > 0.01) addPoly(pts, '#1B3FD8');
  }
  // exact final mark lives in the HTML (no-JS fallback); it is hidden while the scene plays
  var fin = svg.querySelector('.bs-final');
  if (fin) { fin.style.opacity = 0; svg.appendChild(fin); } else { fin = { style: {} }; }

  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var caps = root.querySelectorAll('.bs-caption p');
  var meter = root.querySelector('.bs-meter strong');
  var lastStage = -1, lastN = -1;

  function paint(p) {
    var conv = ease((p - 0.04) / 0.92);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var t = ease((p - 0.04 - it.delay * 0.5) / 0.62);
      var x = it.sx + (it.tx - it.sx) * t, y = it.sy + (it.ty - it.sy) * t, a = it.ang * (1 - t);
      it.el.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + a.toFixed(2) + ' ' + it.cw.toFixed(2) + ' ' + it.ch.toFixed(2) + ')');
    }
    var done = p >= 0.985;
    fin.style.opacity = done ? 1 : 0;
    for (var k = 0; k < items.length; k++) items[k].el.style.visibility = done ? 'hidden' : 'visible';
    var stage = p < 0.28 ? 0 : p < 0.74 ? 1 : 2;
    if (stage !== lastStage) {
      lastStage = stage;
      for (var c = 0; c < caps.length; c++) caps[c].classList.toggle('on', c === stage);
    }
    if (meter) {
      var n = Math.max(1, Math.round(4 - 3 * conv));
      if (n !== lastN) { lastN = n; meter.textContent = n; }
    }
  }

  if (reduce) { paint(1); caps.forEach(function (c, i) { c.classList.toggle('on', i === 2); }); return; }

  root.classList.add('is-live');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var r = root.getBoundingClientRect();
      var total = root.offsetHeight - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / (total * 0.86))) : 1;
      root.style.setProperty('--p', p.toFixed(4));
      paint(p);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
