-- ============================================
-- SAMPLE DATA FOR TESTING
-- ============================================

-- Sample Products
INSERT INTO products (code, name, description, is_service, sell_price) VALUES
('PRD001', 'Laptop Asus ROG', 'Gaming laptop', 0, 15000000),
('PRD002', 'Mouse Logitech', 'Wireless mouse', 0, 350000),
('PRD003', 'Keyboard Mechanical', 'RGB keyboard', 0, 750000),
('SVC001', 'Service Laptop', 'Perbaikan & maintenance laptop', 1, 250000),
('SVC002', 'Install Software', 'Install OS & software', 1, 150000);

-- Sample Customers
INSERT INTO customers (name, phone, email, address) VALUES
('Budi Santoso', '08123456789', 'budi@email.com', 'Jl. Merdeka No. 123, Jakarta'),
('Siti Nurhaliza', '08198765432', 'siti@email.com', 'Jl. Sudirman No. 45, Bandung'),
('Ahmad Wijaya', '08156781234', 'ahmad@email.com', 'Jl. Gatot Subroto No. 78, Surabaya');

-- Sample Suppliers
INSERT INTO suppliers (name, phone, email, address) VALUES
('PT Maju Jaya', '02112345678', 'info@majujaya.com', 'Jl. Industri No. 100, Jakarta'),
('CV Berkah Elektronik', '02298765432', 'berkah@email.com', 'Jl. Raya Bandung No. 50, Bandung');

-- Sample Stock Batches
INSERT INTO stock_batches (product_id, supplier_id, batch_date, buy_price, sell_price, qty, remaining) VALUES
(1, 1, '2025-01-01', 13000000, 15000000, 5, 5),
(2, 2, '2025-01-01', 280000, 350000, 20, 20),
(3, 2, '2025-01-02', 600000, 750000, 10, 10);

-- Sample Invoice
INSERT INTO invoices (invoice_number, invoice_type, invoice_date, customer_id, customer_name, subtotal, discount_nominal, grand_total, status) VALUES
('INV-250101001', 'invoice', '2025-01-01', 1, 'Budi Santoso', 15350000, 350000, 15000000, 'paid');

-- Sample Invoice Details
INSERT INTO invoice_details (invoice_id, product_id, product_code, product_name, qty, sell_price, buy_price, subtotal, total) VALUES
(1, 1, 'PRD001', 'Laptop Asus ROG', 1, 15000000, 13000000, 15000000, 15000000),
(1, 2, 'PRD002', 'Mouse Logitech', 1, 350000, 280000, 350000, 350000);

-- Sample Projects
INSERT INTO projects (title, service_id, service_name, customer_id, customer_name, deadline, value, status) VALUES
('Service Laptop Budi', 4, 'Service Laptop', 1, 'Budi Santoso', '2025-01-10', 250000, 'pending');

-- Sample Activity Logs
INSERT INTO activity_logs (action, module, detail) VALUES
('CREATE', 'product', 'Produk baru: Laptop Asus ROG'),
('CREATE', 'invoice', 'Invoice baru: INV-250101001'),
('CREATE', 'project', 'Project baru: Service Laptop Budi');