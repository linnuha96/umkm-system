-- ============================================
-- SISTEM BISNIS UMKM - DATABASE SCHEMA
-- SQLite / Turso Compatible
-- ============================================

-- 1. TABEL PRODUK (barang fisik & service)
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_service BOOLEAN DEFAULT 0,  -- 0 = produk fisik, 1 = service
  sell_price DECIMAL(15,2) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_code ON products(code);
CREATE INDEX idx_products_is_service ON products(is_service);

-- 2. TABEL STOK BATCH (untuk produk fisik saja)
-- Setiap pembelian = batch baru
-- HPP diambil dari batch tertua (FIFO)
CREATE TABLE IF NOT EXISTS stock_batches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  supplier_id INTEGER,
  batch_date DATE NOT NULL,
  buy_price DECIMAL(15,2) NOT NULL DEFAULT 0,  -- Harga beli per unit
  sell_price DECIMAL(15,2) NOT NULL DEFAULT 0, -- Harga jual saat batch dibuat
  qty INTEGER NOT NULL DEFAULT 0,              -- Jumlah awal
  remaining INTEGER NOT NULL DEFAULT 0,        -- Sisa stok
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

CREATE INDEX idx_batches_product ON stock_batches(product_id);
CREATE INDEX idx_batches_date ON stock_batches(batch_date);

-- 3. TABEL RIWAYAT STOK (log perubahan stok)
CREATE TABLE IF NOT EXISTS stock_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id INTEGER NOT NULL,
  type TEXT NOT NULL,  -- 'IN' (pembelian) / 'OUT' (penjualan)
  qty INTEGER NOT NULL,
  reference_type TEXT, -- 'INVOICE' / 'ADJUSTMENT'
  reference_id INTEGER,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (batch_id) REFERENCES stock_batches(id) ON DELETE CASCADE
);

CREATE INDEX idx_stock_history_batch ON stock_history(batch_id);
CREATE INDEX idx_stock_history_ref ON stock_history(reference_type, reference_id);

-- 4. TABEL CUSTOMER
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customers_name ON customers(name);

-- 5. TABEL SUPPLIER
CREATE TABLE IF NOT EXISTS suppliers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  address TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_suppliers_name ON suppliers(name);

-- 6. TABEL INVOICE (transaksi resmi)
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_number TEXT NOT NULL UNIQUE,
  invoice_type TEXT NOT NULL DEFAULT 'invoice', -- 'invoice' atau 'nota'
  invoice_date DATE NOT NULL,
  customer_id INTEGER,
  customer_name TEXT,  -- Denormalisasi untuk performa
  subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
  discount_nominal DECIMAL(15,2) DEFAULT 0,
  grand_total DECIMAL(15,2) NOT NULL DEFAULT 0,
  dp_amount DECIMAL(15,2) DEFAULT 0,
  status TEXT DEFAULT 'unpaid', -- 'unpaid', 'dp', 'paid', 'cancel', 'failed'
  from_invoice_id INTEGER,  -- Untuk nota yang berasal dari invoice
  payment_methods TEXT,     -- JSON array metode pembayaran
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (from_invoice_id) REFERENCES invoices(id) ON DELETE SET NULL
);

CREATE INDEX idx_invoices_number ON invoices(invoice_number);
CREATE INDEX idx_invoices_date ON invoices(invoice_date);
CREATE INDEX idx_invoices_customer ON invoices(customer_id);
CREATE INDEX idx_invoices_status ON invoices(status);

-- 7. TABEL INVOICE DETAIL
-- PENTING: HPP dan harga jual disimpan di sini (immutable)
CREATE TABLE IF NOT EXISTS invoice_details (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  product_code TEXT NOT NULL,
  product_name TEXT NOT NULL,  -- Denormalisasi
  qty INTEGER NOT NULL,
  sell_price DECIMAL(15,2) NOT NULL,     -- Harga jual saat transaksi
  buy_price DECIMAL(15,2) DEFAULT 0,     -- HPP (dari batch) saat transaksi
  tax_percent DECIMAL(5,2) DEFAULT 0,    -- Pajak manual (%)
  tax_nominal DECIMAL(15,2) DEFAULT 0,   -- Pajak nominal
  subtotal DECIMAL(15,2) NOT NULL,       -- qty * sell_price
  total DECIMAL(15,2) NOT NULL,          -- subtotal + tax_nominal
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

CREATE INDEX idx_invoice_details_invoice ON invoice_details(invoice_id);
CREATE INDEX idx_invoice_details_product ON invoice_details(product_id);

-- 8. TABEL PROJECT (untuk service)
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  service_id INTEGER,
  service_name TEXT,
  customer_id INTEGER,
  customer_name TEXT,
  invoice_id INTEGER,
  invoice_number TEXT,
  deadline DATE,
  value DECIMAL(15,2) DEFAULT 0,
  status TEXT DEFAULT 'pending', -- 'pending', 'process', 'done'
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_customer ON projects(customer_id);
CREATE INDEX idx_projects_invoice ON projects(invoice_id);

-- 9. TABEL ACTIVITY LOG
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,      -- 'CREATE', 'UPDATE', 'DELETE'
  module TEXT NOT NULL,      -- 'product', 'invoice', 'customer', dll
  detail TEXT,               -- Deskripsi aktivitas
  user_id INTEGER,           -- (opsional, untuk multi-user)
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_logs_module ON activity_logs(module);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);

-- ============================================
-- VIEWS UNTUK ANALITIK
-- ============================================

-- View: Stok produk real-time
CREATE VIEW IF NOT EXISTS v_product_stock AS
SELECT 
  p.id,
  p.code,
  p.name,
  p.sell_price,
  COALESCE(SUM(sb.remaining), 0) as total_stock,
  COALESCE(
    (SELECT sb2.buy_price 
     FROM stock_batches sb2 
     WHERE sb2.product_id = p.id AND sb2.remaining > 0 
     ORDER BY sb2.batch_date ASC 
     LIMIT 1), 0
  ) as hpp
FROM products p
LEFT JOIN stock_batches sb ON p.id = sb.product_id
WHERE p.is_service = 0
GROUP BY p.id;

-- View: Analitik penjualan
CREATE VIEW IF NOT EXISTS v_sales_analytics AS
SELECT 
  i.invoice_date,
  i.invoice_number,
  i.customer_name,
  id.product_name,
  id.qty,
  id.sell_price,
  id.buy_price,
  id.tax_nominal,
  id.subtotal,
  id.total,
  (id.subtotal - (id.buy_price * id.qty) - id.tax_nominal) as profit
FROM invoices i
JOIN invoice_details id ON i.id = id.invoice_id
WHERE i.status = 'paid';

-- ============================================
-- TRIGGER UNTUK AUTO UPDATE TIMESTAMP
-- ============================================

CREATE TRIGGER IF NOT EXISTS update_products_timestamp 
AFTER UPDATE ON products
BEGIN
  UPDATE products SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_customers_timestamp 
AFTER UPDATE ON customers
BEGIN
  UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_suppliers_timestamp 
AFTER UPDATE ON suppliers
BEGIN
  UPDATE suppliers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_invoices_timestamp 
AFTER UPDATE ON invoices
BEGIN
  UPDATE invoices SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_batches_timestamp 
AFTER UPDATE ON stock_batches
BEGIN
  UPDATE stock_batches SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_projects_timestamp 
AFTER UPDATE ON projects
BEGIN
  UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;