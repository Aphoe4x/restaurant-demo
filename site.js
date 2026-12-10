/* Renders a restaurant page from window.RESTAURANT.
   Shared by the demo (index.html) and every preview/<slug>/ page. */

(function () {
  var R = window.RESTAURANT;
  if (!R) return;

  var BASE = window.SITE_BASE || "";

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function asset(path) {
    if (!path) return "";
    if (/^https?:\/\//.test(path)) return path;
    return BASE + path;
  }

  function telHref(phone) {
    var digits = String(phone || "").replace(/[^\d+]/g, "");
    if (digits.charAt(0) === "0") digits = "+234" + digits.slice(1);
    return "tel:" + digits;
  }

  function waHref() {
    var number = String(R.whatsapp || "").replace(/\D/g, "");
    var text = "Hi " + (R.shortName || R.name) + ", I would like to place an order.";
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  }

  function mapsHref() {
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(R.mapsQuery || R.address);
  }

  var DAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var DAY_LONG = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };

  function lagosNow() {
    var parts;
    try {
      parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Lagos", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false
      }).formatToParts(new Date());
    } catch (e) {
      var d = new Date();
      return { day: DAY_ORDER[(d.getDay() + 6) % 7], minutes: d.getHours() * 60 + d.getMinutes() };
    }
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var hour = parseInt(map.hour, 10) % 24;
    return { day: map.weekday, minutes: hour * 60 + parseInt(map.minute, 10) };
  }

  function toMinutes(hhmm) {
    var p = String(hhmm || "").split(":");
    return parseInt(p[0], 10) * 60 + parseInt(p[1] || "0", 10);
  }

  function fmt(hhmm) {
    var m = toMinutes(hhmm);
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function hoursFor(day) {
    var list = R.hours || [];
    for (var i = 0; i < list.length; i++) if (list[i].day === day) return list[i];
    return null;
  }

  function openState() {
    if (!R.hours || !R.hours.length) return null;
    var now = lagosNow();
    var today = hoursFor(now.day);
    if (today && today.open && today.close) {
      var o = toMinutes(today.open), c = toMinutes(today.close);
      var isOpen = c > o ? (now.minutes >= o && now.minutes < c) : (now.minutes >= o || now.minutes < c);
      if (isOpen) return { open: true, label: "Open now", detail: "until " + fmt(today.close) };
      if (now.minutes < o) return { open: false, label: "Closed", detail: "opens " + fmt(today.open) };
    }
    var start = DAY_ORDER.indexOf(now.day);
    for (var k = 1; k <= 7; k++) {
      var next = hoursFor(DAY_ORDER[(start + k) % 7]);
      if (next && next.open) return { open: false, label: "Closed", detail: "opens " + DAY_LONG[next.day] + " " + fmt(next.open) };
    }
    return { open: false, label: "Closed", detail: "" };
  }

  function icon(name) {
    var paths = {
      whatsapp: '<path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.3 4.7 4.8-1.3A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 1 1-4.1 15.1l-.3-.2-2.9.8.8-2.8-.2-.3a8.1 8.1 0 0 1 6.7-12.6Zm-3.5 4c-.2 0-.5.1-.7.4-.2.3-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 3.9 3.4 1.9.8 2.3.6 2.7.6.4 0 1.3-.5 1.5-1 .2-.5.2-.9.2-1l-.4-.2c-.2-.1-1.3-.6-1.5-.7-.2-.1-.3-.1-.4.1-.1.2-.5.7-.6.8-.1.1-.2.2-.4.1-.2-.1-.9-.3-1.7-1.1-.6-.6-1-1.2-1.1-1.4-.1-.2 0-.3.1-.4l.4-.5c.1-.2.1-.3.2-.5 0-.2 0-.3-.1-.4l-.6-1.5c-.2-.4-.3-.4-.4-.4h-.2Z"/>',
      phone: '<path d="M6.6 3.3c.5-.5 1.3-.5 1.8 0l2 2c.5.5.5 1.3 0 1.8l-1 1a12.5 12.5 0 0 0 5.5 5.5l1-1c.5-.5 1.3-.5 1.8 0l2 2c.5.5.5 1.3 0 1.8l-1.4 1.4c-.7.7-1.8 1-2.8.7A17 17 0 0 1 4.5 6.5c-.3-1 0-2.1.7-2.8l1.4-.4Z"/>',
      pin: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + (paths[name] || "") + "</svg>";
  }

  var state = openState();

  var header =
    '<header class="site-header"><div class="wrap nav">' +
      '<a class="brand" href="#top">' + esc(R.name) + ' <small>' + esc(R.area || "") + "</small></a>" +
      '<nav class="nav-links" aria-label="Sections">' +
        '<a href="#menu">Menu</a>' +
        '<a href="#gallery">Photos</a>' +
        '<a href="#story">About</a>' +
        '<a href="#visit">Visit</a>' +
      "</nav>" +
      '<a class="btn solid" href="' + waHref() + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Order</a>" +
    "</div></header>";

  var hero =
    '<main id="top"><div class="wrap hero"><div class="hero-grid">' +
      "<div>" +
        (state ? '<div class="status' + (state.open ? "" : " closed") + '"><span class="dot"></span>' + esc(state.label) + ' <span class="until">' + esc(state.detail) + "</span></div>" : "") +
        "<h1>" + esc(R.tagline || R.name) + "</h1>" +
        '<p class="hero-lede">' + esc(R.intro || "") + "</p>" +
        '<div class="hero-cta">' +
          '<a class="btn solid" href="' + waHref() + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Order on WhatsApp</a>" +
          '<a class="btn ghost" href="#menu">See the menu</a>' +
        "</div>" +
        '<div class="hero-meta">' +
          (R.highlights || []).slice(0, 3).map(function (h) {
            return "<div><b>" + esc(h.label) + "</b>" + esc(h.value) + "</div>";
          }).join("") +
        "</div>" +
      "</div>" +
      '<div class="hero-media">' +
        '<img src="' + asset(R.hero && R.hero.image) + '" alt="' + esc(R.hero && R.hero.alt) + '" fetchpriority="high">' +
        (R.hero && R.hero.caption ? '<span class="caption">' + esc(R.hero.caption) + "</span>" : "") +
      "</div>" +
    "</div></div>";

  var signatures = "";
  if (R.signatures && R.signatures.length) {
    signatures =
      '<section id="signatures"><div class="wrap">' +
        '<div class="sec-head"><h2>What people come for</h2><p>' + esc(R.signatureNote || "A few plates from the kitchen.") + "</p></div>" +
        '<div class="sig-grid">' +
        R.signatures.map(function (s) {
          return '<article class="sig">' +
            '<img src="' + asset(s.image) + '" alt="' + esc(s.alt || s.name) + '" loading="lazy">' +
            '<div class="body"><h3>' + esc(s.name) + "</h3>" +
            '<p>' + esc(s.desc || "") + "</p>" +
            (s.price ? '<div class="price">' + esc(s.price) + "</div>" : (s.priceNote ? '<div class="price"><span>' + esc(s.priceNote) + "</span></div>" : "")) +
            "</div></article>";
        }).join("") +
        "</div></div></section>";
  }

  // Flat list of orderable dishes, so the tray can rebuild the message.
  var orderables = [];
  if (R.menu) {
    R.menu.forEach(function (cat) {
      (cat.items || []).forEach(function (item) {
        item.__id = orderables.length;
        orderables.push({ name: item.name, price: item.price || "", category: cat.category });
      });
    });
  }
  var canOrder = orderables.length > 0 && !!R.whatsapp;

  var menu = "";
  if (R.menu && R.menu.length) {
    var hasPrices = R.menu.some(function (cat) {
      return (cat.items || []).some(function (item) { return !!item.price; });
    });
    menu =
      '<section id="menu"><div class="wrap">' +
        '<div class="sec-head"><h2>Menu</h2><p>' + esc(R.menuNote || "") + "</p></div>" +
        '<nav class="menu-nav" aria-label="Menu categories">' +
        R.menu.map(function (cat, i) {
          return '<a href="#cat-' + i + '">' + esc(cat.category) + "</a>";
        }).join("") +
        "</nav>" +
        (canOrder ? '<p class="menu-hint">Tap + on a dish to build an order, then send it on WhatsApp.</p>' : "") +
        R.menu.map(function (cat, i) {
          return '<div class="menu-cat" id="cat-' + i + '"><h3>' + esc(cat.category) + "</h3>" +
            '<div class="menu-list">' +
            cat.items.map(function (item) {
              return '<div class="dish"><div class="row"><span class="name">' + esc(item.name) + "</span>" +
                (hasPrices ? '<span class="dots"></span><span class="price' + (item.price ? "" : " ask") + '">' + esc(item.price || "ask today") + "</span>" : "") +
                (canOrder ? '<button type="button" class="add" data-add="' + item.__id + '" aria-label="Add ' + esc(item.name) + ' to order">+</button>' : "") +
                "</div>" +
                (item.desc ? '<p class="desc">' + esc(item.desc) + "</p>" : "") +
                "</div>";
            }).join("") +
            "</div></div>";
        }).join("") +
      "</div></section>";
  }

  var gallery = "";
  if (R.gallery && R.gallery.length) {
    gallery =
      '<section id="gallery"><div class="wrap">' +
        '<div class="sec-head"><h2>Inside</h2><p>' + esc(R.galleryNote || "The room, the plates, the people.") + "</p></div>" +
        '<div class="gallery">' +
        R.gallery.map(function (g) {
          return '<figure><img src="' + asset(g.image) + '" alt="' + esc(g.alt || "") + '" loading="lazy"></figure>';
        }).join("") +
        "</div></div></section>";
  }

  var story = "";
  if (R.story) {
    story =
      '<section class="story" id="story"><div class="wrap story-grid">' +
        '<div class="story-media"><img src="' + asset(R.story.image) + '" alt="' + esc(R.story.alt || "") + '" loading="lazy"></div>' +
        "<div><h2>" + esc(R.story.title || "") + "</h2>" +
        (R.story.body || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
        '<div class="story-facts">' +
        (R.story.facts || []).map(function (f) {
          return "<div><b>" + esc(f.label) + "</b><span>" + esc(f.value) + "</span></div>";
        }).join("") +
        "</div></div></div></section>";
  }

  var hoursRows = (R.hours || []).map(function (h) {
    return '<div class="hours-row' + (state && h.day === lagosNow().day ? " today" : "") + '"><span>' + esc(DAY_LONG[h.day] || h.day) +
      "</span><span>" + esc(fmt(h.open) + " to " + fmt(h.close)) + "</span></div>";
  }).join("");

  var visit =
    '<section id="visit"><div class="wrap">' +
      '<div class="sec-head"><h2>Visit</h2><p>' + esc(R.visitNote || "") + "</p></div>" +
      '<div class="visit-grid">' +
        "<dl class=\"info-list\">" +
          "<div><dt>Address</dt><dd>" + esc(R.address) + "</dd></div>" +
          "<div><dt>Phone and WhatsApp</dt><dd><a href=\"" + telHref(R.phone) + "\">" + esc(R.phone) + "</a></dd></div>" +
          (R.email ? "<div><dt>Email</dt><dd><a href=\"mailto:" + esc(R.email) + "\">" + esc(R.email) + "</a></dd></div>" : "") +
          "<div><dt>Opening hours</dt><dd><div class=\"hours\">" + hoursRows + "</div></dd></div>" +
        "</dl>" +
        '<a class="map-card" href="' + mapsHref() + '" target="_blank" rel="noopener">' +
          '<span class="map-pin">' + icon("pin") + "</span>" +
          '<span class="foot"><span><b>' + esc(R.shortName || R.name) + "</b><small>" + esc(R.address) + "</small></span>" +
          '<span class="open-link">Open in Maps</span></span>' +
        "</a>" +
      "</div></div></section>";

  var social = [];
  if (R.instagram) social.push('<a href="' + esc(R.instagram) + '" target="_blank" rel="noopener">Instagram</a>');
  if (R.x) social.push('<a href="' + esc(R.x) + '" target="_blank" rel="noopener">X</a>');
  if (R.email) social.push('<a href="mailto:' + esc(R.email) + '">Email</a>');
  social.push('<a href="' + telHref(R.phone) + '">Call</a>');

  var footer =
    "</main>" +
    '<footer class="site-footer"><div class="wrap foot-row">' +
      "<span>" + esc("© " + new Date().getFullYear() + " " + R.name) + "</span>" +
      '<span class="foot-links">' + social.join("") + "</span>" +
    "</div></footer>" +
    '<nav class="action-bar" aria-label="Quick actions">' +
      '<a class="primary" href="' + waHref() + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Order</a>" +
      '<a href="' + telHref(R.phone) + '">' + icon("phone") + "Call</a>" +
      '<a href="' + mapsHref() + '" target="_blank" rel="noopener">' + icon("pin") + "Directions</a>" +
    "</nav>" +
    (canOrder
      ? '<aside class="tray" id="order-tray" aria-label="Your order" hidden>' +
          '<div class="tray-head"><b>Your order <span id="tray-count" aria-live="polite"></span></b>' +
            '<button type="button" class="clear" id="tray-clear">Clear</button></div>' +
          '<div class="tray-items" id="tray-items"></div>' +
          '<div class="tray-total" id="tray-total"></div>' +
          '<a class="btn solid send" id="tray-send" href="' + waHref() + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Send on WhatsApp</a>" +
        "</aside>"
      : "");

  document.getElementById("app").innerHTML = header + hero + signatures + menu + gallery + story + visit + footer;

  // ---------- order tray ----------
  var tray = document.getElementById("order-tray");
  if (tray) {
    var cart = {};

    function priceValue(value) {
      var match = String(value || "").match(/(\d[\d,]*)/);
      return match ? parseInt(match[1].replace(/,/g, ""), 10) : 0;
    }

    function naira(amount) {
      return "₦" + amount.toLocaleString("en-NG");
    }

    function chosenIds() {
      return Object.keys(cart).filter(function (key) { return cart[key] > 0; });
    }

    function renderTray() {
      var ids = chosenIds();
      var count = ids.reduce(function (sum, key) { return sum + cart[key]; }, 0);

      tray.hidden = count === 0;
      document.body.classList.toggle("has-order", count > 0);
      document.getElementById("tray-count").textContent = count ? "(" + count + ")" : "";

      document.getElementById("tray-items").innerHTML = ids.map(function (key) {
        var dish = orderables[key];
        return '<div class="tray-line"><span class="nm">' + esc(dish.name) + "</span>" +
          '<span class="qty">' +
            '<button type="button" class="qbtn" data-step="-1" data-id="' + key + '" aria-label="Remove one ' + esc(dish.name) + '">&minus;</button>' +
            '<span class="qn">' + cart[key] + "</span>" +
            '<button type="button" class="qbtn" data-step="1" data-id="' + key + '" aria-label="Add one ' + esc(dish.name) + '">+</button>' +
          "</span></div>";
      }).join("");

      var total = 0;
      var allPriced = ids.every(function (key) {
        var value = priceValue(orderables[key].price);
        if (value) total += value * cart[key];
        return value > 0;
      });

      var totalEl = document.getElementById("tray-total");
      if (!ids.length) {
        totalEl.innerHTML = "";
      } else if (allPriced) {
        totalEl.innerHTML = "<span>Estimated total</span><b>" + naira(total) + "</b>";
      } else {
        totalEl.innerHTML = '<span class="note">Prices confirmed on WhatsApp</span><span></span>';
      }

      var lines = ids.map(function (key) {
        return cart[key] + "x " + orderables[key].name;
      });
      var message = "Hi " + (R.shortName || R.name) + ", I would like to order:\n\n" + lines.join("\n");
      if (ids.length && allPriced) message += "\n\nTotal: " + naira(total);
      message += "\n\nName:\nDelivery address or table:";

      document.getElementById("tray-send").href =
        "https://wa.me/" + String(R.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(message);
    }

    function bump(id, delta) {
      cart[id] = (cart[id] || 0) + delta;
      if (cart[id] <= 0) delete cart[id];
      renderTray();
    }

    document.addEventListener("click", function (event) {
      var add = event.target.closest("[data-add]");
      if (add) {
        event.preventDefault();
        bump(parseInt(add.getAttribute("data-add"), 10), 1);
        return;
      }

      var step = event.target.closest("[data-step]");
      if (step && tray.contains(step)) {
        event.preventDefault();
        bump(parseInt(step.getAttribute("data-id"), 10), parseInt(step.getAttribute("data-step"), 10));
      }
    });

    document.getElementById("tray-clear").addEventListener("click", function () {
      cart = {};
      renderTray();
    });

    renderTray();
  }

  var yearEls = document.querySelectorAll("[data-year]");
  for (var i = 0; i < yearEls.length; i++) yearEls[i].textContent = new Date().getFullYear();
})();
