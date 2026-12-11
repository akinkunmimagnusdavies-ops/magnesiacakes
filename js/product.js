function toggleMenu() {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.toggle('show');
}

// Helper: supports both old "category" and new "categories" array
function getCategories(p) {
  if (Array.isArray(p.categories)) return p.categories;
  if (p.category) return [p.category];
  return [];
}

var params = new URLSearchParams(window.location.search);
var productId = parseInt(params.get('id'));

var cart = JSON.parse(localStorage.getItem('magnesiaCart')) || [];
var cartCountEl = document.getElementById('cartCount');
if (cartCountEl) cartCountEl.innerText = cart.reduce(function (s, i) { return s + i.qty; }, 0);

fetch('products.json')
  .then(function (r) { return r.json(); })
  .then(function (products) {
    var p = products.find(function (x) { return x.id === productId; });
    var container = document.getElementById('productDetail');

    if (!p) {
      container.innerHTML = '<p style="text-align:center;padding:40px">Cake not found. <a href="index.html">Go back</a></p>';
      return;
    }

    document.title = p.name + ' - Magnesia Cakes';

    var detailsList = p.details || ["Size: 8 Inches, 3 Layers", "Serves: 10-12 People", "Free Sparklers Included", "Same-day Delivery in Abuja"];
    var detailsHTML = '';
    for (var i = 0; i < detailsList.length; i++) {
      detailsHTML += '<li>✔️ ' + detailsList[i] + '</li>';
    }

    // Multi-category badge - shows all categories e.g "best sellers • birthday"
    var categories = getCategories(p);
    var badgeText = categories.join(' • ').replaceAll('-', ' ');

    container.innerHTML =
      '<a href="index.html#shop" class="back-link">← Back to Cakes</a>' +
      '<div class="detail-grid">' +
        '<div class="detail-img">' +
          '<img src="' + p.image + '" alt="' + p.name + '">' +
          '<span class="detail-badge">' + badgeText + '</span>' +
        '</div>' +
        '<div class="detail-info">' +
          '<h1>' + p.name + '</h1>' +
          '<p class="detail-color">Color: ' + p.color + '</p>' +
          '<p class="detail-price"><span class="slash">₦' + p.oldPrice.toLocaleString() + '</span> <b id="detailPriceDisplay">₦' + p.price.toLocaleString() + '</b></p>' +
          '<p class="detail-desc">' + (p.description || 'Delicious premium cake baked fresh with love, topped with free sparklers and delivered fast in Abuja.') + '</p>' +
          '<ul class="detail-list">' + detailsHTML + '</ul>' +

          '<div class="option-group">' +
            '<label for="flavourSelect"><b>Choose Flavour</b></label>' +
            '<select id="flavourSelect" onchange="updateDetailPrice()">' +
              '<option value="Vanilla Flavour" data-extra="0">Vanilla Flavour - ₦0.00</option>' +
              '<option value="Chocolate Flavour" data-extra="2000">Chocolate Flavour - ₦2,000</option>' +
              '<option value="Red Velvet" data-extra="3500">Red Velvet - ₦3,500</option>' +
            '</select>' +
          '</div>' +

          '<div class="option-group">' +
            '<p><b>Colour Preference</b></p>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Pink"> <span class="color-dot" style="background:#ff6b9d"></span> Pink</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Blue"> <span class="color-dot" style="background:#3b82f6"></span> Blue</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Purple"> <span class="color-dot" style="background:#a855f7"></span> Purple</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Red"> <span class="color-dot" style="background:#ef4444"></span> Red</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="White"> <span class="color-dot" style="background:#fff;border:1px solid #ccc"></span> White</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Yellow"> <span class="color-dot" style="background:#facc15"></span> Yellow</label>' +
            '<label class="color-check"><input type="checkbox" name="cakeColor" value="Green"> <span class="color-dot" style="background:#22c55e"></span> Green</label>' +
          '</div>' +

          '<div class="option-group">' +
            '<label for="cakeMessage"><b>Cake Message</b></label>' +
            '<input type="text" id="cakeMessage" placeholder="E.g HAPPY BIRTHDAY TOBI" maxlength="60" />' +
          '</div>' +

          '<div class="detail-actions">' +
            '<div class="qty-picker">' +
              '<button onclick="changeDetailQty(-1)">-</button>' +
              '<span id="detailQty">1</span>' +
              '<button onclick="changeDetailQty(1)">+</button>' +
            '</div>' +
            '<button class="ATC big-atc" onclick="addDetailToCart()">Add to Cart 🛒</button>' +
          '</div>' +
          '<a id="buyNowWA" href="#" target="_blank" class="wa-btn">Order on WhatsApp 💬</a>' +
        '</div>' +
      '</div>';

    window.currentProduct = p;
    window.detailQty = 1;
    updateDetailPrice();
  });

function getSelectedFlavour() {
  var sel = document.getElementById('flavourSelect');
  if (!sel) return { name: 'Vanilla Flavour', extra: 0 };
  var opt = sel.options[sel.selectedIndex];
  return { name: opt.value, extra: parseInt(opt.dataset.extra || 0) };
}

function getSelectedColors() {
  var checked = document.querySelectorAll('input[name="cakeColor"]:checked');
  var out = [];
  for (var i = 0; i < checked.length; i++) out.push(checked[i].value);
  return out;
}

function getCakeMessage() {
  var el = document.getElementById('cakeMessage');
  return el ? el.value.trim() : '';
}

function updateDetailPrice() {
  var p = window.currentProduct;
  if (!p) return;
  var flavour = getSelectedFlavour();
  var finalPrice = p.price + flavour.extra;
  var display = document.getElementById('detailPriceDisplay');
  if (display) display.innerText = '₦' + finalPrice.toLocaleString();

  var qty = window.detailQty || 1;
  var colors = getSelectedColors();
  var msg = getCakeMessage();
  var waText = 'Hi Magnesia Cakes, I want to order:\n- ' + p.name + ' x' + qty +
    '\nFlavour: ' + flavour.name +
    '\nColour Preference: ' + (colors.length ? colors.join(', ') : 'None') +
    '\nCake Message: ' + (msg || 'None') +
    '\nPrice: ₦' + (finalPrice * qty).toLocaleString();
  var waBtn = document.getElementById('buyNowWA');
  if (waBtn) waBtn.href = `https://wa.me/2347033189863?text=` + encodeURIComponent(waText);
}

document.addEventListener('input', function (e) {
  if (e.target.id === 'cakeMessage') updateDetailPrice();
});
document.addEventListener('change', function (e) {
  if (e.target.name === 'cakeColor') updateDetailPrice();
});

function changeDetailQty(delta) {
  window.detailQty = Math.max(1, (window.detailQty || 1) + delta);
  document.getElementById('detailQty').innerText = window.detailQty;
  updateDetailPrice();
}

function addDetailToCart() {
  var p = window.currentProduct;
  if (!p) return;
  var qty = window.detailQty || 1;
  var flavour = getSelectedFlavour();
  var colors = getSelectedColors();
  var msg = getCakeMessage();
  var finalPrice = p.price + flavour.extra;

  var key = p.id + '|' + flavour.name + '|' + colors.join(',') + '|' + msg;
  var found = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].key === key) { found = cart[i]; break; }
  }
  if (found) found.qty += qty;
  else cart.push({
    id: p.id, key: key, name: p.name,
    price: finalPrice, basePrice: p.price, flavour: flavour.name,
    flavourExtra: flavour.extra, colors: colors, message: msg, qty: qty
  });
  localStorage.setItem('magnesiaCart', JSON.stringify(cart));
  if (cartCountEl) cartCountEl.innerText = cart.reduce(function (s, i) { return s + i.qty; }, 0);

  var btn = document.querySelector('.big-atc');
  if (btn) {
    btn.innerText = 'Added to Cart ✓';
    btn.style.background = '#25D366';
    setTimeout(function () {
      btn.innerText = 'Add to Cart 🛒';
      btn.style.background = '';
    }, 1200);
  }
}