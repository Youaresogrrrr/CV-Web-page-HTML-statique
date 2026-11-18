(function () {
  "use strict";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Bascule thème clair / sombre (mémorisée) */
  var STORAGE_KEY = "theme-preference";
  var btn = document.getElementById("theme-toggle");
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  function syncTheme(theme) {
    var isLight = theme === "light";
    if (btn) btn.setAttribute("aria-label", isLight ? "Activer le thème sombre" : "Activer le thème clair");
    if (metaTheme) metaTheme.setAttribute("content", isLight ? "#f3f3f1" : "#1e2026");
  }
  syncTheme(root.getAttribute("data-theme") || "dark");

  if (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      syncTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    });
  }

  /* 2. Apparition des sections au défilement */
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

  /* 3. Barre de progression + lien actif dans la navigation */
  var bar = document.querySelector(".progress-bar");
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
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
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";

    var line = window.innerHeight * 0.35;
    var index = -1;
    var lastTop = null;
    sections.forEach(function (s, i) {
      if (!s) return;
      var top = s.getBoundingClientRect().top;
      /* deux cartes côte à côte : on garde la première de la rangée */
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

  /* 4. Halo lumineux qui suit la souris sur les cartes */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* 5. Terminal : les mots s'écrivent et s'effacent */
  var typed = document.querySelector(".typed");
  if (typed && !reduceMotion) {
    var words = ["maintenance", "réseau", "support", "dépannage", "baie_de_brassage"];
    var w = 0;
    var c = words[0].length;
    var deleting = true;

    var tick = function () {
      var word = words[w];
      if (deleting) {
        c--;
        typed.textContent = word.slice(0, c);
        if (c === 0) {
          deleting = false;
          w = (w + 1) % words.length;
          return setTimeout(tick, 350);
        }
        return setTimeout(tick, 45);
      }
      c++;
      typed.textContent = word.slice(0, c);
      if (c === word.length) {
        deleting = true;
        return setTimeout(tick, 1800);
      }
      setTimeout(tick, 90);
    };
    setTimeout(tick, 2200);
  }
})();
