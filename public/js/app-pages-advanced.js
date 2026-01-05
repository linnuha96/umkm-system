// app-pages-advanced.js - Complex Page Renders (Projects, Invoices, etc)

// ==========================================
// PROJECTS PAGE
// ==========================================
function renderProjects() {
  const projects = getDataByType('project');
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Projects</h1>
        <p class="text-gray-500 mt-1">Kelola pesanan service</p>
      </div>
      <button onclick="showProjectModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Project
      </button>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div class="card p-4 flex items-center gap-4">
        <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">${projects.filter(p => p.status === 'pending').length}</p>
          <p class="text-sm text-gray-500">Pending</p>
        </div>
      </div>
      
      <div class="card p-4 flex items-center gap-4">
        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
          </svg>
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">${projects.filter(p => p.status === 'process').length}</p>
          <p class="text-sm text-gray-500">Proses</p>
        </div>
      </div>
      
      <div class="card p-4 flex items-center gap-4">
        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
          </svg>
        </div>
        <div>
          <p class="text-2xl font-bold text-gray-800">${projects.filter(p => p.status === 'done').length}</p>
          <p class="text-sm text-gray-500">Selesai</p>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Project</th>
              <th>Service</th>
              <th>Customer</th>
              <th>Invoice</th>
              <th>Deadline</th>
              <th>Nilai</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${projects.length > 0 ? projects.map(p => `
              <tr>
                <td class="font-medium">${p.title || '-'}</td>
                <td class="text-gray-500">${p.service_name || '-'}</td>
                <td>${p.customer_name || '-'}</td>
                <td><span class="font-mono text-xs bg-gray-100 px-2 py-1 rounded">${p.invoice_number || '-'}</span></td>
                <td>${formatDate(p.deadline)}</td>
                <td>${formatCurrency(p.value)}</td>
                <td>
                  <span class="status-badge status-${p.status}">
                    ${p.status === 'pending' ? 'Pending' : p.status === 'process' ? 'Proses' : 'Selesai'}
                  </span>
                </td>
                <td>
                  <div class="flex items-center gap-2">
                    <button onclick="showProjectModal('${p.__backendId}')" class="text-indigo-600 hover:text-indigo-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                    ${p.status !== 'done' ? `
                      <button onclick="markProjectDone('${p.__backendId}')" class="text-green-600 hover:text-green-800" title="Selesaikan">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                        </svg>
                      </button>
                    ` : ''}
                    <button onclick="confirmDelete('${p.__backendId}')" class="text-red-600 hover:text-red-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="8" class="text-center text-gray-400 py-8">
                  Belum ada project. Klik "Tambah Project" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showProjectModal(id = null) {
  const project = id ? allData.find(d => d.__backendId === id) : null;
  const customers = getDataByType('customer');
  const services = getDataByType('product').filter(p => p.is_service);
  const invoices = getDataByType('invoice');
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${project ? 'Edit Project' : 'Tambah Project'}</h2>
        </div>
        <form id="project-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Judul Project</label>
            <input type="text" id="project-title" class="input-field" value="${project?.title || ''}" placeholder="Nama project" required>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Service</label>
            <select id="project-service" class="input-field" required>
              <option value="">Pilih service</option>
              ${services.map(s => `
                <option value="${s.id}" ${project?.service_id == s.id ? 'selected' : ''}>
                  ${s.name} - ${formatCurrency(s.sell_price)}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Customer</label>
            <select id="project-customer" class="input-field" required>
              <option value="">Pilih customer</option>
              ${customers.map(c => `
                <option value="${c.id}" ${project?.customer_id == c.id ? 'selected' : ''}>
                  ${c.name}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Invoice Terkait (Opsional)</label>
            <select id="project-invoice" class="input-field">
              <option value="">Pilih invoice (opsional)</option>
              ${invoices.map(i => `
                <option value="${i.id}" ${project?.invoice_id == i.id ? 'selected' : ''}>
                  ${i.invoice_number} - ${i.customer_name}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
            <input type="date" id="project-deadline" class="input-field" value="${project?.deadline?.split('T')[0] || ''}">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nilai Project</label>
            <input type="number" id="project-value" class="input-field" value="${project?.value || ''}" placeholder="0">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select id="project-status" class="input-field">
              <option value="pending" ${project?.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="process" ${project?.status === 'process' ? 'selected' : ''}>Proses</option>
              <option value="done" ${project?.status === 'done' ? 'selected' : ''}>Selesai</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Catatan</label>
            <textarea id="project-notes" class="input-field" rows="2" placeholder="Catatan tambahan">${project?.notes || ''}</textarea>
          </div>
          
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('project-form').onsubmit = async (e) => {
    e.preventDefault();
    
    const serviceId = document.getElementById('project-service').value;
    const customerId = document.getElementById('project-customer').value;
    const invoiceId = document.getElementById('project-invoice').value;
    
    const service = services.find(s => s.id == serviceId);
    const customer = customers.find(c => c.id == customerId);
    const invoice = invoices.find(i => i.id == invoiceId);
    
    const data = {
      type: 'project',
      title: document.getElementById('project-title').value,
      service_id: serviceId,
      service_name: service?.name || '',
      customer_id: customerId,
      customer_name: customer?.name || '',
      invoice_id: invoiceId || null,
      invoice_number: invoice?.invoice_number || '',
      deadline: document.getElementById('project-deadline').value,
      value: parseFloat(document.getElementById('project-value').value) || service?.sell_price || 0,
      status: document.getElementById('project-status').value,
      notes: document.getElementById('project-notes').value
    };
    
    if (project) {
      await window.dataSdk.update({ ...project, ...data });
      showToast('Project berhasil diperbarui');
    } else {
      await window.dataSdk.create(data);
      showToast('Project berhasil ditambahkan');
    }
    
    closeModal();
  };
}

async function markProjectDone(id) {
  const project = allData.find(d => d.__backendId === id);
  if (project) {
    await window.dataSdk.update({ ...project, status: 'done' });
    showToast('Project berhasil diselesaikan');
  }
}

// ==========================================
// INVOICES PAGE
// ==========================================
function renderInvoices() {
  const invoices = getDataByType('invoice')
    .filter(i => i.invoice_type === 'invoice')
    .sort((a, b) => new Date(b.invoice_date) - new Date(a.invoice_date));
  
  const getStatusLabel = (status) => {
    switch(status) {
      case 'paid': return 'Lunas';
      case 'dp': return 'DP';
      case 'cancel': return 'Batal';
      case 'failed': return 'Gagal';
      default: return 'Belum Lunas';
    }
  };
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Invoice</h1>
        <p class="text-gray-500 mt-1">Transaksi resmi dengan diskon</p>
      </div>
      <button onclick="showInvoiceModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Buat Invoice
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. Invoice</th>
              <th>Tanggal</th>
              <th>Customer</th>
              <th>Total</th>
              <th>DP</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${invoices.length > 0 ? invoices.map(inv => `
              <tr>
                <td><span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${inv.invoice_number || '-'}</span></td>
                <td>${formatDate(inv.invoice_date)}</td>
                <td class="font-medium">${inv.customer_name || '-'}</td>
                <td class="font-semibold">${formatCurrency(inv.grand_total)}</td>
                <td>${inv.dp_amount ? formatCurrency(inv.dp_amount) : '-'}</td>
                <td><span class="status-badge status-${inv.status}">${getStatusLabel(inv.status)}</span></td>
                <td>
                  <div class="flex items-center gap-1">
                    <button onclick="viewInvoiceDetail('${inv.__backendId}')" class="text-gray-600 hover:text-gray-800 p-1" title="Lihat">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                      </svg>
                    </button>
                    <button onclick="showInvoiceStatusModal('${inv.__backendId}')" class="text-indigo-600 hover:text-indigo-800 p-1" title="Ubah Status">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                    </button>
                    <button onclick="confirmDelete('${inv.__backendId}')" class="text-red-600 hover:text-red-800 p-1" title="Hapus">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="7" class="text-center text-gray-400 py-8">
                  Belum ada invoice. Klik "Buat Invoice" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showInvoiceModal() {
  const customers = getDataByType('customer');
  const products = getDataByType('product');
  window.invoiceItems = [];
  const invoiceNumber = generateInvoiceNumber();
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" style="max-width: 800px;" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">Buat Invoice</h2>
        </div>
        <form id="invoice-form" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">No. Invoice</label>
              <input type="text" id="inv-number" class="input-field bg-gray-100" value="${invoiceNumber}" readonly required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
              <input type="date" id="inv-date" class="input-field" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Customer</label>
            <select id="inv-customer" class="input-field">
              <option value="">Pilih customer</option>
              ${customers.map(c => `<option value="${c.id}">${c.name} - ${c.phone}</option>`).join('')}
            </select>
          </div>
          
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-3">Tambah Item</h3>
            <div class="grid grid-cols-4 gap-2 mb-3">
              <div class="col-span-2">
                <select id="item-product" class="input-field text-sm">
                  <option value="">Pilih produk/service</option>
                  ${products.map(p => `
                    <option value="${p.id}" data-price="${p.sell_price}" data-service="${p.is_service ? '1' : '0'}">
                      ${p.code} - ${p.name}
                    </option>
                  `).join('')}
                </select>
              </div>
              <div>
                <input type="number" id="item-qty" class="input-field text-sm" placeholder="Qty" value="1">
              </div>
              <div>
                <button type="button" onclick="addInvoiceItem()" class="btn-primary w-full text-sm py-2">+ Tambah</button>
              </div>
            </div>
            <div id="invoice-items-list" class="space-y-2 max-h-40 overflow-y-auto">
              <p class="text-gray-400 text-sm text-center py-2">Belum ada item</p>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Diskon (Rp)</label>
              <input type="number" id="inv-discount" class="input-field" value="0" min="0" onchange="updateInvoiceTotals()">
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">DP</label>
              <input type="number" id="inv-dp" class="input-field" value="0" placeholder="0">
            </div>
          </div>
          
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span id="inv-subtotal">Rp 0</span>
            </div>
            <div class="flex justify-between text-sm mb-2">
              <span>Diskon</span>
              <span id="inv-discount-nominal">Rp 0</span>
            </div>
            <div class="flex justify-between font-bold text-lg border-t pt-2">
              <span>Grand Total</span>
              <span id="inv-grand-total">Rp 0</span>
            </div>
          </div>
          
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan Invoice</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('invoice-form').onsubmit = async (e) => {
    e.preventDefault();
    
    if (window.invoiceItems.length === 0) {
      showToast('Tambahkan minimal 1 item', 'error');
      return;
    }
    
    await saveInvoice();
  };
}

function addInvoiceItem() {
  const productSelect = document.getElementById('item-product');
  const productId = productSelect.value;
  
  if (!productId) {
    showToast('Pilih produk terlebih dahulu', 'error');
    return;
  }
  
  const product = allData.find(d => d.id == productId);
  const qty = parseInt(document.getElementById('item-qty').value) || 1;
  
  // Check stock for physical products
  if (!product.is_service) {
    const availableStock = getProductStock(productId);
    if (qty > availableStock) {
      showToast(`Stok tidak cukup! Tersedia: ${availableStock}`, 'error');
      return;
    }
  }
  
  const buyPrice = product.is_service ? 0 : getProductHPP(productId);
  const subtotal = qty * product.sell_price;
  
  window.invoiceItems.push({
    product_id: productId,
    product_name: product.name,
    product_code: product.code,
    is_service: product.is_service,
    qty,
    sell_price: product.sell_price,
    buy_price: buyPrice,
    subtotal
  });
  
  updateInvoiceItemsList();
  productSelect.value = '';
  document.getElementById('item-qty').value = '1';
}

function removeInvoiceItem(index) {
  window.invoiceItems.splice(index, 1);
  updateInvoiceItemsList();
}

function updateInvoiceItemsList() {
  const container = document.getElementById('invoice-items-list');
  
  if (window.invoiceItems.length === 0) {
    container.innerHTML = '<p class="text-gray-400 text-sm text-center py-2">Belum ada item</p>';
  } else {
    container.innerHTML = window.invoiceItems.map((item, index) => `
      <div class="flex items-center justify-between bg-white p-2 rounded border text-sm">
        <div class="flex-1">
          <span class="font-medium">${item.product_name}</span>
          <span class="text-gray-500 ml-2">${item.qty} x ${formatCurrency(item.sell_price)}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="font-semibold">${formatCurrency(item.subtotal)}</span>
          <button type="button" onclick="removeInvoiceItem(${index})" class="text-red-500 hover:text-red-700 text-lg">×</button>
        </div>
      </div>
    `).join('');
  }
  
  updateInvoiceTotals();
}

function updateInvoiceTotals() {
  const subtotal = window.invoiceItems.reduce((sum, item) => sum + item.subtotal, 0);
  const discountNominal = parseFloat(document.getElementById('inv-discount')?.value || 0);
  const grandTotal = subtotal - discountNominal;
  
  const subtotalEl = document.getElementById('inv-subtotal');
  const discountEl = document.getElementById('inv-discount-nominal');
  const grandTotalEl = document.getElementById('inv-grand-total');
  
  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (discountEl) discountEl.textContent = formatCurrency(discountNominal);
  if (grandTotalEl) grandTotalEl.textContent = formatCurrency(grandTotal);
}

async function saveInvoice() {
  const customers = getDataByType('customer');
  const customerId = document.getElementById('inv-customer').value;
  const customer = customers.find(c => c.id == customerId);
  
  const subtotal = window.invoiceItems.reduce((sum, item) => sum + item.subtotal, 0);
  const discountNominal = parseFloat(document.getElementById('inv-discount').value) || 0;
  const grandTotal = subtotal - discountNominal;
  const dpAmount = parseFloat(document.getElementById('inv-dp').value) || 0;
  
  const invoiceData = {
    type: 'invoice',
    invoice_type: 'invoice',
    invoice_number: document.getElementById('inv-number').value,
    invoice_date: document.getElementById('inv-date').value,
    customer_id: customerId || null,
    customer_name: customer?.name || 'Walk-in',
    subtotal: subtotal,
    discount_nominal: discountNominal,
    grand_total: grandTotal,
    dp_amount: dpAmount,
    status: dpAmount > 0 ? 'dp' : 'unpaid'
  };
  
  const result = await window.dataSdk.create(invoiceData);
  if (result.isOk) {
    showToast('Invoice berhasil dibuat!');
    
    // Save invoice details
    setTimeout(async () => {
      for (const item of window.invoiceItems) {
        await window.dataSdk.create({
          type: 'invoicedetail',
          invoice_id: result.data.id,
          product_id: item.product_id,
          product_code: item.product_code,
          product_name: item.product_name,
          qty: item.qty,
          sell_price: item.sell_price,
          buy_price: item.buy_price,
          subtotal: item.subtotal,
          total: item.subtotal
        });
        
        // Reduce stock for physical products
        if (!item.is_service) {
          await reduceStock(item.product_id, item.qty);
        }
        
        // Create project for services
        if (item.is_service) {
          await window.dataSdk.create({
            type: 'project',
            title: `${item.product_name} - ${customer?.name || 'Walk-in'}`,
            service_id: item.product_id,
            service_name: item.product_name,
            customer_id: customerId || null,
            customer_name: customer?.name || 'Walk-in',
            invoice_id: result.data.id,
            invoice_number: invoiceData.invoice_number,
            status: 'pending',
            value: item.subtotal
          });
        }
      }
    }, 500);
  }
  
  closeModal();
}

function viewInvoiceDetail(id) {
  const invoice = allData.find(d => d.__backendId === id);
  if (!invoice) return;
  
  const details = getDataByType('invoicedetail').filter(d => d.invoice_id == id);
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" style="max-width: 600px;" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">Detail Invoice</h2>
        </div>
        <div class="p-6">
          <div class="grid grid-cols-2 gap-4 mb-6">
            <div>
              <p class="text-sm text-gray-500">Nomor</p>
              <p class="font-semibold">${invoice.invoice_number}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Tanggal</p>
              <p class="font-semibold">${formatDate(invoice.invoice_date)}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Customer</p>
              <p class="font-semibold">${invoice.customer_name || '-'}</p>
            </div>
            <div>
              <p class="text-sm text-gray-500">Status</p>
              <span class="status-badge status-${invoice.status}">
                ${invoice.status === 'paid' ? 'Lunas' : invoice.status === 'dp' ? 'DP' : 'Belum Lunas'}
              </span>
            </div>
          </div>
          
          <h3 class="font-semibold text-gray-800 mb-3">Item</h3>
          <div class="border rounded-lg overflow-hidden mb-4">
            <table class="w-full text-sm">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-3 py-2 text-left">Item</th>
                  <th class="px-3 py-2 text-right">Qty</th>
                  <th class="px-3 py-2 text-right">Harga</th>
                  <th class="px-3 py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                ${details.map(d => `
                  <tr class="border-t">
                    <td class="px-3 py-2">${d.product_name}</td>
                    <td class="px-3 py-2 text-right">${d.qty}</td>
                    <td class="px-3 py-2 text-right">${formatCurrency(d.sell_price)}</td>
                    <td class="px-3 py-2 text-right font-medium">${formatCurrency(d.subtotal)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="flex justify-between text-sm mb-2">
              <span>Subtotal</span>
              <span>${formatCurrency(invoice.subtotal)}</span>
            </div>
            <div class="flex justify-between text-sm mb-2">
              <span>Diskon</span>
              <span>- ${formatCurrency(invoice.discount_nominal || 0)}</span>
            </div>
            ${invoice.dp_amount > 0 ? `
              <div class="flex justify-between text-sm mb-2">
                <span>DP</span>
                <span>${formatCurrency(invoice.dp_amount)}</span>
              </div>
            ` : ''}
            <div class="flex justify-between font-bold text-lg border-t pt-2">
              <span>Grand Total</span>
              <span>${formatCurrency(invoice.grand_total)}</span>
            </div>
          </div>
          
          <div class="flex justify-end gap-3 pt-6">
            <button type="button" onclick="closeModal()" class="btn-secondary">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function showInvoiceStatusModal(id) {
  const invoice = allData.find(d => d.__backendId === id);
  if (!invoice) return;
  
  const canPay = canMarkAsPaid(id);
  const projects = getDataByType('project').filter(p => p.invoice_id == id);
  const pendingProjects = projects.filter(p => p.status !== 'done');
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" style="max-width: 400px;" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">Ubah Status Invoice</h2>
        </div>
        <div class="p-6">
          <p class="text-gray-600 mb-4">Invoice: <strong>${invoice.invoice_number}</strong></p>
          <p class="text-sm text-gray-500 mb-4">
            Status saat ini: 
            <span class="status-badge status-${invoice.status}">
              ${invoice.status === 'paid' ? 'Lunas' : invoice.status === 'dp' ? 'DP' : 'Belum Lunas'}
            </span>
          </p>
          
          ${!canPay && pendingProjects.length > 0 ? `
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
              <p class="text-yellow-800 text-sm font-medium">⚠️ Tidak bisa LUNAS</p>
              <p class="text-yellow-700 text-xs mt-1">Project berikut belum selesai:</p>
              <ul class="text-yellow-700 text-xs mt-1 list-disc list-inside">
                ${pendingProjects.map(p => `<li>${p.title}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
          
          <div class="space-y-2">
            <button onclick="updateInvoiceStatus('${id}', 'paid')" class="btn-success w-full ${!canPay ? 'opacity-50 cursor-not-allowed' : ''}" ${!canPay ? 'disabled' : ''}>
              ✓ Lunas
            </button>
            <button onclick="updateInvoiceStatus('${id}', 'dp')" class="btn-warning w-full">
              💰 DP
            </button>
            <button onclick="updateInvoiceStatus('${id}', 'unpaid')" class="btn-secondary w-full">
              ⏳ Belum Lunas
            </button>
            <button onclick="updateInvoiceStatus('${id}', 'cancel')" class="btn-secondary w-full">
              ✕ Batal
            </button>
          </div>
          
          <div class="flex justify-end gap-3 pt-6">
            <button type="button" onclick="closeModal()" class="btn-secondary">Tutup</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function updateInvoiceStatus(id, status) {
  const invoice = allData.find(d => d.__backendId === id);
  if (invoice) {
    await window.dataSdk.update({ ...invoice, status });
    showToast(`Status berhasil diubah ke: ${status}`);
    closeModal();
  }
}

// Export to global
window.renderProjects = renderProjects;
window.showProjectModal = showProjectModal;
window.markProjectDone = markProjectDone;
window.renderInvoices = renderInvoices;
window.showInvoiceModal = showInvoiceModal;
window.addInvoiceItem = addInvoiceItem;
window.removeInvoiceItem = removeInvoiceItem;
window.updateInvoiceItemsList = updateInvoiceItemsList;
window.updateInvoiceTotals = updateInvoiceTotals;
window.viewInvoiceDetail = viewInvoiceDetail;
window.showInvoiceStatusModal = showInvoiceStatusModal;
window.updateInvoiceStatus = updateInvoiceStatus;