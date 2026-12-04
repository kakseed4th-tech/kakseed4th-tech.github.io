// Start-up, header and filter controls, and the page address (#grid, #book/<id>).
(function (root) {
  var NK = root.NK;
  var data = NK.data;

  var viewLabel = document.getElementById("view-label");
  var switchBox = document.getElementById("switch");
  var chipBox = document.getElementById("chips");
  var aboutButton = document.getElementById("about-button");
  var status = document.getElementById("status");

  function bookExists(id) {
    return id === "about" || data.books.some(function (book) { return book.id === id; });
  }

  function bookInAddress() {
    var match = root.location.hash.match(/^#book\/([\w-]+)$/);
    return match && bookExists(match[1]) ? match[1] : null;
  }

  function shelfAddress(mode) {
    return mode === "grid" ? "#grid" : root.location.pathname + root.location.search;
  }

  function remember(method, state, address) {
    try {
      root.history[method](state, "", address);
    } catch (error) {
      // Some browsers refuse history changes for files opened from disk.
      if (address.charAt(0) === "#") root.location.hash = address;
    }
  }

  function rectFor(id) {
    if (id !== "about") return NK.shelf.rectOf(id);
    var box = aboutButton.getBoundingClientRect();
    return { cx: box.left + box.width / 2, cy: box.top + box.height / 2, w: 30, rot: 8 };
  }

  // history.back() takes effect later. Anything asked for in the meantime waits for it,
  // so a new address is never pushed on top of a step back that is still under way.
  var leaving = null;

  function afterLeaving(next) {
    if (!leaving) return false;
    leaving.next = next;
    return true;
  }

  function finishLeaving() {
    if (!leaving) return false;
    var next = leaving.next;
    root.clearTimeout(leaving.timer);
    leaving = null;
    if (!next) return false;
    next();
    return true;
  }

  function openBook(id) {
    if (afterLeaving(function () { openBook(id); })) return;
    if (NK.reader.isOpen()) return NK.reader.open(id);
    var from = rectFor(id);
    remember("pushState", { nk: "book" }, "#book/" + id);
    NK.reader.open(id, from);
  }

  function closeBook() {
    if (leaving) return;
    if (root.history.state && root.history.state.nk === "book") {
      leaving = { next: null, timer: root.setTimeout(finishLeaving, 600) };
      NK.reader.close();
      root.history.back();
      return;
    }
    remember("replaceState", null, shelfAddress(NK.shelf.mode()));
    NK.reader.close();
  }

  function setMode(mode) {
    if (afterLeaving(function () { setMode(mode); })) return;
    if (NK.reader.isOpen()) NK.reader.close();
    remember("replaceState", null, shelfAddress(mode));
    NK.shelf.setMode(mode);
    reflect();
  }

  function reflect() {
    var mode = NK.shelf.mode();
    Array.prototype.forEach.call(switchBox.querySelectorAll("button"), function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.view === mode));
    });
    viewLabel.textContent = mode === "grid" ? "Back to orbit" : "View the work";
  }

  // Makes the screen match the address, for the Back button and shared links.
  function sync() {
    var id = bookInAddress();
    if (id) {
      if (!NK.reader.isOpen()) NK.reader.open(id, rectFor(id));
      else if (NK.reader.currentId() !== id) NK.reader.open(id);
      return;
    }
    if (NK.reader.isOpen()) NK.reader.close();
    NK.shelf.setMode(root.location.hash === "#grid" ? "grid" : "orbit");
    reflect();
  }

  function buildChips() {
    data.categories.forEach(function (category) {
      var count = data.books.filter(function (book) { return book.category === category.id; }).length;
      var chip = NK.covers.el("button", "chip", category.label);
      chip.type = "button";
      chip.dataset.filter = category.id;
      chip.setAttribute("aria-pressed", "false");
      chip.appendChild(NK.covers.el("i", "", String(count)));
      chip.addEventListener("click", function () {
        var next = NK.shelf.filter() === category.id ? "all" : category.id;
        NK.shelf.setFilter(next);
        Array.prototype.forEach.call(chipBox.children, function (other) {
          other.setAttribute("aria-pressed", String(other.dataset.filter === next));
        });
        status.textContent = next === "all" ? "Showing all 12 books" : "Showing " + count + " " + category.label + " books";
      });
      chipBox.appendChild(chip);
    });
  }

  function init() {
    buildChips();
    NK.shelf.init({ data: data, onOpen: openBook, instant: !!bookInAddress() });
    NK.reader.init({
      data: data,
      shelf: NK.shelf,
      requestClose: closeBook,
      onSwitch: function (id) {
        var state = root.history.state && root.history.state.nk === "book" ? { nk: "book" } : null;
        remember("replaceState", state, "#book/" + id);
      },
    });

    document.getElementById("email-link").href = "mailto:" + data.owner.email;
    document.getElementById("view-button").addEventListener("click", function () {
      setMode(NK.shelf.mode() === "grid" ? "orbit" : "grid");
    });
    switchBox.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-view]");
      if (button) setMode(button.dataset.view);
    });
    aboutButton.addEventListener("click", function () { openBook("about"); });
    document.querySelector(".brand").addEventListener("click", function (event) {
      event.preventDefault();
      setMode("orbit");
    });
    // The address records the layout and the open book, so this link moves focus without changing it.
    document.querySelector(".skip").addEventListener("click", function (event) {
      event.preventDefault();
      if (NK.reader.isOpen()) NK.reader.focus();
      else NK.shelf.focusFirst();
    });
    root.addEventListener("popstate", function () {
      if (!finishLeaving()) sync();
    });
    root.addEventListener("hashchange", function () {
      if (!leaving) sync();
    });

    sync();
  }

  init();
})(window);
