// ── MENU DATA ─────────────────────────────────────────────────────────
// Edit this file to change the menu. Each item is one line:
//   { name: "Dish name", price: "₦4,500" },
// Add a line to add a dish, delete a line to remove one.
// Keep the comma at the end of every line except the last one.
// ─────────────────────────────────────────────────────────────────────
window.MENU = [
  { name: "Jollof rice & chicken", price: "₦4,500" },
  { name: "Egusi & pounded yam", price: "₦5,000" },
  { name: "Peppered chicken", price: "₦5,500" },
  { name: "Grilled tilapia", price: "₦7,500" },
  { name: "Suya platter", price: "₦6,000" },
  { name: "Ofada rice & ayamase", price: "₦5,500" },
  { name: "Chapman", price: "₦3,000" },
  { name: "Zobo (chilled)", price: "₦1,500" }
];

(function renderMenu() {
  var grid = document.getElementById("menu-grid");
  if (!grid || !window.MENU) return;
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  window.MENU.forEach(function (item) {
    var row = document.createElement("div");
    row.className = "dish";
    row.innerHTML =
      '<span class="name">' + esc(item.name) + "</span>" +
      '<span class="dots"></span>' +
      '<span class="price">' + esc(item.price) + "</span>";
    grid.appendChild(row);
  });
})();
