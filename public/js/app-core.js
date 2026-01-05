// app-core.js - Core Application Logic & Helper Functions

// ==========================================
// GLOBAL VARIABLES
// ==========================================
let allData = [];
let currentPage = 'dashboard';
let invoiceItems = [];

// Initialize sales recap filter
window.salesRecapFilter = {
  period: 'daily',
  customer: '',
  itemName: '',
  invoiceNumber: '',
  startDate: '',
  endDate: ''
};

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatCurrency(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount || 0);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function getDataByType(type) {
  return allData.filter(d => d.type === type);
}

function generateInvoiceNumber() {
  const today = new Date();
  const yy = String(today.getFullYear()).slice(-2);
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const prefix = `INV-${yy}${mm}${dd}`;
  
  const todayInvoices = getDataByType('invoice')
    .filter(inv => inv.invoice_number && inv.invoice_number.startsWith(prefix));
  
  const nextNum = todayInvoices.length + 1;
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

function getProductStock(productId) {
  const batches = getDataByType('batch')
    .filter(b => b.product_id == productId && b.remaining > 0);
  return batches.reduce((sum, b) => sum + (parseInt(b.remaining) || 0), 0);
}

function getProductHPP(productId) {
  const batches = getDataByType('batch')
    .filter(b => b.product_id == productId && b.remaining > 0)
    .sort((a, b) => new Date(a.batch_date) - new Date(b.batch_date));
  return batches.length > 0 ? (parseFloat(batches[0].buy_price) || 0) : 0;
}

async function reduceStock(productId, qty) {
  let remaining = qty;
  const batches = getDataByType('batch')
    .filter(b => b.product_id == productId && b.remaining > 0)
    .sort((a, b) => new Date(a.batch_date) - new Date(b.batch_date));
  
  for (const batch of batches) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, batch.remaining);
    remaining -= take;
    batch.remaining = batch.remaining - take;
    await window.dataSdk.update(batch);
  }
  
  return remaining <= 0;
}

function canMarkAsPaid(invoiceId) {
  const projects = getDataByType('project')
    .filter(p => p.invoice_id == invoiceId);
  if (projects.length === 0) return true;
  return projects.every(p => p.status === 'done');
}

// ==========================================
// MODAL FUNCTIONS
// ==========================================

function closeModal() {
  document.getElementById('modal-container').innerHTML = '';
}

async function confirmDelete(id) {
  if (!confirm('Apakah Anda yakin ingin menghapus data ini?')) return;
  
  const record = allData.find(d => d.__backendId === id);
  if (record) {
    const result = await window.dataSdk.delete(record);
    if (result.isOk) {
      showToast('Data berhasil dihapus');
    }
  }
}

function showAddStockModal(productId) {
  const product = allData.find(d => d.id == productId);
  if (!product) return;
  
  const suppliers = getDataByType('supplier');
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">Tambah Stok - ${product.name}</h2>
          <p class="text-sm text-gray-500">Kode: ${product.code}</p>
        </div>
        <form id="add-stock-form" class="p-6 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Harga Jual</label>
              <input type="number" id="stock-sell-price" class="input-field" value="${product.sell_price || 0}" placeholder="0" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Harga Beli</label>
              <input type="number" id="stock-buy-price" class="input-field" value="0" placeholder="0" required>
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Jumlah Stok</label>
            <input type="number" id="stock-qty" class="input-field" value="1" placeholder="0" required>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
            <select id="stock-supplier" class="input-field">
              <option value="">Pilih supplier (opsional)</option>
              ${suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
            </select>
          </div>
          
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Tambah Stok</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('add-stock-form').onsubmit = async (e) => {
    e.preventDefault();
    
    const sellPrice = parseFloat(document.getElementById('stock-sell-price').value) || 0;
    const buyPrice = parseFloat(document.getElementById('stock-buy-price').value) || 0;
    const qty = parseInt(document.getElementById('stock-qty').value) || 0;
    const supplierId = document.getElementById('stock-supplier').value;
    
    await window.dataSdk.create({
      type: 'batch',
      product_id: productId,
      supplier_id: supplierId || null,
      batch_date: new Date().toISOString().split('T')[0],
      buy_price: buyPrice,
      sell_price: sellPrice,
      qty: qty,
      remaining: qty
    });
    
    // Update product sell price if higher
    if (sellPrice > product.sell_price) {
      await window.dataSdk.update({ ...product, sell_price: sellPrice });
      showToast('Stok dan harga jual diperbarui');
    } else {
      showToast('Stok berhasil ditambahkan');
    }
    
    closeModal();
  };
}

// ==========================================
// NAVIGATION FUNCTIONS
// ==========================================

function navigateTo(page) {
  currentPage = page;
  
  // Update active sidebar item
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.remove('active');
  });
  document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
  
  // Render page
  renderCurrentPage();
}

function renderCurrentPage() {
  const content = document.getElementById('content');
  
  if (!content) return;
  
  // Show loading
  content.innerHTML = `
    <div class="flex items-center justify-center h-64">
      <div class="loading-spinner"></div>
      <span class="ml-3 text-gray-500">Memuat halaman...</span>
    </div>
  `;
  
  // Render based on current page
  setTimeout(() => {
    switch(currentPage) {
      case 'dashboard':
        content.innerHTML = window.renderDashboard ? renderDashboard() : '<p>Dashboard loading...</p>';
        break;
      case 'products':
        content.innerHTML = window.renderProducts ? renderProducts() : '<p>Products loading...</p>';
        break;
      case 'services':
        content.innerHTML = window.renderServices ? renderServices() : '<p>Services loading...</p>';
        break;
      case 'stock':
        content.innerHTML = window.renderStock ? renderStock() : '<p>Stock loading...</p>';
        break;
      case 'customers':
        content.innerHTML = window.renderCustomers ? renderCustomers() : '<p>Customers loading...</p>';
        break;
      case 'suppliers':
        content.innerHTML = window.renderSuppliers ? renderSuppliers() : '<p>Suppliers loading...</p>';
        break;
      case 'projects':
        content.innerHTML = window.renderProjects ? renderProjects() : '<p>Projects loading...</p>';
        break;
      case 'invoices':
        content.innerHTML = window.renderInvoices ? renderInvoices() : '<p>Invoices loading...</p>';
        break;
      case 'notes':
        content.innerHTML = window.renderNotes ? renderNotes() : '<p>Notes loading...</p>';
        break;
      case 'salesrecap':
        content.innerHTML = window.renderSalesRecap ? renderSalesRecap() : '<p>Sales Recap loading...</p>';
        break;
      case 'analytics':
        content.innerHTML = window.renderAnalytics ? renderAnalytics() : '<p>Analytics loading...</p>';
        break;
      default:
        content.innerHTML = '<p>Page not found</p>';
    }
  }, 100);
}

// ==========================================
// DASHBOARD RENDER FUNCTION
// ==========================================

function renderDashboard() {
  const invoices = getDataByType('invoice').filter(i => i.status === 'paid');
  const buktiPembayaran = getDataByType('invoice').filter(i => i.invoice_type === 'nota' && !i.from_invoice_id);
  const allPaidData = [...invoices, ...buktiPembayaran];
  const details = getDataByType('invoicedetail');
  const activities = getDataByType('activitylog')
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 10);
  
  let totalOmzet = 0, totalHPP = 0;
  allPaidData.forEach(inv => {
    totalOmzet += parseFloat(inv.grand_total) || 0;
    const invDetails = details.filter(d => d.invoice_id == inv.id);
    invDetails.forEach(d => {
      totalHPP += (parseFloat(d.buy_price) || 0) * (parseInt(d.qty) || 0);
    });
  });
  const totalLaba = totalOmzet - totalHPP;
  
  const monthlyData = {};
  allPaidData.forEach(inv => {
    const month = new Date(inv.invoice_date).toLocaleDateString('id-ID', { month: 'short', year: '2-digit' });
    if (!monthlyData[month]) monthlyData[month] = { omzet: 0 };
    monthlyData[month].omzet += parseFloat(inv.grand_total) || 0;
  });
  
  const chartMonths = Object.keys(monthlyData).slice(-6);
  const maxOmzet = Math.max(...chartMonths.map(m => monthlyData[m]?.omzet || 0), 1);
  
  return `
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
      <p class="text-gray-500 mt-1">Ringkasan bisnis Anda</p>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div class="card stat-card p-6" style="color: #4f46e5;">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">Total Omzet</p>
            <p class="text-2xl font-bold text-gray-800 mt-1">${formatCurrency(totalOmzet)}</p>
          </div>
          <div class="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
        </div>
      </div>
      
      <div class="card stat-card p-6" style="color: #10b981;">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">Total Laba</p>
            <p class="text-2xl font-bold text-gray-800 mt-1">${formatCurrency(totalLaba)}</p>
          </div>
          <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
            </svg>
          </div>
        </div>
      </div>
      
      <div class="card stat-card p-6" style="color: #f59e0b;">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-500 text-sm font-medium">Total HPP</p>
            <p class="text-2xl font-bold text-gray-800 mt-1">${formatCurrency(totalHPP)}</p>
          </div>
          <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
            <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="card p-6 lg:col-span-2">
        <h3 class="text-lg font-semibold text-gray-800 mb-6">Grafik Penjualan (6 Bulan Terakhir)</h3>
        <div class="h-64 flex items-end justify-around gap-4">
          ${chartMonths.length > 0 ? chartMonths.map(month => {
            const height = (monthlyData[month]?.omzet || 0) / maxOmzet * 100;
            return `
              <div class="flex flex-col items-center flex-1">
                <div class="w-full flex flex-col items-center gap-1" style="height: 200px;">
                  <div class="w-full max-w-12 bg-indigo-500 rounded-t" style="height: ${height}%; min-height: 4px;"></div>
                </div>
                <span class="text-xs text-gray-500 mt-2">${month}</span>
                <span class="text-xs font-medium text-gray-700">${formatCurrency(monthlyData[month]?.omzet || 0)}</span>
              </div>
            `;
          }).join('') : '<p class="text-gray-400 text-center w-full">Belum ada data penjualan</p>'}
        </div>
      </div>
      
      <div class="card p-6">
        <h3 class="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terbaru</h3>
        <div class="space-y-4">
          ${activities.length > 0 ? activities.map(a => `
            <div class="flex items-start gap-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-green-100">
                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-800 truncate">${a.detail}</p>
                <p class="text-xs text-gray-500">${a.module} • ${formatDateTime(a.created_at)}</p>
              </div>
            </div>
          `).join('') : '<p class="text-gray-400 text-sm">Belum ada aktivitas</p>'}
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// PRODUCTS RENDER FUNCTION
// ==========================================

function renderProducts() {
  const products = getDataByType('product').filter(p => !p.is_service);
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Produk</h1>
        <p class="text-gray-500 mt-1">Kelola barang fisik dengan stok</p>
      </div>
      <button onclick="showProductModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Tambah Produk
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Kode</th>
              <th>Nama Produk</th>
              <th>Harga Jual</th>
              <th>Stok</th>
              <th>HPP</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${products.length > 0 ? products.map(p => `
              <tr>
                <td><span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${p.code || '-'}</span></td>
                <td class="font-medium">${p.name || '-'}</td>
                <td>${formatCurrency(p.sell_price)}</td>
                <td><span class="font-semibold ${getProductStock(p.id) < 10 ? 'text-red-600' : 'text-gray-800'}">${getProductStock(p.id)}</span></td>
                <td>${formatCurrency(getProductHPP(p.id))}</td>
                <td>
                  <div class="flex items-center gap-2">
                    <button onclick="showAddStockModal('${p.id}')" class="text-green-600 hover:text-green-800" title="Tambah Stok">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                      </svg>
                    </button>
                    <button onclick="showProductModal('${p.id}')" class="text-indigo-600 hover:text-indigo-800" title="Edit">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                    </button>
                    <button onclick="confirmDelete('${p.__backendId}')" class="text-red-600 hover:text-red-800" title="Hapus">
                      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="6" class="text-center text-gray-400 py-8">
                  Belum ada produk. Klik "Tambah Produk" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showProductModal(id = null) {
  const product = id ? allData.find(d => d.id == id) : null;
  const suppliers = getDataByType('supplier');
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">${product ? 'Edit Produk' : 'Tambah Produk'}</h2>
        </div>
        <form id="product-form" class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kode Produk</label>
            <input type="text" id="product-code" class="input-field" value="${product?.code || ''}" ${product ? 'readonly' : ''} placeholder="PRD001" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
            <input type="text" id="product-name" class="input-field" value="${product?.name || ''}" placeholder="Nama produk" required>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Harga Jual</label>
            <input type="number" id="product-price" class="input-field" value="${product?.sell_price || ''}" placeholder="0" required>
          </div>
          
          ${!product ? `
          <div class="border-t pt-4 mt-4">
            <p class="text-sm font-medium text-gray-700 mb-3">Stok Awal (Opsional)</p>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm text-gray-600 mb-1">Jumlah Stok</label>
                <input type="number" id="batch-qty" class="input-field" value="0" placeholder="0">
              </div>
              <div>
                <label class="block text-sm text-gray-600 mb-1">Harga Beli</label>
                <input type="number" id="batch-buy" class="input-field" value="0" placeholder="0">
              </div>
            </div>
            <div class="mt-3">
              <label class="block text-sm text-gray-600 mb-1">Supplier</label>
              <select id="batch-supplier" class="input-field">
                <option value="">Pilih supplier (opsional)</option>
                ${suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
              </select>
            </div>
          </div>
          ` : ''}
          
          <div class="flex justify-end gap-3 pt-4">
            <button type="button" onclick="closeModal()" class="btn-secondary">Batal</button>
            <button type="submit" class="btn-primary">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.getElementById('product-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      type: 'product',
      code: document.getElementById('product-code').value,
      name: document.getElementById('product-name').value,
      sell_price: parseFloat(document.getElementById('product-price').value) || 0,
      is_service: false
    };
    
    if (product) {
      await window.dataSdk.update({ ...product, ...data });
      showToast('Produk berhasil diperbarui');
    } else {
      const result = await window.dataSdk.create(data);
      
      if (result.isOk) {
        showToast('Produk berhasil ditambahkan');
        
        // Add initial batch if qty > 0
        const batchQty = parseInt(document.getElementById('batch-qty').value) || 0;
        const batchBuy = parseFloat(document.getElementById('batch-buy').value) || 0;
        const supplierId = document.getElementById('batch-supplier').value;
        
        if (batchQty > 0) {
          setTimeout(async () => {
            await window.dataSdk.create({
              type: 'batch',
              product_id: result.data.id,
              supplier_id: supplierId || null,
              batch_date: new Date().toISOString().split('T')[0],
              buy_price: batchBuy,
              sell_price: data.sell_price,
              qty: batchQty,
              remaining: batchQty
            });
          }, 300);
        }
      }
    }
    
    closeModal();
  };
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
  console.log('App initializing...');
  
  // Setup navigation
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const page = item.getAttribute('data-page');
      navigateTo(page);
    });
  });
  
  // Load initial data
  if (window.dataSdk) {
    const result = await window.dataSdk.fetchAll();
    if (result.isOk) {
      allData = result.data;
      console.log('Data loaded:', allData.length, 'records');
      renderCurrentPage();
    } else {
      document.getElementById('content').innerHTML = `
        <div class="text-center text-red-600 py-8">
          <p>Gagal memuat data</p>
          <button onclick="location.reload()" class="btn-primary mt-4">Coba Lagi</button>
        </div>
      `;
    }
  } else {
    console.error('Data SDK not loaded');
  }
});

// Export functions to global scope
window.formatCurrency = formatCurrency;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.showToast = showToast;
window.getDataByType = getDataByType;
window.generateInvoiceNumber = generateInvoiceNumber;
window.getProductStock = getProductStock;
window.getProductHPP = getProductHPP;
window.reduceStock = reduceStock;
window.canMarkAsPaid = canMarkAsPaid;
window.closeModal = closeModal;
window.confirmDelete = confirmDelete;
window.showAddStockModal = showAddStockModal;
window.navigateTo = navigateTo;
window.renderCurrentPage = renderCurrentPage;
window.renderDashboard = renderDashboard;
window.renderProducts = renderProducts;
window.showProductModal = showProductModal;
window.allData = allData;
window.invoiceItems = invoiceItems;