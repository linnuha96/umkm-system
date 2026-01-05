# 🏪 Sistem Bisnis UMKM

Sistem manajemen bisnis lengkap untuk usaha kecil-menengah (UMKM) dengan fitur inventory, penjualan, invoicing, dan analitik.

## ✨ Fitur Utama

### 📊 Dashboard & Overview
- Real-time analytics penjualan
- Grafik omzet & laba
- Activity log lengkap
- Summary card informatif

### 📦 Manajemen Gudang
- **Produk**: Barang fisik dengan sistem stok
- **Service**: Jasa tanpa inventory
- **Batch Stok**: Sistem FIFO untuk HPP akurat
- Tracking supplier per batch

### 👥 Manajemen Relasi
- Customer database
- Supplier database
- Riwayat transaksi per customer

### 💰 Transaksi
- **Invoice**: Transaksi resmi dengan diskon
- **Bukti Pembayaran**: Transaksi cepat dengan split payment
- Multiple payment methods (Cash, Transfer, QRIS, E-Wallet)
- Auto generate nomor invoice (format: INV-YYMMDD001)

### 🎯 Project Management
- Track pesanan service
- Status: Pending → Process → Done
- Link ke invoice terkait
- Deadline tracking

### 📈 Laporan & Analitik
- Rekap penjualan (daily/weekly/monthly/custom)
- Filter by customer, item, invoice number
- Total omzet, HPP, dan laba
- Margin profit percentage
- Export-ready data

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm atau yarn
- Akun Vercel (untuk deployment)
- Akun Turso (untuk database production)

### 1. Clone Repository
```bash
git clone https://github.com/username/umkm-system.git
cd umkm-system
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Database

#### Development (Local SQLite)
```bash
# Copy environment variables
cp .env.example .env

# Initialize database
sqlite3 local.db < db/schema.sql
```

#### Production (Turso)
```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Login ke Turso
turso auth login

# Create database
turso db create umkm-system

# Get connection string
turso db show umkm-system

# Create auth token
turso db tokens create umkm-system

# Update .env dengan URL dan Token
```

### 4. Run Development Server
```bash
npm run dev
```

Buka browser: `http://localhost:3000`

### 5. Deploy ke Vercel

#### Via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

#### Via GitHub Integration
1. Push ke GitHub
2. Import project di Vercel
3. Tambahkan environment variables:
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
4. Deploy otomatis

## 📁 Struktur Project

```
umkm-system/
├── api/                    # Serverless API functions
│   ├── data.js            # Main CRUD operations
│   ├── analytics.js       # Analytics endpoints
│   └── db.js              # Database connection
├── public/                 # Static frontend files
│   ├── index.html         # Main HTML file
│   ├── _sdk/
│   │   ├── data_sdk.js    # Data layer SDK
│   │   └── element_sdk.js # UI helper SDK
│   └── assets/            # Images, icons, etc
├── db/                     # Database files
│   ├── schema.sql         # Table structure
│   └── seed.sql           # Sample data (optional)
├── .env.example           # Environment template
├── .gitignore             # Git ignore rules
├── package.json           # Node dependencies
├── vercel.json            # Vercel config
└── README.md              # This file
```

## 🗄️ Database Schema

### Core Tables
- `products` - Produk & service
- `stock_batches` - Batch stok (FIFO)
- `stock_history` - Log perubahan stok
- `customers` - Data pelanggan
- `suppliers` - Data pemasok
- `invoices` - Header transaksi
- `invoice_details` - Detail item transaksi
- `projects` - Pesanan service
- `activity_logs` - Log aktivitas sistem

### Key Principles
- ✅ **Kode produk immutable** (tidak berubah)
- ✅ **HPP per batch** (bukan per produk)
- ✅ **FIFO stok** (batch tertua keluar duluan)
- ✅ **Snapshot harga** di invoice_details (data historis tidak berubah)
- ✅ **Pajak manual** per item (tidak otomatis)

## 🔧 Konfigurasi

### Environment Variables

```bash
# Database
TURSO_DATABASE_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your_token_here

# Optional
NODE_ENV=production
```

### Vercel Secrets
```bash
vercel env add TURSO_DATABASE_URL production
vercel env add TURSO_AUTH_TOKEN production
```

## 📝 API Endpoints

### Data Operations
```
GET    /api/data?action=list          # Fetch all data
POST   /api/data?action=create        # Create record
PUT    /api/data?action=update        # Update record
DELETE /api/data?action=delete        # Delete record
```

### Data Types
- `product` - Produk/Service
- `batch` - Stok batch
- `customer` - Customer
- `supplier` - Supplier
- `invoice` - Invoice/Nota
- `invoice_detail` - Detail invoice
- `project` - Project service
- `activity` - Activity log

## 💡 Cara Penggunaan

### 1. Menambah Produk Baru
1. Buka menu **Produk**
2. Klik **Tambah Produk**
3. Isi kode, nama, harga jual
4. (Opsional) Isi stok awal & supplier
5. Simpan

### 2. Membuat Invoice
1. Buka menu **Invoice**
2. Klik **Buat Invoice**
3. Pilih customer (atau input baru)
4. Tambahkan item (produk/service)
5. Set diskon & DP (jika ada)
6. Simpan
7. ✅ Stok otomatis berkurang (FIFO)

### 3. Bukti Pembayaran Cepat
1. Buka menu **Bukti Pembayaran**
2. Klik **Buat Bukti Pembayaran**
3. Pilih apakah dari invoice atau manual
4. Pilih metode pembayaran (bisa lebih dari 1)
5. Input nominal per metode
6. Sistem otomatis hitung status (LUNAS/kurang)

### 4. Mengelola Project
1. Buka menu **Projects**
2. Klik **Tambah Project**
3. Isi detail project & pilih service
4. Link ke invoice (opsional)
5. Update status: Pending → Process → Done
6. ℹ️ Invoice hanya bisa LUNAS jika semua project selesai

### 5. Rekap Penjualan
1. Buka menu **Rekap Penjualan**
2. Pilih periode: Daily/Weekly/Monthly/Custom
3. Gunakan filter untuk cari data spesifik
4. View total penjualan real-time

## 🔐 Security Considerations

- ✅ Input validation di frontend & backend
- ✅ SQL injection prevention (parameterized queries)
- ✅ CORS configuration
- ✅ Environment variables untuk sensitive data
- ⚠️ Untuk production: tambahkan authentication

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Pastikan URL & token Turso benar
turso db show umkm-system

# Test connection
turso db shell umkm-system
```

### API Not Working
```bash
# Check logs di Vercel dashboard
vercel logs

# Test locally
npm run dev
```

### Data Tidak Muncul
1. Buka Browser Console (F12)
2. Check Network tab untuk API errors
3. Pastikan database sudah di-initialize

## 📦 Update & Maintenance

```bash
# Pull latest changes
git pull origin main

# Update dependencies
npm update

# Re-deploy
vercel --prod
```

## 🤝 Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

MIT License - bebas digunakan untuk personal & komersial

## 📞 Support

Jika ada pertanyaan atau issue:
1. Buka GitHub Issues
2. Email: your-email@example.com
3. Dokumentasi lengkap: [Wiki](https://github.com/username/umkm-system/wiki)

---

**Built with ❤️ for Indonesian UMKM**