// --- Search & Menu ---
function toggleSearch(){
  const bar = document.getElementById('searchBar');
  if(!bar) return;
  bar.classList.toggle('open');
  if(bar.classList.contains('open')) bar.focus();
}

function toggleMenu(){
  const links = document.querySelector('.nav-links');
  if(links) links.classList.toggle('show');
}

function closeMenu(){
  const links = document.querySelector('.nav-links');
  if(links) links.classList.remove('show');
}

document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.search-wrap');
  const bar = document.getElementById('searchBar');
  if(wrap && bar && !wrap.contains(e.target)){
    bar.classList.remove('open');
  }
});

// --- Counter ---
const counter = document.getElementById('counter');
if(counter){
  let hasCounted = false;
  const target = 101231;
  const duration = 2500;
  function startCount(){
    const start = performance.now();
    function animate(now){
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      counter.textContent = Math.floor(eased * target).toLocaleString();
      if(p < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
  const obs = new IntersectionObserver((entries) => {
    if(entries[0].isIntersecting && !hasCounted){
      hasCounted = true;
      startCount();
      obs.unobserve(counter);
    }
  }, { threshold: 0.5 });
  obs.observe(counter);
}

// --- PRODUCTS ---
let allProducts = [];
let currentFilter = 'all';

function cardHTML(p){
  return `
  <div class="card" data-id="${p.id}" data-name="${p.name}" data-price="${p.price}">
    <a href="product.html?id=${p.id}" class="card-link">
      <img src="${p.image}" alt="${p.name}">
      <div class="card-body">
        <p><b>${p.name}</b></p>
        <p><small>Color: ${p.color}</small></p>
        <p><small>Price: <span class="slash">₦${p.oldPrice.toLocaleString()}</span></small></p>
        <p><small>Now ₦${p.price.toLocaleString()}</small></p>
        <p class="view-details">View Details →</p>
      </div>
    </a>
    <button class="ATC" onclick="addToCart(${p.id}, this)">Add to Cart</button>
  </div>`;
}

function setFilter(filter){
  currentFilter = filter;
  document.querySelectorAll('.cat-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.filter === filter);
  });
  renderProducts();
}

function renderProducts(){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  const filtered = currentFilter === 'all' ? allProducts : allProducts.filter(p => p.category === currentFilter);
  if(filtered.length === 0){
    grid.innerHTML = `<p style="text-align:center; padding:20px;">No cakes in this category yet.</p>`;
    return;
  }
  grid.innerHTML = filtered.map(cardHTML).join('');
}

function renderBestSellers(){
  const track = document.getElementById('bestSlider');
  if(!track) return;
  const best = allProducts.filter(p => p.category === 'best-sellers');
  track.innerHTML = best.map(cardHTML).join('');
}

// Slider Arrows
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
if(prevBtn){
  prevBtn.addEventListener('click', () => {
    document.getElementById('bestSlider').scrollBy({ left: -240, behavior: 'smooth' });
  });
}
if(nextBtn){
  nextBtn.addEventListener('click', () => {
    document.getElementById('bestSlider').scrollBy({ left: 240, behavior: 'smooth' });
  });
}

// Category Tabs
document.querySelectorAll('.cat-btn').forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

// NAV LINKS - Close menu on EVERY nav click, including Cart
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    closeMenu();
  });
});

// NAV FILTERS - Home / Best Sellers / Special Cakes / Dessert / All
document.querySelectorAll('[data-nav-filter]').forEach(link => {
  link.addEventListener('click', (e) => {
    const filter = link.dataset.navFilter;
    if(filter === 'home'){
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setFilter('all');
      closeMenu();
      return;
    }
    setFilter(filter);
    closeMenu();
  });
});

// Search Filter
const searchBar = document.getElementById('searchBar');
if(searchBar){
  searchBar.addEventListener('input', () => {
    const q = searchBar.value.toLowerCase().trim();
    document.querySelectorAll('#productGrid .card').forEach(card => {
      const name = card.dataset.name.toLowerCase();
      card.style.display = name.includes(q) ? 'flex' : 'none';
    });
  });
}

// --- CART ---
let cart = JSON.parse(localStorage.getItem('magnesiaCart')) || [];
const cartCount = document.getElementById('cartCount');
const cartBox = document.getElementById('cartBox');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const checkoutWA = document.getElementById('checkoutWA');

function addToCart(id, btn){
  const p = allProducts.find(x => x.id == id);
  if(!p) return;
  const found = cart.find(c => c.id == id);
  if(found) found.qty++;
  else cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  updateCartUI();

  if(btn){
    const originalText = btn.innerText;
    btn.innerText = "Added to Cart ✓";
    btn.style.background = "#25D366";
    btn.style.color = "#fff";
    setTimeout(() => {
      btn.innerText = originalText;
      btn.style.background = "";
      btn.style.color = "";
    }, 1200);
  }
}

function changeQty(id, delta){
  const item = cart.find(c => c.id == id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) cart = cart.filter(c => c.id != id);
  updateCartUI();
}

function removeFromCart(id){
  cart = cart.filter(c => c.id != id);
  updateCartUI();
}

const clearBtn = document.getElementById('clearCartBtn');
if(clearBtn){
  clearBtn.addEventListener('click', () => { cart = []; updateCartUI(); });
}

function updateCartUI(){
  if(!cartBox) return;
  localStorage.setItem('magnesiaCart', JSON.stringify(cart));
  if(cartCount) cartCount.innerText = cart.reduce((s,i) => s + i.qty, 0);

  if(cart.length === 0){
    cartBox.style.display = 'none';
    if(cartItemsDiv) cartItemsDiv.innerHTML = '';
    if(cartTotalSpan) cartTotalSpan.innerText = '0';
    return;
  }

  cartBox.style.display = 'block';
  cartItemsDiv.innerHTML = cart.map(c => `
    <div class="cart-row">
      <span>${c.name} - ₦${(c.price * c.qty).toLocaleString()}</span>
      <span>
        <button class="qty-btn" onclick="changeQty(${c.id}, -1)">-</button>
        <b style="margin:0 6px">${c.qty}</b>
        <button class="qty-btn" onclick="changeQty(${c.id}, 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart(${c.id})">Remove</button>
      </span>
    </div>`).join('');

  const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
  if(cartTotalSpan) cartTotalSpan.innerText = total.toLocaleString();

  if(checkoutWA){
    const waText = `Hi Magnesia Cakes, I am placing an order for:\n${cart.map(c => `- ${c.name} x${c.qty}`).join('\n')}\nTotal: ₦${total.toLocaleString()}`;
    checkoutWA.href = `https://wa.me/2347033189863?text=${encodeURIComponent(waText)}`;
  }
}

// Load Products
fetch('products.json')
  .then(r => r.json())
  .then(data => {
    allProducts = data;
    renderBestSellers();
    renderProducts();
    updateCartUI();
  })
  .catch(err => {
    console.log('products.json not found', err);
    updateCartUI();
  });