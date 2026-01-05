# 🚀 Deployment Guide - Sistem Bisnis UMKM

Panduan lengkap deploy aplikasi ke Vercel dengan database Turso.

## 📋 Prerequisites

Sebelum mulai, pastikan Anda memiliki:
- ✅ Akun GitHub
- ✅ Akun Vercel (gratis)
- ✅ Akun Turso (gratis)
- ✅ Git terinstall di komputer
- ✅ Node.js 18+ terinstall

---

## 🗄️ STEP 1: Setup Database Turso

### 1.1 Install Turso CLI

**Windows (PowerShell):**
```powershell
irm get.tur.so/install.ps1 | iex
```

**macOS/Linux:**
```bash
curl -sSfL https://get.tur.so/install.sh | bash
```

### 1.2 Login ke Turso
```bash
turso auth login
```
Browser akan terbuka, login dengan GitHub.

### 1.3 Create Database
```bash
# Create database baru
turso db create umkm-system

# Lihat info database
turso db show umkm-system
```

**Output yang penting:**
```
URL: libsql://umkm-system-xxxx.turso.io
```
📝 **Simpan URL ini!**

### 1.4 Create Auth Token
```bash
turso db tokens create umkm-system
```

Output:
```
eyJhbGciOiJFZERTQSIs...
```
📝 **Simpan token ini!**

### 1.5 Initialize Schema
```bash
# Open database shell
turso db shell umkm-system

# Copy-paste isi file db/schema.sql
# Atau:
turso db shell umkm-system < db/schema.sql
```

### 1.6 (Optional) Load Sample Data
```bash
turso db shell umkm-system < db/seed.sql
```

✅ **Database siap!**

---

## 📦 STEP 2: Setup GitHub Repository

### 2.1 Create Repository di GitHub
1. Login ke GitHub
2. Klik **New Repository**
3. Nama: `umkm-system`
4. Visibility: Public/Private (pilih sesuai kebutuhan)
5. ❌ **JANGAN** centang "Initialize with README"
6. Create repository

### 2.2 Push Code ke GitHub
```bash
# Initialize git (jika belum)
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit: Sistem Bisnis UMKM"

# Add remote
git remote add origin https://github.com/USERNAME/umkm-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

✅ **Code sudah di GitHub!**

---

## ☁️ STEP 3: Deploy ke Vercel

### Method A: Via Vercel Dashboard (Recommended)

#### 3.1 Import Project
1. Login ke [vercel.com](https://vercel.com)
2. Klik **Add New** → **Project**
3. Import repository `umkm-system`
4. Klik **Import**

#### 3.2 Configure Project
Vercel akan auto-detect settings:
- **Framework Preset:** Other
- **Root Directory:** `./`
- **Build Command:** (biarkan kosong)
- **Output Directory:** `public`

Klik **Deploy** (jangan tambah environment variables dulu)

⏳ **Wait deployment selesai...**

#### 3.3 Add Environment Variables
Setelah deployment selesai:

1. Go to project dashboard
2. Settings → Environment Variables
3. Add variables:

**Variable 1:**
- Key: `TURSO_DATABASE_URL`
- Value: `libsql://umkm-system-xxxx.turso.io` (dari step 1.3)
- Environment: Production

**Variable 2:**
- Key: `TURSO_AUTH_TOKEN`
- Value: `eyJhbGci...` (dari step 1.4)
- Environment: Production

4. Klik **Save**

#### 3.4 Redeploy
1. Go to **Deployments** tab
2. Klik 3 dots pada latest deployment
3. Pilih **Redeploy**
4. Centang **Use existing Build Cache**
5. Klik **Redeploy**

⏳ **Wait...**

✅ **DONE! Aplikasi live!**

---

### Method B: Via Vercel CLI

#### 3.1 Install Vercel CLI
```bash
npm install -g vercel
```

#### 3.2 Login
```bash
vercel login
```

#### 3.3 Deploy
```bash
# Deploy (akan prompt setup)
vercel

# Jawab pertanyaan:
# Set up and deploy? → Y
# Which scope? → (pilih account Anda)
# Link to existing project? → N
# Project name? → umkm-system
# Directory? → ./
# Override settings? → N
```

#### 3.4 Add Environment Variables
```bash
vercel env add TURSO_DATABASE_URL production
# Paste: libsql://umkm-system-xxxx.turso.io

vercel env add TURSO_AUTH_TOKEN production
# Paste: eyJhbGci...
```

#### 3.5 Deploy Production
```bash
vercel --prod
```

✅ **DONE!**

---

## 🔗 STEP 4: Setup Custom Domain (Optional)

### 4.1 Via Vercel Dashboard
1. Go to project Settings
2. Domains
3. Add domain: `umkm-anda.com`
4. Follow DNS instructions

### 4.2 Vercel DNS (Easiest)
If you buy domain from:
- Vercel Domains: Auto setup
- Namecheap, GoDaddy, etc: Update nameservers

**Vercel Nameservers:**
```
ns1.vercel-dns.com
ns2.vercel-dns.com
```

⏳ Wait DNS propagation (5-60 minutes)

✅ **Custom domain live!**

---

## ✅ STEP 5: Verify Deployment

### 5.1 Check Application
1. Open deployed URL: `https://umkm-system.vercel.app`
2. Dashboard harus load
3. Try create product/customer
4. Check if data persists after refresh

### 5.2 Check Database
```bash
turso db shell umkm-system

# Query data
SELECT COUNT(*) FROM products;
SELECT COUNT(*) FROM customers;
```

### 5.3 Check API
Open browser console (F12):
```javascript
// Network tab → Check API calls
// Should see: /api/data?action=list
```

---

## 🔧 Troubleshooting

### Problem: API Error 500
**Solution:**
```bash
# Check Vercel logs
vercel logs

# Verify environment variables
vercel env ls
```

### Problem: Database Connection Failed
**Solution:**
```bash
# Test Turso connection
turso db shell umkm-system

# Recreate auth token
turso db tokens create umkm-system

# Update di Vercel
vercel env rm TURSO_AUTH_TOKEN production
vercel env add TURSO_AUTH_TOKEN production
# (paste new token)

# Redeploy
vercel --prod
```

### Problem: Changes Not Reflected
**Solution:**
```bash
# Clear build cache
vercel --force

# Or via dashboard: Redeploy without cache
```

---

## 🔄 Update & Maintenance

### Update Code
```bash
# Make changes to code
git add .
git commit -m "Update: description"
git push

# Vercel auto-deploys from GitHub!
```

### Update Database Schema
```bash
# Add new table/column via Turso shell
turso db shell umkm-system

# Or execute SQL file
turso db shell umkm-system < db/migration.sql
```

### Backup Database
```bash
# Dump database
turso db shell umkm-system .dump > backup.sql

# Or specific table
turso db shell umkm-system "SELECT * FROM products" > products_backup.csv
```

---

## 📊 Monitoring

### Vercel Analytics
- Dashboard → Analytics
- See visits, performance, errors

### Database Usage
```bash
turso db show umkm-system
# Check: Rows, Storage, Requests
```

### Logs
```bash
# Real-time logs
vercel logs --follow

# Or via dashboard
```

---

## 💰 Cost Estimation

### Free Tier Limits:
- **Vercel:** 
  - 100GB bandwidth/month
  - 100 deployments/day
  - Unlimited projects

- **Turso:**
  - 9GB storage
  - 1 billion rows
  - 1 database
  - Unlimited reads/writes

✅ **Cukup untuk UMKM skala kecil-menengah!**

### When to Upgrade:
- Lebih dari 1000 transaksi/hari → Vercel Pro ($20/month)
- Butuh multiple databases → Turso Scale ($29/month)

---

## 🎉 Success Checklist

- [ ] Database created di Turso
- [ ] Schema loaded successfully
- [ ] Code pushed to GitHub
- [ ] Project deployed to Vercel
- [ ] Environment variables added
- [ ] Application loads without errors
- [ ] Can create/read/update/delete data
- [ ] Data persists after refresh
- [ ] (Optional) Custom domain configured

**🎊 Selamat! Aplikasi Anda sudah live!**

---

## 📞 Need Help?

- Vercel Docs: https://vercel.com/docs
- Turso Docs: https://docs.turso.tech
- GitHub Issues: https://github.com/username/umkm-system/issues

---

**Built with ❤️ for Indonesian UMKM**