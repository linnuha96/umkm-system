// app-pages.js - Complete Render Functions for All Pages

// ==========================================
// SERVICES PAGE
// ==========================================
function renderServices() {
  const services = getDataByType('product').filter(p => p.is_service);
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Service</h1>
        <p class="text-gray-500 mt-1">Kelola jasa tanpa stok</p>
      </div>
      <button onclick="showServiceModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Service
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Service</th>
              <th>Deskripsi</th>
              <th>Harga</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${services.length > 0 ? services.map(s => `
              <tr>
                <td><span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${s.code || '-'}</span></td>
                <td class="font-medium">${s.name || '-'}</td>
                <td class="text-gray-500">${s.description || '-'}</td>
                <td>${formatCurrency(s.sell_price)}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <button onclick="showServiceModal('${s.__backendId}')" class="text-indigo-600 hover:text-indigo-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                    <button onclick="confirmDelete('${s.__backendId}')" class="text-red-600 hover:text-red-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="5" class="text-center text-gray-400 py-8">
                  Belum ada service. Klik "Tambah Service" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showServiceModal(id = null) {
  const service = id ? allData.find(d => d.__backendId === id) : null;
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${service ? 'Edit Service' : 'Tambah Service'}</h2>
        </div>
        <form id="service-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kode Service</label>
            <input type="text" id="service-code" class="input-field" value="${service?.code || ''}" ${service ? 'readonly' : ''} placeholder="SVC001" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nama Service</label>
            <input type="text" id="service-name" class="input-field" value="${service?.name || ''}" placeholder="Nama service" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Harga</label>
            <input type="number" id="service-price" class="input-field" value="${service?.sell_price || ''}" placeholder="0" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
            <textarea id="service-desc" class="input-field" rows="3" placeholder="Deskripsi service">${service?.description || ''}</textarea>
          </div>
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('service-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      type: 'product',
      code: document.getElementById('service-code').value,
      name: document.getElementById('service-name').value,
      sell_price: parseFloat(document.getElementById('service-price').value) || 0,
      description: document.getElementById('service-desc').value,
      is_service: true
    };
    
    if (service) {
      await window.dataSdk.update({ ...service, ...data });
      showToast('Service berhasil diperbarui');
    } else {
      await window.dataSdk.create(data);
      showToast('Service berhasil ditambahkan');
    }
    
    closeModal();
  };
}

// ==========================================
// STOCK BATCHES PAGE
// ==========================================
function renderStock() {
  const batches = getDataByType('batch').sort((a, b) => new Date(b.batch_date) - new Date(a.batch_date));
  const products = getDataByType('product');
  const suppliers = getDataByType('supplier');
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Stok Batch</h1>
        <p class="text-gray-500 mt-1">Kelola stok masuk per batch (FIFO)</p>
      </div>
      <button onclick="showBatchModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Batch
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Produk</th>
              <th>Supplier</th>
              <th>Harga Beli</th>
              <th>Harga Jual</th>
              <th>Qty Awal</th>
              <th>Sisa</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${batches.length > 0 ? batches.map(b => {
              const product = products.find(p => p.id == b.product_id);
              const supplier = suppliers.find(s => s.id == b.supplier_id);
              return `
                <tr>
                  <td>${formatDate(b.batch_date)}</td>
                  <td class="font-medium">${product?.name || '-'}</td>
                  <td class="text-gray-500">${supplier?.name || '-'}</td>
                  <td>${formatCurrency(b.buy_price)}</td>
                  <td>${formatCurrency(b.sell_price)}</td>
                  <td>${b.qty || 0}</td>
                  <td>
                    <span class="font-semibold ${(b.remaining || 0) < 5 ? 'text-red-600' : 'text-green-600'}">
                      ${b.remaining || 0}
                    </span>
                  </td>
                  <td>
                    <div class="flex items-center gap-2">
                      <button onclick="showBatchModal('${b.__backendId}')" class="text-indigo-600 hover:text-indigo-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                      </button>
                      <button onclick="confirmDelete('${b.__backendId}')" class="text-red-600 hover:text-red-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr>
                <td colspan="8" class="text-center text-gray-400 py-8">
                  Belum ada batch stok. Tambah stok dari menu Produk.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showBatchModal(id = null) {
  const batch = id ? allData.find(d => d.__backendId === id) : null;
  const products = getDataByType('product').filter(p => !p.is_service);
  const suppliers = getDataByType('supplier');
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${batch ? 'Edit Batch Stok' : 'Tambah Batch Stok'}</h2>
        </div>
        <form id="batch-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Produk</label>
            <select id="batch-product" class="input-field" ${batch ? 'disabled' : ''} required>
              <option value="">Pilih produk</option>
              ${products.map(p => `
                <option value="${p.id}" ${batch?.product_id == p.id ? 'selected' : ''}>
                  ${p.code} - ${p.name}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input type="date" id="batch-date" class="input-field" value="${batch?.batch_date?.split('T')[0] || new Date().toISOString().split('T')[0]}" required>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
            <select id="batch-supplier" class="input-field">
              <option value="">Pilih supplier (opsional)</option>
              ${suppliers.map(s => `
                <option value="${s.id}" ${batch?.supplier_id == s.id ? 'selected' : ''}>
                  ${s.name}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Harga Beli</label>
              <input type="number" id="batch-buy" class="input-field" value="${batch?.buy_price || ''}" placeholder="0" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Harga Jual</label>
              <input type="number" id="batch-sell" class="input-field" value="${batch?.sell_price || ''}" placeholder="0" required>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Qty</label>
              <input type="number" id="batch-qty" class="input-field" value="${batch?.qty || ''}" placeholder="0" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Sisa</label>
              <input type="number" id="batch-remaining" class="input-field" value="${batch?.remaining || ''}" placeholder="0" required>
            </div>
          </div>
          
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('batch-form').onsubmit = async (e) => {
    e.preventDefault();
    
    const productId = document.getElementById('batch-product').value;
    const product = products.find(p => p.id == productId);
    
    const data = {
      type: 'batch',
      product_id: productId,
      supplier_id: document.getElementById('batch-supplier').value || null,
      batch_date: document.getElementById('batch-date').value,
      buy_price: parseFloat(document.getElementById('batch-buy').value) || 0,
      sell_price: parseFloat(document.getElementById('batch-sell').value) || 0,
      qty: parseInt(document.getElementById('batch-qty').value) || 0,
      remaining: parseInt(document.getElementById('batch-remaining').value) || 0
    };
    
    if (batch) {
      await window.dataSdk.update({ ...batch, ...data });
      showToast('Batch berhasil diperbarui');
    } else {
      await window.dataSdk.create(data);
      showToast('Batch berhasil ditambahkan');
    }
    
    closeModal();
  };
}

// ==========================================
// CUSTOMERS PAGE
// ==========================================
function renderCustomers() {
  const customers = getDataByType('customer');
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Customer</h1>
        <p class="text-gray-500 mt-1">Kelola data pelanggan</p>
      </div>
      <button onclick="showCustomerModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Customer
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Telepon</th>
              <th>Email</th>
              <th>Alamat</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${customers.length > 0 ? customers.map(c => `
              <tr>
                <td class="font-medium">${c.name || '-'}</td>
                <td>${c.phone || '-'}</td>
                <td>${c.email || '-'}</td>
                <td class="max-w-xs truncate">${c.address || '-'}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <button onclick="showCustomerModal('${c.__backendId}')" class="text-indigo-600 hover:text-indigo-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                    <button onclick="confirmDelete('${c.__backendId}')" class="text-red-600 hover:text-red-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="5" class="text-center text-gray-400 py-8">
                  Belum ada customer. Klik "Tambah Customer" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showCustomerModal(id = null) {
  const customer = id ? allData.find(d => d.__backendId === id) : null;
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${customer ? 'Edit Customer' : 'Tambah Customer'}</h2>
        </div>
        <form id="customer-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nama <span class="text-red-500">*</span></label>
            <input type="text" id="customer-name" class="input-field" value="${customer?.name || ''}" placeholder="Nama lengkap" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Telepon <span class="text-red-500">*</span></label>
            <input type="tel" id="customer-phone" class="input-field" value="${customer?.phone || ''}" placeholder="08xxxxxxxxxx" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" id="customer-email" class="input-field" value="${customer?.email || ''}" placeholder="email@example.com">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea id="customer-address" class="input-field" rows="3" placeholder="Alamat lengkap">${customer?.address || ''}</textarea>
          </div>
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('customer-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      type: 'customer',
      name: document.getElementById('customer-name').value,
      phone: document.getElementById('customer-phone').value,
      email: document.getElementById('customer-email').value,
      address: document.getElementById('customer-address').value
    };
    
    if (customer) {
      await window.dataSdk.update({ ...customer, ...data });
      showToast('Customer berhasil diperbarui');
    } else {
      await window.dataSdk.create(data);
      showToast('Customer berhasil ditambahkan');
    }
    
    closeModal();
  };
}

// ==========================================
// SUPPLIERS PAGE
// ==========================================
function renderSuppliers() {
  const suppliers = getDataByType('supplier');
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Supplier</h1>
        <p class="text-gray-500 mt-1">Kelola data pemasok</p>
      </div>
      <button onclick="showSupplierModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Supplier
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Telepon</th>
              <th>Email</th>
              <th>Alamat</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${suppliers.length > 0 ? suppliers.map(s => `
              <tr>
                <td class="font-medium">${s.name || '-'}</td>
                <td>${s.phone || '-'}</td>
                <td>${s.email || '-'}</td>
                <td class="max-w-xs truncate">${s.address || '-'}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <button onclick="showSupplierModal('${s.__backendId}')" class="text-indigo-600 hover:text-indigo-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                    <button onclick="confirmDelete('${s.__backendId}')" class="text-red-600 hover:text-red-800">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="5" class="text-center text-gray-400 py-8">
                  Belum ada supplier. Klik "Tambah Supplier" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showSupplierModal(id = null) {
  const supplier = id ? allData.find(d => d.__backendId === id) : null;
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${supplier ? 'Edit Supplier' : 'Tambah Supplier'}</h2>
        </div>
        <form id="supplier-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nama <span class="text-red-500">*</span></label>
            <input type="text" id="supplier-name" class="input-field" value="${supplier?.name || ''}" placeholder="Nama perusahaan/supplier" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
            <input type="tel" id="supplier-phone" class="input-field" value="${supplier?.phone || ''}" placeholder="021xxxxxxxx">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" id="supplier-email" class="input-field" value="${supplier?.email || ''}" placeholder="supplier@example.com">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea id="supplier-address" class="input-field" rows="3" placeholder="Alamat lengkap">${supplier?.address || ''}</textarea>
          </div>
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('supplier-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      type: 'supplier',
      name: document.getElementById('supplier-name').value,
      phone: document.getElementById('supplier-phone').value,
      email: document.getElementById('supplier-email').value,
      address: document.getElementById('supplier-address').value
    };
    
    if (supplier) {
      await window.dataSdk.update({ ...supplier, ...data });
      showToast('Supplier berhasil diperbarui');
    } else {
      await window.dataSdk.create(data);
      showToast('Supplier berhasil ditambahkan');
    }
    
    closeModal();
  };
}

// Export functions to global scope
window.renderServices = renderServices;
window.showServiceModal = showServiceModal;
window.renderStock = renderStock;
window.showBatchModal = showBatchModal;
window.renderCustomers = renderCustomers;
window.showCustomerModal = showCustomerModal;
window.renderSuppliers = renderSuppliers;
window.showSupplierModal = showSupplierModal;