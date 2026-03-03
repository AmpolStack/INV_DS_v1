// =============================================
// APP.JS — Main application controller
// =============================================

// ── State ────────────────────────────────────
let currentSection = 'dashboard';
let skeletonTimeout = null;
let requestItems = []; // Items in current request builder
let editingProduct = null;
let editingSupplier = null;

// ── Navigation ───────────────────────────────
function navigateTo(section, extra) {
    clearTimeout(skeletonTimeout);
    document.querySelectorAll('.page-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.sidebar-item').forEach(s => s.classList.remove('active'));

    const target = document.getElementById('section-' + section);
    if (target) target.classList.add('active');

    const navItem = document.querySelector(`.sidebar-item[data-section="${section}"]`);
    if (navItem) navItem.classList.add('active');

    currentSection = section;

    // Trigger skeleton → content transition for table views
    if (['products', 'requests', 'suppliers'].includes(section)) {
        showSkeleton(section);
        skeletonTimeout = setTimeout(() => hideSkeleton(section), 700);
    }

    // Section-specific re-renders
    if (section === 'dashboard') renderDashboard();
    if (section === 'products') renderProductTable();
    if (section === 'requests') renderRequestTable();
    if (section === 'suppliers') renderSupplierTable();
    if (section === 'new-request') initRequestBuilder(extra);
    if (section === 'product-form') openProductForm(extra);
    if (section === 'supplier-form') openSupplierForm(extra);

    window.scrollTo(0, 0);
}

// ── Skeleton loaders ─────────────────────────
function showSkeleton(section) {
    const sk = document.getElementById(`skeleton-${section}`);
    const tb = document.getElementById(`table-${section}`);
    if (sk) sk.style.display = 'block';
    if (tb) tb.style.display = 'none';
}

function hideSkeleton(section) {
    const sk = document.getElementById(`skeleton-${section}`);
    const tb = document.getElementById(`table-${section}`);
    if (sk) sk.style.display = 'none';
    if (tb) tb.style.display = 'block';
}

// ── Toast notifications ───────────────────────
function showToast(type, title, msg, duration = 3000) {
    const container = document.getElementById('toast-container');
    const icons = {
        success: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        warning: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>'
    };
    const colors = { success: 'var(--success)', error: 'var(--danger)', warning: 'var(--warning)' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span style="color:${colors[type]};flex-shrink:0">${icons[type] || ''}</span>
    <div style="flex:1"><div style="font-weight:600;font-size:13px">${title}</div>${msg ? `<div style="font-size:12px;color:var(--gray-500);margin-top:2px">${msg}</div>` : ''}</div>
    <button onclick="this.closest('.toast').remove()" style="color:var(--gray-400);font-size:18px;line-height:1">&times;</button>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
}

// ── Modal helper ──────────────────────────────
function openModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.remove('active'); document.body.style.overflow = ''; }
}
function closeAllModals() {
    document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
    document.body.style.overflow = '';
}

// Close modal on overlay click
document.addEventListener('click', e => {
    if (e.target.classList.contains('modal-overlay')) closeAllModals();
});

// ── Side Panel ───────────────────────────────
function openSidePanel(content) {
    document.getElementById('side-panel-content').innerHTML = content;
    document.getElementById('side-panel-overlay').classList.add('active');
    document.getElementById('side-panel').classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeSidePanel() {
    document.getElementById('side-panel-overlay').classList.remove('active');
    document.getElementById('side-panel').classList.remove('active');
    document.body.style.overflow = '';
}

// ── Format helpers ────────────────────────────
const fmt = n => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n);
const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });

function statusBadge(status) {
    const map = {
        active: ['active', 'Activo'],
        inactive: ['inactive', 'Inactivo'],
        pending: ['pending', 'Pendiente'],
        approved: ['approved', 'Aprobado'],
        received: ['received', 'Recibido'],
        low: ['warning', 'Stock bajo'],
    };
    const [cls, label] = map[status] || ['', status];
    return `<span class="badge-status ${cls}">${label}</span>`;
}

// ── DASHBOARD ─────────────────────────────────
function renderDashboard() {
    // KPIs
    document.getElementById('kpi-total-products').textContent = PRODUCTS.filter(p => p.status === 'active').length;
    document.getElementById('kpi-low-stock').textContent = LOW_STOCK_PRODUCTS.length;
    document.getElementById('kpi-pending-requests').textContent = PENDING_REQUESTS;
    document.getElementById('kpi-inventory-value').textContent = fmt(TOTAL_INVENTORY_VALUE);

    // Bar chart — low stock products
    const chart = document.getElementById('bar-chart-stock');
    const maxStock = Math.max(...LOW_STOCK_PRODUCTS.map(p => p.minStock), 1);
    chart.innerHTML = LOW_STOCK_PRODUCTS.slice(0, 8).map(p => {
        const pct = Math.round((p.stock / p.minStock) * 100);
        const color = p.stock === 0 ? 'var(--danger)' : p.stock < p.minStock * 0.5 ? 'var(--danger)' : 'var(--warning)';
        const barH = Math.max(Math.round((p.stock / (p.minStock * 1.5)) * 180), 4);
        return `
      <div class="bar-group">
        <div class="bar-value">${p.stock}</div>
        <div class="bar" style="height:${barH}px;background:${color}" data-tooltip="${p.name}: ${p.stock}/${p.minStock} unidades"></div>
        <div class="bar-label">${p.name.split(' ').slice(0, 2).join(' ')}</div>
      </div>`;
    }).join('') || '<div style="padding:40px;color:var(--gray-400);text-align:center">Sin productos con stock crítico</div>';

    // Recent requests table
    const tbody = document.getElementById('dashboard-requests-tbody');
    tbody.innerHTML = REQUESTS.slice(0, 5).map(r => `
    <tr class="clickable" onclick="navigateTo('requests')">
      <td><strong>${r.id}</strong></td>
      <td>${fmtDate(r.date)}</td>
      <td>${r.supplierName}</td>
      <td>${statusBadge(r.status)}</td>
      <td style="font-weight:600">${fmt(r.total)}</td>
    </tr>`).join('');
}

// ── PRODUCTS TABLE ───────────────────────────
function renderProductTable(filter = '', category = '') {
    let data = PRODUCTS;
    if (filter) data = data.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()) || p.sku.toLowerCase().includes(filter.toLowerCase()));
    if (category) data = data.filter(p => p.category === category);

    const tbody = document.getElementById('tbody-products');
    tbody.innerHTML = data.map(p => {
        const stockClass = p.stock <= p.minStock ? 'style="color:var(--danger);font-weight:700"' : p.stock <= p.minStock * 1.5 ? 'style="color:var(--warning);font-weight:600"' : '';
        const stockIcon = p.stock <= p.minStock ? ' ⚠' : '';
        return `
    <tr class="clickable" onclick="openProductDetail(${p.id})">
      <td><code style="background:var(--gray-100);padding:2px 6px;border-radius:3px;font-size:12px">${p.sku}</code></td>
      <td><strong>${p.name}</strong><br><span style="font-size:11px;color:var(--gray-400)">${p.brand}</span></td>
      <td><span style="background:rgba(30,58,138,.07);color:var(--primary);padding:2px 8px;border-radius:10px;font-size:12px">${p.category}</span></td>
      <td ${stockClass}>${p.stock}${stockIcon}</td>
      <td>${fmt(p.price)}</td>
      <td>${statusBadge(p.status)}</td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn-icon" data-tooltip="Editar" onclick="navigateTo('product-form',${p.id})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon" data-tooltip="${p.status === 'active' ? 'Dar de baja' : 'Activar'}" onclick="toggleProductStatus(${p.id})" style="color:${p.status === 'active' ? 'var(--warning)' : 'var(--success)'}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M18.36 6.64a9 9 0 11-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
          </button>
          <button class="btn-icon" data-tooltip="Eliminar" onclick="confirmDeleteProduct(${p.id})" style="color:var(--danger)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        </div>
      </td>
    </tr>`;
    }).join('') || `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray-400)">No se encontraron productos</td></tr>`;

    document.getElementById('products-count').textContent = `${data.length} producto${data.length !== 1 ? 's' : ''}`;
}

function openProductDetail(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const supplier = SUPPLIERS.find(s => s.id === p.supplierId);
    const stockClass = p.stock <= p.minStock ? 'color:var(--danger);font-weight:700' : '';

    openSidePanel(`
    <div class="side-panel-header">
      <div>
        <h2>${p.name}</h2>
        <div style="font-size:12px;color:var(--gray-500);margin-top:2px">${p.sku} · ${p.brand}</div>
      </div>
      <button class="modal-close" onclick="closeSidePanel()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="side-panel-body">
      <div style="background:var(--gray-50);border-radius:8px;padding:16px;margin-bottom:20px;display:flex;align-items:center;gap:16px">
        <div style="width:80px;height:80px;background:var(--gray-200);border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--gray-400)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="36" height="36"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        </div>
        <div>
          <div style="font-size:22px;font-weight:700;color:var(--primary)">${fmt(p.price)}</div>
          <div>${statusBadge(p.status)}</div>
          <div style="font-size:12px;color:var(--gray-500);margin-top:4px">${p.category}</div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        ${detailRow('Stock actual', `<span style="${stockClass}">${p.stock} unidades</span>`)}
        ${detailRow('Stock mínimo', `${p.minStock} unidades`)}
        ${detailRow('Ubicación', p.location)}
        ${detailRow('Proveedor', supplier?.name || '—')}
        ${detailRow('Modelos', p.models.join(', '))}
      </div>
      ${p.stock <= p.minStock ? `<div style="background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);border-radius:8px;padding:12px;margin-top:16px;color:var(--danger);font-size:13px;display:flex;gap:8px;align-items:center"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"></path></svg><strong>Stock bajo:</strong> Requiere reposición urgente</div>` : ''}
    </div>
    <div class="side-panel-footer">
      <button class="btn btn-secondary btn-sm" onclick="confirmDeleteProduct(${p.id});closeSidePanel()" style="color:var(--danger);border-color:var(--danger)">Eliminar</button>
      <button class="btn btn-secondary btn-sm" onclick="toggleProductStatus(${p.id});closeSidePanel()">${p.status === 'active' ? 'Dar de baja' : 'Activar'}</button>
      <button class="btn btn-primary btn-sm" onclick="closeSidePanel();navigateTo('product-form',${p.id})">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Editar
      </button>
    </div>
  `);
}

function detailRow(label, value) {
    return `<div style="background:var(--white);border:1px solid var(--gray-200);border-radius:6px;padding:12px">
    <div style="font-size:11px;color:var(--gray-400);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px">${label}</div>
    <div style="font-weight:600;font-size:13px">${value}</div>
  </div>`;
}

function toggleProductStatus(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    const prev = p.status;
    p.status = p.status === 'active' ? 'inactive' : 'active';
    renderProductTable();
    showToast(p.status === 'inactive' ? 'warning' : 'success',
        p.status === 'inactive' ? 'Producto dado de baja' : 'Producto reactivado',
        `"${p.name}" ahora está ${p.status === 'active' ? 'activo' : 'inactivo'}.`
    );
}

function confirmDeleteProduct(id) {
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) return;
    document.getElementById('delete-modal-product-name').textContent = p.name;
    document.getElementById('confirm-delete-btn').onclick = () => {
        PRODUCTS.splice(PRODUCTS.indexOf(p), 1);
        renderProductTable();
        closeModal('delete-modal');
        showToast('success', 'Producto eliminado', `"${p.name}" ha sido eliminado del sistema.`);
    };
    openModal('delete-modal');
}

// ── PRODUCT FORM ─────────────────────────────
function openProductForm(id) {
    editingProduct = id ? PRODUCTS.find(p => p.id === id) : null;
    const p = editingProduct;

    document.getElementById('product-form-title').textContent = p ? 'Editar Producto' : 'Nuevo Producto';
    document.getElementById('product-form-breadcrumb').textContent = p ? p.name : 'Nuevo';

    const fields = {
        'pf-sku': p?.sku || '',
        'pf-name': p?.name || '',
        'pf-brand': p?.brand || '',
        'pf-stock': p?.stock ?? '',
        'pf-min-stock': p?.minStock ?? '',
        'pf-price': p?.price ?? '',
        'pf-location': p?.location || '',
    };
    Object.entries(fields).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    });

    // Category select
    const catSel = document.getElementById('pf-category');
    catSel.innerHTML = '<option value="">Seleccionar categoría...</option>' +
        CATEGORIES.map(c => `<option value="${c}"${p?.category === c ? ' selected' : ''}>${c}</option>`).join('');

    // Supplier select
    const supSel = document.getElementById('pf-supplier');
    supSel.innerHTML = '<option value="">Seleccionar proveedor...</option>' +
        SUPPLIERS.filter(s => s.status === 'active').map(s => `<option value="${s.id}"${p?.supplierId === s.id ? ' selected' : ''}>${s.name}</option>`).join('');

    // Models tags
    const tagsEl = document.getElementById('pf-models-tags');
    const selected = p ? [...p.models] : [];
    renderModelTags(tagsEl, selected);

    document.getElementById('pf-models-select').onchange = function () {
        if (this.value && !selected.includes(this.value)) {
            selected.push(this.value);
            renderModelTags(tagsEl, selected);
        }
        this.value = '';
    };
}

function renderModelTags(container, selected) {
    container.innerHTML = selected.map(m =>
        `<span class="tag">${m}<span class="remove" onclick="removeModelTag(this,'${m}')">×</span></span>`
    ).join('') + '';
    container._selected = selected;
}

function removeModelTag(el, model) {
    const container = document.getElementById('pf-models-tags');
    if (!container._selected) return;
    const idx = container._selected.indexOf(model);
    if (idx > -1) container._selected.splice(idx, 1);
    renderModelTags(container, container._selected);
}

function saveProductForm() {
    const requiredFields = ['pf-sku', 'pf-name', 'pf-category', 'pf-brand', 'pf-stock', 'pf-price'];
    let valid = true;
    requiredFields.forEach(id => {
        const el = document.getElementById(id);
        const err = document.getElementById(id + '-error');
        if (!el.value.trim()) {
            el.classList.add('error');
            if (err) { err.textContent = 'Este campo es obligatorio'; err.style.display = 'flex'; }
            valid = false;
        } else {
            el.classList.remove('error');
            if (err) err.style.display = 'none';
        }
    });
    if (!valid) { showToast('error', 'Formulario incompleto', 'Completa los campos obligatorios.'); return; }

    if (editingProduct) {
        showToast('success', 'Producto actualizado', `Los cambios en "${document.getElementById('pf-name').value}" se guardaron.`);
    } else {
        showToast('success', 'Producto creado', `"${document.getElementById('pf-name').value}" fue registrado correctamente.`);
    }
    navigateTo('products');
}

// ── REQUESTS TABLE ───────────────────────────
function renderRequestTable(filter = '', status = '') {
    let data = REQUESTS;
    if (filter) data = data.filter(r => r.id.includes(filter.toUpperCase()) || r.supplierName.toLowerCase().includes(filter.toLowerCase()));
    if (status) data = data.filter(r => r.status === status);

    const tbody = document.getElementById('tbody-requests');
    tbody.innerHTML = data.map(r => `
    <tr class="clickable" onclick="openRequestDetail('${r.id}')">
      <td><strong style="color:var(--primary)">${r.id}</strong></td>
      <td>${fmtDate(r.date)}</td>
      <td>${r.supplierName}</td>
      <td>${statusBadge(r.status)}</td>
      <td>${r.items.length} ítem${r.items.length !== 1 ? 's' : ''}</td>
      <td style="font-weight:700">${fmt(r.total)}</td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn-icon" data-tooltip="Ver detalle" onclick="openRequestDetail('${r.id}')">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          ${r.status === 'pending' ? `<button class="btn-icon" data-tooltip="Aprobar" onclick="approveRequest('${r.id}')" style="color:var(--success)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="20 6 9 17 4 12"/></svg>
          </button>` : ''}
        </div>
      </td>
    </tr>`).join('') || `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray-400)">No se encontraron solicitudes</td></tr>`;

    document.getElementById('requests-count').textContent = `${data.length} solicitud${data.length !== 1 ? 'es' : ''}`;
}

function openRequestDetail(id) {
    const r = REQUESTS.find(x => x.id === id);
    if (!r) return;
    openSidePanel(`
    <div class="side-panel-header">
      <div><h2>${r.id}</h2><div style="font-size:12px;color:var(--gray-500);margin-top:2px">${fmtDate(r.date)} · ${r.supplierName}</div></div>
      <button class="modal-close" onclick="closeSidePanel()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    </div>
    <div class="side-panel-body">
      <div style="display:flex;gap:12px;margin-bottom:20px;align-items:center">
        ${statusBadge(r.status)}
        <span style="font-size:13px;color:var(--gray-500)">·</span>
        <span style="font-size:13px;color:var(--gray-600)">${r.items.length} productos</span>
      </div>
      ${r.notes ? `<div style="background:rgba(251,191,36,.1);border:1px solid rgba(251,191,36,.3);border-radius:6px;padding:10px 14px;font-size:13px;color:var(--gray-700);margin-bottom:16px"><strong>Nota:</strong> ${r.notes}</div>` : ''}
      <div class="table-wrapper" style="margin-bottom:16px">
        <table class="table">
          <thead><tr><th>Producto</th><th>Qty</th><th>Precio</th><th>Subtotal</th></tr></thead>
          <tbody>${r.items.map(i => `
            <tr>
              <td>${i.productName}</td>
              <td>${i.qty}</td>
              <td>${fmt(i.price)}</td>
              <td style="font-weight:600">${fmt(i.qty * i.price)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="request-summary">
        <div class="summary-row"><span>Subtotal</span><span>${fmt(r.total)}</span></div>
        <div class="summary-row"><span>IGV (18%)</span><span>${fmt(r.total * 0.18)}</span></div>
        <div class="summary-row total"><span>TOTAL</span><span style="color:var(--primary)">${fmt(r.total * 1.18)}</span></div>
      </div>
    </div>
    <div class="side-panel-footer">
      ${r.status === 'pending' ? `<button class="btn btn-success btn-sm" onclick="approveRequest('${r.id}');closeSidePanel()">Aprobar solicitud</button>` : ''}
      <button class="btn btn-secondary btn-sm" onclick="closeSidePanel()">Cerrar</button>
    </div>
  `);
}

function approveRequest(id) {
    const r = REQUESTS.find(x => x.id === id);
    if (r && r.status === 'pending') {
        r.status = 'approved';
        renderRequestTable();
        renderDashboard();
        showToast('success', 'Solicitud aprobada', `${r.id} ha sido aprobada correctamente.`);
    }
}

// ── REQUEST BUILDER ──────────────────────────
function initRequestBuilder(existingId) {
    requestItems = [];
    renderRequestItems();

    const prodSel = document.getElementById('rb-product-select');
    prodSel.innerHTML = '<option value="">Seleccionar producto...</option>' +
        PRODUCTS.filter(p => p.status === 'active').map(p =>
            `<option value="${p.id}">${p.sku} — ${p.name} (Stock: ${p.stock})</option>`
        ).join('');

    prodSel.onchange = function () {
        if (!this.value) return;
        const p = PRODUCTS.find(x => x.id === parseInt(this.value));
        if (!p) return;
        const supplier = SUPPLIERS.find(s => s.id === p.supplierId);
        document.getElementById('rb-auto-supplier').value = supplier?.name || '—';
        document.getElementById('rb-auto-price').value = p.price.toFixed(2);
        document.getElementById('rb-qty').value = 1;
    };
}

function addRequestItem() {
    const productId = parseInt(document.getElementById('rb-product-select').value);
    const qty = parseInt(document.getElementById('rb-qty').value);
    const price = parseFloat(document.getElementById('rb-auto-price').value);

    if (!productId) { showToast('warning', 'Selecciona un producto', ''); return; }
    if (!qty || qty < 1) { showToast('warning', 'Cantidad inválida', 'Ingresa una cantidad mayor a 0.'); return; }

    const p = PRODUCTS.find(x => x.id === productId);
    const supplier = SUPPLIERS.find(s => s.id === p.supplierId);

    if (requestItems.find(i => i.productId === productId)) {
        showToast('warning', 'Producto ya añadido', 'Modifica la cantidad si necesitas más.'); return;
    }

    requestItems.push({ productId, productName: p.name, qty, price, supplierId: p.supplierId, supplierName: supplier?.name || '—' });
    renderRequestItems();

    // Reset
    document.getElementById('rb-product-select').value = '';
    document.getElementById('rb-auto-supplier').value = '';
    document.getElementById('rb-auto-price').value = '';
    document.getElementById('rb-qty').value = '';
    showToast('success', 'Producto añadido', `${p.name} × ${qty} agregado a la solicitud.`);
}

function removeRequestItem(productId) {
    requestItems = requestItems.filter(i => i.productId !== productId);
    renderRequestItems();
}

function renderRequestItems() {
    const tbody = document.getElementById('rb-items-tbody');
    const total = requestItems.reduce((s, i) => s + i.qty * i.price, 0);

    if (requestItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--gray-400)">Añade productos usando el formulario superior</td></tr>';
    } else {
        tbody.innerHTML = requestItems.map(i => `
      <tr>
        <td><strong>${i.productName}</strong></td>
        <td>${i.supplierName}</td>
        <td><input type="number" value="${i.qty}" min="1" style="width:70px;padding:5px 8px;border:1px solid var(--gray-300);border-radius:4px" onchange="updateRequestItemQty(${i.productId},this.value)"></td>
        <td>${fmt(i.price)}</td>
        <td style="font-weight:600">${fmt(i.qty * i.price)}</td>
        <td><button class="btn-icon" onclick="removeRequestItem(${i.productId})" style="color:var(--danger)" data-tooltip="Quitar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg></button></td>
      </tr>`).join('');
    }

    document.getElementById('rb-subtotal').textContent = fmt(total);
    document.getElementById('rb-igv').textContent = fmt(total * 0.18);
    document.getElementById('rb-total').textContent = fmt(total * 1.18);
}

function updateRequestItemQty(productId, newQty) {
    const item = requestItems.find(i => i.productId === productId);
    if (item) { item.qty = Math.max(1, parseInt(newQty) || 1); renderRequestItems(); }
}

function saveRequest() {
    if (requestItems.length === 0) { showToast('error', 'Solicitud vacía', 'Agrega al menos un producto.'); return; }
    const newId = `SOL-${new Date().getFullYear()}-${String(REQUESTS.length + 1).padStart(3, '0')}`;
    const total = requestItems.reduce((s, i) => s + i.qty * i.price, 0);
    REQUESTS.unshift({
        id: newId, date: new Date().toISOString().split('T')[0],
        supplierId: requestItems[0].supplierId, supplierName: requestItems[0].supplierName,
        status: 'pending', total, notes: '', items: [...requestItems]
    });
    showToast('success', 'Solicitud guardada', `${newId} registrada con ${requestItems.length} producto(s).`);
    navigateTo('requests');
}

// ── SUPPLIERS TABLE ──────────────────────────
function renderSupplierTable(filter = '') {
    let data = SUPPLIERS;
    if (filter) data = data.filter(s => s.name.toLowerCase().includes(filter.toLowerCase()) || s.ruc.includes(filter));

    const tbody = document.getElementById('tbody-suppliers');
    tbody.innerHTML = data.map(s => `
    <tr class="clickable" onclick="openSupplierDetail(${s.id})">
      <td><code style="background:var(--gray-100);padding:2px 6px;border-radius:3px;font-size:12px">${s.ruc}</code></td>
      <td><strong>${s.name}</strong></td>
      <td>${s.contact}</td>
      <td>${s.phone}</td>
      <td><a href="mailto:${s.email}" style="color:var(--primary-light)" onclick="event.stopPropagation()">${s.email}</a></td>
      <td>${statusBadge(s.status)}</td>
      <td onclick="event.stopPropagation()">
        <div style="display:flex;gap:4px">
          <button class="btn-icon" data-tooltip="Editar" onclick="navigateTo('supplier-form',${s.id})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
        </div>
      </td>
    </tr>`).join('') || `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray-400)">No se encontraron proveedores</td></tr>`;

    document.getElementById('suppliers-count').textContent = `${data.length} proveedor${data.length !== 1 ? 'es' : ''}`;
}

function openSupplierDetail(id) {
    const s = SUPPLIERS.find(x => x.id === id);
    if (!s) return;
    const supplierProducts = PRODUCTS.filter(p => p.supplierId === id);
    openSidePanel(`
    <div class="side-panel-header">
      <div><h2>${s.name}</h2><div style="font-size:12px;color:var(--gray-500);margin-top:2px">RUC: ${s.ruc}</div></div>
      <button class="modal-close" onclick="closeSidePanel()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    </div>
    <div class="side-panel-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
        ${detailRow('Contacto', s.contact)}
        ${detailRow('Teléfono', s.phone)}
        ${detailRow('Estado', statusBadge(s.status))}
        ${detailRow('Miembro desde', fmtDate(s.createdAt))}
        ${detailRow('Email', `<a href="mailto:${s.email}" style="color:var(--primary-light)">${s.email}</a>`)}
        ${detailRow('Dirección', s.address)}
      </div>
      <div style="margin-bottom:16px">
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--gray-500);margin-bottom:8px">Categorías suministradas</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px">${s.categories.map(c => `<span style="background:rgba(30,58,138,.08);color:var(--primary);padding:3px 10px;border-radius:12px;font-size:12px">${c}</span>`).join('')}</div>
      </div>
      <div>
        <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;color:var(--gray-500);margin-bottom:8px">Productos en catálogo (${supplierProducts.length})</div>
        ${supplierProducts.map(p => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--gray-100);font-size:13px"><span>${p.name}</span><span style="font-weight:600;color:var(--primary)">${fmt(p.price)}</span></div>`).join('')}
      </div>
    </div>
    <div class="side-panel-footer">
      <button class="btn btn-secondary btn-sm" onclick="closeSidePanel()">Cerrar</button>
      <button class="btn btn-primary btn-sm" onclick="closeSidePanel();navigateTo('supplier-form',${s.id})">Editar proveedor</button>
    </div>
  `);
}

// ── SUPPLIER FORM ────────────────────────────
function openSupplierForm(id) {
    editingSupplier = id ? SUPPLIERS.find(s => s.id === id) : null;
    const s = editingSupplier;

    document.getElementById('supplier-form-title').textContent = s ? 'Editar Proveedor' : 'Nuevo Proveedor';
    document.getElementById('supplier-form-breadcrumb').textContent = s ? s.name : 'Nuevo';

    const fields = {
        'sf-ruc': s?.ruc || '',
        'sf-name': s?.name || '',
        'sf-contact': s?.contact || '',
        'sf-phone': s?.phone || '',
        'sf-email': s?.email || '',
        'sf-address': s?.address || '',
    };
    Object.entries(fields).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    });

    // Categories tags
    const catTagsEl = document.getElementById('sf-categories-tags');
    const selected = s ? [...s.categories] : [];
    renderCategoryTags(catTagsEl, selected);

    document.getElementById('sf-categories-select').onchange = function () {
        if (this.value && !selected.includes(this.value)) {
            selected.push(this.value);
            renderCategoryTags(catTagsEl, selected);
        }
        this.value = '';
    };
}

function renderCategoryTags(container, selected) {
    container.innerHTML = selected.map(c =>
        `<span class="tag">${c}<span class="remove" onclick="removeCategoryTag(this,'${c}')">×</span></span>`
    ).join('');
    container._selected = selected;
}

function removeCategoryTag(el, cat) {
    const container = document.getElementById('sf-categories-tags');
    if (!container._selected) return;
    const idx = container._selected.indexOf(cat);
    if (idx > -1) container._selected.splice(idx, 1);
    renderCategoryTags(container, container._selected);
}

function saveSupplierForm() {
    const requiredFields = ['sf-ruc', 'sf-name', 'sf-contact', 'sf-phone', 'sf-email'];
    let valid = true;
    requiredFields.forEach(id => {
        const el = document.getElementById(id);
        const err = document.getElementById(id + '-error');
        if (!el.value.trim()) {
            el.classList.add('error');
            if (err) { err.textContent = 'Este campo es obligatorio'; err.style.display = 'flex'; }
            valid = false;
        } else {
            el.classList.remove('error');
            if (err) err.style.display = 'none';
        }
    });
    if (!valid) { showToast('error', 'Formulario incompleto', 'Completa los campos obligatorios.'); return; }

    if (editingSupplier) {
        showToast('success', 'Proveedor actualizado', `Los cambios en "${document.getElementById('sf-name').value}" se guardaron.`);
    } else {
        showToast('success', 'Proveedor creado', `"${document.getElementById('sf-name').value}" fue registrado correctamente.`);
    }
    navigateTo('suppliers');
}

// ── SEARCH/FILTER BINDINGS ────────────────────
document.addEventListener('DOMContentLoaded', () => {
    // Products
    document.getElementById('search-products').addEventListener('input', e => renderProductTable(e.target.value, document.getElementById('filter-category').value));
    document.getElementById('filter-category').addEventListener('change', e => renderProductTable(document.getElementById('search-products').value, e.target.value));

    // Requests
    document.getElementById('search-requests').addEventListener('input', e => renderRequestTable(e.target.value, document.getElementById('filter-status').value));
    document.getElementById('filter-status').addEventListener('change', e => renderRequestTable(document.getElementById('search-requests').value, e.target.value));

    // Suppliers
    document.getElementById('search-suppliers').addEventListener('input', e => renderSupplierTable(e.target.value));

    // Populate category filter
    const catFilter = document.getElementById('filter-category');
    CATEGORIES.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; catFilter.appendChild(o); });

    // Populate product form models select
    const modelsSel = document.getElementById('pf-models-select');
    MODELS.forEach(m => { const o = document.createElement('option'); o.value = m; o.textContent = m; modelsSel.appendChild(o); });

    // Populate supplier form categories select
    const catSel = document.getElementById('sf-categories-select');
    CATEGORIES.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; catSel.appendChild(o); });

    // Start on dashboard
    navigateTo('dashboard');
});
