// Pure layout math: where each book sits on the oval, in the grid and in the reader.
(function (root) {
  var RATIO = 0.72; // book width divided by height
  var START = (-75 * Math.PI) / 180; // first book sits just right of top center
  var TILT = [-8, 6, -4, 10, -11, 5, 7, -6, 9, -3, 4, -9];
  var NUDGE = [-1.2, 0.8, -0.5, 1.4, -0.9, 0.6, 1.1, -1.3, 0.4, -0.7, 0.9, -0.4];

  function clamp(value, low, high) {
    return Math.min(high, Math.max(low, value));
  }

  function columnsFor(w, h) {
    if (w >= 1000 || (w > h && h < 520)) return 6;
    return w >= 640 ? 4 : 3;
  }

  function orbitBookSize(w, h) {
    var wanted = h > w ? Math.min(w * 0.22, h * 0.12) : Math.min(w * 0.128, h * 0.215);
    var width = clamp(wanted, 70, 230);
    return { w: width, h: width / RATIO };
  }

  var STEPS = 720;
  var arcs = {};

  // Where on the oval a book is after covering a given share of its edge. Spacing by
  // distance along the edge keeps books apart on the short, tight ends of a wide oval.
  function evenAngle(parameter, rx, ry) {
    var key = Math.round(rx) + "x" + Math.round(ry);
    var table = arcs[key];
    if (!table) {
      table = [0];
      for (var k = 1; k <= STEPS; k++) {
        var mid = ((k - 0.5) / STEPS) * Math.PI * 2;
        table.push(table[k - 1] + Math.hypot(rx * Math.sin(mid), ry * Math.cos(mid)));
      }
      if (Object.keys(arcs).length > 24) arcs = {};
      arcs[key] = table;
    }
    // A screen with no size yet has no edge to travel along (and 0 / 0 is not a number).
    if (!table[STEPS]) return parameter;
    var turns = parameter / (Math.PI * 2);
    var wanted = (turns - Math.floor(turns)) * table[STEPS];
    var low = 0;
    var high = STEPS;
    while (high - low > 1) {
      var half = (low + high) >> 1;
      if (table[half] <= wanted) low = half;
      else high = half;
    }
    return ((low + (wanted - table[low]) / (table[high] - table[low])) / STEPS) * Math.PI * 2;
  }

  function orbitSlot(i, n, angle, view) {
    var rx = view.w * (view.h > view.w ? 0.55 : 0.47);
    var ry = view.h * 0.47;
    var theta = evenAngle(angle + START + (i * Math.PI * 2) / n, rx, ry);
    var cos = Math.cos(theta);
    var sin = Math.sin(theta);
    // Books passing behind the logo are pushed up and mostly off the screen.
    var lift = Math.pow(Math.max(0, -sin), 10) * view.h * 0.13;
    return {
      x: view.w / 2 + rx * cos,
      y: view.h / 2 + ry * sin - lift,
      rot: TILT[i % TILT.length] + cos * 7,
      scale: 0.94 + 0.05 * (sin + 1),
      depth: sin,
    };
  }

  function gridLayout(n, view, top, bottom, total) {
    var count = total || n;
    var cols = columnsFor(view.w, view.h);
    var fullRows = Math.ceil(count / cols);
    var gapX = Math.max(12, view.w * 0.018);
    var gapY = Math.max(12, view.h * 0.028);
    var side = Math.max(16, view.w * 0.05);
    var width = view.w - side * 2;
    var height = Math.max(120, view.h - top - bottom);
    var bookW = Math.min((width - (cols - 1) * gapX) / cols, ((height - (fullRows - 1) * gapY) / fullRows) * RATIO, 200);
    var bookH = bookW / RATIO;
    var rows = Math.ceil(n / cols);
    var y0 = top + (height - (rows * bookH + (rows - 1) * gapY)) / 2;
    var slots = [];
    for (var i = 0; i < n; i++) {
      var row = Math.floor(i / cols);
      var inRow = Math.min(cols, n - row * cols);
      var x0 = (view.w - (inRow * bookW + (inRow - 1) * gapX)) / 2;
      slots.push({
        x: x0 + (i - row * cols) * (bookW + gapX) + bookW / 2,
        y: y0 + row * (bookH + gapY) + bookH / 2,
        rot: NUDGE[i % NUDGE.length],
      });
    }
    return { cols: cols, rows: rows, bookW: bookW, bookH: bookH, slots: slots };
  }

  // Keyframes for a turning page, which swings on its left edge.
  function swingFrames(fromAngle, toAngle) {
    return [fromAngle, toAngle].map(function (angle) {
      return { transform: "translateZ(3px) rotateY(" + angle + "deg)" };
    });
  }

  // On phones the page fades as it leaves (or arrives), but only near the edge-on end.
  function fadeFrames(from, to) {
    var turningAway = from > to;
    return [
      { opacity: from, offset: 0 },
      { opacity: 1, offset: turningAway ? 0.62 : 0.38 },
      { opacity: to, offset: 1 },
    ];
  }

  function paginate(pages, perView) {
    var groups = [];
    for (var i = 0; i < pages.length; i += perView) groups.push(pages.slice(i, i + perView));
    return groups;
  }

  var api = {
    RATIO: RATIO,
    clamp: clamp,
    columnsFor: columnsFor,
    orbitBookSize: orbitBookSize,
    orbitSlot: orbitSlot,
    gridLayout: gridLayout,
    paginate: paginate,
    swingFrames: swingFrames,
    fadeFrames: fadeFrames,
  };
  root.NK = root.NK || {};
  root.NK.layout = api;
  if (typeof module !== "undefined") module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
