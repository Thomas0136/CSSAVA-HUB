# CASSAVA HUB - INSTALLATION GUIDE

## Quick Start Guide

This is a step-by-step guide to get your Cassava Hub ordering system up and running.

## System Requirements

- **Server**: PHP 7.4 or higher
- **Database**: MySQL 5.7 or higher
- **Web Server**: Apache or Nginx
- **Disk Space**: ~50MB
- **Browser**: Modern browser (Chrome, Firefox, Safari, Edge)

## Installation Steps

### Step 1: Download & Extract Files

1. Extract all cassava files to your web server directory:
   - On Windows XAMPP: `C:\xampp\htdocs\cassava\`
   - On Linux/Mac: `/var/www/html/cassava/`
   - On cPanel: `public_html/cassava/`

2. Verify the folder structure is complete

### Step 2: Create Database

#### Option A: Using phpMyAdmin (Recommended)

1. Open phpMyAdmin: `http://localhost/phpmyadmin/`
2. Click "New" to create a new database
3. Name: `cassava_db`
4. Click "Create"
5. Select the new database
6. Click "Import"
7. Choose file: `database/cassava.sql`
8. Click "Go" or "Import"

#### Option B: Using Command Line

```bash
# Connect to MySQL
mysql -u root -p

# Create database
CREATE DATABASE cassava_db;
USE cassava_db;

# Import SQL file
source /path/to/database/cassava.sql;

# Verify tables created
SHOW TABLES;
```

### Step 3: Update Database Configuration

1. Open `backend/config/db.php`
2. Update these values:

```php
define('DB_HOST', 'localhost');    // Usually localhost
define('DB_USER', 'root');         // Your MySQL username
define('DB_PASS', '');             // Your MySQL password
define('DB_NAME', 'cassava_db');   // Database name
```

3. Save the file

### Step 4: Verify Installation

1. Open your browser
2. Go to: `http://localhost/cassava/frontend/`
3. You should see the Cassava Hub homepage

### Step 5: Test Admin Login

1. Click "Admin Access" in footer (or direct: `http://localhost/cassava/backend/admin/login.html`)
2. Login with:
   - **Username**: admin
   - **Password**: admin123
3. You should see the dashboard with statistics

## Troubleshooting

### Issue: Database Connection Failed

**Solution:**
1. Check if MySQL is running
2. Verify credentials in `backend/config/db.php`
3. Test connection:
```php
<?php
include 'backend/config/db.php';
echo "Connected successfully!";
?>
```

### Issue: Admin Can't Login

**Solution:**
1. Clear browser cache
2. Check if `admin_users` table has data
3. Try resetting password:
```sql
USE cassava_db;
UPDATE admin_users SET password = '$2y$10$O2YtHPnfKGPUeYtBPNbWBOKV8WKn6n9ND4yNxlpH3yX8nxQm.yVeO' WHERE username = 'admin';
-- Password will be: admin123
```

### Issue: CSS/JavaScript Not Loading

**Solution:**
1. Check file paths in HTML
2. Verify files exist in:
   - `frontend/css/style.css`
   - `frontend/css/animations.css`
   - `frontend/js/main.js`
   - `frontend/js/validation.js`
   - `frontend/js/order.js`
   - `backend/admin/css/admin.css`
   - `backend/admin/js/admin-auth.js`
   - `backend/admin/js/admin-dashboard.js`

### Issue: Orders Not Submitting

**Solution:**
1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Check for JavaScript errors
4. Check Network tab to see API response
5. Check PHP error logs

### Issue: Admin Dashboard Not Loading

**Solution:**
1. Verify session is active (check browser cookies)
2. Check JavaScript console for errors
3. Verify API endpoint is accessible: `backend/api/admin_api.php`
4. Check PHP permissions on admin directory

## Configuration

### Email (Optional)

To send order confirmation emails, add to `backend/config/db.php`:

```php
define('SEND_EMAIL', true);
define('ADMIN_EMAIL', 'admin@cassavahub.com');
define('MAIL_FROM', 'noreply@cassavahub.com');
```

### Cassava Quantity Calculation

Currently: 1 kg = 100 TSH (configurable in `frontend/js/order.js`)

To change:
```javascript
// In frontend/js/order.js, line for quantity calculation
const cassava_quantity = round($amount / 100, 2); // Change 100 to your rate
```

### Order Status Colors

Edit in `frontend/css/style.css`:
- Pending: Yellow (#f39c12)
- Confirmed: Blue (#3498db)
- Delivered: Green (#2ecc71)

## Security Recommendations

### Production Setup Checklist

- [ ] Change default admin password
- [ ] Enable HTTPS/SSL
- [ ] Set `cookie_secure` to true in `backend/config/session.php`
- [ ] Remove database credentials from version control
- [ ] Set up database backups
- [ ] Enable error logging (not display)
- [ ] Keep PHP and MySQL updated
- [ ] Set proper file permissions (755 for dirs, 644 for files)
- [ ] Hide sensitive files (.env, config files)
- [ ] Enable database transaction logging
- [ ] Implement rate limiting on API endpoints
- [ ] Set up CORS properly

### .htaccess Security (Apache)

Create `.htaccess` in root:
```apache
# Disable directory listing
Options -Indexes

# Protect config files
<FilesMatch "^(db\.php|session\.php)$">
    Order allow,deny
    Deny from all
</FilesMatch>

# Enable GZIP compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css text/javascript application/javascript
</IfModule>

# Add cache headers
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css A2592000
    ExpiresByType application/javascript A2592000
    ExpiresByType image/jpeg A2592000
    ExpiresByType image/png A2592000
</IfModule>
```

## File Permissions

Set correct permissions:

```bash
# Make all files readable
chmod -R 644 *

# Make directories executable
chmod -R 755 */

# Specific permissions
chmod 755 backend/
chmod 755 backend/api/
chmod 755 backend/admin/
chmod 755 backend/config/
chmod 644 backend/config/db.php
```

## Backup & Restore

### Backup Database

```bash
# Backup to file
mysqldump -u root -p cassava_db > cassava_backup.sql

# Backup with timestamp
mysqldump -u root -p cassava_db > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Restore Database

```bash
# Restore from backup
mysql -u root -p cassava_db < cassava_backup.sql
```

## Updating System

### Update Admin Password

1. Log in to admin dashboard
2. Go to Settings (if available) or:
3. Update directly in database:

```sql
USE cassava_db;
UPDATE admin_users 
SET password = PASSWORD('newpassword') 
WHERE username = 'admin';
```

### Update Database Schema

Always back up before making changes:

```sql
-- Add new column example
ALTER TABLE orders ADD COLUMN status_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Modify existing column
ALTER TABLE orders MODIFY COLUMN amount_tsh DECIMAL(12,2);
```

## Performance Optimization

### Database Optimization

```sql
-- Add indexes for faster queries
ALTER TABLE orders ADD INDEX idx_status (order_status);
ALTER TABLE orders ADD INDEX idx_date (created_at);
ALTER TABLE orders ADD INDEX idx_phone (phone_number);

-- Optimize tables
OPTIMIZE TABLE admin_users;
OPTIMIZE TABLE orders;
```

### PHP Configuration

In `php.ini`:
```ini
max_execution_time = 300
memory_limit = 256M
upload_max_filesize = 50M
post_max_size = 50M
```

## API Testing

### Test Order Submission

```bash
curl -X POST http://localhost/cassava/backend/api/submit_order.php \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Test User",
    "phone_number": "+255654321098",
    "student_id": "STU001",
    "delivery_location": "Test Location",
    "amount_tsh": "1000",
    "order_note": "Test note"
  }'
```

### Test Admin Login

```bash
curl -X POST http://localhost/cassava/backend/api/auth.php?action=login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

## Support & Troubleshooting

### Where to Find Logs

- **PHP Errors**: Check `php_error.log` in your server root
- **MySQL Errors**: Check MySQL error log
- **Browser Console**: F12 → Console tab for JavaScript errors
- **Network Tab**: F12 → Network tab for API issues

### Getting Help

1. Check the README.md file
2. Review error messages carefully
3. Check PHP error logs
4. Test database connection separately
5. Verify all files are in correct locations

## Additional Resources

- **PHP Documentation**: https://www.php.net/docs.php
- **MySQL Documentation**: https://dev.mysql.com/doc/
- **Bootstrap Documentation**: https://getbootstrap.com/docs/5.0/
- **OWASP Security**: https://owasp.org/

---

**Installation Complete!** 🎉

Your Cassava Hub ordering system is ready to use.

Next steps:
1. Customize the homepage with your company info
2. Change admin password
3. Upload cassava images
4. Configure payment details
5. Test ordering process
6. Train admin users

For questions or issues, refer to the troubleshooting section above.
