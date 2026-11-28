// --- Search & Menu ---
function toggleSearch() {
  const bar = document.getElementById('searchBar');
  bar.classList.toggle('open');
  if (bar.classList.contains('open')) bar.focus();
}

function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('show');
}

document.addEventListener('click', (e) => {
  const wrap = document.querySelector('.search-wrap');
  if (wrap && !wrap.contains(e.target)) {
    document.getElementById('searchBar').classList.remove('open');
  }
});

// --- Counter ---
const counter = document.getElementById('counter');
const target = 101231;
const duration = 2500;
let hasCounted = false;

function startCount() {
  const startTime = performance.now();
  function animateCount(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.floor(eased * target).toLocaleString();
    if (progress < 1) requestAnimationFrame(animateCount);
  }
  requestAnimationFrame(animateCount);
}

if (counter) {
  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !hasCounted) {
      hasCounted = true;
      startCount();
      observer.unobserve(counter);
    }
  }, { threshold: 0.5 });
  observer.observe(counter);
}

// --- Search Filter for Cakes ---
const searchBar = document.getElementById('searchBar');
if (searchBar) {
  searchBar.addEventListener('input', () => {
    const query = searchBar.value.toLowerCase().trim();
    document.querySelectorAll('.card').forEach(card => {
      const name = card.dataset.name.toLowerCase();
      card.style.display = name.includes(query) ? 'flex' : 'none';
    });
  });
}

// --- Magnesia Cakes Cart ---
let cart = JSON.parse(localStorage.getItem('magnesiaCart')) || [];
const cartCount = document.getElementById('cartCount');
const cartBox = document.getElementById('cartBox');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const checkoutWA = document.getElementById('checkoutWA');

function updateCartUI() {
  localStorage.setItem('magnesiaCart', JSON.stringify(cart));
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  cartCount.innerText = totalQty;

  if (cart.length === 0) {
    cartBox.style.display = 'none';
    cartItemsDiv.innerHTML = '';
    cartTotalSpan.innerText = '0';
    return;
  }

  cartBox.style.display = 'block';
  cartItemsDiv.innerHTML = cart.map(c =>
    `${c.name} x${c.qty} = ₦${(c.price * c.qty).toLocaleString()} <button class="remove-btn" onclick="removeFromCart(${c.id})">Remove</button>`
  ).join('<br>');

  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  cartTotalSpan.innerText = total.toLocaleString();

  const waText = `Hi Magnesia Cakes, I am placing an order for:\n${cart.map(c => `- ${c.name} x${c.qty}`).join('\n')}\nTotal: ₦${total.toLocaleString()}`;
  checkoutWA.href = `https://wa.me/2347033189863?text=${encodeURIComponent(waText)}`;
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id != id);
  updateCartUI();
}

document.querySelectorAll('.card').forEach(card => {
  const btn = card.querySelector('.ATC');
  btn.addEventListener('click', () => {
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = parseInt(card.dataset.price);
    const found = cart.find(c => c.id == id);
    if (found) found.qty++;
    else cart.push({ id, name, price, qty: 1 });
    btn.innerText = "Added ✓";
    setTimeout(() => btn.innerText = "Add to Cart", 1000);
    updateCartUI();
  });
});

updateCartUI();