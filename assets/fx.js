/* Ahuja Infosystems — live 3D hero (three.js), scroll reveals, card tilt */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- scroll reveal ---------- */
  var sel = ".sec h2,.sec .lead,.card,.feat>div,.proj>div,.why>div,.steps li,.pt,.inds span,.brands figure,.about2>div,.rev>div,.tb>div,.faq details,.pimgs figure,.stats .in>div,.cbox";
  var els = document.querySelectorAll(sel);
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el, i) {
      el.classList.add("rv");
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 8) * 60 + "ms";
      io.observe(el);
    });
  }

  /* ---------- glow-follow + 3D tilt on cards ---------- */
  if (!reduce && matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card,.of,.proj>div,.why>div").forEach(function (c) {
      c.addEventListener("mousemove", function (ev) {
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
        c.style.transform = "perspective(800px) rotateX(" + ((0.5 - y) * 7).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 9).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("mouseleave", function () { c.style.transform = ""; });
    });
  }

  /* ---------- 3D network globe ---------- */
  var cv = document.querySelector(".hero .fx");
  if (!cv) return;
  function start() {
    if (!window.THREE) return fallback();
    var T = window.THREE, host = cv.parentElement;
    var R;
    try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return fallback(); }
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    var scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 100);
    cam.position.set(0, 0, 6.2);
    var small = window.innerWidth < 760;
    var group = new T.Group(); scene.add(group);

    // points on a sphere (fibonacci)
    var N = small ? 420 : 900, rad = 2.1, pos = new Float32Array(N * 3), pts = [];
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
      var v = new T.Vector3(Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad);
      pts.push(v); pos.set([v.x, v.y, v.z], i * 3);
    }
    var gp = new T.BufferGeometry(); gp.setAttribute("position", new T.BufferAttribute(pos, 3));
    var dotTex = (function () { var c = document.createElement("canvas"); c.width = c.height = 64; var g = c.getContext("2d");
      var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.3, "rgba(120,240,255,.9)"); gr.addColorStop(1, "rgba(46,230,214,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    var mp = new T.PointsMaterial({ size: small ? 0.075 : 0.06, map: dotTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0x8ff6ff });
    group.add(new T.Points(gp, mp));

    // short links between near neighbours (network mesh)
    var lp = [];
    for (i = 0; i < N; i += small ? 3 : 2) {
      for (var j = i + 1; j < Math.min(N, i + 40); j++) {
        if (pts[i].distanceTo(pts[j]) < 0.36) { lp.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z); }
      }
    }
    var gl = new T.BufferGeometry(); gl.setAttribute("position", new T.BufferAttribute(new Float32Array(lp), 3));
    group.add(new T.LineSegments(gl, new T.LineBasicMaterial({ color: 0x4f7cff, transparent: true, opacity: 0.22, blending: T.AdditiveBlending })));

    // glowing arcs (data links) between random points
    var arcs = [], arcMat = new T.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.75, blending: T.AdditiveBlending });
    function arc() {
      var a = pts[(Math.random() * N) | 0], b = pts[(Math.random() * N) | 0];
      if (a.distanceTo(b) < 1.2) return;
      var mid = a.clone().add(b).multiplyScalar(0.5); mid.setLength(rad + a.distanceTo(b) * 0.45);
      var curve = new T.QuadraticBezierCurve3(a, mid, b), p = curve.getPoints(60);
      var g = new T.BufferGeometry().setFromPoints(p); g.setDrawRange(0, 0);
      var line = new T.Line(g, arcMat.clone()); group.add(line); arcs.push({ l: line, t: 0 });
    }
    for (i = 0; i < (small ? 6 : 12); i++) arc();

    // outer ring + floating dust
    var ring = new T.Mesh(new T.TorusGeometry(2.75, 0.006, 8, 200), new T.MeshBasicMaterial({ color: 0xff9900, transparent: true, opacity: 0.5 }));
    ring.rotation.x = 1.25; group.add(ring);
    var ring2 = ring.clone(); ring2.scale.setScalar(1.12); ring2.rotation.x = 1.0; ring2.rotation.y = 0.5; ring2.material = new T.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.25 }); group.add(ring2);
    var D = small ? 160 : 340, dp = new Float32Array(D * 3);
    for (i = 0; i < D; i++) dp.set([(Math.random() - .5) * 16, (Math.random() - .5) * 9, (Math.random() - .5) * 6 - 2], i * 3);
    var gd = new T.BufferGeometry(); gd.setAttribute("position", new T.BufferAttribute(dp, 3));
    var dust = new T.Points(gd, new T.PointsMaterial({ size: 0.035, map: dotTex, transparent: true, opacity: .6, depthWrite: false, blending: T.AdditiveBlending, color: 0x9fb4ff }));
    scene.add(dust);

    function place() {
      var w = host.clientWidth, h = host.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      var wide = w > 860; group.position.set(wide ? 2.6 : 0, wide ? 0 : -0.4, wide ? 0 : -1.6); group.scale.setScalar(wide ? 1 : 0.95);
      if (document.querySelector(".hero.sm")) group.position.set(wide ? 3.4 : 1.8, 0, -1);
    }
    place(); new ResizeObserver(place).observe(host);

    var mx = 0, my = 0, tx = 0, ty = 0, on = true, last = 0;
    window.addEventListener("pointermove", function (e) { tx = (e.clientX / innerWidth - .5); ty = (e.clientY / innerHeight - .5); }, { passive: true });
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; if (on) requestAnimationFrame(loop); }).observe(host);
    var sy = 0; window.addEventListener("scroll", function () { sy = window.scrollY; }, { passive: true });

    function loop(t) {
      if (!on) return;
      var dt = Math.min((t - last) / 1000 || 0.016, 0.05); last = t;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      if (!reduce) {
        group.rotation.y += dt * 0.12; group.rotation.x = my * 0.4 + 0.15; group.rotation.z = mx * 0.15;
        ring.rotation.z += dt * 0.2; ring2.rotation.z -= dt * 0.12;
        dust.rotation.y += dt * 0.02; dust.position.y = sy * 0.0015;
        cam.position.x = mx * 0.6; cam.position.y = -my * 0.4; cam.lookAt(0, 0, 0);
        for (var k = arcs.length - 1; k >= 0; k--) {
          var a = arcs[k]; a.t += dt * 0.6;
          var n = 61, head = Math.min(n, Math.floor(a.t * n)), tail = Math.max(0, Math.floor((a.t - 0.7) * n));
          a.l.geometry.setDrawRange(tail, head - tail);
          a.l.material.opacity = 0.85 * Math.max(0, 1 - Math.max(0, a.t - 1.2));
          if (a.t > 2.2) { group.remove(a.l); a.l.geometry.dispose(); arcs.splice(k, 1); arc(); }
        }
      }
      R.render(scene, cam);
      if (!reduce) requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* lightweight 2D fallback (no WebGL / three.js blocked) */
  function fallback() {
    var g = cv.getContext("2d"), host = cv.parentElement, P = [], W, H;
    function size() { W = cv.width = host.clientWidth; H = cv.height = host.clientHeight; }
    size(); window.addEventListener("resize", size);
    for (var i = 0; i < 70; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 });
    (function f() {
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) { var p = P[i]; p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        g.fillStyle = "rgba(46,230,214,.8)"; g.fillRect(p.x, p.y, 2, 2);
        for (var j = i + 1; j < P.length; j++) { var q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 120) { g.strokeStyle = "rgba(79,124,255," + (1 - d / 120) * .35 + ")"; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); } } }
      if (!reduce) requestAnimationFrame(f);
    })();
  }

  function go(){ try { start(); } catch (err) { try { fallback(); } catch (e2) {} } }
  if (window.THREE) go(); else window.addEventListener("load", go);
})();

/* v3: 3D parallax on hero photos */
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sc = document.querySelector(".scene3d");
  if (sc && matchMedia("(hover: hover)").matches) {
    var base = [].map.call(sc.querySelectorAll(".ly"), function (l) { return { el: l, t: getComputedStyle(l).transform, d: +(l.dataset.d || 1) }; });
    window.addEventListener("mousemove", function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      base.forEach(function (b) { b.el.style.transform = (b.t === "none" ? "" : b.t) + " translate3d(" + (x * 18 * b.d) + "px," + (y * 14 * b.d) + "px,0)"; });
    }, { passive: true });
  }
  document.querySelectorAll(".shot3d").forEach(function (s) {
    var fr = s.querySelector(".fr"); if (!fr || !matchMedia("(hover: hover)").matches) return;
    s.addEventListener("mousemove", function (e) {
      var r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      fr.style.transform = "rotateY(" + (-8 + x * 14).toFixed(2) + "deg) rotateX(" + (4 - y * 10).toFixed(2) + "deg)";
    });
    s.addEventListener("mouseleave", function () { fr.style.transform = ""; });
  });
})();
