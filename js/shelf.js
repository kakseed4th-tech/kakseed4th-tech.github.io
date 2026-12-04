// The landing stage: books on a turning oval or in a 2-row grid.
// Every book sits at "target position + spring offset". Changing the layout only
// moves the target and hands the difference to the springs, so motion stays smooth.
(function (root) {
  var NK = (root.NK = root.NK || {});

  var IDLE_SPEED = 0.045; // radians per second
  var GLIDE = 0.9; // seconds for a spin to settle back to the idle speed
  var DRAG_THRESHOLD = 6; // pixels before a press counts as a drag
  var SOFT = { stiffness: 140, damping: 18 };
  var THROW = { stiffness: 62, damping: 8.5 };
  var KEYS = ["x", "y", "rot", "scale", "alpha"];

  var S = null;

  function now() {
    return performance.now();
  }

  function init(options) {
    var data = options.data;
    var covers = NK.covers;
    S = {
      data: data,
      onOpen: options.onOpen,
      shelf: document.getElementById("shelf"),
      hero: document.getElementById("hero"),
      mini: document.getElementById("mini"),
      tooltip: document.getElementById("tooltip"),
      reducedQuery: root.matchMedia("(prefers-reduced-motion: reduce)"),
      items: [],
      byId: {},
      mode: "orbit",
      filter: "all",
      angle: 0,
      velocity: 0,
      paused: false,
      hovered: null,
      drag: null,
      suppressClickUntil: 0,
      pointer: { x: 0, y: 0 },
      miniIndex: 0,
      miniId: null,
      frameId: 0,
      last: now(),
      view: { w: root.innerWidth, h: root.innerHeight },
    };

    data.books.forEach(function (book, index) {
      var el = covers.book(book);
      S.shelf.appendChild(el);
      var item = {
        id: book.id,
        book: book,
        el: el,
        index: index,
        orbitIndex: data.orbitOrder.indexOf(book.id),
        off: {},
        extra: { grow: NK.spring.create(1, { stiffness: 220, damping: 22 }), flat: NK.spring.create(0) },
        current: { x: S.view.w / 2, y: S.view.h / 2, rot: 0, scale: 0.3, alpha: 0 },
        holdUntil: 0,
        gridSlot: null,
        match: true,
      };
      KEYS.forEach(function (key) {
        item.off[key] = NK.spring.create(0, SOFT);
      });
      S.items.push(item);
      S.byId[book.id] = item;
    });

    computeLayout();
    if (options.instant) placeNow();
    else entrance();
    bindEvents();
    showMini(S.byId[data.orbitOrder[0]]);
    S.miniTimer = root.setInterval(cycleMini, 2400);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        relayout();
      });
    }
    start();
  }

  function reduced() {
    return S.reducedQuery.matches;
  }

  /* ---------- layout ---------- */

  // The grid starts under the compact headline, so measure a hidden copy of it.
  function measureGridTop() {
    var ghost = S.hero.cloneNode(true);
    ghost.removeAttribute("id");
    ghost.removeAttribute("aria-labelledby");
    Array.prototype.forEach.call(ghost.querySelectorAll("[id]"), function (node) {
      node.removeAttribute("id");
    });
    ghost.classList.add("is-compact", "is-measuring");
    ghost.style.visibility = "hidden";
    ghost.setAttribute("aria-hidden", "true");
    document.body.appendChild(ghost);
    var top = parseFloat(root.getComputedStyle(ghost).top) || 0;
    var bottom = top + ghost.offsetHeight;
    ghost.remove();
    return bottom;
  }

  function computeLayout() {
    S.view = { w: root.innerWidth, h: root.innerHeight };
    var layout = NK.layout;
    S.orbitSize = layout.orbitBookSize(S.view.w, S.view.h);
    var matches = S.items.filter(function (item) {
      item.match = S.filter === "all" || item.book.category === S.filter;
      return item.match;
    });
    var short = S.view.h < 520;
    var top = measureGridTop() + (short ? 8 : 20);
    var bottom = short ? 46 : S.view.w <= 760 ? 74 : 72;
    var grid = layout.gridLayout(matches.length, S.view, top, bottom, S.items.length);
    var full = layout.gridLayout(S.items.length, S.view, top, bottom, S.items.length);
    S.grid = grid;
    S.baseW = Math.ceil(Math.max(S.orbitSize.w, grid.bookW) * 1.1);
    var next = 0;
    S.items.forEach(function (item, index) {
      item.gridSlot = item.match ? grid.slots[next++] : full.slots[index];
      item.el.style.setProperty("--bw", S.baseW + "px");
      item.el.classList.toggle("is-dim", !item.match);
      item.el.tabIndex = item.match ? 0 : -1;
      if (item.match) item.el.removeAttribute("aria-hidden");
      else item.el.setAttribute("aria-hidden", "true");
    });
  }

  function targetFor(item) {
    if (S.mode === "grid") {
      var slot = item.gridSlot;
      var size = S.grid.bookW / S.baseW;
      return { x: slot.x, y: slot.y, rot: slot.rot, scale: item.match ? size : size * 0.8, alpha: item.match ? 1 : 0, depth: 0 };
    }
    var spot = NK.layout.orbitSlot(item.orbitIndex, S.items.length, S.angle, S.view);
    var orbitScale = (S.orbitSize.w / S.baseW) * spot.scale;
    return {
      x: spot.x,
      y: spot.y,
      rot: spot.rot,
      scale: item.match ? orbitScale : orbitScale * 0.8,
      alpha: item.match ? 1 : 0.13,
      depth: spot.depth,
    };
  }

  // Keep every book where it is on screen while its target changes under it.
  function change(update, options) {
    var settings = options || {};
    update();
    var time = now();
    var order = 0;
    S.items.forEach(function (item) {
      var target = targetFor(item);
      KEYS.forEach(function (key) {
        item.off[key].value = item.current[key] - target[key];
        if (reduced()) {
          item.off[key].value = 0;
          item.off[key].velocity = 0;
        }
      });
      item.frozen = Object.assign({}, item.current);
      item.holdUntil = settings.stagger && !reduced() ? time + order++ * settings.stagger : 0;
    });
    render(0);
  }

  function relayout() {
    if (!S) return;
    change(computeLayout);
  }

  // Used when the page opens straight on a book: no fly-in behind it.
  function placeNow() {
    S.items.forEach(function (item) {
      var target = targetFor(item);
      KEYS.forEach(function (key) { item.current[key] = target[key]; });
    });
    render(0);
  }

  function entrance() {
    var time = now();
    S.items.forEach(function (item) {
      var target = targetFor(item);
      item.off.x.value = S.view.w / 2 - target.x;
      item.off.y.value = S.view.h / 2 - target.y;
      item.off.rot.value = -target.rot;
      item.off.scale.value = -target.scale * 0.65;
      item.off.alpha.value = -target.alpha;
      if (reduced()) KEYS.forEach(function (key) { item.off[key].value = 0; });
      item.frozen = { x: S.view.w / 2, y: S.view.h / 2, rot: 0, scale: target.scale * 0.35, alpha: 0 };
      item.holdUntil = reduced() ? 0 : time + 120 + item.orbitIndex * 55;
    });
  }

  /* ---------- the frame loop ---------- */

  function start() {
    root.cancelAnimationFrame(S.frameId);
    S.last = now();
    S.frameId = root.requestAnimationFrame(frame);
  }

  function frame(time) {
    var dt = Math.min(0.05, Math.max(0, (time - S.last) / 1000));
    S.last = time;
    if (S.mode === "orbit" && !(S.drag && S.drag.kind === "ring" && S.drag.moved)) {
      var goal = S.hovered || (S.drag && S.drag.moved) || reduced() ? 0 : IDLE_SPEED;
      S.velocity = goal + (S.velocity - goal) * Math.exp(-dt / (S.hovered ? 0.18 : GLIDE));
      S.angle += S.velocity * dt;
    }
    render(dt);
    if (!S.paused) S.frameId = root.requestAnimationFrame(frame);
  }

  function render(dt) {
    var time = now();
    S.items.forEach(function (item) {
      var target = targetFor(item);
      var dragged = S.drag && S.drag.kind === "book" && S.drag.item === item && S.drag.moved;
      if (time < item.holdUntil) {
        KEYS.forEach(function (key) {
          item.off[key].value = item.frozen[key] - target[key];
          item.off[key].velocity = 0;
        });
      } else if (!dragged) {
        KEYS.forEach(function (key) {
          if (dt) item.off[key].step(dt);
        });
        if (item.thrown && item.off.x.settled() && item.off.y.settled()) soften(item);
      }
      var c = item.current;
      KEYS.forEach(function (key) {
        c[key] = target[key] + item.off[key].value;
      });
      var hovered = S.hovered === item;
      item.extra.grow.target = hovered || dragged ? 1.09 : 1;
      item.extra.flat.target = hovered ? 1 : 0;
      if (dt) {
        item.extra.grow.step(dt);
        item.extra.flat.step(dt);
      }
      var scale = c.scale * item.extra.grow.value;
      var rot = c.rot * (1 - 0.75 * item.extra.flat.value);
      item.el.style.transform =
        "translate3d(" + (c.x - S.baseW / 2).toFixed(2) + "px," + (c.y - S.baseW / NK.layout.RATIO / 2).toFixed(2) + "px,0) rotate(" +
        rot.toFixed(2) + "deg) scale(" + Math.max(0.01, scale).toFixed(4) + ")";
      item.el.style.opacity = Math.min(1, Math.max(0, c.alpha)).toFixed(3);
      var layer = dragged ? 50 : hovered ? 40 : item.match ? 12 + Math.round((target.depth + 1) * 8) : 10;
      item.el.style.zIndex = layer;
      item.el.style.visibility = c.alpha < 0.01 && !item.match ? "hidden" : "";
    });
    if (S.hovered) placeTooltip();
  }

  function soften(item) {
    item.thrown = false;
    document.body.classList.remove("is-throwing");
    ["x", "y"].forEach(function (key) {
      item.off[key].stiffness = SOFT.stiffness;
      item.off[key].damping = SOFT.damping;
    });
  }

  /* ---------- hover, tooltip, headline book ---------- */

  function hover(item) {
    if (S.hovered === item || !item.match || (S.drag && S.drag.moved)) return;
    unhover();
    S.hovered = item;
    item.el.classList.add("is-peek");
    S.tooltip.querySelector("b").textContent = item.book.title;
    S.tooltip.querySelector("span").textContent = item.book.kicker;
    S.tooltip.classList.add("is-on");
    showMini(item);
    placeTooltip();
  }

  function unhover() {
    if (!S.hovered) return;
    S.hovered.el.classList.remove("is-peek");
    S.hovered = null;
    S.tooltip.classList.remove("is-on");
  }

  function placeTooltip() {
    var item = S.hovered;
    var x = S.pointer.x + 16;
    var y = S.pointer.y + 20;
    if (item.keyboard) {
      x = item.current.x - S.tooltip.offsetWidth / 2;
      y = item.current.y - (S.baseW * item.current.scale) / NK.layout.RATIO / 2 - 48;
    }
    x = NK.layout.clamp(x, 8, S.view.w - S.tooltip.offsetWidth - 8);
    y = NK.layout.clamp(y, 8, S.view.h - S.tooltip.offsetHeight - 8);
    S.tooltip.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
  }

  function showMini(item) {
    if (!item || S.miniId === item.id) return;
    S.miniId = item.id;
    S.mini.replaceChildren(NK.covers.face(item.book));
    S.mini.setAttribute("aria-label", "Open " + item.book.title);
  }

  function cycleMini() {
    if (S.hovered || S.paused || reduced() || document.hidden) return;
    var matching = S.items.filter(function (item) { return item.match; });
    if (!matching.length) return;
    S.miniIndex = (S.miniIndex + 1) % matching.length;
    showMini(matching[S.miniIndex]);
  }

  /* ---------- pointer, wheel and keyboard focus ---------- */

  function itemFrom(target) {
    var el = target && target.closest ? target.closest(".book") : null;
    return el && S.shelf.contains(el) ? S.byId[el.dataset.id] : null;
  }

  function ringTurn(x, y, dx, dy) {
    // How far the oval turns when the pointer at (x, y) moves by (dx, dy).
    var rx = S.view.w * (S.view.h > S.view.w ? 0.55 : 0.47);
    var ry = S.view.h * 0.47;
    var u = (x - S.view.w / 2) / rx;
    var v = (y - S.view.h / 2) / ry;
    return (u * (dy / ry) - v * (dx / rx)) / Math.max(u * u + v * v, 0.3);
  }

  function velocityFrom(samples) {
    var latest = samples[samples.length - 1];
    var first = latest;
    for (var i = samples.length - 1; i >= 0; i--) {
      if (latest.t - samples[i].t > 110) break;
      first = samples[i];
    }
    var span = (latest.t - first.t) / 1000;
    if (span < 0.008 || now() - latest.t > 120) return { x: 0, y: 0, turn: 0 };
    return { x: (latest.x - first.x) / span, y: (latest.y - first.y) / span, turn: (latest.turn - first.turn) / span };
  }

  function onDown(event) {
    if (S.paused || event.button > 0) return;
    var item = itemFrom(event.target);
    var onControl = !item && event.target.closest("a, button, input, .top, .reader, .viewer, .switch, .chips");
    if (onControl || (!item && S.mode !== "orbit")) return;
    // On touch screens a swipe always turns the oval, even when it starts on a book.
    var throwBook = item && event.pointerType !== "touch";
    S.drag = {
      id: event.pointerId,
      kind: throwBook ? "book" : "ring",
      item: item,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      grabX: item ? item.current.x - event.clientX : 0,
      grabY: item ? item.current.y - event.clientY : 0,
      turn: 0,
      moved: false,
      samples: [{ t: now(), x: event.clientX, y: event.clientY, turn: 0 }],
    };
  }

  function onMove(event) {
    S.pointer.x = event.clientX;
    S.pointer.y = event.clientY;
    var drag = S.drag;
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < DRAG_THRESHOLD) return;
      drag.moved = true;
      unhover();
      document.body.classList.add("is-dragging");
    }
    var dx = event.clientX - drag.lastX;
    var dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    if (drag.kind === "ring" && S.mode === "orbit") {
      var turn = ringTurn(event.clientX, event.clientY, dx, dy);
      drag.turn += turn;
      S.angle += turn;
    } else if (drag.kind === "book") {
      var item = drag.item;
      var target = targetFor(item);
      item.holdUntil = 0;
      item.off.x.value = event.clientX + drag.grabX - target.x;
      item.off.y.value = event.clientY + drag.grabY - target.y;
      var lean = NK.layout.clamp(dx * 1.4, -22, 22);
      item.off.rot.value += (lean - item.off.rot.value) * 0.25;
    }
    drag.samples.push({ t: now(), x: event.clientX, y: event.clientY, turn: drag.turn });
    if (drag.samples.length > 20) drag.samples.shift();
  }

  function onUp(event) {
    var drag = S.drag;
    if (!drag || event.pointerId !== drag.id) return;
    S.drag = null;
    document.body.classList.remove("is-dragging");
    if (!drag.moved) return;
    S.suppressClickUntil = now() + 350;
    var speed = velocityFrom(drag.samples);
    if (drag.kind === "ring") {
      S.velocity = NK.layout.clamp(speed.turn, -5, 5);
      return;
    }
    var item = drag.item;
    item.thrown = true;
    document.body.classList.add("is-throwing");
    ["x", "y"].forEach(function (key) {
      item.off[key].stiffness = THROW.stiffness;
      item.off[key].damping = THROW.damping;
      item.off[key].velocity = NK.layout.clamp(speed[key], -3200, 3200);
    });
    if (S.mode === "orbit") {
      var spin = ringTurn(event.clientX, event.clientY, speed.x, speed.y);
      S.velocity = NK.layout.clamp(spin * 0.55, -3, 3);
    }
  }

  function onWheel(event) {
    if (S.paused || S.mode !== "orbit" || event.ctrlKey || event.target.closest(".chips, .reader, .viewer")) return;
    event.preventDefault();
    var unit = event.deltaMode === 1 ? 16 : 1;
    var push = NK.layout.clamp((event.deltaY + event.deltaX) * unit * 0.0021, -0.9, 0.9);
    S.velocity = NK.layout.clamp(S.velocity + push, -4, 4);
    if (reduced()) S.angle += push * 0.3;
  }

  function bindEvents() {
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    root.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("blur", function () {
      S.drag = null;
      document.body.classList.remove("is-dragging");
    });

    S.shelf.addEventListener("pointerover", function (event) {
      if (event.pointerType === "touch") return;
      var item = itemFrom(event.target);
      if (item) {
        item.keyboard = false;
        S.pointer.x = event.clientX;
        S.pointer.y = event.clientY;
        hover(item);
      }
    });
    S.shelf.addEventListener("pointerout", function (event) {
      var item = itemFrom(event.target);
      if (item && item === S.hovered && !item.el.contains(event.relatedTarget)) unhover();
    });
    S.shelf.addEventListener("focusin", function (event) {
      var item = itemFrom(event.target);
      if (item && item.el.matches(":focus-visible")) {
        item.keyboard = true;
        hover(item);
      }
    });
    S.shelf.addEventListener("focusout", function (event) {
      var item = itemFrom(event.target);
      if (item && item === S.hovered && item.keyboard) unhover();
    });
    S.shelf.addEventListener("click", function (event) {
      var item = itemFrom(event.target);
      if (!item || !item.match || now() < S.suppressClickUntil) return;
      unhover();
      S.onOpen(item.id);
    });
    S.mini.addEventListener("click", function () {
      if (S.miniId) S.onOpen(S.miniId);
    });

    var pending = 0;
    root.addEventListener("resize", function () {
      root.cancelAnimationFrame(pending);
      pending = root.requestAnimationFrame(relayout);
    });
  }

  /* ---------- what the rest of the site calls ---------- */

  function setMode(mode) {
    if (mode !== "grid") mode = "orbit";
    if (mode === S.mode) return;
    unhover();
    change(function () {
      S.mode = mode;
      S.velocity = 0;
      document.body.classList.toggle("mode-grid", mode === "grid");
      document.body.classList.toggle("mode-orbit", mode === "orbit");
      S.hero.classList.toggle("is-compact", mode === "grid");
    }, { stagger: 34 });
    if (S.paused) render(0);
  }

  function setFilter(filter) {
    unhover();
    change(function () {
      S.filter = filter;
      computeLayout();
    }, { stagger: 18 });
    var first = S.items.find(function (item) { return item.match; });
    if (first) showMini(first);
  }

  function rectOf(id) {
    var item = S.byId[id];
    if (!item) return null;
    var width = S.baseW * item.current.scale;
    return { cx: item.current.x, cy: item.current.y, w: width, h: width / NK.layout.RATIO, rot: item.current.rot };
  }

  function pause() {
    unhover();
    S.drag = null;
    S.paused = true;
    document.body.classList.remove("is-dragging");
    root.cancelAnimationFrame(S.frameId);
    S.shelf.setAttribute("inert", "");
  }

  function resume() {
    S.paused = false;
    S.shelf.removeAttribute("inert");
    start();
  }

  function hide(id) {
    if (S.byId[id]) S.byId[id].el.classList.add("is-away");
  }

  function showAll() {
    S.items.forEach(function (item) { item.el.classList.remove("is-away"); });
  }

  function focusBook(id) {
    var item = S.byId[id];
    if (item) item.el.focus({ preventScroll: true });
  }

  function focusFirst() {
    var first = S.items.find(function (item) { return item.match; });
    if (first) first.el.focus({ preventScroll: true });
  }

  NK.shelf = {
    init: init,
    setMode: setMode,
    mode: function () { return S.mode; },
    setFilter: setFilter,
    filter: function () { return S.filter; },
    rectOf: rectOf,
    pause: pause,
    resume: resume,
    hide: hide,
    showAll: showAll,
    focusBook: focusBook,
    focusFirst: focusFirst,
  };
})(window);
