(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     1. Océan de particules + portrait en particules (canvas 2D)
     ========================================================= */
  function initParticles() {
    var canvas = document.getElementById("particles");
    if (!canvas || !canvas.getContext) return;
    if (reduceMotion) { canvas.style.display = "none"; return; }

    var ctx = canvas.getContext("2d");
    var stage = document.getElementById("presentation");
    var W = 0, H = 0, F = 1, DPR = 1, wide = false, oceanY = 0.62;
    var faceP = [];     /* particules qui passent de l'océan au visage */
    var oceanP = [];    /* particules qui restent dans l'océan */
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var last = 0;
    var running = false;
    var formed = 0;
    var step = 3;        /* 1 = toutes les particules, 2 = une sur deux, etc. (démarre prudemment) */
    var calm = 0;        /* nombre d'images rapides d'affilée */

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      F = Math.min(W, H) * 0.95;
      wide = W >= 896;
      /* hauteur de l'océan : ses vagues proches touchent le bas de l'écran (portrait ou paysage) */
      oceanY = 1.3 * (H * 0.5) / F * 0.97;
    }

    /* position d'un point de l'océan (vagues animées) */
    function oceanPos(p, t, out) {
      var Z = 1.3 + p.v * p.v * 5.2;
      var X = (p.u - 0.5) * Z * (W / F) * 1.15;
      var Y = oceanY
        + 0.035 * Math.sin(X * 2.2 + t * 0.9)
        + 0.03 * Math.sin(Z * 1.7 - t * 1.2)
        + 0.018 * Math.sin((X + Z) * 3.1 + t * 1.7);
      out.X = X; out.Y = Y; out.Z = Z;
    }

    function makeOceanSlot(p) {
      p.u = Math.random();
      p.v = Math.random();
      return p;
    }

    /* Construit les particules du visage depuis img/face.bin.
       Ce fichier (21 Ko) a été calculé une seule fois à partir de ma photo :
       7 000 points de 3 octets (x, y sur une grille 150×224, luminosité), déjà triés
       par luminosité. Aucune photo n'est publiée et aucun calcul lourd n'est fait au chargement. */
    function buildFace(buf) {
      var a = new Uint8Array(buf);
      var n = Math.floor(a.length / 3);
      var stride = wide ? 1 : 2;          /* mobile : un point sur deux */
      var iw = 150, ih = 224;
      for (var i = 0; i < n; i += stride) {
        var px = a[i * 3], py = a[i * 3 + 1];
        var nx = px / iw, ny = py / ih;
        var lx = (px + Math.random() - 0.5 - iw / 2) / ih;
        var ly = (py + Math.random() - 0.5 - ih / 2) / ih;
        /* profondeur : tête en ellipsoïde + buste plus plat */
        var hx = (nx - 0.5) * (iw / ih) / 0.3, hy = (ny - 0.36) / 0.32;
        var head = Math.sqrt(Math.max(0, 1 - hx * hx - hy * hy)) * 0.22;
        var bx = (nx - 0.5) * (iw / ih) / 0.6;
        var body = ny > 0.6 ? Math.sqrt(Math.max(0, 1 - bx * bx)) * 0.1 : 0;
        faceP.push(makeOceanSlot({
          lx: lx,
          ly: ly,
          lz: -(Math.max(head, body) + Math.random() * 0.012),
          b: a[i * 3 + 2] / 255,
          p: 0,
          speed: 0.45 + Math.random() * 0.9,
          lift: 0.08 + Math.random() * 0.4,
          swirl: (Math.random() - 0.5) * 0.5
        }));
      }
    }

    var A = { X: 0, Y: 0, Z: 0 };

    function frame(now) {
      if (!running) return;
      if (document.hidden) { running = false; return; }
      /* 30 images/s maximum : largement suffisant et deux fois moins de calcul */
      if (now - last < 32) { requestAnimationFrame(frame); return; }
      var dt = Math.min((now - last) / 1000, 0.25);   /* basé sur le temps réel, même si l'écran rame */
      last = now;
      var cost0 = performance.now();
      var t = now / 1000;

      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;

      /* où est la section Profil ? */
      var rect = stage.getBoundingClientRect();
      var target = rect.top < H * 0.7 && rect.bottom > H * 0.3 ? 1 : 0;
      var dim = rect.bottom < H * 0.2 ? 0.5 : 1;
      /* l'océan s'efface un peu quand le portrait est formé */
      formed += ((target ? 1 : 0) - formed) * Math.min(dt * 1.5, 1);
      var oceanDim = dim * (1 - formed * 0.55);

      /* placement du visage dans la scène */
      var Zc = 2.4;
      var hs = wide ? Math.min(H * 0.8, rect.height * 0.8) : H * 0.33;
      var sx = wide ? W * 0.72 : W * 0.5;
      var sy = wide ? rect.top + rect.height / 2 : rect.top + H * 0.29;
      var hw = hs * Zc / F;
      var Xc = (sx - W / 2) * Zc / F;
      var Yc = (sy - H / 2) * Zc / F;
      var yaw = Math.sin(t * 0.35) * 0.18 + mouse.x * 0.5;
      var pitch = mouse.y * 0.18;
      var cy = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#f5c518";
      var cx = W / 2, cyS = H / 2;

      var i, p, X, Y, Z, a, s, e;

      /* océan seul (step > 1 = qualité réduite sur machine lente) */
      for (i = 0; i < oceanP.length; i += step) {
        p = oceanP[i];
        oceanPos(p, t, A);
        Z = A.Z;
        X = cx + A.X / Z * F;
        Y = cyS + A.Y / Z * F;
        if (X < -4 || X > W + 4 || Y < -4 || Y > H + 4) continue;
        a = 0.42 * Math.max(0.08, Math.min(1, 1.5 - Z / 4.5)) * oceanDim;
        s = Math.max(0.7, Math.min(2.4, 2.8 / Z));
        ctx.globalAlpha = a;
        ctx.fillRect(X, Y, s, s);
      }

      /* particules du visage (les plus claires en jaune pâle) */
      var pale = false;
      var faceStep = Math.ceil(step / 2);   /* le visage est allégé deux fois moins que l'océan */
      for (i = 0; i < faceP.length; i += faceStep) {
        p = faceP[i];
        if (!pale && p.b > 0.72) { pale = true; ctx.fillStyle = "#ffe9a3"; }
        if (p.p < target) p.p = Math.min(1, p.p + dt * p.speed);
        else if (p.p > target) p.p = Math.max(0, p.p - dt * p.speed * 1.3);
        e = p.p * p.p * (3 - 2 * p.p);

        oceanPos(p, t, A);
        if (e > 0) {
          var x1 = p.lx * cy + p.lz * syw;
          var z1 = -p.lx * syw + p.lz * cy;
          var y2 = p.ly * cp - z1 * sp;
          var z2 = p.ly * sp + z1 * cp;
          var fx = Xc + x1 * hw, fy = Yc + y2 * hw, fz = Zc + z2 * hw;
          var arc = Math.sin(e * Math.PI);
          A.X += (fx - A.X) * e + arc * p.swirl;
          A.Y += (fy - A.Y) * e - arc * p.lift;
          A.Z += (fz - A.Z) * e;
        }
        Z = A.Z;
        if (Z < 0.3) continue;
        X = cx + A.X / Z * F;
        Y = cyS + A.Y / Z * F;
        if (X < -4 || X > W + 4 || Y < -4 || Y > H + 4) continue;
        var oa = 0.42 * Math.max(0.08, Math.min(1, 1.5 - Z / 4.5));
        a = (oa + (p.b - oa) * e) * dim;
        var so = Math.max(0.7, Math.min(2.4, 2.8 / Z));
        s = so + (1.7 - so) * e;
        ctx.globalAlpha = a;
        ctx.fillRect(X, Y, s, s);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      /* qualité adaptative : on garde chaque image sous ~18 ms pour ne jamais bloquer le processeur */
      var cost = performance.now() - cost0;
      if (cost > 20 && step < 6) { step++; calm = 0; }          /* image lente : on allège tout de suite */
      else if (cost < 6) {                                        /* on ne remonte qu'après ~2 s de calme */
        calm++;
        if (calm > 60 && step > 1) { step--; calm = 0; }
      } else calm = 0;

      requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }

    resize();
    var oceanCount = wide ? 2800 : 1400;
    for (var j = 0; j < oceanCount; j++) oceanP.push(makeOceanSlot({}));

    /* 1) une image fixe de l'océan, tout de suite : l'écran est complet et ne bouge plus */
    last = -1000;
    running = true;
    frame(performance.now());
    running = false;

    /* 2) l'animation démarre au premier geste du visiteur (ou après 8 s sans geste) :
          rien ne bouge pendant le chargement, donc Speed Index minimal */
    var activated = false;
    var gestures = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
    function activate() {
      if (activated) return;
      activated = true;
      root.classList.add("anim-on");
      gestures.forEach(function (g) { window.removeEventListener(g, activate, { passive: true }); });
      if (window.fetch) {
        fetch("img/face.bin?v=7")
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(function (buf) { buildFace(buf); start(); }, start);   /* en cas d'échec : l'océan seul */
      } else {
        start();
      }
    }
    gestures.forEach(function (g) { window.addEventListener(g, activate, { passive: true }); });
    var fallback = function () { setTimeout(activate, 8000); };
    if (document.readyState === "complete") fallback();
    else window.addEventListener("load", fallback);

    window.addEventListener("resize", function () {
      resize();
      if (!running) { last = -1000; running = true; frame(performance.now()); running = false; }
    });
    window.addEventListener("pointermove", function (ev) {
      mouse.tx = (ev.clientX / W) * 2 - 1;
      mouse.ty = (ev.clientY / H) * 2 - 1;
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && activated) start();
    });
  }

  /* le script est chargé avec defer : la page est déjà analysée, on prépare le fond tout de suite */
  initParticles();

  /* =========================================================
     2. Apparition des panneaux au défilement
     ========================================================= */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* =========================================================
     3. Lien actif dans le menu HUD
     ========================================================= */
  var links = Array.prototype.slice.call(document.querySelectorAll('.hud a[href^="#"]'));
  var sections = links.map(function (a) {
    return document.getElementById(a.getAttribute("href").slice(1));
  });
  var current = null;
  var ticking = false;

  function setActive(index) {
    links.forEach(function (a) { a.removeAttribute("aria-current"); });
    var a = links[index];
    if (!a) return;
    a.setAttribute("aria-current", "true");
    var ul = a.parentNode.parentNode;
    if (ul.scrollWidth > ul.clientWidth) {
      ul.scrollTo({ left: a.parentNode.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
    }
  }

  function update() {
    ticking = false;
    var max = root.scrollHeight - root.clientHeight;
    var y = window.scrollY || root.scrollTop;
    var line = window.innerHeight * 0.4;
    var index = 0;
    var lastTop = null;
    sections.forEach(function (s, i) {
      if (!s) return;
      var top = s.getBoundingClientRect().top;
      if (top <= line && (lastTop === null || Math.abs(top - lastTop) > 2)) {
        index = i;
        lastTop = top;
      }
    });
    if (max > 0 && max - y < 4) index = sections.length - 1;
    if (index !== current) {
      current = index;
      setActive(index);
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
