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
    var step = 2;        /* 1 = toutes les particules, 2 = une sur deux, etc. (démarre prudemment) */
    var costAvg = 10;    /* temps moyen de dessin d'une image (ms) */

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

    /* construit les particules du visage à partir de la photo */
    function buildFace(img) {
      var iw = 150, ih = 224;
      var off = document.createElement("canvas");
      off.width = iw;
      off.height = ih;
      var o = off.getContext("2d", { willReadFrequently: true });
      var data;
      try {
        o.drawImage(img, 0, 0, iw, ih);
        data = o.getImageData(0, 0, iw, ih).data;
      } catch (e) {
        return false;   /* ex. ouverture en file:// : on garde seulement l'océan */
      }

      var lum = new Float32Array(iw * ih);
      var keep = new Uint8Array(iw * ih);
      for (var i = 0; i < iw * ih; i++) {
        var r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
        /* fond = mur/plafond clairs et peu colorés */
        keep[i] = (lum[i] > 120 && mx - mn < 35) ? 0 : 1;
      }

      var cand = [];
      for (var y = 1; y < ih - 1; y++) {
        for (var x = 1; x < iw - 1; x++) {
          var k = y * iw + x;
          if (!keep[k]) continue;
          var edge = Math.abs(lum[k + 1] - lum[k - 1]) + Math.abs(lum[k + iw] - lum[k - iw]);
          var l = lum[k] / 255;
          var w = 0.05 + 1.15 * Math.pow(l, 2) + Math.min(edge / 220, 0.3);
          cand.push(x, y, l, w);
        }
      }
      if (!cand.length) return false;

      var target = wide ? 7000 : 3500;
      var n = cand.length / 4;
      var tries = 0;
      while (faceP.length < target && tries < target * 30) {
        tries++;
        var c = ((Math.random() * n) | 0) * 4;
        if (Math.random() > Math.min(cand[c + 3], 1)) continue;
        var nx = cand[c] / iw, ny = cand[c + 1] / ih, lv = cand[c + 2];
        var lx = (cand[c] + Math.random() - 0.5 - iw / 2) / ih;
        var ly = (cand[c + 1] + Math.random() - 0.5 - ih / 2) / ih;
        /* profondeur : tête en ellipsoïde + buste plus plat */
        var hx = (nx - 0.5) * (iw / ih) / 0.3, hy = (ny - 0.36) / 0.32;
        var head = Math.sqrt(Math.max(0, 1 - hx * hx - hy * hy)) * 0.22;
        var bx = (nx - 0.5) * (iw / ih) / 0.6;
        var body = ny > 0.6 ? Math.sqrt(Math.max(0, 1 - bx * bx)) * 0.1 : 0;
        faceP.push(makeOceanSlot({
          lx: lx,
          ly: ly,
          lz: -(Math.max(head, body) + Math.random() * 0.012),
          b: 0.15 + 0.85 * Math.pow(lv, 1.1),
          p: 0,
          speed: 0.45 + Math.random() * 0.9,
          lift: 0.08 + Math.random() * 0.4,
          swirl: (Math.random() - 0.5) * 0.5
        }));
      }
      /* tri par luminosité : un seul changement de couleur par image */
      faceP.sort(function (m, q) { return m.b - q.b; });
      return true;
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
      for (i = 0; i < faceP.length; i += step) {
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
      costAvg = costAvg * 0.85 + cost * 0.15;
      if (costAvg > 18 && step < 5) { step++; costAvg = 10; }
      else if (costAvg < 6 && step > 1) { step--; costAvg = 10; }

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

    var img = new Image();
    img.decoding = "async";
    img.src = "img/sacha-400.webp";   /* même fichier que la photo : déjà en cache */
    var go = function () { buildFace(img); start(); };
    if (img.decode) img.decode().then(go, start); else img.onload = go;

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (ev) {
      mouse.tx = (ev.clientX / W) * 2 - 1;
      mouse.ty = (ev.clientY / H) * 2 - 1;
    }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) start();
    });
  }

  /* on démarre une fois la page chargée ET au repos, pour ne pas ralentir l'affichage */
  function startWhenIdle() {
    var later = function () { setTimeout(initParticles, 1500); };
    if ("requestIdleCallback" in window) window.requestIdleCallback(later, { timeout: 2500 });
    else later();
  }
  if (document.readyState === "complete") startWhenIdle();
  else window.addEventListener("load", startWhenIdle);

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
