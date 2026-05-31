# Cassava Hub - Retail Cassava Ordering System

A complete, production-ready, highly interactive cassava ordering website for retail customers. Modern, smooth, mobile-responsive, and secure.

## 🎯 Project Overview

Cassava Hub is a comprehensive ordering platform where customers can order cassava in small retail quantities starting from 500 TSH. Orders are paid in CASH ONLY upon delivery. An admin dashboard manages and confirms orders with real-time updates.

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Advanced styling with animations
- **JavaScript** - Interactive functionality
- **Bootstrap 5** - Responsive framework
- **AOS (Animate On Scroll)** - Scroll animations
- **GSAP** - Advanced animations library

### Backend
- **PHP** - Server-side logic
- **MySQL** - Database management
- **RESTful API** - API endpoints for client communication

## 📁 Project Structure

```
cassava/
├── frontend/
│   ├── index.html              # Homepage
│   ├── order.html              # Order page
│   ├── css/
│   │   ├── style.css           # Main styles
│   │   └── animations.css      # Animation styles
│   ├── js/
│   │   ├── main.js             # Main functionality
│   │   ├── validation.js       # Form validation
│   │   └── order.js            # Order page logic
│   └── assets/images/          # Image assets
├── backend/
│   ├── config/
│   │   ├── db.php              # Database config
│   │   └── session.php         # Session management
│   ├── api/
│   │   ├── submit_order.php    # Order submission API
│   │   ├── get_orders.php      # Get orders API
│   │   ├── auth.php            # Authentication API
│   │   └── admin_api.php       # Admin operations API
│   └── admin/
│       ├── login.html          # Admin login page
│       ├── dashboard.html      # Admin dashboard
│       ├── css/
│       │   └── admin.css       # Admin styles
│       └── js/
│           ├── admin-auth.js   # Admin authentication
│           └── admin-dashboard.js # Dashboard logic
└── database/
    └── cassava.sql             # Database schema
```

## 🚀 Installation & Setup

### Prerequisites
- PHP 7.4+ with mysqli extension
- MySQL 5.7+
- Web server (Apache, Nginx, etc.)
- Modern web browser

### Step 1: Database Setup

1. Create a new MySQL database:
```bash
mysql -u root -p < database/cassava.sql
```

Or manually:
1. Open phpMyAdmin or MySQL client
2. Create database: `CREATE DATABASE cassava_db;`
3. Import the SQL file from `database/cassava.sql`

### Step 2: Configure Backend

Edit `backend/config/db.php` with your database credentials:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', 'your_password');
define('DB_NAME', 'cassava_db');
```

### Step 3: Deploy Files

1. Place all files in your web server root (htdocs, public_html, www, etc.)
2. Ensure proper file permissions:
```bash
chmod -R 755 backend/
chmod -R 644 backend/config/
```

### Step 4: Access the Application

- **Customer Site**: `http://localhost/cassava/frontend/`
- **Admin Login**: `http://localhost/cassava/frontend/index.html` → Footer → "Admin Access"
- **Direct Admin**: `http://localhost/cassava/backend/admin/login.html`

## 🔐 Default Admin Credentials

```
Username: admin
Password: admin123
```

⚠️ **IMPORTANT**: Change these credentials immediately in production!

To update password:
1. Hash new password with bcrypt
2. Update in `admin_users` table in database

## 🎨 Design Features

### Color Scheme
- **Primary Red**: #e74c3c
- **Primary Yellow**: #f39c12
- **Primary Black**: #1a1a1a

### UI/UX Elements
- ✨ Smooth animations and transitions
- 🎯 Interactive hover effects
- 📱 Fully responsive design
- 🌈 Glassmorphism effects
- 🔔 Toast notifications
- ⚡ Fast loading animations
- 📊 Beautiful dashboard with stats
- 🎪 Elegant modals and forms

## 📋 Features

### Customer Features

#### Homepage
- Hero section with CTA
- Premium cassava showcase
- Why choose us section
- How ordering works (4-step process)
- Testimonials from satisfied customers
- FAQ section
- Contact information
- Footer with links

#### Ordering System
- **Order Form Fields**:
  - Full Name (required)
  - Phone Number (required, validated)
  - Student ID (required)
  - Delivery Location (required)
  - Amount in TSH (minimum 500 TSH)
  - Optional Notes
  
- **Features**:
  - Real-time quantity calculation
  - Form validation with error messages
  - Confirmation modal before submission
  - Success notification with Order ID
  - Smooth animations throughout

#### Payment
- Cash only upon delivery
- No online payment required
- Clear messaging about payment method

### Admin Features

#### Authentication
- Secure login system
- Session management
- Password protection
- Logout functionality

#### Dashboard
- **Statistics Cards**:
  - Total Orders
  - Pending Orders
  - Confirmed Orders
  - Delivered Orders
  - Total Revenue (Delivered Orders)

#### Order Management
- **View Orders**: Table with all order details
- **Search Orders**: By customer name or phone
- **Filter Orders**: By status (Pending/Confirmed/Delivered)
- **Update Status**: Change order status
- **Delete Orders**: Remove orders
- **Export Orders**: Download as CSV

#### Order Status Flow
- Pending (Yellow) → Confirmed (Blue) → Delivered (Green)

## 🔐 Security Features

### Implemented Security Measures

1. **SQL Injection Prevention**
   - Prepared statements with parameterized queries
   - Input sanitization

2. **XSS (Cross-Site Scripting) Prevention**
   - HTML escaping
   - Input validation

3. **CSRF (Cross-Site Request Forgery) Protection**
   - Session tokens
   - Secure HTTP-only cookies

4. **Password Security**
   - Bcrypt hashing (use in production)
   - Session-based authentication

5. **Input Validation**
   - Client-side validation (JavaScript)
   - Server-side validation (PHP)
   - Type checking and sanitization

6. **Admin Access**
   - Session authentication required
   - Admin login page protection
   - Automatic logout on session timeout (24 hours)

## 📱 Responsive Design

- ✅ Mobile phones (320px and up)
- ✅ Tablets (768px and up)
- ✅ Desktops (1024px and up)
- ✅ Large screens (1440px and up)

## 🔧 API Endpoints

### Customer APIs

**Submit Order**
```
POST /backend/api/submit_order.php
Content-Type: application/json

{
  "customer_name": "John Doe",
  "phone_number": "+255654321098",
  "student_id": "STU001",
  "delivery_location": "Dar es Salaam",
  "amount_tsh": "1000",
  "order_note": "Optional notes"
}

Response:
{
  "success": true,
  "message": "Order submitted successfully",
  "order_id": 1,
  "data": {...}
}
```

**Get Orders**
```
GET /backend/api/get_orders.php

Response:
{
  "success": true,
  "count": 10,
  "data": [...]
}
```

### Admin APIs

**Authentication**
```
POST /backend/api/auth.php?action=login
POST /backend/api/auth.php?action=logout
GET /backend/api/auth.php?action=check
```

**Dashboard**
```
GET /backend/api/admin_api.php?action=get_stats
GET /backend/api/admin_api.php?action=get_orders
POST /backend/api/admin_api.php?action=update_status
POST /backend/api/admin_api.php?action=delete_order
POST /backend/api/admin_api.php?action=export_orders
```

## 📊 Database Schema

### admin_users Table
- `id`: INT (Primary Key)
- `username`: VARCHAR(50) UNIQUE
- `password`: VARCHAR(255) (Hashed)
- `email`: VARCHAR(100)
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP

### orders Table
- `id`: INT (Primary Key)
- `customer_name`: VARCHAR(100)
- `phone_number`: VARCHAR(20)
- `student_id`: VARCHAR(50)
- `delivery_location`: VARCHAR(255)
- `amount_tsh`: DECIMAL(10,2)
- `cassava_quantity`: DECIMAL(10,2)
- `order_note`: TEXT
- `order_status`: ENUM('Pending', 'Confirmed', 'Delivered')
- `created_at`: TIMESTAMP
- `updated_at`: TIMESTAMP

Indexes for performance optimization on status and date fields.

## 📝 Configuration

### Database Connection
Edit `backend/config/db.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'cassava_db');
```

### Session Settings
Edit `backend/config/session.php`:
```php
session_start([
    'cookie_lifetime' => 86400,      // 24 hours
    'cookie_httponly' => true,
    'cookie_samesite' => 'Strict'
]);
```

## 🚀 Production Deployment

### Before Going Live

1. **Security**
   - Change default admin password
   - Update database credentials
   - Set `cookie_secure` to true (HTTPS only)
   - Enable HTTPS/SSL certificate

2. **Performance**
   - Enable database query caching
   - Minify CSS and JavaScript
   - Enable Gzip compression
   - Set proper cache headers

3. **Monitoring**
   - Set up error logging
   - Monitor database performance
   - Set up backups

4. **Environment**
   ```php
   define('ENVIRONMENT', 'production');
   error_reporting(E_ALL);
   ini_set('display_errors', 0);
   ini_set('log_errors', 1);
   ```

## 📚 Code Quality

- **Clean Code**: Well-organized, readable code
- **Modular Structure**: Reusable components
- **Comments**: Important sections documented
- **Error Handling**: Comprehensive error management
- **Validation**: Input validation at all levels

## 🐛 Troubleshooting

### Database Connection Failed
- Check database credentials in `backend/config/db.php`
- Ensure MySQL is running
- Verify user permissions

### Orders Not Submitting
- Check browser console for JavaScript errors
- Verify PHP error logs
- Ensure backend files are accessible

### Admin Can't Login
- Clear browser cookies/cache
- Check admin credentials in database
- Verify session configuration

### CSS/JS Not Loading
- Check file paths in HTML
- Verify CORS headers if using CDN
- Check browser console for errors

## 📞 Support

For issues or questions:
1. Check the FAQ section on homepage
2. Review error messages in browser console
3. Check PHP error logs
4. Verify all files are in correct locations

## 📄 License

This project is provided as-is for educational and commercial use.

## 🎓 Learning Resources

- **PHP**: https://www.php.net/manual/
- **MySQL**: https://dev.mysql.com/doc/
- **Bootstrap 5**: https://getbootstrap.com/docs/
- **JavaScript**: https://developer.mozilla.org/en-US/docs/Web/JavaScript/

---

**Built with ❤️ for Fresh Cassava Delivery**

Version: 1.0.0
Last Updated: 2024
