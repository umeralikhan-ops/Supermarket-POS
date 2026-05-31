/* pos.js */
let allProducts = [];
let cart = [];   // [{product, quantity}]

document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar();
  loadPosProducts();

  document.getElementById('pos-search').addEventListener('input', e => renderProducts(e.target.value));
  document.getElementById('checkout-btn').addEventListener('click', checkout);
  document.getElementById('clear-btn').addEventListener('click', clearCart);
  document.getElementById('receipt-close').addEventListener('click', () => {
    document.getElementById('receipt-overlay').classList.remove('open');
    loadPosProducts();
  });
});

async function loadPosProducts() {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = `<div class="loading" style="grid-column:1/-1"><div class="spinner"></div> Loading…</div>`;

  try {
    allProducts = await API.products();
    renderProducts();
  } catch (err) {
    grid.innerHTML = `<p style="color:var(--danger);padding:16px">Error: ${err.message}</p>`;
  }
}

function renderProducts(search = '') {
  const grid = document.getElementById('products-grid');
  const q = search.toLowerCase();
  const list = q ? allProducts.filter(p => p.name.toLowerCase().includes(q)) : allProducts;

  if (list.length === 0) {
    grid.innerHTML = `<p style="color:var(--muted);grid-column:1/-1;text-align:center;padding:24px">No products found.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => {
    const oos = p.quantity === 0;
    return `
      <div class="product-tile ${oos ? 'out-of-stock' : ''}"
           onclick="${oos ? '' : `addToCart(${p.id})`}"
           title="${oos ? 'Out of stock' : p.name}">
        <div class="p-name">${escHtml(p.name)}</div>
        <div class="p-price">${fmtCurrency(p.price)}</div>
        <div class="p-stock">${oos ? '⊗ Out of stock' : `${p.quantity} in stock`}</div>
      </div>
    `;
  }).join('');
}

function addToCart(productId) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(c => c.product.id === productId);

  if (existing) {
    if (existing.quantity >= product.quantity) {
      showToast(`Max stock for "${product.name}" is ${product.quantity}.`, 'error');
      return;
    }
    existing.quantity++;
  } else {
    cart.push({ product, quantity: 1 });
  }
  renderCart();
}

function updateQty(productId, delta) {
  const item = cart.find(c => c.product.id === productId);
  if (!item) return;

  const max = item.product.quantity;
  item.quantity += delta;

  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  if (item.quantity > max) {
    item.quantity = max;
    showToast(`Max stock: ${max}`, 'error');
  }
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.product.id !== productId);
  renderCart();
}

function clearCart() {
  cart = [];
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl   = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="icon">🛒</div>
        <span>Cart is empty</span>
        <small style="color:var(--muted)">Click a product to add</small>
      </div>`;
    totalEl.textContent = fmtCurrency(0);
    checkoutBtn.disabled = true;
    return;
  }

  container.innerHTML = cart.map(c => `
    <div class="cart-item">
      <div>
        <div class="cart-item-name">${escHtml(c.product.name)}</div>
        <div class="cart-item-price">${fmtCurrency(c.product.price)} × ${c.quantity} = ${fmtCurrency(c.product.price * c.quantity)}</div>
      </div>
      <div class="cart-controls">
        <button class="qty-btn" onclick="updateQty(${c.product.id}, -1)">−</button>
        <span class="qty-display">${c.quantity}</span>
        <button class="qty-btn" onclick="updateQty(${c.product.id}, 1)">+</button>
        <button class="remove-btn" onclick="removeFromCart(${c.product.id})">✕</button>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((s, c) => s + c.product.price * c.quantity, 0);
  totalEl.textContent = fmtCurrency(total);
  checkoutBtn.disabled = false;
}

async function checkout() {
  if (cart.length === 0) return;
  const btn = document.getElementById('checkout-btn');
  btn.disabled = true;
  btn.textContent = 'Processing…';

  const payload = {
    items: cart.map(c => ({ productId: c.product.id, quantity: c.quantity }))
  };

  try {
    const sale = await API.createSale(payload);
    showReceipt(sale);
    cart = [];
    renderCart();
  } catch (err) {
    showToast(err.message, 'error');
    btn.disabled = false;
  } finally {
    btn.textContent = '✓ Complete Sale';
  }
}

function showReceipt(sale) {
  const body = document.getElementById('receipt-body');

  const itemRows = cart.map(c => `
    <div class="receipt-row">
      <span>${escHtml(c.product.name)} × ${c.quantity}</span>
      <span>${fmtCurrency(c.product.price * c.quantity)}</span>
    </div>
  `).join('');

  body.innerHTML = `
    <div class="receipt">
      <div class="receipt-header">
        <div style="font-size:24px;margin-bottom:4px">🧾</div>
        <h4>SupermarketPOS</h4>
        <div style="color:var(--muted);font-size:11px;margin-top:4px">${fmtDate(sale.saleDate)}</div>
        <div style="color:var(--muted);font-size:11px">Sale #${sale.id}</div>
      </div>
      <hr class="receipt-divider">
      ${itemRows}
      <hr class="receipt-divider">
      <div class="receipt-row receipt-total">
        <span>TOTAL</span>
        <span>${fmtCurrency(sale.totalAmount)}</span>
      </div>
    </div>
  `;

  document.getElementById('receipt-overlay').classList.add('open');
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
