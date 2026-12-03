function toggleSearch() {
  var bar = document.getElementById('searchBar');
  if (!bar) return;
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) bar.focus();
}

function toggleMenu() {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.toggle('show');
}

function closeMenu() {
  var links = document.querySelector('.nav-links');
  if (links) links.classList.remove('show');
}

document.addEventListener('click', function (e) {
  var wrap = document.querySelector('.search-wrap');
  var bar = document.getElementById('searchBar');
  if (wrap && bar && !wrap.contains(e.target)) {
    bar.classList.remove('open');
  }
});

// --- Counter ---
var counter = document.getElementById('counter');
if (counter) {
  var hasCounted = false;
  var target = 101231;
  var duration = 2500;
  function startCount() {
    var start = performance.now();
    function animate(now) {
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      counter.textContent = Math.floor(eased * target).toLocaleString();
      if (p < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
  var obs = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting && !hasCounted) {
      hasCounted = true;
      startCount();
      obs.unobserve(counter);
    }
  }, { threshold: 0.5 });
  obs.observe(counter);
}

// --- PRODUCTS ---
var allProducts = [];
var currentFilter = 'all';

function cardHTML(p) {
  return '<div class="card" data-id="' + p.id + '" data-name="' + p.name + '" data-price="' + p.price + '">' +
    '<a href="product.html?id=' + p.id + '" class="card-link">' +
      '<img src="' + p.image + '" alt="' + p.name + '">' +
      '<div class="card-body">' +
        '<p><b>' + p.name + '</b></p>' +
        '<p><small>Color: ' + p.color + '</small></p>' +
        '<p><small>Price: <span class="slash">₦' + p.oldPrice.toLocaleString() + '</span></small></p>' +
        '<p><small>Now ₦' + p.price.toLocaleString() + '</small></p>' +
              '</div>' +
    '</a>' +
    '<button class="ATC" onclick="window.location.href=\'product.html?id=' + p.id + '\'">Buy Now →</button>' +
    '<button class="ATC" onclick="addToCart(' + p.id + ', this)">Add to Cart</button>' +
  '</div>';
}

function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.cat-btn').forEach(function (b) {
    b.classList.toggle('active', b.dataset.filter === filter);
  });
  renderProducts();
}

function renderProducts() {
  var grid = document.getElementById('productGrid');
  if (!grid) return;
  var filtered = currentFilter === 'all' ? allProducts : allProducts.filter(function (p) { return p.category === currentFilter; });
  if (filtered.length === 0) {
    grid.innerHTML = '<p style="text-align:center; padding:20px;">No cakes in this category yet.</p>';
    return;
  }
  grid.innerHTML = filtered.map(cardHTML).join('');
}

function renderBestSellers() {
  var track = document.getElementById('bestSlider');
  if (!track) return;
  var best = allProducts.filter(function (p) { return p.category === 'best-sellers'; });
  track.innerHTML = best.map(cardHTML).join('');
}

var prevBtn = document.getElementById('prevBtn');
var nextBtn = document.getElementById('nextBtn');
if (prevBtn) {
  prevBtn.addEventListener('click', function () {
    document.getElementById('bestSlider').scrollBy({ left: -240, behavior: 'smooth' });
  });
}
if (nextBtn) {
  nextBtn.addEventListener('click', function () {
    document.getElementById('bestSlider').scrollBy({ left: 240, behavior: 'smooth' });
  });
}

document.querySelectorAll('.cat-btn').forEach(function (btn) {
  btn.addEventListener('click', function () { setFilter(btn.dataset.filter); });
});

document.querySelectorAll('.nav-links a').forEach(function (link) {
  link.addEventListener('click', function () { closeMenu(); });
});

document.querySelectorAll('[data-nav-filter]').forEach(function (link) {
  link.addEventListener('click', function (e) {
    var filter = link.dataset.navFilter;
    if (filter === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setFilter('all');
      closeMenu();
      return;
    }
    setFilter(filter);
    closeMenu();
  });
});

var searchBar = document.getElementById('searchBar');
if (searchBar) {
  searchBar.addEventListener('input', function () {
    var q = searchBar.value.toLowerCase().trim();
    document.querySelectorAll('#productGrid .card').forEach(function (card) {
      var name = card.dataset.name.toLowerCase();
      card.style.display = name.includes(q) ? 'flex' : 'none';
    });
  });
}

// --- CART ---
var cart = JSON.parse(localStorage.getItem('magnesiaCart')) || [];
var cartCount = document.getElementById('cartCount');
var cartBox = document.getElementById('cartBox');
var cartItemsDiv = document.getElementById('cartItems');
var cartTotalSpan = document.getElementById('cartTotal');
var checkoutWA = document.getElementById('checkoutWA');

function getCartKey(c) {
  if (c.key) return c.key;
  return c.id + '|' + (c.flavour || 'Vanilla Flavour') + '|' + ((c.colors || []).join(',')) + '|' + (c.message || '');
}

function addToCart(id, btn) {
  var p = allProducts.find(function (x) { return x.id == id; });
  if (!p) return;
  var key = p.id + '|Vanilla Flavour||';
  var found = null;
  for (var i = 0; i < cart.length; i++) {
    if (getCartKey(cart[i]) === key) { found = cart[i]; break; }
  }
  if (found) found.qty++;
  else cart.push({ id: p.id, key: key, name: p.name, price: p.price, flavour: 'Vanilla Flavour', flavourExtra: 0, colors: [], message: '', qty: 1 });
  updateCartUI();

  if (btn) {
    var originalText = btn.innerText;
    btn.innerText = 'Added to Cart ✓';
    btn.style.background = '#25D366';
    btn.style.color = '#fff';
    setTimeout(function () {
      btn.innerText = originalText;
      btn.style.background = '';
      btn.style.color = '';
    }, 1200);
  }
}

function changeQty(encodedKey, delta) {
  var key = decodeURIComponent(encodedKey);
  var item = null;
  for (var i = 0; i < cart.length; i++) {
    if (getCartKey(cart[i]) === key) { item = cart[i]; break; }
  }
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(function (c) { return getCartKey(c) !== key; });
  updateCartUI();
}

function removeFromCart(encodedKey) {
  var key = decodeURIComponent(encodedKey);
  cart = cart.filter(function (c) { return getCartKey(c) !== key; });
  updateCartUI();
}

var clearBtn = document.getElementById('clearCartBtn');
if (clearBtn) {
  clearBtn.addEventListener('click', function () { cart = []; updateCartUI(); });
}

function updateCartUI() {
  if (!cartBox) return;
  localStorage.setItem('magnesiaCart', JSON.stringify(cart));
  if (cartCount) cartCount.innerText = cart.reduce(function (s, i) { return s + i.qty; }, 0);

  if (cart.length === 0) {
    cartBox.style.display = 'none';
    if (cartItemsDiv) cartItemsDiv.innerHTML = '';
    if (cartTotalSpan) cartTotalSpan.innerText = '0';
    return;
  }

  cartBox.style.display = 'block';

  var html = '';
  for (var i = 0; i < cart.length; i++) {
    var c = cart[i];
    var key = encodeURIComponent(getCartKey(c));
    var extra = '';
    if (c.flavour) extra += '<br><small>Flavour: ' + c.flavour + '</small>';
    if (c.colors && c.colors.length) extra += '<br><small>Colour: ' + c.colors.join(', ') + '</small>';
    if (c.message) extra += '<br><small>Message: "' + c.message + '"</small>';

    html += '<div class="cart-row">' +
      '<span><b>' + c.name + '</b> - ₦' + (c.price * c.qty).toLocaleString() + extra + '</span>' +
      '<span>' +
        '<button class="qty-btn" onclick="changeQty(\'' + key + '\', -1)">-</button>' +
        '<b style="margin:0 6px">' + c.qty + '</b>' +
        '<button class="qty-btn" onclick="changeQty(\'' + key + '\', 1)">+</button>' +
        '<button class="remove-btn" onclick="removeFromCart(\'' + key + '\')">Remove</button>' +
      '</span>' +
    '</div>';
  }
  cartItemsDiv.innerHTML = html;

  var total = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
  if (cartTotalSpan) cartTotalSpan.innerText = total.toLocaleString();

  if (checkoutWA) {
    var lines = [];
    for (var j = 0; j < cart.length; j++) {
      var item = cart[j];
      var line = '- ' + item.name + ' x' + item.qty + ' (₦' + (item.price * item.qty).toLocaleString() + ')';
      if (item.flavour) line += '\n  Flavour: ' + item.flavour;
      if (item.colors && item.colors.length) line += '\n  Colour: ' + item.colors.join(', ');
      if (item.message) line += '\n  Message: "' + item.message + '"';
      lines.push(line);
    }
    var waText = 'Hi Magnesia Cakes, I am placing an order for:\n' + lines.join('\n') + '\nTotal: ₦' + total.toLocaleString();
    checkoutWA.href = 'https://wa.me/2347033189863?text=' + encodeURIComponent(waText);
  }
}

fetch('products.json')
  .then(function (r) { return r.json(); })
  .then(function (data) {
    allProducts = data;
    renderBestSellers();
    renderProducts();
    updateCartUI();
  })
  .catch(function (err) {
    console.log('products.json not found', err);
    updateCartUI();
  });