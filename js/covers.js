// Builds the cover artwork and the 3D book around it.
(function (root) {
  var NK = (root.NK = root.NK || {});

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function src(name) {
    return "assets/art/" + name + ".webp";
  }

  function img(name, className, alt) {
    var node = new Image();
    node.decoding = "async";
    node.draggable = false;
    node.alt = alt || "";
    var size = NK.art && NK.art[name];
    if (size) {
      node.width = size.w;
      node.height = size.h;
    }
    if (className) node.className = className;
    node.src = src(name);
    return node;
  }

  function face(book) {
    var cover = el("span", "cover cover--" + book.theme);
    var art = el("span", "cover__art");
    (book.coverArt || []).forEach(function (name, index) {
      var picture = img(name, "art art-" + index);
      picture.removeAttribute("width");
      picture.removeAttribute("height");
      art.appendChild(picture);
    });
    cover.append(
      art,
      el("span", "cover__title", book.coverTitle),
      el("span", "cover__sub", book.coverSub),
      el("span", "cover__mark", NK.data.owner.nickname)
    );
    return cover;
  }

  function book(data) {
    var button = el("button", "book book--" + data.theme);
    button.type = "button";
    button.dataset.id = data.id;
    button.setAttribute("aria-label", "Open " + data.title + ", " + data.kicker);

    var body = el("span", "book__body");
    var leaf = el("span", "book__leaf");
    var preview = img(data.hero);
    preview.removeAttribute("width");
    preview.removeAttribute("height");
    leaf.append(preview, el("span", "book__note", data.title));

    var cover = el("span", "book__cover");
    var front = el("span", "book__front");
    front.appendChild(face(data));
    cover.append(front, el("span", "book__inside"));

    body.append(el("span", "book__back"), el("span", "book__pages"), leaf, cover);
    button.append(el("span", "book__shadow"), body);
    return button;
  }

  NK.covers = { el: el, src: src, img: img, face: face, book: book };
})(window);
