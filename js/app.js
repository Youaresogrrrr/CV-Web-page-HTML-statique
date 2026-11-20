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

    /* Tête en 3D : img/head3d-hd.bin (ordinateur) ou head3d-sd.bin (mobile).
       Modèle reconstruit une seule fois à partir d'une vidéo où la caméra fait le tour de ma tête :
       chaque image a été détourée, puis un bloc de petits cubes a été « sculpté » en retirant tout ce qui
       sortait des silhouettes (volume par silhouettes). La surface restante a été colorée avec l'image
       où chaque point est le mieux vu. Fichier : en-tête de 4 octets (version, nombre de points sur 3 octets),
       puis 7 octets par point : x, y, z, luminosité, normale (nx, ny, nz). Aucune image n'est publiée. */
    var hasHead = false;

    function buildFace(buf) {
      var a = new Uint8Array(buf);
      var n = a[1] | (a[2] << 8) | (a[3] << 16);
      if (a[0] !== 3 || !n || a.length < 4 + n * 7) return;
      for (var i = 0; i < n; i++) {
        var o = 4 + i * 7;
        faceP.push(makeOceanSlot({
          /* coordonnées ramenées à une hauteur de grille de 255 (même échelle qu'avant), petite variation aléatoire */
          hx: (a[o] - 128 + (Math.random() - 0.5) * 1.4) / 255,
          hy: (a[o + 1] - 128 + (Math.random() - 0.5) * 1.4) / 255,
          hz: (a[o + 2] - 128 + (Math.random() - 0.5) * 1.4) / 255,
          b: a[o + 3] / 255,
          nx: (a[o + 4] - 128) / 127,
          ny: (a[o + 5] - 128) / 127,
          nz: (a[o + 6] - 128) / 127,
          p: 0,
          speed: 0.45 + Math.random() * 0.9,
          lift: 0.08 + Math.random() * 0.4,
          swirl: (Math.random() - 0.5) * 0.5
        }));
      }
      hasHead = true;
    }

    /* angle de la tête (radians) : suit un peu la souris, tourne à 360° au glisser */
    var userTurn = 0, userTurnTarget = 0;
    var dragTurn = 0;          /* rotation donnée en faisant glisser (souris ou doigt) */
    var dragging = false;
    var lastTurn = -1e9;       /* moment du dernier glissement (pour revenir de face ensuite) */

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

      /* placement du portrait dans la scène */
      var Zc = 2.4;
      var hs = wide ? Math.min(H * 0.6, rect.height * 0.6) : H * 0.34;
      var sx = wide ? W * 0.72 : W * 0.5;
      var sy = wide ? rect.top + rect.height / 2 : rect.top + H * 0.27;
      var hw = hs * Zc / F;
      var Xc = (sx - W / 2) * Zc / F;
      var Yc = (sy - H / 2) * Zc / F;

      /* rotation 3D : pas de rotation automatique. La tête reste de face et suit un peu la souris
         (±20° à gauche/droite, ±8° en haut/bas) ; on la fait tourner à 360° en la faisant glisser.
         Lâchée, elle revient de face après 2,5 s. */
      var TWO_PI = Math.PI * 2;
      if (!dragging && performance.now() - lastTurn > 2500) {
        var home = Math.round(dragTurn / TWO_PI) * TWO_PI;   /* face la plus proche */
        dragTurn += (home - dragTurn) * Math.min(dt * 2, 1);
      }
      userTurnTarget = dragTurn + (dragging ? 0 : mouse.x * 0.35);
      userTurn += (userTurnTarget - userTurn) * Math.min(dt * 6, 1);
      var pitch = mouse.y * 0.14;
      var cY = Math.cos(userTurn), sY = Math.sin(userTurn), cP = Math.cos(pitch), sP = Math.sin(pitch);
      /* lumière venant d'en haut à gauche, un peu de face */
      var LX = -0.35, LY = -0.45, LZ = 0.82;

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

      /* particules de la tête 3D */
      var faceStep = Math.ceil(step / 2);   /* le visage est allégé deux fois moins que l'océan */
      for (i = 0; i < faceP.length; i += faceStep) {
        p = faceP[i];
        if (p.p < target) p.p = Math.min(1, p.p + dt * p.speed);
        else if (p.p > target) p.p = Math.max(0, p.p - dt * p.speed * 1.3);
        e = p.p * p.p * (3 - 2 * p.p);

        oceanPos(p, t, A);
        var pb = 0.42, vis = 1;
        if (e > 0) {
          /* vraie rotation 3D (gauche/droite puis haut/bas) */
          var x1 = p.hx * cY + p.hz * sY, z1 = -p.hx * sY + p.hz * cY;
          var y2 = p.hy * cP - z1 * sP, z2 = p.hy * sP + z1 * cP;
          var nx1 = p.nx * cY + p.nz * sY, nz1 = -p.nx * sY + p.nz * cY;
          var ny2 = p.ny * cP - nz1 * sP, nz2 = p.ny * sP + nz1 * cP;
          /* face cachée : un point dont la normale ne regarde pas le spectateur n'est pas dessiné */
          vis = nz2 < -0.05 ? 0 : 1;
          var light = nx1 * LX + ny2 * LY + nz2 * LZ;
          pb = Math.min(1, p.b * (0.62 + 0.58 * Math.max(0, light)));
          var fx = Xc + x1 * hw, fy = Yc + y2 * hw, fz = Zc - z2 * hw;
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
        a = (oa + (pb - oa) * e) * dim * (1 - e + e * vis);
        if (a < 0.01) continue;
        var so = Math.max(0.7, Math.min(2.4, 2.8 / Z));
        s = so + (1.45 - so) * e;   /* points fins une fois le portrait formé */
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
        fetch(wide ? "img/head3d-hd.bin?v=10" : "img/head3d-sd.bin?v=10")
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
      if (ev.pointerType === "touch") return;      /* au doigt, on utilise le glissement ci-dessous */
      mouse.tx = (ev.clientX / W) * 2 - 1;
      mouse.ty = (ev.clientY / H) * 2 - 1;
    }, { passive: true });
    /* ordinateur : cliquer-glisser hors des panneaux de texte fait tourner la tête */
    var dragX = 0;
    function onInteractive(el) {
      return el && el.closest && el.closest(".panel, .hud, a, button, input, textarea");
    }
    window.addEventListener("pointerdown", function (ev) {
      if (ev.pointerType === "touch" || ev.button !== 0 || !hasHead || onInteractive(ev.target)) return;
      dragging = true;
      dragX = ev.clientX;
      root.classList.add("dragging");
    });
    window.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      dragTurn += (ev.clientX - dragX) / W * Math.PI * 2;   /* traverser l'écran = un tour complet */
      dragX = ev.clientX;
      lastTurn = performance.now();
    }, { passive: true });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      lastTurn = performance.now();
      root.classList.remove("dragging");
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    /* mobile : glisser le doigt horizontalement fait tourner la tête ;
       un geste plutôt vertical reste un défilement normal */
    var touchX = null, touchY = 0, touchMode = 0;   /* 0 = indécis, 1 = rotation, 2 = défilement */
    window.addEventListener("touchstart", function (ev) {
      if (!ev.touches || !ev.touches[0]) { touchX = null; return; }
      touchX = ev.touches[0].clientX;
      touchY = ev.touches[0].clientY;
      touchMode = 0;
    }, { passive: true });
    window.addEventListener("touchmove", function (ev) {
      if (touchX === null || !hasHead || !ev.touches || !ev.touches[0]) return;
      var x = ev.touches[0].clientX, y = ev.touches[0].clientY;
      if (touchMode === 0 && (Math.abs(x - touchX) > 8 || Math.abs(y - touchY) > 8)) {
        touchMode = Math.abs(x - touchX) > Math.abs(y - touchY) ? 1 : 2;
      }
      if (touchMode === 1) {
        dragging = true;
        dragTurn += (x - touchX) / W * Math.PI * 2;
        lastTurn = performance.now();
      }
      touchX = x;
      touchY = y;
    }, { passive: true });
    window.addEventListener("touchend", function () { touchX = null; if (touchMode === 1) endDrag(); }, { passive: true });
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
