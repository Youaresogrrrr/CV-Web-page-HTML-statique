(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var BOOT_KEY = "sdb-booted";
  var app = document.getElementById("app");

  /* ---------- 1. Écran de démarrage BIOS ---------- */
  function powerOn() {
    root.classList.add("is-on");
    startAscii();
  }

  var boot = document.getElementById("boot");
  if (boot && !root.classList.contains("booted")) {
    boot.style.animation = "none"; /* annule la sécurité CSS : le JS fonctionne */
    if (app) app.inert = true;
    var lines = boot.querySelectorAll(".boot-lines li");
    var startBtn = boot.querySelector(".boot-start");
    var timers = [];
    var started = false;

    Array.prototype.forEach.call(lines, function (li, i) {
      timers.push(setTimeout(function () { li.classList.add("on"); }, 250 + i * 230));
    });
    if (startBtn) startBtn.focus();

    var start = function () {
      if (started) return;
      started = true;
      timers.forEach(clearTimeout);
      try { sessionStorage.setItem(BOOT_KEY, "1"); } catch (e) {}
      boot.classList.add("off");
      setTimeout(function () {
        root.classList.add("booted");
        if (app) {
          app.inert = false;
          app.classList.add("turn-on");
        }
        var h1 = document.getElementById("titre");
        if (h1) h1.focus({ preventScroll: true });
        powerOn();
      }, 450);
    };
    if (startBtn) startBtn.addEventListener("click", start);
    document.addEventListener("keydown", function (e) {
      if (!started && (e.key === "Escape" || e.key === "Enter")) {
        e.preventDefault();
        start();
      }
    });
  } else {
    powerOn();
  }

  var reboot = document.getElementById("reboot");
  if (reboot) {
    reboot.addEventListener("click", function () {
      try { sessionStorage.removeItem(BOOT_KEY); } catch (e) {}
      window.scrollTo(0, 0);
      window.location.reload();
    });
  }

  /* ---------- 2. Champ de caractères ASCII qui dessine « SD » ---------- */
  function startAscii() {
    var canvas = document.getElementById("ascii");
    if (!canvas || !canvas.getContext || canvas.dataset.running) return;
    canvas.dataset.running = "1";
    var ctx = canvas.getContext("2d");
    var CHARS = "01<>/\\{}[]#$%&*+=?!;:ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    var CW = 10, CH = 15;           /* taille d'une cellule en px CSS */
    var cols = 0, rows = 0, grid, mask;
    var mouse = { x: -9999, y: -9999 };
    var visible = true, last = 0, scan = 0;

    function rand() { return (Math.random() * CHARS.length) | 0; }

    function resize() {
      /* clientWidth/Height : taille réelle, même pendant l'animation d'allumage */
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CW);
      rows = Math.ceil(h / CH);
      grid = new Uint8Array(cols * rows);
      for (var i = 0; i < grid.length; i++) grid[i] = rand();

      /* masque : on écrit « SD » en petit, puis on lit les pixels */
      var off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      var o = off.getContext("2d");
      var k = CW / CH;              /* compense les cellules plus hautes que larges */
      o.save();
      o.scale(1, k);
      var fs = Math.min(cols * 0.55, (rows / k) * 0.95);
      o.font = "900 " + fs + "px system-ui, 'Segoe UI', Arial, sans-serif";
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#fff";
      o.fillText("SD", cols / 2, rows / k / 2 + fs * 0.05);
      o.restore();
      var data = o.getImageData(0, 0, cols, rows).data;
      mask = new Float32Array(cols * rows);
      for (var j = 0; j < mask.length; j++) mask[j] = data[j * 4 + 3] / 255;
    }

    function draw() {
      ctx.clearRect(0, 0, cols * CW, rows * CH);
      ctx.font = "600 13px Consolas, 'Cascadia Mono', Menlo, monospace";
      ctx.textBaseline = "top";
      scan = (scan + 0.6) % (rows + 16);
      var bright = null;
      for (var y = 0; y < rows; y++) {
        var band = Math.max(0, 1 - Math.abs(y - scan + 8) / 4);
        for (var x = 0; x < cols; x++) {
          var i = y * cols + x;
          var m = mask[i];
          var dx = x * CW + CW / 2 - mouse.x;
          var dy = y * CH + CH / 2 - mouse.y;
          var near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 90);
          if (Math.random() < 0.012 + m * 0.03 + near * 0.25) grid[i] = rand();
          var a = 0.13 + m * 0.8 + near * 0.55 + band * 0.22;
          var isBright = m > 0.5 || near > 0.4;
          if (isBright !== bright) {
            bright = isBright;
            ctx.fillStyle = isBright ? "#ffe169" : "#f5c518";
          }
          ctx.globalAlpha = a > 1 ? 1 : a;
          ctx.fillText(CHARS[grid[i]], x * CW, y * CH);
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(t) {
      if (!visible || document.hidden) { last = 0; return; }
      if (t - last > 45) { last = t; draw(); }
      requestAnimationFrame(loop);
    }

    resize();
    draw();
    if (reduceMotion) return;   /* image fixe si « réduire les animations » */

    canvas.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
    window.addEventListener("resize", function () { resize(); draw(); });

    /* pause quand le canvas n'est pas à l'écran ou que l'onglet est caché */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) requestAnimationFrame(loop);
      }).observe(canvas);
    } else {
      requestAnimationFrame(loop);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && visible) requestAnimationFrame(loop);
    });
  }

  /* ---------- 3. Apparition des sections au défilement ---------- */
  document.querySelectorAll(".stagger").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (el, i) {
      el.style.setProperty("--i", i);
    });
  });
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- 4. Section active dans la barre d'état ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.statusbar a[href^="#"]'));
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
      ul.scrollTo({
        left: a.parentNode.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2,
        behavior: reduceMotion ? "auto" : "smooth"
      });
    }
  }

  function update() {
    ticking = false;
    var max = root.scrollHeight - root.clientHeight;
    var y = window.scrollY || root.scrollTop;
    var line = window.innerHeight * 0.35;
    var index = -1;
    var lastTop = null;
    sections.forEach(function (s, i) {
      if (!s) return;
      var top = s.getBoundingClientRect().top;
      /* deux fenêtres côte à côte : on garde la première de la rangée */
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

  /* ---------- 5. Raccourcis clavier 1 à 6 ---------- */
  document.addEventListener("keydown", function (e) {
    if (!root.classList.contains("booted") || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.target.isContentEditable) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= sections.length && sections[n - 1]) {
      e.preventDefault();
      sections[n - 1].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  });

  /* ---------- 6. Horloge de la barre d'état ---------- */
  var clock = document.getElementById("clock");
  function tickClock() {
    var d = new Date();
    clock.textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  if (clock) {
    tickClock();
    setInterval(tickClock, 15000);
  }
})();
