// The open book: fly in, swing the cover, turn pages, show details and full-size art.
(function (root) {
  var NK = (root.NK = root.NK || {});

  var EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  var FLIP = "cubic-bezier(0.5, 0.05, 0.18, 1)";
  var SPREAD_FROM = 860; // viewport width that fits 2 pages side by side
  var REST = "translate(0px, 0px) scale(1) rotate(0deg)";

  var R = null;

  function init(options) {
    R = {
      data: options.data,
      shelf: options.shelf,
      requestClose: options.requestClose,
      onSwitch: options.onSwitch,
      el: document.getElementById("reader"),
      viewer: document.getElementById("viewer"),
      hero: document.getElementById("hero"),
      status: document.getElementById("status"),
      isOpen: false,
      closing: false,
      id: null,
      index: 0,
      motion: null,
      view: null,
      reducedQuery: root.matchMedia("(prefers-reduced-motion: reduce)"),
    };
    document.addEventListener("keydown", onKey);
    var pending = 0;
    root.addEventListener("resize", function () {
      root.cancelAnimationFrame(pending);
      pending = root.requestAnimationFrame(relayout);
    });
  }

  function el(tag, className, text) {
    return NK.covers.el(tag, className, text);
  }

  function button(className, label, onClick) {
    var node = el("button", className, label);
    node.type = "button";
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  function reduced() {
    return R.reducedQuery.matches;
  }

  /* ---------- books and pages ---------- */

  function findBook(id) {
    if (id === "about") return R.data.about;
    return R.data.books.find(function (book) { return book.id === id; }) || null;
  }

  function neighbor(step) {
    var ids = R.data.books.map(function (book) { return book.id; });
    var at = ids.indexOf(R.id);
    if (at < 0) return step > 0 ? ids[0] : ids[ids.length - 1];
    return ids[(at + step + ids.length) % ids.length];
  }

  function viewMode() {
    return root.innerWidth >= SPREAD_FROM ? "spread" : "single";
  }

  function pageList(book, mode) {
    var list = [];
    if (mode === "spread") list.push({ type: "inside" });
    list.push({ type: "title" });
    book.pages.forEach(function (page) {
      list.push({ type: page.layout === "note" ? "note" : "art", page: page });
    });
    if (mode === "spread" && list.length % 2) list.push({ type: "end" });
    list.forEach(function (entry, number) { entry.number = number + 1; });
    return list;
  }

  /* ---------- page content ---------- */

  function picture(item) {
    var figure = el("figure", "art");
    var open = button("art__open", null, function (event) {
      event.stopPropagation();
      openViewer(item.full || item.img);
    });
    open.setAttribute("aria-label", "View full size: " + item.caption);
    var image = NK.covers.img(item.img, "art__image", item.caption);
    open.appendChild(image);
    figure.append(open, el("figcaption", "art__caption", item.caption));
    return figure;
  }

  function artSheet(entry) {
    var page = entry.page;
    var sheet = el("div", "sheet sheet--art sheet--" + page.layout);
    if (page.heading) sheet.appendChild(el("h3", "sheet__heading", page.heading));
    var grid = el("div", "sheet__grid");
    page.items.forEach(function (item) { grid.appendChild(picture(item)); });
    sheet.appendChild(grid);
    return sheet;
  }

  function insideSheet(book) {
    var sheet = el("div", "sheet sheet--inside");
    var card = el("figure", "polaroid");
    var image = NK.covers.img(book.hero, "polaroid__image", "");
    card.append(el("span", "polaroid__tape"), image, el("figcaption", "polaroid__caption", book.coverSub));
    var chick = NK.covers.img("chick-cutout", "sheet__chick", "");
    sheet.append(card, chick);
    return sheet;
  }

  function titleSheet(book) {
    var sheet = el("div", "sheet sheet--title");
    sheet.append(
      el("p", "sheet__kicker", book.kicker + " · " + R.data.owner.nickname),
      el("h3", "sheet__title", book.title),
      el("p", "sheet__summary", book.summary)
    );
    // With 1 page per view there is no inside cover, so the key artwork sits here.
    if (R.mode === "single") sheet.appendChild(NK.covers.img(book.hero, "sheet__hero", ""));
    sheet.appendChild(el("p", "sheet__foot", R.data.owner.name + ", " + R.data.owner.year));
    return sheet;
  }

  function emailLink(className, label) {
    var link = el("a", className, label);
    link.href = "mailto:" + R.data.owner.email;
    return link;
  }

  function noteSheet(entry) {
    var page = entry.page;
    var sheet = el("div", "sheet sheet--note");
    sheet.appendChild(el("h3", "sheet__heading", page.heading));
    if (page.rows) {
      var list = el("dl", "timeline");
      page.rows.forEach(function (row) {
        var term = el("dt", "timeline__when", row.when);
        var body = el("dd", "timeline__what");
        body.appendChild(el("strong", "", row.what));
        if (row.detail) body.appendChild(el("span", "", row.detail));
        list.append(term, body);
      });
      sheet.appendChild(list);
    }
    (page.groups || []).forEach(function (group) {
      sheet.appendChild(el("p", "tags__label", group.label));
      var tags = el("ul", "tags");
      group.tags.forEach(function (tag) { tags.appendChild(el("li", "", tag)); });
      sheet.appendChild(tags);
    });
    if (page.text) sheet.appendChild(el("p", "sheet__text", page.text));
    if (page.contact) {
      sheet.append(emailLink("cta cta--small", "Email me"), el("p", "sheet__email", R.data.owner.email));
      sheet.appendChild(NK.covers.img("osca-cutout", "sheet__mascot", "Osca waving goodbye"));
    }
    return sheet;
  }

  function endSheet() {
    var sheet = el("div", "sheet sheet--end");
    var following = findBook(neighbor(1));
    sheet.append(
      NK.covers.img("chick-cutout", "sheet__bird", ""),
      el("p", "sheet__hand", "Thanks for reading"),
      button("cta cta--small", "Next book: " + following.title, function (event) {
        event.stopPropagation();
        switchBook(following.id, 1);
      })
    );
    return sheet;
  }

  function sheetFor(entry) {
    var book = R.book;
    var sheet;
    if (!entry) return el("div", "sheet");
    if (entry.type === "inside") sheet = insideSheet(book);
    else if (entry.type === "title") sheet = titleSheet(book);
    else if (entry.type === "note") sheet = noteSheet(entry);
    else if (entry.type === "end") sheet = endSheet();
    else sheet = artSheet(entry);
    if (entry.type !== "inside" && entry.type !== "end") sheet.appendChild(el("span", "sheet__number", String(entry.number)));
    return sheet;
  }

  function setSlot(slot, entry) {
    slot.replaceChildren(sheetFor(entry));
  }

  function coverFace() {
    var wrap = el("div", "leaf__cover");
    wrap.appendChild(NK.covers.face(R.book));
    return wrap;
  }

  function leaf(front, back, className) {
    var node = el("div", "leaf " + className);
    var first = el("div", "leaf__face leaf__face--front");
    var second = el("div", "leaf__face leaf__face--back");
    first.appendChild(front);
    second.appendChild(back || el("div", "sheet"));
    node.append(first, second);
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("inert", "");
    return node;
  }

  /* ---------- building the reader ---------- */

  function measure() {
    var w = root.innerWidth;
    var h = root.innerHeight;
    if (R.mode === "spread") {
      var panel = NK.layout.clamp(w * 0.27, 260, 372);
      var room = w - panel - NK.layout.clamp(w * 0.045, 28, 76) - 64;
      var height = Math.min(h - 214, room / 2 / NK.layout.RATIO, 660);
      R.pageH = Math.max(260, height);
      R.panelW = panel;
    } else {
      R.pageH = Math.max(300, Math.min((w - 40) / NK.layout.RATIO, h * 0.58, 640));
      R.panelW = 0;
    }
    R.pageW = R.pageH * NK.layout.RATIO;
  }

  function panelFor(book) {
    var isAbout = book.id === "about";
    var panel = el("div", "reader__panel");
    var title = el("h2", "panel__title", book.title);
    title.id = "reader-title";
    var facts = el("dl", "panel__facts");
    book.facts.forEach(function (fact) {
      var group = el("div", "panel__fact");
      group.append(el("dt", "", fact.value), el("dd", "", fact.label));
      facts.appendChild(group);
    });
    var actions = el("div", "panel__actions");
    R.turnButton = button("cta cta--small", "Turn the page", function () { turn(1); });
    actions.appendChild(R.turnButton);
    if (isAbout) actions.appendChild(emailLink("ghost", "Email me"));
    else actions.appendChild(button("ghost", "View full size", viewCurrent));
    var books = el("div", "panel__books");
    books.append(
      button("panel__link", "← Previous book", function () { switchBook(neighbor(-1), -1); }),
      button("panel__link", "Next book →", function () { switchBook(neighbor(1), 1); })
    );
    panel.append(
      el("p", "panel__kicker", book.kicker),
      title,
      el("p", "panel__by", isAbout ? R.data.owner.role + ", " + R.data.owner.city : "by " + R.data.owner.name),
      facts,
      el("p", "panel__text", book.description),
      actions,
      books
    );
    return panel;
  }

  function build() {
    R.book = findBook(R.id);
    R.mode = viewMode();
    R.list = pageList(R.book, R.mode);
    R.spreads = NK.layout.paginate(R.list, R.mode === "spread" ? 2 : 1);
    R.index = NK.layout.clamp(R.index, 0, R.spreads.length - 1);
    measure();

    var back = button("reader__back", null, function () { R.requestClose(); });
    back.append(el("span", "reader__arrow", "←"), el("span", "reader__back-label", "Back to the shelf"));
    var stage = el("div", "reader__stage");
    var wrap = el("div", "reader__bookwrap");
    var bookEl = el("div", "reader__book reader__book--" + R.mode + " book--" + R.book.theme);
    bookEl.style.setProperty("--pw", R.pageW.toFixed(1) + "px");
    bookEl.style.setProperty("--ph", R.pageH.toFixed(1) + "px");
    bookEl.appendChild(el("div", "reader__block"));
    if (R.mode === "spread") {
      R.left = el("div", "slot slot--left");
      R.right = el("div", "slot slot--right");
      R.single = null;
      bookEl.append(R.left, R.right, el("div", "reader__gutter"));
    } else {
      R.single = el("div", "slot slot--single");
      R.left = R.right = null;
      bookEl.appendChild(R.single);
    }
    wrap.appendChild(bookEl);
    bindPages(wrap);
    var panel = panelFor(R.book);
    if (R.mode === "spread") panel.style.width = R.panelW + "px";
    stage.append(wrap, panel);

    var nav = el("div", "reader__nav");
    R.prevButton = button("round", "←", function () { turn(-1); });
    R.nextButton = button("round", "→", function () { turn(1); });
    R.counter = el("span", "reader__count");
    nav.append(R.prevButton, R.counter, R.nextButton);

    R.bookEl = bookEl;
    R.el.className = "reader reader--" + R.mode;
    R.el.replaceChildren(back, stage, nav);
    fill();
  }

  function fill() {
    var spread = R.spreads[R.index];
    if (R.mode === "spread") {
      setSlot(R.left, spread[0]);
      setSlot(R.right, spread[1]);
    } else {
      setSlot(R.single, spread[0]);
    }
    updateNav();
    preload(R.spreads[R.index + 1]);
  }

  function preload(spread) {
    (spread || []).forEach(function (entry) {
      ((entry.page && entry.page.items) || []).forEach(function (item) {
        new Image().src = NK.covers.src(item.img);
      });
    });
  }

  function updateNav() {
    var total = R.spreads.length;
    var first = R.index === 0;
    var last = R.index === total - 1;
    R.counter.textContent = R.index + 1 + " of " + total;
    var before = findBook(neighbor(-1));
    var after = findBook(neighbor(1));
    R.prevButton.setAttribute("aria-label", first ? "Previous book: " + before.title : "Previous page");
    R.nextButton.setAttribute("aria-label", last ? "Next book: " + after.title : "Next page");
    R.prevButton.title = R.prevButton.getAttribute("aria-label");
    R.nextButton.title = R.nextButton.getAttribute("aria-label");
    R.turnButton.textContent = last ? "Open the next book" : "Turn the page";
    R.status.textContent = R.book.title + ", view " + (R.index + 1) + " of " + total;
  }

  /* ---------- motion ---------- */

  // One motion runs at a time. settle() jumps to its end state, so quick clicks never pile up.
  function motion(animations, finalize) {
    var current = {
      done: false,
      complete: function () {
        if (current.done) return;
        current.done = true;
        if (R.motion === current) R.motion = null;
        finalize();
        animations.forEach(function (animation) { animation.cancel(); });
      },
    };
    R.motion = current;
    Promise.all(animations.map(function (animation) { return animation.finished; })).then(current.complete, function () {});
    return current;
  }

  function settle() {
    var guard = 0;
    while (R.motion && guard++ < 6) R.motion.complete();
  }

  function flight(rect) {
    var spread = R.mode === "spread";
    var anchor = R.pageW * (spread ? 1.5 : 0.5);
    R.bookEl.style.transformOrigin = anchor + "px 50%";
    if (!rect) return "translate(0px, 70px) scale(0.86) rotate(-4deg)";
    var box = R.bookEl.getBoundingClientRect();
    var dx = rect.cx - (box.left + anchor);
    var dy = rect.cy - (box.top + box.height / 2);
    return "translate(" + dx + "px, " + dy + "px) scale(" + rect.w / R.pageW + ") rotate(" + rect.rot + "deg)";
  }

  // Only the angle is animated on the turning page itself. Animating its opacity would
  // flatten its 2 sides into 1 and show the front mirrored, so any fade goes on the sides.
  function swing(node, from, to, options) {
    var animations = [node.animate(NK.layout.swingFrames(from.angle, to.angle), options)];
    if (from.opacity !== to.opacity) {
      Array.prototype.forEach.call(node.querySelectorAll(".leaf__face"), function (face) {
        animations.push(face.animate(NK.layout.fadeFrames(from.opacity, to.opacity), options));
      });
    }
    return animations;
  }

  var SHUT = { angle: 0, opacity: 1 };

  function opened() {
    return R.mode === "spread" ? { angle: -180, opacity: 1 } : { angle: -112, opacity: 0 };
  }

  function animateIn(rect) {
    if (reduced()) return;
    var start = flight(rect);
    var cover = leaf(coverFace(), R.mode === "spread" ? sheetFor(R.spreads[R.index][0]) : null, "leaf--cover");
    R.bookEl.appendChild(cover);
    R.bookEl.classList.add("is-opening");
    var animations = [
      R.bookEl.animate([{ transform: start }, { transform: REST }], { duration: 760, easing: EASE, fill: "both" }),
    ].concat(swing(cover, SHUT, opened(), { duration: 900, delay: 240, easing: FLIP, fill: "both" }));
    var bookEl = R.bookEl;
    motion(animations, function () {
      cover.remove();
      bookEl.classList.remove("is-opening");
    });
  }

  function animateOut(rect, done) {
    if (reduced()) return done();
    var end = flight(rect);
    var cover = leaf(coverFace(), R.mode === "spread" ? sheetFor(R.spreads[R.index][0]) : null, "leaf--cover");
    R.bookEl.appendChild(cover);
    R.bookEl.classList.add("is-closing");
    var animations = swing(cover, opened(), SHUT, { duration: 600, easing: FLIP, fill: "both" }).concat(
      R.bookEl.animate([{ transform: REST }, { transform: end }], { duration: 620, delay: 200, easing: EASE, fill: "both" })
    );
    Array.prototype.forEach.call(R.el.querySelectorAll(".reader__panel, .reader__nav, .reader__back"), function (node) {
      animations.push(node.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "both" }));
    });
    motion(animations, done);
  }

  function turn(step) {
    if (!R.isOpen || R.closing) return;
    settle();
    var target = R.index + step;
    if (target < 0 || target >= R.spreads.length) return switchBook(neighbor(step), step);
    var from = R.spreads[R.index];
    var to = R.spreads[target];
    R.index = target;
    updateNav();
    preload(R.spreads[target + step]);
    if (reduced()) return fill();

    var sheet, finalize, start, end;
    if (R.mode === "spread") {
      if (step > 0) {
        sheet = leaf(sheetFor(from[1]), sheetFor(to[0]), "leaf--turn");
        setSlot(R.right, to[1]);
        finalize = function () { setSlot(R.left, to[0]); };
        start = SHUT;
        end = opened();
      } else {
        sheet = leaf(sheetFor(to[1]), sheetFor(from[0]), "leaf--turn");
        setSlot(R.left, to[0]);
        finalize = function () { setSlot(R.right, to[1]); };
        start = opened();
        end = SHUT;
      }
    } else if (step > 0) {
      sheet = leaf(sheetFor(from[0]), null, "leaf--turn");
      setSlot(R.single, to[0]);
      finalize = function () {};
      start = SHUT;
      end = opened();
    } else {
      sheet = leaf(sheetFor(to[0]), null, "leaf--turn");
      var slot = R.single;
      finalize = function () { setSlot(slot, to[0]); };
      start = opened();
      end = SHUT;
    }
    R.bookEl.appendChild(sheet);
    var animations = swing(sheet, start, end, { duration: 720, easing: FLIP, fill: "both" });
    Array.prototype.forEach.call(sheet.querySelectorAll(".leaf__face"), function (face) {
      var shade = el("span", "leaf__shade");
      face.appendChild(shade);
      animations.push(shade.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 720, easing: "linear", fill: "both" }));
    });
    motion(animations, function () {
      finalize();
      sheet.remove();
    });
  }

  function switchBook(id, direction) {
    if (!R.isOpen || R.closing || !findBook(id) || id === R.id) return;
    settle();
    function swap() {
      R.id = id;
      R.index = direction < 0 ? 999 : 0;
      build();
      R.shelf.showAll();
      R.shelf.hide(id);
      R.onSwitch(id);
    }
    if (reduced()) return swap();
    var leaving = R.el.querySelector(".reader__stage");
    motion(
      [leaving.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(" + -direction * 70 + "px)" }], { duration: 220, easing: "ease-in", fill: "both" })],
      function () {
        swap();
        var arriving = R.el.querySelector(".reader__stage");
        motion(
          [arriving.animate([{ opacity: 0, transform: "translateX(" + direction * 80 + "px)" }, { opacity: 1, transform: "none" }], { duration: 480, easing: EASE, fill: "both" })],
          function () {}
        );
      }
    );
  }

  /* ---------- open and close ---------- */

  function open(id, rect) {
    if (!findBook(id)) return;
    if (R.isOpen) {
      if (!R.closing) return switchBook(id, 1);
      settle();
    }
    R.returnFocus = document.activeElement;
    R.isOpen = true;
    R.id = id;
    R.index = 0;
    R.shelf.pause();
    R.shelf.showAll();
    R.shelf.hide(id);
    R.hero.setAttribute("inert", "");
    document.body.classList.add("is-reading");
    R.el.hidden = false;
    build();
    animateIn(rect);
    R.el.querySelector(".reader__back").focus({ preventScroll: true });
  }

  function aboutRect() {
    var box = document.getElementById("about-button").getBoundingClientRect();
    return { cx: box.left + box.width / 2, cy: box.top + box.height / 2, w: 30, rot: 8 };
  }

  function close() {
    if (!R.isOpen || R.closing) return;
    settle();
    closeViewer();
    R.closing = true;
    var id = R.id;
    var rect = id === "about" ? aboutRect() : R.shelf.rectOf(id);
    document.body.classList.remove("is-reading");
    animateOut(rect, function () {
      R.el.hidden = true;
      R.el.replaceChildren();
      R.isOpen = false;
      R.closing = false;
      R.hero.removeAttribute("inert");
      R.shelf.showAll();
      R.shelf.resume();
      var previous = R.returnFocus;
      if (previous && previous.classList && previous.classList.contains("book")) R.shelf.focusBook(id);
      else if (previous && previous !== document.body && document.contains(previous)) previous.focus({ preventScroll: true });
    });
  }

  function relayout() {
    if (!R.isOpen || R.closing) return;
    settle();
    // Keep the same content in view when the page count per view changes.
    var shown = R.spreads[R.index].filter(function (entry) { return entry.type === "art" || entry.type === "note"; })[0];
    var type = R.spreads[R.index][R.spreads[R.index].length - 1].type;
    R.mode = viewMode();
    var list = pageList(R.book, R.mode);
    var groups = NK.layout.paginate(list, R.mode === "spread" ? 2 : 1);
    var found = groups.findIndex(function (group) {
      return group.some(function (entry) { return shown ? entry.page === shown.page : entry.type === type; });
    });
    R.index = Math.max(0, found);
    var focusInside = R.el.contains(document.activeElement);
    build();
    if (focusInside) R.el.querySelector(".reader__back").focus({ preventScroll: true });
  }

  /* ---------- pointer and keyboard ---------- */

  function bindPages(wrap) {
    var press = null;
    var swiped = false;
    wrap.addEventListener("pointerdown", function (event) {
      press = { x: event.clientX, y: event.clientY };
      swiped = false;
    });
    wrap.addEventListener("pointerup", function (event) {
      if (!press) return;
      var dx = event.clientX - press.x;
      var dy = event.clientY - press.y;
      press = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        swiped = true;
        turn(dx < 0 ? 1 : -1);
      }
    });
    wrap.addEventListener("pointercancel", function () { press = null; });
    wrap.addEventListener("click", function (event) {
      if (event.target.closest("button, a")) return;
      var box = R.bookEl.getBoundingClientRect();
      turn(event.clientX < box.left + box.width / 2 ? -1 : 1);
    }, false);
    // A swipe that ends on a picture must not also open it.
    wrap.addEventListener("click", function (event) {
      if (swiped) {
        swiped = false;
        event.preventDefault();
        event.stopPropagation();
      }
    }, true);
  }

  function onKey(event) {
    if (!R.isOpen || event.metaKey || event.ctrlKey || event.altKey) return;
    var key = event.key;
    if (R.view) {
      if (key === "Escape") closeViewer();
      else if (key === "ArrowRight") stepViewer(1);
      else if (key === "ArrowLeft") stepViewer(-1);
      else if (key === "Tab") return trapViewerFocus(event);
      else return;
    } else if (key === "Escape") R.requestClose();
    else if (key === "ArrowRight") turn(1);
    else if (key === "ArrowLeft") turn(-1);
    else if (key === "PageDown") switchBook(neighbor(1), 1);
    else if (key === "PageUp") switchBook(neighbor(-1), -1);
    else return;
    event.preventDefault();
  }

  /* ---------- full-size viewer ---------- */

  function pictures(book) {
    var list = [];
    book.pages.forEach(function (page) {
      (page.items || []).forEach(function (item) {
        var name = item.full || item.img;
        if (list.length && list[list.length - 1].name === name) return;
        list.push({ name: name, caption: item.full ? page.heading || item.caption : item.caption });
      });
    });
    return list;
  }

  function viewCurrent() {
    settle();
    var entry = R.spreads[R.index].find(function (candidate) { return candidate.type === "art"; });
    var list = pictures(R.book);
    openViewer(entry ? entry.page.items[0].full || entry.page.items[0].img : list[0].name);
  }

  function openViewer(name) {
    var list = pictures(R.book);
    var at = list.findIndex(function (item) { return item.name === name; });
    R.view = { list: list, at: Math.max(0, at), returnFocus: document.activeElement };
    var shade = button("viewer__close", "Close ✕", closeViewer);
    var figure = el("figure", "viewer__figure");
    var prev = button("round viewer__prev", "←", function () { stepViewer(-1); });
    var next = button("round viewer__next", "→", function () { stepViewer(1); });
    prev.setAttribute("aria-label", "Previous picture");
    next.setAttribute("aria-label", "Next picture");
    R.viewer.replaceChildren(shade, prev, figure, next);
    R.viewer.onclick = function (event) {
      if (event.target === R.viewer || event.target === figure) closeViewer();
    };
    R.view.figure = figure;
    showPicture();
    R.viewer.hidden = false;
    shade.focus({ preventScroll: true });
  }

  function showPicture() {
    var item = R.view.list[R.view.at];
    var image = NK.covers.img(item.name, "viewer__image", item.caption);
    var size = NK.art[item.name];
    if (size && Math.max(size.w, size.h) < 600) image.classList.add("is-small");
    var caption = el("figcaption", "viewer__caption", item.caption);
    caption.appendChild(el("span", "", R.view.at + 1 + " of " + R.view.list.length));
    R.view.figure.replaceChildren(image, caption);
  }

  function stepViewer(step) {
    var total = R.view.list.length;
    R.view.at = (R.view.at + step + total) % total;
    showPicture();
  }

  function trapViewerFocus(event) {
    var controls = Array.prototype.slice.call(R.viewer.querySelectorAll("button"));
    var at = controls.indexOf(document.activeElement);
    var next = (at + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
    controls[next].focus();
    event.preventDefault();
  }

  function closeViewer() {
    if (!R.view) return;
    var previous = R.view.returnFocus;
    R.view = null;
    R.viewer.hidden = true;
    R.viewer.replaceChildren();
    if (previous && document.contains(previous)) previous.focus({ preventScroll: true });
    else if (R.isOpen) {
      var back = R.el.querySelector(".reader__back");
      if (back) back.focus({ preventScroll: true });
    }
  }

  NK.reader = {
    init: init,
    open: open,
    close: close,
    next: function () { turn(1); },
    prev: function () { turn(-1); },
    isOpen: function () { return !!R && R.isOpen && !R.closing; },
    currentId: function () { return R && R.isOpen ? R.id : null; },
    focus: function () { R.el.querySelector(".reader__back").focus({ preventScroll: true }); },
  };
})(window);
