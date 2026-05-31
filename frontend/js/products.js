/* products.js */
document.addEventListener('DOMContentLoaded', () => {
  requireAuth();
  initSidebar();
  loadProducts();

  // ── Search ─────────────────────────────────────────
  let searchTimer;
  document.getElementById('search-input').addEventListener('input', e => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadProducts(e.target.value), 300);
  });

  // ── Add button ─────────────────────────────────────
  document.getElementById('add-btn').addEventListener('click', () => openModal());

  // ── Modal close ────────────────────────────────────
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('cancel-btn').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target.id === 'modal-overlay') closeModal();
  });

  // ── Form submit ────────────────────────────────────
  document.getElementById('product-form').addEventListener('submit', saveProduct);
});

async function loadProducts(search = '') {
  const tbody = document.getElementById('product-tbody');
  tbody.innerHTML = `<tr><td colspan="5"><div class="loading"><div class="spinner"></div> Loading…</div></td></tr>`;

  try {
    const products = await API.products(search);

    if (products.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:32px">No products found.</td></tr>`;
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr>
        <td class="mono">#${p.id}</td>
        <td>${escHtml(p.name)}</td>
        <td class="mono">${fmtCurrency(p.price)}</td>
        <td>
          <span class="badge ${p.quantity > 10 ? 'badge-success' : p.quantity > 0 ? 'badge-warn' : 'badge-danger'}">
            ${p.quantity}
          </span>
        </td>
        <td>
          <div class="actions">
            <button class="btn btn-secondary btn-sm" onclick="openModal(${p.id})">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id}, '${escHtml(p.name)}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--danger);padding:32px">Error: ${err.message}</td></tr>`;
  }
}

let editingId = null;

function openModal(id = null) {
  editingId = id;
  const title = document.getElementById('modal-title');
  const form  = document.getElementById('product-form');
  form.reset();

  if (id) {
    title.textContent = 'Edit Product';
    API.product(id).then(p => {
      document.getElementById('p-name').value     = p.name;
      document.getElementById('p-price').value    = p.price;
      document.getElementById('p-quantity').value = p.quantity;
    });
  } else {
    title.textContent = 'Add Product';
  }

  document.getElementById('modal-overlay').classList.add('open');
  document.getElementById('p-name').focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  editingId = null;
}

async function saveProduct(e) {
  e.preventDefault();
  const saveBtn = document.getElementById('save-btn');
  saveBtn.disabled = true;

  const data = {
    name:     document.getElementById('p-name').value.trim(),
    price:    parseFloat(document.getElementById('p-price').value),
    quantity: parseInt(document.getElementById('p-quantity').value, 10),
  };

  try {
    if (editingId) {
      await API.updateProduct(editingId, data);
      showToast('Product updated.');
    } else {
      await API.createProduct(data);
      showToast('Product added.');
    }
    closeModal();
    loadProducts(document.getElementById('search-input').value);
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    saveBtn.disabled = false;
  }
}

async function deleteProduct(id, name) {
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  try {
    await API.deleteProduct(id);
    showToast('Product deleted.');
    loadProducts(document.getElementById('search-input').value);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
