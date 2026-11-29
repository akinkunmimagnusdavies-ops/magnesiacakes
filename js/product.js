
function toggleMenu(){
  const links = document.querySelector('.nav-links');
  if(links) links.classList.toggle('show');
}

// Get ID from URL: product.html?id=1
const params = new URLSearchParams(window.location.search);
const productId = parseInt(params.get('id'));

let cart = JSON.parse(localStorage.getItem('magnesiaCart')) || [];
const cartCountEl = document.getElementById('cartCount');
if(cartCountEl) cartCountEl.innerText = cart.reduce((s,i)=>s+i.qty,0);

fetch('products.json')
  .then(r => r.json())
  .then(products => {
    const p = products.find(x => x.id === productId);
    const container = document.getElementById('productDetail');

    if(!p){
      container.innerHTML = `<p style="text-align:center;padding:40px">Cake not found. <a href="index.html">Go back</a></p>`;
      return;
    }

    document.title = p.name + ' - Magnesia Cakes';

    container.innerHTML = `
      <a href="index.html#shop" class="back-link">← Back to Cakes</a>
      <div class="detail-grid">
        <div class="detail-img">
          <img src="${p.image}" alt="${p.name}">
          <span class="detail-badge">${p.category.replace('-',' ')}</span>
        </div>
        <div class="detail-info">
          <h1>${p.name}</h1>
          <p class="detail-color">Color: ${p.color}</p>
          <p class="detail-price"><span class="slash">₦${p.oldPrice.toLocaleString()}</span> <b>₦${p.price.toLocaleString()}</b></p>
          <p class="detail-desc">${p.description || 'Delicious premium cake baked fresh with love, topped with free sparklers and delivered fast in Abuja.'}</p>
          <ul class="detail-list">
            ${(p.details || ["Size: 8 Inches, 3 Layers","Serves: 10-12 People","Free Sparklers Included","Same-day Delivery in Abuja"]).map(d=>`<li>✔️ ${d}</li>`).join('')}
          </ul>
          <div class="detail-actions">
            <div class="qty-picker">
              <button onclick="changeDetailQty(-1)">-</button>
              <span id="detailQty">1</span>
              <button onclick="changeDetailQty(1)">+</button>
            </div>
            <button class="ATC big-atc" onclick="addDetailToCart()">Add to Cart 🛒</button>
          </div>
          <a id="buyNowWA" href="#" target="_blank" class="wa-btn">Order on WhatsApp 💬</a>
        </div>
      </div>
    `;

    const waText = `Hi Magnesia Cakes, I want to order:\n- ${p.name} x1\nPrice: ₦${p.price.toLocaleString()}`;
    document.getElementById('buyNowWA').href = `https://wa.me/2349156002887?text=${encodeURIComponent(waText)}`;

    window.currentProduct = p;
    window.detailQty = 1;
  });

function changeDetailQty(delta){
  window.detailQty = Math.max(1, (window.detailQty || 1) + delta);
  document.getElementById('detailQty').innerText = window.detailQty;
}

function addDetailToCart(){
  const p = window.currentProduct;
  if(!p) return;
  const qty = window.detailQty || 1;
  const found = cart.find(c => c.id == p.id);
  if(found) found.qty += qty;
  else cart.push({id:p.id, name:p.name, price:p.price, qty:qty});
  localStorage.setItem('magnesiaCart', JSON.stringify(cart));
  if(cartCountEl) cartCountEl.innerText = cart.reduce((s,i)=>s+i.qty,0);

  // No alert - just change button
  const btn = document.querySelector('.big-atc');
  if(btn){
    btn.innerText = "Added to Cart ✓";
    btn.style.background = "#25D366";
    setTimeout(() => {
      btn.innerText = "Add to Cart 🛒";
      btn.style.background = "";
    }, 1200);
  }
}