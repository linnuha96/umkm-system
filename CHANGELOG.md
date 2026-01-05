# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned Features
- Export data to Excel/PDF
- Print invoice & nota
- Multi-user authentication
- Email notifications
- WhatsApp integration
- Backup & restore functionality

---

## [1.0.0] - 2025-01-04

### Initial Release 🎉

#### Added
- **Dashboard Overview**
  - Real-time sales analytics
  - Revenue & profit graphs
  - Activity log system
  - Summary cards (Omzet, Laba, HPP)

- **Product Management**
  - Product CRUD operations
  - Service CRUD operations
  - Product code system (immutable)
  - Stock tracking per product

- **Inventory System**
  - Batch stock management (FIFO)
  - Stock history logging
  - Auto stock reduction on sales
  - HPP calculation from batches
  - Supplier tracking per batch

- **Customer & Supplier**
  - Customer database with contact info
  - Supplier database with contact info
  - Transaction history per customer

- **Invoice System**
  - Invoice creation with auto-numbering (INV-YYMMDD001)
  - Discount support
  - Down payment (DP) tracking
  - Multi-item invoices
  - Status management (unpaid, dp, paid, cancel, failed)
  - Invoice detail with snapshot pricing

- **Bukti Pembayaran (Payment Receipt)**
  - Quick transaction entry
  - Split payment support (Cash, Transfer, QRIS, E-Wallet)
  - Auto calculate payment status
  - Can be linked to invoice or standalone
  - Real-time payment balance calculation

- **Project Management**
  - Service order tracking
  - Status workflow (pending → process → done)
  - Deadline management
  - Invoice integration
  - Completion blocking for invoice payment

- **Sales Recap**
  - Detailed sales reporting
  - Period filters (daily, weekly, monthly, custom)
  - Search filters (customer, invoice, item)
  - Real-time total calculation
  - Transaction-level detail view

- **Analytics & Reports**
  - Total revenue calculation
  - Total COGS (HPP) calculation
  - Profit analysis
  - Profit margin percentage
  - Monthly revenue graphs
  - Period-based recapitulation

- **Technical Features**
  - SQLite/Turso database
  - Serverless API (Vercel Functions)
  - Data SDK for API communication
  - UI Helper SDK
  - Responsive design
  - Mobile-friendly interface
  - Real-time data updates
  - Activity logging
  - Data validation

#### Database Schema
- `products` - Product & service master
- `stock_batches` - Stock batch tracking
- `stock_history` - Stock movement log
- `customers` - Customer database
- `suppliers` - Supplier database
- `invoices` - Invoice header
- `invoice_details` - Invoice line items
- `projects` - Service orders
- `activity_logs` - System activity log

#### Views
- `v_product_stock` - Real-time stock view
- `v_sales_analytics` - Sales analysis view

#### API Endpoints
- `GET /api/data?action=list` - Fetch all data
- `POST /api/data?action=create` - Create record
- `PUT /api/data?action=update` - Update record
- `DELETE /api/data?action=delete` - Delete record

### Technical Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js (Serverless Functions)
- **Database:** SQLite / Turso (libSQL)
- **Deployment:** Vercel
- **Version Control:** Git / GitHub

### Documentation
- Complete README with setup instructions
- Deployment guide for Vercel & Turso
- Contributing guidelines
- Database schema documentation
- API documentation
- Sample data for testing

---

## Version Format

```
MAJOR.MINOR.PATCH

MAJOR: Breaking changes
MINOR: New features (backward compatible)
PATCH: Bug fixes
```

## Types of Changes

- `Added` - New features
- `Changed` - Changes in existing functionality
- `Deprecated` - Soon-to-be removed features
- `Removed` - Removed features
- `Fixed` - Bug fixes
- `Security` - Vulnerability fixes

---

[Unreleased]: https://github.com/username/umkm-system/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/username/umkm-system/releases/tag/v1.0.0