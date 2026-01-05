# 🤝 Contributing to Sistem Bisnis UMKM

Terima kasih telah tertarik berkontribusi! Setiap kontribusi sangat berarti.

## 🌟 Cara Berkontribusi

### 1. Fork & Clone
```bash
# Fork repository via GitHub UI
# Lalu clone
git clone https://github.com/YOUR_USERNAME/umkm-system.git
cd umkm-system
```

### 2. Setup Development Environment
```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Setup local database
sqlite3 local.db < db/schema.sql
sqlite3 local.db < db/seed.sql

# Run development server
npm run dev
```

### 3. Create Branch
```bash
# Format: feature/nama-fitur atau fix/nama-bug
git checkout -b feature/tambah-export-excel
```

### 4. Make Changes
- Ikuti coding style yang ada
- Tulis komentar untuk kode yang complex
- Test perubahan Anda secara menyeluruh

### 5. Commit Changes
```bash
git add .
git commit -m "feat: tambah fitur export Excel"
```

**Commit Message Format:**
- `feat:` - Fitur baru
- `fix:` - Bug fix
- `docs:` - Update dokumentasi
- `style:` - Format code (tanpa logic change)
- `refactor:` - Refactor code
- `test:` - Tambah/update tests
- `chore:` - Maintenance tasks

### 6. Push & Create PR
```bash
git push origin feature/tambah-export-excel
```

Lalu buat Pull Request via GitHub UI.

## 📝 Pull Request Guidelines

### PR Title Format
```
[Type] Brief description
```

Contoh:
- `[Feature] Tambah export data ke Excel`
- `[Fix] Perbaiki kalkulasi HPP`
- `[Docs] Update deployment guide`

### PR Description Template
```markdown
## Deskripsi
Jelaskan perubahan yang dilakukan

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Jelaskan cara test perubahan ini

## Screenshots (jika ada)
Attach screenshots

## Checklist
- [ ] Code follows project style
- [ ] Self-reviewed code
- [ ] Commented complex code
- [ ] Documentation updated
- [ ] No breaking changes
```

## 🎨 Coding Standards

### JavaScript
- Use ES6+ features
- Use `const` over `let`, avoid `var`
- Arrow functions untuk callbacks
- Template literals untuk strings
- Async/await over promises chains

```javascript
// ✅ Good
const fetchData = async () => {
  const result = await api.getData();
  return result;
};

// ❌ Bad
var fetchData = function() {
  return api.getData().then(function(result) {
    return result;
  });
};
```

### SQL
- Uppercase keywords
- Lowercase table/column names
- Use meaningful names
- Add comments for complex queries

```sql
-- ✅ Good
SELECT 
  p.name,
  SUM(id.qty) as total_qty
FROM products p
JOIN invoice_details id ON p.id = id.product_id
WHERE p.is_service = 0
GROUP BY p.id;

-- ❌ Bad
select p.name, sum(id.qty) from products p join invoice_details id on p.id=id.product_id where p.is_service=0 group by p.id;
```

### HTML/CSS
- Use semantic HTML5 tags
- Consistent indentation (2 spaces)
- Mobile-first approach
- Accessibility (ARIA labels, alt text)

```html
<!-- ✅ Good -->
<article class="card">
  <h2 class="card-title">Product Name</h2>
  <p class="card-description">Description here</p>
</article>

<!-- ❌ Bad -->
<div class="card">
  <div class="title">Product Name</div>
  <div>Description here</div>
</div>
```

## 🐛 Reporting Bugs

### Bug Report Template
```markdown
**Describe the bug**
Clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What should happen

**Screenshots**
If applicable

**Environment**
- Browser: [e.g. Chrome 120]
- OS: [e.g. Windows 11]
- Device: [e.g. Desktop, Mobile]

**Additional context**
Any other information
```

## 💡 Suggesting Features

### Feature Request Template
```markdown
**Is your feature request related to a problem?**
Describe the problem

**Describe the solution**
How should it work?

**Alternatives considered**
Other solutions you've considered

**Additional context**
Mockups, examples, etc.
```

## 📦 Development Workflow

### Testing Checklist
Before submitting PR, test:
- [ ] Create operations (all entities)
- [ ] Read/List operations
- [ ] Update operations
- [ ] Delete operations
- [ ] Invoice creation & stok reduction
- [ ] Project status updates
- [ ] Rekap penjualan filters
- [ ] Analytics calculations
- [ ] Responsive design (mobile/tablet)
- [ ] Cross-browser (Chrome, Firefox, Safari)

### Database Changes
If you modify database schema:
1. Create migration SQL file: `db/migrations/YYYYMMDD_description.sql`
2. Update `schema.sql`
3. Document changes in PR
4. Test on clean database

### API Changes
If you modify API:
1. Update API documentation
2. Maintain backward compatibility
3. Add version if breaking change
4. Update SDK if needed

## 🎯 Priority Areas

Kami sangat welcome kontribusi di area:
- ⭐ **High Priority:**
  - Export data (Excel, PDF)
  - Multi-user & authentication
  - Print invoice/nota
  - Backup & restore
  
- 🌟 **Medium Priority:**
  - Email notifications
  - WhatsApp integration
  - Advanced analytics
  - Mobile app (React Native)

- ✨ **Nice to Have:**
  - Dark mode
  - Multi-language
  - Themes customization
  - API rate limiting

## ❓ Questions?

- Open GitHub Discussion
- Email: your-email@example.com
- Join Discord: [link]

## 📜 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

**Terima kasih sudah berkontribusi! 🙏**