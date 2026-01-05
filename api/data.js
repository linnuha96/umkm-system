// api/data.js - Main CRUD API
import { query, insert, execute } from './db.js';

// Helper untuk CORS
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default async function handler(req, res) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).json({});
  }

  try {
    const { method } = req;
    const { action } = req.query;

    // GET - Fetch all data
    if (method === 'GET' && action === 'list') {
      const result = await getAllData();
      return res.status(200).json(result);
    }

    // POST - Create new record
    if (method === 'POST' && action === 'create') {
      const result = await createRecord(req.body);
      return res.status(201).json(result);
    }

    // PUT - Update record
    if (method === 'PUT' && action === 'update') {
      const result = await updateRecord(req.body);
      return res.status(200).json(result);
    }

    // DELETE - Delete record
    if (method === 'DELETE' && action === 'delete') {
      const result = await deleteRecord(req.body);
      return res.status(200).json(result);
    }

    return res.status(400).json({ error: 'Invalid action' });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: error.message });
  }
}

// ==========================================
// FETCH ALL DATA
// ==========================================
async function getAllData() {
  const tables = [
    'products',
    'stock_batches',
    'customers',
    'suppliers',
    'invoices',
    'invoice_details',
    'projects',
    'activity_logs'
  ];

  const data = {};

  for (const table of tables) {
    const result = await query(`SELECT * FROM ${table} ORDER BY created_at DESC`);
    if (result.success) {
      data[table] = result.data.map(row => ({
        __backendId: row.id.toString(),
        ...row,
        type: table.replace('_', '').slice(0, -1) // products -> product
      }));
    }
  }

  return { success: true, data: Object.values(data).flat() };
}

// ==========================================
// CREATE RECORD
// ==========================================
async function createRecord(record) {
  const { type } = record;

  switch (type) {
    case 'product':
      return await createProduct(record);
    case 'batch':
      return await createBatch(record);
    case 'customer':
      return await createCustomer(record);
    case 'supplier':
      return await createSupplier(record);
    case 'invoice':
      return await createInvoice(record);
    case 'invoice_detail':
      return await createInvoiceDetail(record);
    case 'project':
      return await createProject(record);
    case 'activity':
      return await createActivityLog(record);
    default:
      return { success: false, error: 'Unknown type' };
  }
}

// ==========================================
// UPDATE RECORD
// ==========================================
async function updateRecord(record) {
  const { type, __backendId } = record;

  switch (type) {
    case 'product':
      return await updateProduct(__backendId, record);
    case 'batch':
      return await updateBatch(__backendId, record);
    case 'customer':
      return await updateCustomer(__backendId, record);
    case 'supplier':
      return await updateSupplier(__backendId, record);
    case 'invoice':
      return await updateInvoice(__backendId, record);
    case 'project':
      return await updateProject(__backendId, record);
    default:
      return { success: false, error: 'Unknown type' };
  }
}

// ==========================================
// DELETE RECORD
// ==========================================
async function deleteRecord(record) {
  const { type, __backendId } = record;

  const tableMap = {
    product: 'products',
    batch: 'stock_batches',
    customer: 'customers',
    supplier: 'suppliers',
    invoice: 'invoices',
    project: 'projects',
  };

  const table = tableMap[type];
  if (!table) return { success: false, error: 'Unknown type' };

  return await execute(`DELETE FROM ${table} WHERE id = ?`, [__backendId]);
}

// ==========================================
// INDIVIDUAL CREATE FUNCTIONS
// ==========================================

async function createProduct(data) {
  const sql = `
    INSERT INTO products (code, name, description, is_service, sell_price)
    VALUES (?, ?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.code,
    data.name,
    data.description || '',
    data.is_service ? 1 : 0,
    data.sell_price || 0
  ]);
}

async function createBatch(data) {
  const sql = `
    INSERT INTO stock_batches 
    (product_id, supplier_id, batch_date, buy_price, sell_price, qty, remaining)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.batch_product_id,
    data.batch_supplier_id || null,
    data.batch_date,
    data.batch_buy_price || 0,
    data.batch_sell_price || 0,
    data.batch_qty || 0,
    data.batch_remaining || data.batch_qty || 0
  ]);
}

async function createCustomer(data) {
  const sql = `
    INSERT INTO customers (name, phone, email, address)
    VALUES (?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.name,
    data.phone || '',
    data.email || '',
    data.address || ''
  ]);
}

async function createSupplier(data) {
  const sql = `
    INSERT INTO suppliers (name, phone, email, address)
    VALUES (?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.name,
    data.phone || '',
    data.email || '',
    data.address || ''
  ]);
}

async function createInvoice(data) {
  const sql = `
    INSERT INTO invoices 
    (invoice_number, invoice_type, invoice_date, customer_id, customer_name,
     subtotal, discount_nominal, grand_total, dp_amount, status, 
     from_invoice_id, payment_methods, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.invoice_number,
    data.invoice_type || 'invoice',
    data.invoice_date,
    data.invoice_customer_id || null,
    data.invoice_customer_name || '',
    data.invoice_subtotal || 0,
    data.invoice_discount_nominal || 0,
    data.invoice_grand_total || 0,
    data.invoice_dp_amount || 0,
    data.invoice_status || 'unpaid',
    data.invoice_from_invoice_id || null,
    data.invoice_payment_methods || null,
    data.notes || ''
  ]);
}

async function createInvoiceDetail(data) {
  const sql = `
    INSERT INTO invoice_details 
    (invoice_id, product_id, product_code, product_name, qty,
     sell_price, buy_price, tax_percent, tax_nominal, subtotal, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.detail_invoice_id,
    data.detail_product_id,
    data.detail_product_code,
    data.detail_product_name,
    data.detail_qty,
    data.detail_sell_price,
    data.detail_buy_price || 0,
    data.detail_tax_percent || 0,
    data.detail_tax_nominal || 0,
    data.detail_subtotal,
    data.detail_total || data.detail_subtotal
  ]);
}

async function createProject(data) {
  const sql = `
    INSERT INTO projects 
    (title, service_id, service_name, customer_id, customer_name,
     invoice_id, invoice_number, deadline, value, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  return await insert(sql, [
    data.project_title,
    data.project_service_id || null,
    data.project_service_name || '',
    data.project_customer_id || null,
    data.project_customer_name || '',
    data.project_invoice_id || null,
    data.project_invoice_number || '',
    data.project_deadline || null,
    data.project_value || 0,
    data.project_status || 'pending',
    data.project_notes || ''
  ]);
}

async function createActivityLog(data) {
  const sql = `
    INSERT INTO activity_logs (action, module, detail)
    VALUES (?, ?, ?)
  `;
  return await insert(sql, [
    data.activity_action,
    data.activity_module,
    data.activity_detail
  ]);
}

// ==========================================
// INDIVIDUAL UPDATE FUNCTIONS
// ==========================================

async function updateProduct(id, data) {
  const sql = `
    UPDATE products 
    SET name = ?, description = ?, sell_price = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.name,
    data.description || '',
    data.sell_price || 0,
    id
  ]);
}

async function updateBatch(id, data) {
  const sql = `
    UPDATE stock_batches 
    SET batch_date = ?, supplier_id = ?, buy_price = ?, 
        sell_price = ?, qty = ?, remaining = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.batch_date,
    data.batch_supplier_id || null,
    data.batch_buy_price || 0,
    data.batch_sell_price || 0,
    data.batch_qty || 0,
    data.batch_remaining || 0,
    id
  ]);
}

async function updateCustomer(id, data) {
  const sql = `
    UPDATE customers 
    SET name = ?, phone = ?, email = ?, address = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.name,
    data.phone || '',
    data.email || '',
    data.address || '',
    id
  ]);
}

async function updateSupplier(id, data) {
  const sql = `
    UPDATE suppliers 
    SET name = ?, phone = ?, email = ?, address = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.name,
    data.phone || '',
    data.email || '',
    data.address || '',
    id
  ]);
}

async function updateInvoice(id, data) {
  const sql = `
    UPDATE invoices 
    SET status = ?, dp_amount = ?, notes = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.invoice_status,
    data.invoice_dp_amount || 0,
    data.notes || '',
    id
  ]);
}

async function updateProject(id, data) {
  const sql = `
    UPDATE projects 
    SET title = ?, deadline = ?, value = ?, status = ?, notes = ?
    WHERE id = ?
  `;
  return await execute(sql, [
    data.project_title,
    data.project_deadline || null,
    data.project_value || 0,
    data.project_status,
    data.project_notes || '',
    id
  ]);
}