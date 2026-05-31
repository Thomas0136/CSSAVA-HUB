# CASSAVA HUB - SETUP NOTES & QUICK REFERENCE

## 📦 Project Summary

A complete, production-ready cassava ordering website built with:
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Backend**: PHP with MySQL
- **Features**: Order management, admin dashboard, real-time updates, security

## 🚀 Quick Start (5 Minutes)

### 1. Database
```bash
mysql -u root -p < database/cassava.sql
```

### 2. Configure Backend
Edit `backend/config/db.php`:
```php
define('DB_USER', 'root');
define('DB_PASS', 'your_password');
```

### 3. Access URLs
- **Homepage**: `http://localhost/cassava/frontend/`
- **Admin**: `http://localhost/cassava/backend/admin/login.html`
- **Credentials**: admin / admin123

## 📂 Critical Files

| File | Purpose |
|------|---------|
| `backend/config/db.php` | Database connection (MUST CONFIGURE) |
| `database/cassava.sql` | Database schema |
| `frontend/index.html` | Customer homepage |
| `frontend/order.html` | Order form |
| `backend/admin/login.html` | Admin login |
| `backend/admin/dashboard.html` | Admin dashboard |

## 🔑 Key Features

### Customer
- ✅ Browse cassava products
- ✅ Place orders (500 TSH minimum)
- ✅ Real-time quantity calculation
- ✅ Order confirmation
- ✅ Form validation
- ✅ Toast notifications

### Admin
- ✅ View all orders
- ✅ Update order status (Pending → Confirmed → Delivered)
- ✅ Search and filter orders
- ✅ Delete orders
- ✅ View statistics
- ✅ Export orders to CSV

## 🎨 Customization Guide

### Colors
Edit `frontend/css/style.css`:
```css
:root {
    --primary-red: #e74c3c;      /* Main color */
    --primary-yellow: #f39c12;   /* Accent color */
    --primary-black: #1a1a1a;    /* Dark color */
}
```

### Business Details
- **Homepage**: Edit `frontend/index.html` sections
- **Contact Info**: Update footer section
- **Admin Details**: Modify admin panel settings

### Cassava Calculation
In `frontend/js/order.js`:
```javascript
const cassava_quantity = amount / 100;  // 1 kg = 100 TSH
```

### Minimum Order
In `frontend/js/validation.js`:
```javascript
const MIN_ORDER = 500;  // Minimum 500 TSH
```

## 🔐 Security Checklist

Before Production:

- [ ] Change admin password
- [ ] Enable HTTPS/SSL
- [ ] Update database credentials
- [ ] Set `cookie_secure = true` (for HTTPS)
- [ ] Disable error display (show logs instead)
- [ ] Set proper file permissions
- [ ] Enable database backups
- [ ] Configure firewall rules
- [ ] Set up error logging
- [ ] Review SQL queries for injection

## 📊 Database Schema Quick Reference

### admin_users
```
id (INT) | username (VARCHAR) | password (HASHED) | email | timestamps
```

### orders
```
id | customer_name | phone_number | student_id | delivery_location
amount_tsh | cassava_quantity | order_note | order_status | timestamps
```

Status Values: `Pending`, `Confirmed`, `Delivered`

## 🧪 Testing

### Test Order Submission
1. Go to `http://localhost/cassava/frontend/order.html`
2. Fill all fields
3. Amount: 500+ TSH
4. Submit
5. Confirm
6. Success notification appears

### Test Admin Dashboard
1. Go to `http://localhost/cassava/backend/admin/login.html`
2. Username: `admin`
3. Password: `admin123`
4. Dashboard loads with stats
5. Filter/search orders works
6. Update status modal opens

### API Endpoint Tests
```bash
# Submit order
curl -X POST http://localhost/cassava/backend/api/submit_order.php \
  -H "Content-Type: application/json" \
  -d '{"customer_name":"Test","phone_number":"+255654321098","student_id":"STU001","delivery_location":"Test","amount_tsh":"1000","order_note":""}'

# Login
curl -X POST http://localhost/cassava/backend/api/auth.php?action=login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Get orders
curl http://localhost/cassava/backend/api/admin_api.php?action=get_stats
```

## 🛠️ Common Customizations

### Change Company Name
1. Edit all HTML files, search "Cassava Hub"
2. Replace with your company name
3. Update logo/branding in CSS

### Change Minimum Order
1. File: `frontend/js/validation.js`
2. Search: `amountNum < 500`
3. Change 500 to your minimum

### Change Phone Validation
1. File: `frontend/js/validation.js`
2. Update `validatePhoneNumber()` function

### Add New Admin User
```sql
INSERT INTO admin_users (username, password, email) VALUES 
('newadmin', '$2y$10$HASHED_PASSWORD', 'email@example.com');
```

## 📈 Performance Tips

### Database
- Index frequently searched fields
- Archive old orders to separate table
- Use pagination for large result sets

### Frontend
- Minify CSS and JavaScript
- Compress images
- Use CDN for libraries
- Enable browser caching

### Backend
- Use prepared statements
- Cache database queries
- Implement rate limiting
- Use connection pooling

## 🐛 Troubleshooting

### "Database Connection Failed"
```bash
# Check MySQL is running
mysql -u root -p

# Verify credentials in backend/config/db.php
# Check database exists
SHOW DATABASES;
```

### "Orders Not Submitting"
- Check browser console (F12)
- Verify API endpoint is accessible
- Check PHP error logs
- Test API directly with curl

### "Admin Dashboard Not Loading"
- Clear browser cache
- Check session is active
- Verify all JavaScript files exist
- Check browser console

### "CSS/JS Not Loading"
- Verify file paths in HTML
- Check file permissions
- Enable mod_rewrite if using .htaccess

## 📝 Maintenance Tasks

### Daily
- Monitor orders
- Respond to customer messages
- Check system logs

### Weekly
- Backup database
- Review admin activity
- Check error logs

### Monthly
- Update software/libraries
- Review security logs
- Analyze statistics
- Archive old orders

## 🚢 Deployment

### Local Development
- Use XAMPP/WAMP/MAMP
- Update `db.php` with local credentials
- Test all features

### Staging
- Mirror production setup
- Test with real data volume
- Performance test

### Production
- Use managed database (AWS RDS, etc.)
- Enable HTTPS
- Configure CDN
- Set up monitoring
- Enable backups
- Configure firewall

## 📞 Support Resources

- **PHP Manual**: https://www.php.net/manual/
- **MySQL Docs**: https://dev.mysql.com/doc/
- **Bootstrap Docs**: https://getbootstrap.com/
- **JavaScript MDN**: https://developer.mozilla.org/
- **OWASP Security**: https://owasp.org/

## 💡 Pro Tips

1. **Always backup database before updates**
2. **Test changes in staging before production**
3. **Keep PHP and MySQL updated**
4. **Monitor error logs regularly**
5. **Use HTTPS in production**
6. **Hash passwords with bcrypt**
7. **Validate input on client AND server**
8. **Use prepared statements**
9. **Keep database credentials secure**
10. **Regular security audits**

## 📋 File Checklist

After installation, verify these files exist:

```
✅ frontend/
  ✅ index.html
  ✅ order.html
  ✅ css/style.css
  ✅ css/animations.css
  ✅ js/main.js
  ✅ js/validation.js
  ✅ js/order.js
  ✅ assets/images/

✅ backend/
  ✅ config/db.php (CONFIGURED)
  ✅ config/session.php
  ✅ api/submit_order.php
  ✅ api/get_orders.php
  ✅ api/auth.php
  ✅ api/admin_api.php
  ✅ admin/login.html
  ✅ admin/dashboard.html
  ✅ admin/css/admin.css
  ✅ admin/js/admin-auth.js
  ✅ admin/js/admin-dashboard.js

✅ database/
  ✅ cassava.sql (IMPORTED)

✅ Root files
  ✅ README.md
  ✅ INSTALLATION.md
  ✅ .htaccess
  ✅ SETUP_NOTES.md
```

## 🎯 Next Steps

1. **Immediate**
   - [ ] Import database
   - [ ] Configure backend
   - [ ] Test all pages
   - [ ] Test admin login

2. **Short Term** 
   - [ ] Customize homepage
   - [ ] Add company details
   - [ ] Change admin password
   - [ ] Test all forms

3. **Medium Term**
   - [ ] Add more admin users
   - [ ] Set up email notifications
   - [ ] Configure analytics
   - [ ] Performance optimization

4. **Long Term**
   - [ ] Scale database
   - [ ] Mobile app
   - [ ] Payment gateway
   - [ ] Customer tracking

---

## Quick Links

- 🏠 **Home**: `frontend/index.html`
- 📋 **Order**: `frontend/order.html`
- 🔐 **Admin Login**: `backend/admin/login.html`
- 📚 **README**: `README.md`
- 📖 **Installation**: `INSTALLATION.md`
- 🔧 **Database**: `database/cassava.sql`

---

**System Status**: ✅ Ready to Deploy

**Last Updated**: 2024
**Version**: 1.0.0

For questions, refer to README.md and INSTALLATION.md
