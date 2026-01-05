// app-pages-final.js - Bukti Pembayaran, Sales Recap & Analytics

// ==========================================
// BUKTI PEMBAYARAN (NOTES) PAGE
// ==========================================
function renderNotes() {
  const notes = getDataByType('invoice')
    .filter(i => i.invoice_type === 'nota')
    .sort((a, b) => new Date(b.invoice_date) - new Date(a.invoice_date));
  
  return `
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-800">Bukti Pembayaran</h1>
        <p class="text-gray-500 mt-1">Transaksi cepat dengan metode pembayaran</p>
      </div>
      <button onclick="showNotaModal()" class="btn-primary flex items-center gap-2">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
        </svg>
        Buat Bukti Pembayaran
      </button>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>No. Bukti</th>
              <th>Tanggal</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Metode</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            ${notes.length > 0 ? notes.map(n => {
              const methods = n.payment_methods ? JSON.parse(n.payment_methods) : [];
              const methodStr = methods.map(m => m.method).join(', ') || '-';
              const totalPaid = methods.reduce((sum, m) => sum + (parseFloat(m.amount) || 0), 0);
              const remaining = n.grand_total - totalPaid;
              const statusText = remaining <= 0 ? `LUNAS ${formatCurrency(totalPaid)}` : `-${formatCurrency(remaining)}`;
              const statusClass = remaining <= 0 ? 'text-green-600' : 'text-red-600';
              
              return `
                <tr>
                  <td><span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${n.invoice_number || '-'}</span></td>
                  <td>${formatDate(n.invoice_date)}</td>
                  <td class="font-medium">${n.customer_name || 'Walk-in'}</td>
                  <td class="font-semibold">${formatCurrency(n.grand_total)}</td>
                  <td class="text-sm">${methodStr}</td>
                  <td class="font-semibold ${statusClass}">${statusText}</td>
                  <td>
                    <div class="flex items-center gap-2">
                      <button onclick="viewInvoiceDetail('${n.__backendId}')" class="text-gray-600 hover:text-gray-800">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                        </svg>
                      </button>
                      <button onclick="confirmDelete('${n.__backendId}')" class="text-red-600 hover:text-red-800">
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
                <td colspan="7" class="text-center text-gray-400 py-8">
                  Belum ada bukti pembayaran. Klik "Buat Bukti Pembayaran" untuk memulai.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function showNotaModal() {
  const customers = getDataByType('customer');
  const products = getDataByType('product');
  const invoices = getDataByType('invoice').filter(i => i.invoice_type === 'invoice' && (i.status === 'paid' || i.status === 'dp'));
  
  window.invoiceItems = [];
  const notaNumber = 'BP-' + Date.now().toString().slice(-8);
  
  document.getElementById('modal-container').innerHTML = `
    <div class="modal-overlay" onclick="closeModal()">
      <div class="modal-content" style="max-width: 800px;" onclick="event.stopPropagation()">
        <div class="p-6 border-b">
          <h2 class="text-xl font-bold text-gray-800">Buat Bukti Pembayaran</h2>
        </div>
        <form id="nota-form" class="p-6 space-y-4">
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <label class="block text-sm font-medium text-blue-800 mb-2">Ambil dari Invoice (Opsional)</label>
            <select id="from-invoice" class="input-field" onchange="loadFromInvoice()">
              <option value="">-- Buat Manual --</option>
              ${invoices.map(i => `
                <option value="${i.id}">
                  ${i.invoice_number} - ${i.customer_name} - ${formatCurrency(i.grand_total)}
                </option>
              `).join('')}
            </select>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">No. Bukti</label>
              <input type="text" id="inv-number" class="input-field" value="${notaNumber}" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
              <input type="date" id="inv-date" class="input-field" value="${new Date().toISOString().split('T')[0]}" required>
            </div>
          </div>
          
          <div id="manual-input-section">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Customer (opsional)</label>
              <select id="inv-customer" class="input-field">
                <option value="">Walk-in</option>
                ${customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
              </select>
            </div>
            
            <div class="border rounded-lg p-4 mt-4">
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
          </div>
          
          <div id="invoice-preview-section" class="hidden border rounded-lg p-4 bg-gray-50">
            <h3 class="font-semibold text-gray-800 mb-2">Data dari Invoice</h3>
            <div id="invoice-preview-content"></div>
          </div>
          
          <div class="border rounded-lg p-4">
            <h3 class="font-semibold text-gray-800 mb-3">Metode Pembayaran</h3>
            <div id="payment-methods">
              <div class="payment-method-item" data-method="cash">
                <input type="checkbox" id="pm-cash" onchange="togglePaymentMethod('cash')">
                <label for="pm-cash" class="cursor-pointer flex-1">Cash</label>
                <input type="number" id="pm-cash-amount" class="input-field text-sm w-32" placeholder="Nominal" disabled oninput="updatePaymentTotal()">
              </div>
              <div class="payment-method-item" data-method="transfer">
                <input type="checkbox" id="pm-transfer" onchange="togglePaymentMethod('transfer')">
                <label for="pm-transfer" class="cursor-pointer flex-1">Transfer</label>
                <input type="number" id="pm-transfer-amount" class="input-field text-sm w-32" placeholder="Nominal" disabled oninput="updatePaymentTotal()">
              </div>
              <div class="payment-method-item" data-method="qris">
                <input type="checkbox" id="pm-qris" onchange="togglePaymentMethod('qris')">
                <label for="pm-qris" class="cursor-pointer flex-1">QRIS</label>
                <input type="number" id="pm-qris-amount" class="input-field text-sm w-32" placeholder="Nominal" disabled oninput="updatePaymentTotal()">
              </div>
              <div class="payment-method-item" data-method="ewallet">
                <input type="checkbox" id="pm-ewallet" onchange="togglePaymentMethod('ewallet')">
                <label for="pm-ewallet" class="cursor-pointer flex-1">e-Wallet</label>
                <input type="number" id="pm-ewallet-amount" class="input-field text-sm w-32" placeholder="Nominal" disabled oninput="updatePaymentTotal()">
              </div>
            </div>
          </div>
          
          <div class="bg-gray-50 rounded-lg p-4">
            <div class="flex justify-between text-sm mb-2">
              <span>Total Tagihan</span>
              <span id="inv-grand-total">Rp 0</span>
            </div>
            <div class="flex justify-between text-sm mb-2">
              <span>Total Dibayar</span>
              <span id="total-paid">Rp 0</span>
            </div>
            <div class="flex justify-between font-bold text-lg border-t pt-2">
              <span>Status</span>
              <span id="payment-status" class="text-gray-600">-</span>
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
  
  document.getElementById('nota-form').onsubmit = async (e) => {
    e.preventDefault();
    await saveNota();
  };
}

function togglePaymentMethod(method) {
  const checkbox = document.getElementById(`pm-${method}`);
  const amountInput = document.getElementById(`pm-${method}-amount`);
  const container = checkbox.closest('.payment-method-item');
  
  if (checkbox.checked) {
    amountInput.disabled = false;
    container.classList.add('active');
  } else {
    amountInput.disabled = true;
    amountInput.value = '';
    container.classList.remove('active');
  }
  updatePaymentTotal();
}

function updatePaymentTotal() {
  let totalPaid = 0;
  ['cash', 'transfer', 'qris', 'ewallet'].forEach(method => {
    const checkbox = document.getElementById(`pm-${method}`);
    const amountInput = document.getElementById(`pm-${method}-amount`);
    if (checkbox && checkbox.checked && amountInput) {
      totalPaid += parseFloat(amountInput.value) || 0;
    }
  });
  
  const grandTotalEl = document.getElementById('inv-grand-total');
  const grandTotalText = grandTotalEl ? grandTotalEl.textContent : 'Rp 0';
  const grandTotal = parseFloat(grandTotalText.replace(/[^\d]/g, '')) || 0;
  
  const totalPaidEl = document.getElementById('total-paid');
  const statusEl = document.getElementById('payment-status');
  
  if (totalPaidEl) totalPaidEl.textContent = formatCurrency(totalPaid);
  
  if (statusEl) {
    const remaining = grandTotal - totalPaid;
    if (remaining <= 0 && grandTotal > 0) {
      statusEl.textContent = `LUNAS ${formatCurrency(totalPaid)}`;
      statusEl.className = 'text-green-600 font-bold';
    } else if (remaining > 0) {
      statusEl.textContent = `-${formatCurrency(remaining)}`;
      statusEl.className = 'text-red-600 font-bold';
    } else {
      statusEl.textContent = '-';
      statusEl.className = 'text-gray-600';
    }
  }
}

function loadFromInvoice() {
  const invoiceId = document.getElementById('from-invoice').value;
  const manualSection = document.getElementById('manual-input-section');
  const previewSection = document.getElementById('invoice-preview-section');
  
  if (!invoiceId) {
    manualSection.classList.remove('hidden');
    previewSection.classList.add('hidden');
    window.invoiceItems = [];
    updateInvoiceItemsList();
    updatePaymentTotal();
    return;
  }
  
  const invoice = allData.find(d => d.id == invoiceId);
  const details = getDataByType('invoicedetail').filter(d => d.invoice_id == invoiceId);
  
  if (invoice) {
    manualSection.classList.add('hidden');
    previewSection.classList.remove('hidden');
    
    document.getElementById('invoice-preview-content').innerHTML = `
      <p><strong>Customer:</strong> ${invoice.customer_name}</p>
      <p><strong>Total:</strong> ${formatCurrency(invoice.grand_total)}</p>
      <p class="text-sm text-gray-500 mt-2">Items: ${details.map(d => `${d.product_name} x${d.qty}`).join(', ')}</p>
    `;
    
    document.getElementById('inv-grand-total').textContent = formatCurrency(invoice.grand_total);
    updatePaymentTotal();
  }
}

async function saveNota() {
  const fromInvoiceId = document.getElementById('from-invoice').value;
  
  // Collect payment methods
  const paymentMethods = [];
  ['cash', 'transfer', 'qris', 'ewallet'].forEach(method => {
    const checkbox = document.getElementById(`pm-${method}`);
    const amountInput = document.getElementById(`pm-${method}-amount`);
    if (checkbox.checked) {
      paymentMethods.push({
        method: method.toUpperCase(),
        amount: parseFloat(amountInput.value) || 0
      });
    }
  });
  
  if (fromInvoiceId) {
    // From existing invoice
    const invoice = allData.find(d => d.id == fromInvoiceId);
    const originalDetails = getDataByType('invoicedetail').filter(d => d.invoice_id == fromInvoiceId);
    
    if (invoice) {
      const notaData = {
        type: 'invoice',
        invoice_type: 'nota',
        invoice_number: document.getElementById('inv-number').value,
        invoice_date: document.getElementById('inv-date').value,
        customer_id: invoice.customer_id,
        customer_name: invoice.customer_name,
        subtotal: invoice.subtotal,
        discount_nominal: invoice.discount_nominal || 0,
        grand_total: invoice.grand_total,
        status: 'paid',
        from_invoice_id: fromInvoiceId,
        payment_methods: JSON.stringify(paymentMethods)
      };
      
      const result = await window.dataSdk.create(notaData);
      if (result.isOk) {
        showToast('Bukti pembayaran berhasil dibuat!');
        
        // Copy invoice details
        setTimeout(async () => {
          for (const detail of originalDetails) {
            await window.dataSdk.create({
              type: 'invoicedetail',
              invoice_id: result.data.id,
              product_id: detail.product_id,
              product_code: detail.product_code,
              product_name: detail.product_name,
              qty: detail.qty,
              sell_price: detail.sell_price,
              buy_price: detail.buy_price,
              subtotal: detail.subtotal,
              total: detail.total
            });
          }
        }, 500);
      }
    }
  } else {
    // Manual nota
    if (window.invoiceItems.length === 0) {
      showToast('Tambahkan minimal 1 item', 'error');
      return;
    }
    
    const customers = getDataByType('customer');
    const customerId = document.getElementById('inv-customer').value;
    const customer = customers.find(c => c.id == customerId);
    
    const subtotal = window.invoiceItems.reduce((sum, item) => sum + item.subtotal, 0);
    
    const notaData = {
      type: 'invoice',
      invoice_type: 'nota',
      invoice_number: document.getElementById('inv-number').value,
      invoice_date: document.getElementById('inv-date').value,
      customer_id: customerId || null,
      customer_name: customer?.name || 'Walk-in',
      subtotal: subtotal,
      discount_nominal: 0,
      grand_total: subtotal,
      status: 'paid',
      payment_methods: JSON.stringify(paymentMethods)
    };
    
    const result = await window.dataSdk.create(notaData);
    if (result.isOk) {
      showToast('Bukti pembayaran berhasil dibuat!');
      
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
          
          if (!item.is_service) {
            await reduceStock(item.product_id, item.qty);
          }
        }
      }, 500);
    }
  }
  
  closeModal();
}

// ==========================================
// SALES RECAP PAGE
// ==========================================
function renderSalesRecap() {
  const allInvoices = getDataByType('invoice');
  const details = getDataByType('invoicedetail');
  
  let salesData = [];
  allInvoices.forEach(inv => {
    const invDetails = details.filter(d => d.invoice_id == inv.id);
    const displayNumber = inv.invoice_type === 'nota' && inv.from_invoice_id
      ? (allInvoices.find(i => i.id == inv.from_invoice_id)?.invoice_number || inv.invoice_number)
      : inv.invoice_number;
    
    invDetails.forEach(d => {
      salesData.push({
        date: inv.invoice_date,
        number: displayNumber,
        customer: inv.customer_name || 'Walk-in',
        item: d.product_name,
        qty: d.qty,
        price: d.sell_price,
        total: d.subtotal
      });
    });
  });
  
  // Apply filters
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  
  salesData = salesData.filter(s => {
    const saleDate = new Date(s.date);
    
    if (window.salesRecapFilter.period === 'daily') {
      return saleDate.toDateString() === today.toDateString();
    } else if (window.salesRecapFilter.period === 'weekly') {
      return saleDate >= startOfWeek;
    } else if (window.salesRecapFilter.period === 'monthly') {
      return saleDate >= startOfMonth;
    } else if (window.salesRecapFilter.period === 'custom') {
      const start = window.salesRecapFilter.startDate ? new Date(window.salesRecapFilter.startDate) : new Date('1970-01-01');
      const end = window.salesRecapFilter.endDate ? new Date(window.salesRecapFilter.endDate) : new Date('2099-12-31');
      return saleDate >= start && saleDate <= end;
    }
    return true;
  });
  
  if (window.salesRecapFilter.customer) {
    salesData = salesData.filter(s => s.customer.toLowerCase().includes(window.salesRecapFilter.customer.toLowerCase()));
  }
  if (window.salesRecapFilter.itemName) {
    salesData = salesData.filter(s => s.item.toLowerCase().includes(window.salesRecapFilter.itemName.toLowerCase()));
  }
  if (window.salesRecapFilter.invoiceNumber) {
    salesData = salesData.filter(s => s.number.toLowerCase().includes(window.salesRecapFilter.invoiceNumber.toLowerCase()));
  }
  
  salesData.sort((a, b) => new Date(b.date) - new Date(a.date));
  const totalSales = salesData.reduce((sum, s) => sum + s.total, 0);
  
  return `
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-800">Rekap Penjualan</h1>
      <p class="text-gray-500 mt-1">Pantau detail transaksi penjualan</p>
    </div>
    
    <div class="card p-6 mb-6">
      <div class="flex flex-wrap gap-2 mb-4">
        <button onclick="setSalesRecapPeriod('daily')" class="filter-btn ${window.salesRecapFilter.period === 'daily' ? 'active' : ''}">Hari Ini</button>
        <button onclick="setSalesRecapPeriod('weekly')" class="filter-btn ${window.salesRecapFilter.period === 'weekly' ? 'active' : ''}">Minggu Ini</button>
        <button onclick="setSalesRecapPeriod('monthly')" class="filter-btn ${window.salesRecapFilter.period === 'monthly' ? 'active' : ''}">Bulan Ini</button>
        <button onclick="setSalesRecapPeriod('custom')" class="filter-btn ${window.salesRecapFilter.period === 'custom' ? 'active' : ''}">Custom</button>
      </div>
      
      ${window.salesRecapFilter.period === 'custom' ? `
        <div class="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm text-gray-600 mb-1">Dari Tanggal</label>
            <input type="date" id="filter-start-date" class="input-field" value="${window.salesRecapFilter.startDate}" onchange="updateSalesRecapFilter('startDate', this.value)">
          </div>
          <div>
            <label class="block text-sm text-gray-600 mb-1">Sampai Tanggal</label>
            <input type="date" id="filter-end-date" class="input-field" value="${window.salesRecapFilter.endDate}" onchange="updateSalesRecapFilter('endDate', this.value)">
          </div>
        </div>
      ` : ''}
      
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm text-gray-600 mb-1">Filter Customer</label>
          <input type="text" class="input-field" placeholder="Cari customer..." value="${window.salesRecapFilter.customer}" onkeyup="updateSalesRecapFilter('customer', this.value)">
        </div>
        <div>
          <label class="block text-sm text-gray-600 mb-1">Filter No. Penjualan</label>
          <input type="text" class="input-field" placeholder="Cari nomor..." value="${window.salesRecapFilter.invoiceNumber}" onkeyup="updateSalesRecapFilter('invoiceNumber', this.value)">
        </div>
        <div>
          <label class="block text-sm text-gray-600 mb-1">Filter Item</label>
          <input type="text" class="input-field" placeholder="Cari item..." value="${window.salesRecapFilter.itemName}" onkeyup="updateSalesRecapFilter('itemName', this.value)">
        </div>
      </div>
    </div>
    
    <div class="card p-4 mb-6 bg-indigo-50 border border-indigo-200">
      <div class="flex justify-between items-center">
        <span class="font-medium text-indigo-800">Total Penjualan (${salesData.length} transaksi)</span>
        <span class="text-xl font-bold text-indigo-600">${formatCurrency(totalSales)}</span>
      </div>
    </div>
    
    <div class="card">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>No. Penjualan</th>
              <th>Customer</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Harga</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${salesData.length > 0 ? salesData.map(s => `
              <tr>
                <td>${formatDate(s.date)}</td>
                <td><span class="font-mono text-sm bg-gray-100 px-2 py-1 rounded">${s.number}</span></td>
                <td class="font-medium">${s.customer}</td>
                <td>${s.item}</td>
                <td>${s.qty}</td>
                <td>${formatCurrency(s.price)}</td>
                <td class="font-semibold">${formatCurrency(s.total)}</td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="7" class="text-center text-gray-400 py-8">
                  Tidak ada data penjualan untuk periode ini.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function setSalesRecapPeriod(period) {
  window.salesRecapFilter.period = period;
  if (period !== 'custom') {
    window.salesRecapFilter.startDate = '';
    window.salesRecapFilter.endDate = '';
  }
  renderCurrentPage();
}

function updateSalesRecapFilter(field, value) {
  window.salesRecapFilter[field] = value;
  renderCurrentPage();
}

// ==========================================
// ANALYTICS PAGE
// ==========================================
function renderAnalytics() {
  const invoices = getDataByType('invoice').filter(i => i.status === 'paid' && i.invoice_type === 'invoice');
  const buktiManual = getDataByType('invoice').filter(i => i.invoice_type === 'nota' && !i.from_invoice_id);
  const allPaidData = [...invoices, ...buktiManual];
  const details = getDataByType('invoicedetail');
  
  let totalOmzet = 0, totalHPP = 0, totalDiskon = 0;
  
  allPaidData.forEach(inv => {
    totalOmzet += parseFloat(inv.grand_total) || 0;
    totalDiskon += parseFloat(inv.discount_nominal) || 0;
    
    const invDetails = details.filter(d => d.invoice_id == inv.id);
    invDetails.forEach(d => {
      totalHPP += (parseFloat(d.buy_price) || 0) * (parseInt(d.qty) || 0);
    });
  });
  
  const totalLaba = totalOmzet - totalHPP;
  const marginPersen = totalOmzet > 0 ? (totalLaba / totalOmzet * 100).toFixed(1) : 0;
  
  // Monthly breakdown
  const monthlyData = {};
  allPaidData.forEach(inv => {
    const month = new Date(inv.invoice_date).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    if (!monthlyData[month]) monthlyData[month] = { omzet: 0, hpp: 0, laba: 0, count: 0 };
    monthlyData[month].omzet += parseFloat(inv.grand_total) || 0;
    monthlyData[month].count++;
  });
  
  allPaidData.forEach(inv => {
    const month = new Date(inv.invoice_date).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    const invDetails = details.filter(d => d.invoice_id == inv.id);
    invDetails.forEach(d => {
      if (monthlyData[month]) {
        monthlyData[month].hpp += (parseFloat(d.buy_price) || 0) * (parseInt(d.qty) || 0);
      }
    });
  });
  
  Object.keys(monthlyData).forEach(month => {
    monthlyData[month].laba = monthlyData[month].omzet - monthlyData[month].hpp;
  });
  
  return `
    <div class="mb-8">
      <h1 class="text-2xl font-bold text-gray-800">Analitik & Rekapitulasi</h1>
      <p class="text-gray-500 mt-1">Data dari invoice lunas & bukti pembayaran manual</p>
    </div>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div class="card p-5">
        <p class="text-sm text-gray-500 mb-1">Total Omzet</p>
        <p class="text-xl font-bold text-gray-800">${formatCurrency(totalOmzet)}</p>
      </div>
      <div class="card p-5">
        <p class="text-sm text-gray-500 mb-1">Total HPP</p>
        <p class="text-xl font-bold text-gray-800">${formatCurrency(totalHPP)}</p>
      </div>
      <div class="card p-5">
        <p class="text-sm text-gray-500 mb-1">Total Laba</p>
        <p class="text-xl font-bold ${totalLaba >= 0 ? 'text-green-600' : 'text-red-600'}">${formatCurrency(totalLaba)}</p>
      </div>
      <div class="card p-5">
        <p class="text-sm text-gray-500 mb-1">Margin Laba</p>
        <p class="text-xl font-bold ${marginPersen >= 0 ? 'text-green-600' : 'text-red-600'}">${marginPersen}%</p>
      </div>
    </div>
    
    <div class="card p-6">
      <h3 class="text-lg font-semibold text-gray-800 mb-4">Rekap Per Periode</h3>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Periode</th>
              <th>Transaksi</th>
              <th>Omzet</th>
              <th>HPP</th>
              <th>Laba</th>
            </tr>
          </thead>
          <tbody>
            ${Object.keys(monthlyData).length > 0 ? Object.entries(monthlyData).map(([month, data]) => `
              <tr>
                <td class="font-medium">${month}</td>
                <td>${data.count}</td>
                <td>${formatCurrency(data.omzet)}</td>
                <td>${formatCurrency(data.hpp)}</td>
                <td class="font-semibold ${data.laba >= 0 ? 'text-green-600' : 'text-red-600'}">
                  ${formatCurrency(data.laba)}
                </td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="5" class="text-center text-gray-400 py-8">
                  Belum ada data transaksi.
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// Export to global
window.renderNotes = renderNotes;
window.showNotaModal = showNotaModal;
window.togglePaymentMethod = togglePaymentMethod;
window.updatePaymentTotal = updatePaymentTotal;
window.loadFromInvoice = loadFromInvoice;
window.renderSalesRecap = renderSalesRecap;
window.setSalesRecapPeriod = setSalesRecapPeriod;
window.updateSalesRecapFilter = updateSalesRecapFilter;
window.renderAnalytics = renderAnalytics;