/* Boineelo Moyo — portfolio interactions.
   No dependencies. Every feature degrades gracefully without JS or on older browsers. */
(function () {
  "use strict";

  var html = document.documentElement;
  var ROOT = html.dataset.root || "";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasCrossDocVT = "CSSViewTransitionRule" in window;

  var $ = function (sel, ctx) {
    return (ctx || document).querySelector(sel);
  };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var ARROW =
    '<svg class="arrow" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 11 11 3M4.5 3H11v6.5"/></svg>';

  /* ------------------------------------------------------------------ Theme */
  function setTheme(theme) {
    html.dataset.theme = theme;
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
    var btn = $(".theme-toggle");
    if (btn) btn.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " theme");
    window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
  }

  function initTheme() {
    var btn = $(".theme-toggle");
    if (!btn) return;
    btn.setAttribute("aria-label", "Switch to " + (html.dataset.theme === "dark" ? "light" : "dark") + " theme");

    btn.addEventListener("click", function () {
      var next = html.dataset.theme === "dark" ? "light" : "dark";

      if (!document.startViewTransition || reducedMotion.matches) {
        html.classList.add("theme-fade");
        setTheme(next);
        setTimeout(function () {
          html.classList.remove("theme-fade");
        }, 500);
        return;
      }

      // Reveal the new theme in a circle growing from the toggle button
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2;
      var y = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      html.style.setProperty("--tx", x + "px");
      html.style.setProperty("--ty", y + "px");
      html.style.setProperty("--tr", radius + "px");
      html.classList.add("vt-theme");
      var t = document.startViewTransition(function () {
        setTheme(next);
      });
      t.finished.finally(function () {
        html.classList.remove("vt-theme");
      });
    });

    // Follow the system setting until the visitor makes an explicit choice
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      var stored = null;
      try {
        stored = localStorage.getItem("theme");
      } catch (err) {}
      if (!stored) {
        html.dataset.theme = e.matches ? "dark" : "light";
        window.dispatchEvent(new CustomEvent("themechange"));
      }
    });
  }

  /* ----------------------------------------------------------------- Header */
  function initHeader() {
    var header = $(".site-header");
    if (!header) return;
    var menuBtn = $(".menu-btn");
    var ticking = false;

    function onScroll() {
      ticking = false;
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);
      var max = document.documentElement.scrollHeight - innerHeight;
      header.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
    onScroll();

    function closeMenu() {
      html.classList.remove("menu-open");
      if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    }
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = html.classList.toggle("menu-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$(".nav__link").forEach(function (a) {
        a.addEventListener("click", closeMenu);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMenu();
      });
      window.matchMedia("(min-width: 821px)").addEventListener("change", closeMenu);
    }

    // Highlight the nav item for the section currently in view (home page)
    var sectionLinks = $$(".nav__link[data-section]");
    if (sectionLinks.length && "IntersectionObserver" in window) {
      var byId = {};
      sectionLinks.forEach(function (a) {
        byId[a.dataset.section] = a;
      });
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            var link = byId[en.target.id];
            if (!link) return;
            if (en.isIntersecting) {
              sectionLinks.forEach(function (a) {
                a.removeAttribute("aria-current");
              });
              link.setAttribute("aria-current", "true");
            } else if (link.getAttribute("aria-current")) {
              link.removeAttribute("aria-current");
            }
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      Object.keys(byId).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }
  }

  /* ----------------------------------------------------------------- Reveal */
  var revealIO = null;
  function observeReveal(scope) {
    var els = $$("[data-reveal]:not(.is-in)", scope);
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              en.target.classList.add("is-in");
              revealIO.unobserve(en.target);
            }
          });
        },
        { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
      );
    }
    // Anything already on screen is revealed straight away; the observer only
    // handles what the visitor scrolls to, so first paint never waits on it.
    var vh = window.innerHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.classList.add("is-in");
      else revealIO.observe(el);
    });
  }

  /* ------------------------------------------------------- Page transitions */
  function isInternalPage(a) {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return false;
    var url;
    try {
      url = new URL(a.href, location.href);
    } catch (e) {
      return false;
    }
    if (url.origin !== location.origin) return false;
    if (url.pathname === location.pathname) return false; // same-page anchor
    return true;
  }

  function initTransitions() {
    // Shared-element morph: project thumbnail <-> case study hero image
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (!isInternalPage(a)) return;

      var card = a.closest(".card");
      if (card && hasCrossDocVT) {
        var media = $(".card__media", card);
        if (media) media.style.viewTransitionName = "case-hero";
      }

      // Fallback fade for browsers without cross-document view transitions
      if (!hasCrossDocVT && !reducedMotion.matches) {
        e.preventDefault();
        html.classList.add("is-leaving");
        setTimeout(function () {
          location.href = a.href;
        }, 200);
      }
    });

    // Coming back from a case study: morph its hero image back into the card
    window.addEventListener("pagereveal", function (e) {
      if (!e.viewTransition || !window.navigation || !navigation.activation || !navigation.activation.from) return;
      var fromPath;
      try {
        fromPath = new URL(navigation.activation.from.url).pathname;
      } catch (err) {
        return;
      }
      var match = $$(".card a[href]").filter(function (a) {
        return new URL(a.href, location.href).pathname === fromPath;
      })[0];
      if (!match) return;
      var media = $(".card__media", match.closest(".card"));
      if (!media) return;
      media.style.viewTransitionName = "case-hero";
      e.viewTransition.finished.finally(function () {
        media.style.viewTransitionName = "";
      });
    });

    // Restored from the back/forward cache: clear any leftover state
    window.addEventListener("pageshow", function (e) {
      html.classList.remove("is-leaving");
      if (e.persisted) {
        $$(".card__media").forEach(function (m) {
          m.style.viewTransitionName = "";
        });
      }
    });
  }

  /* --------------------------------------------------------------- Contours */
  // Animated contour lines: marching squares over a slowly drifting noise field.
  // The field rises under the pointer, like pushing up a hill on a topo sheet.
  var PERM = (function () {
    var p = new Uint8Array(512);
    var src = [];
    for (var i = 0; i < 256; i++) src[i] = i;
    var seed = 20240917;
    for (var j = 255; j > 0; j--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      var k = seed % (j + 1);
      var tmp = src[j];
      src[j] = src[k];
      src[k] = tmp;
    }
    for (var n = 0; n < 512; n++) p[n] = src[n & 255];
    return p;
  })();

  function grad(h, x, y) {
    switch (h & 7) {
      case 0:
        return x + y;
      case 1:
        return x - y;
      case 2:
        return -x + y;
      case 3:
        return -x - y;
      case 4:
        return x;
      case 5:
        return -x;
      case 6:
        return y;
      default:
        return -y;
    }
  }

  function noise(x, y) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var X = xi & 255;
    var Y = yi & 255;
    x -= xi;
    y -= yi;
    var u = x * x * x * (x * (x * 6 - 15) + 10);
    var v = y * y * y * (y * (y * 6 - 15) + 10);
    var a = PERM[X] + Y;
    var b = PERM[X + 1] + Y;
    var n00 = grad(PERM[a], x, y);
    var n10 = grad(PERM[b], x - 1, y);
    var n01 = grad(PERM[a + 1], x, y - 1);
    var n11 = grad(PERM[b + 1], x - 1, y - 1);
    var nx0 = n00 + u * (n10 - n00);
    var nx1 = n01 + u * (n11 - n01);
    return nx0 + v * (nx1 - nx0);
  }

  function Contour(canvas) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    var CELL = 18;
    var SCALE = 1 / 360;
    var LEVELS = [];
    for (var l = -6; l <= 6; l++) LEVELS.push(l * 0.105 + 0.02);

    var w = 0;
    var h = 0;
    var cols = 0;
    var rows = 0;
    var field = new Float32Array(0);
    var color = "#a4683c";
    var visible = true;
    var raf = 0;
    var last = 0;
    var t = (canvas.dataset.seed ? parseFloat(canvas.dataset.seed) : 0) * 10;
    var px = 0;
    var py = 0;
    var pTargetX = 0;
    var pTargetY = 0;
    var pStrength = 0;
    var pTarget = 0;

    function readColor() {
      color = getComputedStyle(html).getPropertyValue("--contour").trim() || color;
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
      draw();
    }

    function compute() {
      var d1 = t * 0.018;
      var d2 = t * 0.026;
      var sig2 = 2 * 190 * 190;
      for (var j = 0; j < rows; j++) {
        var y = j * CELL;
        for (var i = 0; i < cols; i++) {
          var x = i * CELL;
          var v = noise(x * SCALE + d1, y * SCALE - d1 * 0.4) * 0.68 + noise(x * SCALE * 2.3 + 31.7, y * SCALE * 2.3 + d2) * 0.32;
          if (pStrength > 0.01) {
            var dx = x - px;
            var dy = y - py;
            v += 0.42 * pStrength * Math.exp(-(dx * dx + dy * dy) / sig2);
          }
          field[j * cols + i] = v;
        }
      }
    }

    function draw() {
      compute();
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineJoin = "round";

      for (var li = 0; li < LEVELS.length; li++) {
        var L = LEVELS[li];
        var index = li % 4 === 0; // heavier "index contour" every fourth line
        ctx.globalAlpha = index ? 0.5 : 0.24;
        ctx.lineWidth = index ? 1.2 : 0.9;
        ctx.beginPath();

        for (var j = 0; j < rows - 1; j++) {
          var y0 = j * CELL;
          var y1 = y0 + CELL;
          var row = j * cols;
          for (var i = 0; i < cols - 1; i++) {
            var tl = field[row + i];
            var tr = field[row + i + 1];
            var bl = field[row + cols + i];
            var br = field[row + cols + i + 1];
            var idx = (tl > L ? 8 : 0) | (tr > L ? 4 : 0) | (br > L ? 2 : 0) | (bl > L ? 1 : 0);
            if (idx === 0 || idx === 15) continue;

            var x0 = i * CELL;
            var x1 = x0 + CELL;
            // Interpolated crossing points on each cell edge
            var tx = x0 + ((L - tl) / (tr - tl)) * CELL;
            var bx = x0 + ((L - bl) / (br - bl)) * CELL;
            var ly = y0 + ((L - tl) / (bl - tl)) * CELL;
            var ry = y0 + ((L - tr) / (br - tr)) * CELL;

            switch (idx) {
              case 1:
              case 14:
                ctx.moveTo(x0, ly);
                ctx.lineTo(bx, y1);
                break;
              case 2:
              case 13:
                ctx.moveTo(bx, y1);
                ctx.lineTo(x1, ry);
                break;
              case 3:
              case 12:
                ctx.moveTo(x0, ly);
                ctx.lineTo(x1, ry);
                break;
              case 4:
              case 11:
                ctx.moveTo(tx, y0);
                ctx.lineTo(x1, ry);
                break;
              case 6:
              case 9:
                ctx.moveTo(tx, y0);
                ctx.lineTo(bx, y1);
                break;
              case 7:
              case 8:
                ctx.moveTo(x0, ly);
                ctx.lineTo(tx, y0);
                break;
              case 5:
                ctx.moveTo(x0, ly);
                ctx.lineTo(tx, y0);
                ctx.moveTo(bx, y1);
                ctx.lineTo(x1, ry);
                break;
              case 10:
                ctx.moveTo(tx, y0);
                ctx.lineTo(x1, ry);
                ctx.moveTo(x0, ly);
                ctx.lineTo(bx, y1);
                break;
            }
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; // ~30fps is plenty for a slow drift
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      t += dt;
      px += (pTargetX - px) * 0.08;
      py += (pTargetY - py) * 0.08;
      pStrength += (pTarget - pStrength) * 0.05;
      draw();
    }

    function start() {
      if (raf || reducedMotion.matches || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    window.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType === "touch") return;
        var r = canvas.getBoundingClientRect();
        pTargetX = e.clientX - r.left;
        pTargetY = e.clientY - r.top;
        pTarget = e.clientY >= r.top && e.clientY <= r.bottom ? 1 : 0;
      },
      { passive: true }
    );
    document.addEventListener("pointerleave", function () {
      pTarget = 0;
    });

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        visible ? start() : stop();
      }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : start();
    });
    window.addEventListener("themechange", function () {
      readColor();
      draw();
    });
    reducedMotion.addEventListener("change", function () {
      reducedMotion.matches ? stop() : start();
    });

    readColor();
    resize();
    start();
  }

  /* --------------------------------------------------------------- Projects */
  function cardHTML(p, i, labels) {
    var external = /^https?:/.test(p.href);
    var href = external ? p.href : ROOT + p.href;
    var attrs = external ? ' target="_blank" rel="noopener"' : "";
    return (
      '<article class="card" data-reveal data-id="' + esc(p.id) + '" data-cat="' + esc(p.category) + '" style="--i:' + (i % 6) + ";--vt:card-" + esc(p.id) + '">' +
      '<div class="card__media">' +
      '<img src="' + esc(ROOT + p.img) + '" alt="' + esc(p.title) + '" width="675" height="675" loading="lazy" decoding="async">' +
      '<span class="card__dest label">' + esc(p.dest) + (external ? " " + ARROW : "") + "</span>" +
      "</div>" +
      '<div class="card__meta"><span class="label label--accent">' + esc(labels[p.category] || p.category) + "</span>" +
      '<span class="label num">' + esc(p.coords || p.place) + "</span></div>" +
      '<h3 class="card__title"><a href="' + esc(href) + '"' + attrs + ">" + esc(p.title) +
      (external ? '<span class="sr-only"> (opens ' + esc(p.dest) + " in a new tab)</span>" : "") + "</a></h3>" +
      '<p class="card__summary">' + esc(p.summary) + "</p>" +
      '<ul class="card__tools">' + p.tools.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" +
      "</article>"
    );
  }

  function withLocalTransition(update) {
    if (!document.startViewTransition || reducedMotion.matches) {
      update();
      return;
    }
    html.classList.add("vt-local");
    var t = document.startViewTransition(update);
    t.finished.finally(function () {
      html.classList.remove("vt-local");
    });
  }

  function initProjects() {
    var data = window.PORTFOLIO;
    if (!data) return;
    var labels = {};
    data.categories.forEach(function (c) {
      labels[c.id] = c.label;
    });

    // Home page: featured selection
    var featured = $('[data-projects="featured"]');
    if (featured) {
      featured.innerHTML = data.projects
        .filter(function (p) { return p.featured; })
        .map(function (p, i) { return cardHTML(p, i, labels); })
        .join("");
    }

    // Publications (home + work page)
    $$("[data-publications]").forEach(function (list) {
      list.innerHTML = data.publications
        .map(function (p, i) {
          return (
            '<li class="pub" data-reveal style="--i:' + i + '">' +
            '<span class="pub__year label num">' + esc(p.year) + "</span>" +
            '<div><h3><a href="' + esc(p.href) + '" target="_blank" rel="noopener">' + esc(p.title) + "</a></h3>" +
            '<p class="pub__venue">' + esc(p.venue) + "</p></div>" + ARROW +
            "</li>"
          );
        })
        .join("");
    });

    $$("[data-count='projects']").forEach(function (el) {
      el.textContent = data.projects.length;
    });
    $$("[data-count='publications']").forEach(function (el) {
      el.textContent = data.publications.length;
    });

    // Work page: full, filterable index
    var grid = $('[data-projects="all"]');
    if (!grid) return;

    var filtersEl = $(".filters");
    var searchEl = $("#project-search");
    var noteEl = $(".results-note");
    var emptyEl = $(".empty");
    var viewBtns = $$(".view-switch button");
    var state = { cat: "all", q: "", view: "grid" };

    try {
      state.view = localStorage.getItem("projects-view") || "grid";
    } catch (e) {}
    var hashCat = location.hash.replace("#", "");
    if (labels[hashCat]) state.cat = hashCat;

    grid.innerHTML = data.projects.map(function (p, i) { return cardHTML(p, i, labels); }).join("");
    var cards = $$(".card", grid);

    var chips = [{ id: "all", label: "All" }].concat(data.categories);
    filtersEl.innerHTML = chips
      .map(function (c) {
        var n = c.id === "all" ? data.projects.length : data.projects.filter(function (p) { return p.category === c.id; }).length;
        return '<button type="button" class="filter" data-cat="' + c.id + '" aria-pressed="false">' + esc(c.label) + "<sup>" + n + "</sup></button>";
      })
      .join("");
    var filterBtns = $$(".filter", filtersEl);

    function matches(p) {
      if (state.cat !== "all" && p.category !== state.cat) return false;
      if (!state.q) return true;
      var hay = [p.title, p.summary, p.place, labels[p.category], p.tools.join(" ")].join(" ").toLowerCase();
      return state.q.split(/\s+/).every(function (term) {
        return hay.indexOf(term) !== -1;
      });
    }

    function apply() {
      var shown = 0;
      cards.forEach(function (card, i) {
        var ok = matches(data.projects[i]);
        card.hidden = !ok;
        if (ok) {
          shown++;
          card.classList.add("is-in");
        }
      });
      filterBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat));
      });
      viewBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.view === state.view));
      });
      grid.dataset.view = state.view;
      grid.hidden = shown === 0;
      emptyEl.hidden = shown !== 0;
      noteEl.textContent =
        shown + (shown === 1 ? " project" : " projects") +
        (state.cat !== "all" ? " in " + labels[state.cat] : "") +
        (state.q ? " matching “" + state.q + "”" : "");
    }

    filtersEl.addEventListener("click", function (e) {
      var b = e.target.closest(".filter");
      if (!b || b.dataset.cat === state.cat) return;
      state.cat = b.dataset.cat;
      history.replaceState(null, "", state.cat === "all" ? location.pathname : "#" + state.cat);
      withLocalTransition(apply);
    });

    var searchTimer = 0;
    searchEl.addEventListener("input", function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        state.q = searchEl.value.trim().toLowerCase();
        withLocalTransition(apply);
      }, 140);
    });

    viewBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.view === state.view) return;
        state.view = b.dataset.view;
        try {
          localStorage.setItem("projects-view", state.view);
        } catch (e) {}
        withLocalTransition(apply);
      });
    });

    $("button", emptyEl).addEventListener("click", function () {
      state.cat = "all";
      state.q = "";
      searchEl.value = "";
      history.replaceState(null, "", location.pathname);
      withLocalTransition(apply);
    });

    // "/" focuses search, like most developer tools
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        searchEl.focus();
      }
    });

    apply();
  }

  /* ---------------------------------------------------------------- Contact */
  function initContact() {
    var form = $("#contact-form");
    if (!form) return;
    var status = $(".form__status", form);
    var submit = $("button[type=submit]", form);
    var submitLabel = submit.querySelector("span");
    // With JS we show our own inline messages; without it the browser's built-in
    // validation runs and the form posts straight to Web3Forms.
    form.noValidate = true;

    var rules = {
      name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
      email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email address."; },
      subject: function (v) { return v.trim() ? "" : "Please add a subject."; },
      message: function (v) { return v.trim().length >= 10 ? "" : "Please write a short message (10+ characters)."; }
    };

    function validate(input) {
      var rule = rules[input.name];
      if (!rule) return true;
      var msg = rule(input.value);
      var field = input.closest(".field");
      field.classList.toggle("is-invalid", !!msg);
      $(".field__error", field).textContent = msg;
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }

    $$("input, textarea", form).forEach(function (input) {
      input.addEventListener("blur", function () {
        if (input.value) validate(input);
      });
      input.addEventListener("input", function () {
        if (input.closest(".field") && input.closest(".field").classList.contains("is-invalid")) validate(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var inputs = $$("input[name], textarea[name]", form).filter(function (i) { return rules[i.name]; });
      var firstBad = null;
      inputs.forEach(function (i) {
        if (!validate(i) && !firstBad) firstBad = i;
      });
      if (firstBad) {
        firstBad.focus();
        status.dataset.state = "error";
        status.textContent = "Please check the highlighted fields.";
        return;
      }

      var payload = {};
      new FormData(form).forEach(function (v, k) {
        payload[k] = v;
      });
      submit.disabled = true;
      submitLabel.textContent = "Sending…";
      status.dataset.state = "";
      status.textContent = "";

      function check(r) {
        return r.json().then(function (res) {
          if (!res.success) throw new Error(res.message || "Request failed");
          return res;
        });
      }
      // Google Apps Script web app (mails boimoyo@gmail.com from your own Google account).
      // A urlencoded body keeps it a "simple" request, so no CORS preflight is needed.
      function viaGoogle() {
        var body = new URLSearchParams();
        Object.keys(payload).forEach(function (k) {
          if (k !== "access_key") body.append(k, payload[k]);
        });
        body.append("page", location.href);
        return fetch(endpoint, { method: "POST", body: body }).then(check);
      }
      function viaWeb3Forms() {
        return fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        }).then(check);
      }
      var endpoint = (form.dataset.endpoint || "").trim();
      var send = endpoint ? viaGoogle().catch(viaWeb3Forms) : viaWeb3Forms();

      send
        .then(function () {
          form.reset();
          status.dataset.state = "ok";
          status.textContent = "Thank you — your message is on its way.";
        })
        .catch(function () {
          status.dataset.state = "error";
          status.textContent = "Something went wrong. Please try again, or reach me on LinkedIn.";
        })
        .finally(function () {
          submit.disabled = false;
          submitLabel.textContent = "Send message";
        });
    });
  }

  /* ------------------------------------------------------------- Case study */
  function initCase() {
    // Interactive equation: pick a factor to see what it measures
    $$(".equation").forEach(function (eq) {
      var detail = $(".equation__detail", eq);
      var factors = $$(".factor", eq);
      function show(btn) {
        factors.forEach(function (f) {
          f.setAttribute("aria-pressed", String(f === btn));
        });
        detail.innerHTML = "<strong>" + esc(btn.dataset.name) + "</strong><p>" + esc(btn.dataset.desc) + "</p>";
      }
      factors.forEach(function (f) {
        f.addEventListener("click", function () { show(f); });
        f.addEventListener("mouseenter", function () { show(f); });
        f.addEventListener("focus", function () { show(f); });
      });
      if (factors[0]) show(factors[0]);
    });

    // Table of contents: follow the reader
    var tocLinks = $$(".toc a");
    if (tocLinks.length && "IntersectionObserver" in window) {
      var map = {};
      tocLinks.forEach(function (a) {
        map[a.getAttribute("href").slice(1)] = a;
      });
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            tocLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
            if (map[en.target.id]) map[en.target.id].setAttribute("aria-current", "true");
          });
        },
        { rootMargin: "-30% 0px -60% 0px" }
      );
      Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }

    // Lightbox for figures
    var triggers = $$(".figure__btn");
    if (!triggers.length || !window.HTMLDialogElement) return;
    var dlg = document.createElement("dialog");
    dlg.className = "lightbox";
    dlg.setAttribute("aria-label", "Figure viewer");
    dlg.innerHTML =
      '<img alt="">' +
      '<div class="lightbox__bar"><span class="lightbox__cap"></span>' +
      '<div class="lightbox__nav">' +
      '<button type="button" class="icon-btn" data-dir="-1" aria-label="Previous figure"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4 6 9l5 5"/></svg></button>' +
      '<button type="button" class="icon-btn" data-dir="1" aria-label="Next figure"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m7 4 5 5-5 5"/></svg></button>' +
      '<button type="button" class="icon-btn" data-close aria-label="Close"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m4 4 10 10M14 4 4 14"/></svg></button>' +
      "</div></div>";
    document.body.appendChild(dlg);
    var big = $("img", dlg);
    var cap = $(".lightbox__cap", dlg);
    var current = 0;

    function open(i) {
      current = (i + triggers.length) % triggers.length;
      var btn = triggers[current];
      var img = $("img", btn);
      big.src = btn.dataset.full || img.currentSrc || img.src;
      big.alt = img.alt;
      var fc = btn.parentElement.querySelector("figcaption");
      cap.textContent = (current + 1) + " / " + triggers.length + (fc ? " — " + fc.textContent : "");
      if (!dlg.open) dlg.showModal();
    }
    triggers.forEach(function (btn, i) {
      btn.addEventListener("click", function () { open(i); });
    });
    dlg.addEventListener("click", function (e) {
      var nav = e.target.closest("[data-dir]");
      if (nav) return open(current + Number(nav.dataset.dir));
      if (e.target === big || e.target === dlg || e.target.closest("[data-close]")) dlg.close();
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") open(current + 1);
      if (e.key === "ArrowLeft") open(current - 1);
    });
  }

  /* ----------------------------------------------------------------- Gauges */
  // Count each strength up from zero while its ring draws in.
  function initGauges() {
    var nums = $$("[data-count-to]");
    if (!nums.length) return;
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !("IntersectionObserver" in window)) return;

    function run(el, delay) {
      var to = Number(el.dataset.countTo);
      var t0 = null;
      var dur = 1800;
      el.textContent = "0";
      setTimeout(function () {
        requestAnimationFrame(function step(now) {
          if (t0 === null) t0 = now;
          var k = Math.min(1, (now - t0) / dur);
          var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          el.textContent = String(Math.round(to * e));
          if (k < 1) requestAnimationFrame(step);
        });
      }, delay);
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          var i = Number(getComputedStyle(en.target.closest(".gauge")).getPropertyValue("--i")) || 0;
          run(en.target, 200 + i * 120);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    nums.forEach(function (el) {
      el.textContent = "0";
      io.observe(el);
    });
  }

  /* -------------------------------------------------------------- Data viz */
  // Live charts keep their authored pixel size inside the iframe and are scaled
  // down to fit the frame, so hover and tooltips keep working at any width.
  function initVizFrames() {
    $$("[data-viz-frame]").forEach(function (frame) {
      var scaler = $(".viz__scaler", frame);
      var iframe = $("iframe", frame);
      var w = Number(frame.dataset.w) || 1000;
      var h = Number(frame.dataset.h) || 600;
      // Responsive charts (e.g. Plotly) fill the frame at full resolution and are
      // only scaled down below their minimum readable width.
      var fluid = Number(frame.dataset.fluid) || 0;

      function fit() {
        var avail = scaler.clientWidth;
        if (!avail) return;
        if (fluid) w = Math.max(avail, fluid);
        var k = Math.min(1, avail / w);
        iframe.style.width = w + "px";
        iframe.style.height = h + "px";
        iframe.style.transform = "scale(" + k + ")";
        scaler.style.height = Math.ceil(h * k) + "px";
      }

      // Once the chart has drawn, measure it so new charts need no hand-set size.
      function measure() {
        if (fluid) return;
        try {
          var doc = iframe.contentDocument;
          var g = doc && doc.querySelector(".vega-embed svg, .vega-embed canvas, body > svg, #vis svg, #vis canvas, svg");
          if (!g) return;
          var r = g.getBoundingClientRect();
          if (r.width < 50 || r.height < 50) return;
          var hasActions = !!doc.querySelector(".vega-embed details");
          w = Math.ceil(r.right + (hasActions ? 30 : 0));
          h = Math.ceil(r.bottom + 4);
          fit();
        } catch (err) {
          /* cross-origin chart: keep the authored size */
        }
      }

      fit();
      iframe.addEventListener("load", function () {
        measure();
        setTimeout(measure, 600);
        setTimeout(measure, 1800);
      });
      if ("ResizeObserver" in window) new ResizeObserver(fit).observe(scaler);
      else window.addEventListener("resize", fit);
    });
  }

  /* ------------------------------------------------------------------- Init */
  initTheme();
  initHeader();
  initTransitions();
  initProjects();
  initContact();
  initCase();
  initGauges();
  initVizFrames();
  $$("canvas[data-contour]").forEach(function (c) {
    new Contour(c);
  });
  $$("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
  observeReveal(document);
})();
