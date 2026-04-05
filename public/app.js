/* ── State ─────────────────────────────────────── */
let editingId = null;

/* ── Boot ──────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  checkHealth();
  loadProducts();
  setInterval(checkHealth, 15000);
});

/* ── Health Check ──────────────────────────────── */
async function checkHealth() {
  const badge = document.getElementById('statusBadge');
  const text  = document.getElementById('statusText');
  try {
    const res  = await fetch('/health');
    const data = await res.json();
    if (data.redis === 'connected') {
      badge.className = 'status-badge ok';
      text.textContent = 'Redis Connected';
    } else {
      throw new Error('disconnected');
    }
  } catch {
    badge.className = 'status-badge err';
    text.textContent = 'Redis Disconnected';
  }
}

/* ── Load All Products ─────────────────────────── */
async function loadProducts() {
  const grid = document.getElementById('productList');
  grid.innerHTML = '<p class="empty-msg">Loading…</p>';

  try {
    const res      = await fetch('/items');
    const products = await res.json();

    if (!Array.isArray(products) || products.length === 0) {
      grid.innerHTML = '<p class="empty-msg">No products yet. Add one above! 🎉</p>';
      return;
    }

    grid.innerHTML = products.map(renderCard).join('');
  } catch {
    grid.innerHTML = '<p class="empty-msg">⚠️ Failed to load products.</p>';
  }
}

/* ── Render Single Card ────────────────────────── */
function renderCard(p) {
  const date = p.updatedAt
    ? `Updated: ${fmt(p.updatedAt)}`
    : `Created: ${fmt(p.createdAt)}`;

  return `
    <div class="product-card" id="card-${p.id}">
      <span class="pc-id">${p.id}</span>
      <span class="pc-name">${esc(p.name)}</span>
      <span class="pc-desc">${esc(p.description)}</span>
      <span class="pc-value">$${parseFloat(p.value).toFixed(2)}</span>
      <span class="pc-date">${date}</span>
      <div class="pc-actions">
        <button class="btn btn-edit btn-sm" onclick="startEdit('${p.id}','${esc(p.name)}','${esc(p.description)}',${p.value})">✏️ Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p.id}')">🗑️ Delete</button>
      </div>
    </div>`;
}

/* ── Submit: Create or Update ──────────────────── */
async function submitProduct() {
  const id    = document.getElementById('productId').value.trim();
  const name  = document.getElementById('productName').value.trim();
  const desc  = document.getElementById('productDesc').value.trim();
  const value = document.getElementById('productValue').value.trim();

  if (!name || !desc || !value) {
    showMsg('Please fill in Name, Description, and Value.', 'error');
    return;
  }

  try {
    let res, data;

    if (editingId) {
      // UPDATE
      res  = await fetch(`/items/${editingId}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name, description: desc, value: parseFloat(value) }),
      });
      data = await res.json();
      showMsg(res.ok ? '✅ Product updated!' : `❌ ${data.error}`, res.ok ? 'success' : 'error');
    } else {
      // CREATE — use provided id only if non-empty
      const body = { name, description: desc, value: parseFloat(value) };
      res  = await fetch('/items', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });
      data = await res.json();
      showMsg(res.ok ? `✅ Product "${data.product.name}" added!` : `❌ ${data.error}`, res.ok ? 'success' : 'error');
    }

    if (res.ok) {
      clearForm();
      loadProducts();
    }
  } catch {
    showMsg('❌ Network error. Is the server running?', 'error');
  }
}

/* ── Start Edit Mode ───────────────────────────── */
function startEdit(id, name, description, value) {
  editingId = id;
  document.getElementById('formTitle').textContent = `Edit Product — ${id}`;
  document.getElementById('productId').value    = id;
  document.getElementById('productId').disabled = true;
  document.getElementById('productName').value  = name;
  document.getElementById('productDesc').value  = description;
  document.getElementById('productValue').value = value;
  document.getElementById('submitBtn').textContent = '💾 Save Changes';
  document.getElementById('cancelBtn').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ── Cancel Edit ───────────────────────────────── */
function cancelEdit() {
  clearForm();
}

/* ── Delete ────────────────────────────────────── */
async function deleteProduct(id) {
  if (!confirm(`Delete product "${id}"? This cannot be undone.`)) return;

  try {
    const res  = await fetch(`/items/${id}`, { method: 'DELETE' });
    const data = await res.json();

    if (res.ok) {
      document.getElementById(`card-${id}`)?.remove();
      const grid = document.getElementById('productList');
      if (!grid.children.length) {
        grid.innerHTML = '<p class="empty-msg">No products yet. Add one above! 🎉</p>';
      }
    } else {
      alert(`Error: ${data.error}`);
    }
  } catch {
    alert('Network error. Could not delete product.');
  }
}

/* ── Helpers ───────────────────────────────────── */
function clearForm() {
  editingId = null;
  document.getElementById('formTitle').textContent    = 'Add New Product';
  document.getElementById('productId').value          = '';
  document.getElementById('productId').disabled       = false;
  document.getElementById('productName').value        = '';
  document.getElementById('productDesc').value        = '';
  document.getElementById('productValue').value       = '';
  document.getElementById('submitBtn').textContent    = '➕ Add Product';
  document.getElementById('cancelBtn').classList.add('hidden');
  hideMsg();
}

function showMsg(text, type) {
  const el = document.getElementById('formMsg');
  el.textContent  = text;
  el.className    = `form-msg ${type}`;
  el.classList.remove('hidden');
  if (type === 'success') setTimeout(hideMsg, 4000);
}

function hideMsg() {
  document.getElementById('formMsg').classList.add('hidden');
}

function fmt(iso) {
  return new Date(iso).toLocaleString();
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
