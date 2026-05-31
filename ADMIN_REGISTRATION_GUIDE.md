# Admin Registration & Login System Guide

## Overview
The Cassava Hub admin panel now has a complete user registration and login system with secure password hashing and session management.

## System Components

### 1. Database Schema
Located in `database/cassava.sql`

**Table: `admin_users`**
- `id` - Primary key (AUTO_INCREMENT)
- `username` - Unique username (VARCHAR 50)
- `full_name` - Admin's full name (VARCHAR 100)
- `password` - Bcrypt hashed password (VARCHAR 255)
- `email` - Email address (VARCHAR 100)
- `phone` - Phone number (VARCHAR 20)
- `role` - Role type: 'Admin' or 'Super Admin' (ENUM)
- `created_at` - Account creation timestamp
- `updated_at` - Last update timestamp

**Default Admin Account:**
- Username: `admin`
- Password: `admin123`

### 2. Frontend Pages

#### Registration (`backend/admin/register.html`)
- Form for creating new admin accounts
- Fields: Full Name, Username, Email, Phone, Password, Confirm Password
- Client-side form validation
- Redirect to login on success
- Auto-redirect to dashboard if already logged in

#### Login (`backend/admin/login.html`)
- Username and password authentication
- Error messages for invalid credentials
- Password visibility toggle
- Auto-redirect to dashboard if already logged in
- Demo credentials display

#### Dashboard (`backend/admin/dashboard.html`)
- Displays admin statistics
- Shows pending, confirmed, and delivered orders
- Order management interface
- Admin user information display
- Logout functionality
- Auto-redirect to login if not authenticated

### 3. Backend API

#### Authentication Endpoints (`backend/api/auth.php`)

**Login Endpoint**
- **URL:** `backend/api/auth.php?action=login`
- **Method:** POST
- **Request Body:**
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **Response (Success):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "admin": "admin"
  }
  ```
- **Response (Error):**
  ```json
  {
    "success": false,
    "error": "Invalid username or password"
  }
  ```

**Register Endpoint**
- **URL:** `backend/api/auth.php?action=register`
- **Method:** POST
- **Request Body:**
  ```json
  {
    "username": "newadmin",
    "password": "password123",
    "confirm_password": "password123",
    "email": "admin@cassava.local",
    "full_name": "New Admin",
    "phone": "0123456789"
  }
  ```
- **Validation Rules:**
  - Username: Minimum 4 characters, must be unique
  - Password: Minimum 6 characters
  - Passwords must match
  - Email: Valid email format (if provided)
  - Phone: 9-13 digits (if provided)

- **Response (Success):**
  ```json
  {
    "success": true,
    "message": "Admin account created successfully"
  }
  ```
- **Response (Validation Error):**
  ```json
  {
    "success": false,
    "errors": ["Username must be at least 4 characters", "Passwords do not match"]
  }
  ```

**Check Authentication Endpoint**
- **URL:** `backend/api/auth.php?action=check`
- **Method:** GET
- **Response (Logged In):**
  ```json
  {
    "success": true,
    "loggedIn": true,
    "username": "admin"
  }
  ```
- **Response (Not Logged In):**
  ```json
  {
    "success": true,
    "loggedIn": false
  }
  ```

**Logout Endpoint**
- **URL:** `backend/api/auth.php?action=logout`
- **Method:** POST
- **Response:**
  ```json
  {
    "success": true,
    "message": "Logged out successfully"
  }
  ```

### 4. JavaScript Files

#### `backend/admin/js/admin-auth.js`
- Handles login form submission
- Password visibility toggle
- Session checking (redirects to dashboard if already logged in)
- Error display and handling

#### `backend/admin/js/admin-register.js`
- Handles registration form submission
- Client-side validation
- Displays validation errors
- Success message and redirect to login
- Session checking (redirects to dashboard if already logged in)

#### `backend/admin/js/admin-dashboard.js`
- Loads dashboard on page load
- Checks admin authentication (redirects to login if not authenticated)
- Loads and displays statistics and orders
- Handles logout functionality
- Order filtering and export

### 5. Security Features

✅ **Password Hashing**
- Uses bcrypt (PASSWORD_BCRYPT) for secure password storage
- Passwords are never stored in plain text

✅ **Session Management**
- HTTPOnly cookies prevent JavaScript access
- SameSite=Strict protects against CSRF
- Session timeout after 24 hours of inactivity

✅ **SQL Injection Prevention**
- Prepared statements with parameterized queries
- Input validation and sanitization

✅ **Input Validation**
- Username: Minimum 4 characters
- Password: Minimum 6 characters
- Email: RFC-compliant validation
- Phone: Minimum 9, maximum 13 digits

## Step-by-Step Usage

### Step 1: Initialize Database
1. Open phpMyAdmin or MySQL command line
2. Import `database/cassava.sql`
3. Database and default admin user will be created

### Step 2: Login with Default Credentials
1. Navigate to `http://localhost/cassava_db/backend/admin/login.html`
2. Enter:
   - Username: `admin`
   - Password: `admin123`
3. Click "Login"
4. You'll be redirected to the dashboard

### Step 3: Create New Admin Account
1. From login page, click "Register here"
2. Fill in the registration form:
   - Full Name
   - Username (min 4 characters)
   - Email (optional)
   - Phone (optional)
   - Password (min 6 characters)
   - Confirm Password
3. Click "Register"
4. You'll see a success message
5. Click "Login here" or wait for automatic redirect
6. Login with your new credentials

### Step 4: Access Dashboard
1. After successful login, you'll be in the dashboard
2. View statistics and orders
3. Click "Logout" in the sidebar to exit

## Testing the Flow

### Test 1: Create New Admin Account
```
1. Go to register.html
2. Create account with:
   - Full Name: Test Admin
   - Username: testadmin
   - Email: test@cassava.local
   - Phone: 0712345678
   - Password: test1234
   - Confirm: test1234
3. Verify success message
4. Login with testadmin / test1234
```

### Test 2: Login with Invalid Credentials
```
1. Go to login.html
2. Try logging in with wrong password
3. Verify error: "Invalid username or password"
```

### Test 3: Session Management
```
1. Login to dashboard
2. Open login.html in new tab
3. Should auto-redirect to dashboard (already logged in)
4. Click Logout
5. Try accessing dashboard directly
6. Should redirect to login.html
```

### Test 4: Duplicate Username
```
1. Try creating account with existing username
2. Verify error: "Username already exists"
```

## Troubleshooting

### Issue: "Database connection failed"
- Check `backend/config/db.php` credentials
- Ensure MySQL is running
- Verify database exists: `cassava_db`

### Issue: "Username already exists"
- Use a different username
- Or use existing username to login

### Issue: "Invalid username or password"
- Verify username is correct
- Check password is entered correctly
- Password is case-sensitive
- Ensure account was registered

### Issue: Dashboard shows "No Orders Found"
- This is normal for new setup
- Place orders via frontend to populate

### Issue: Can't login after registration
- Clear browser cache and cookies
- Wait for auto-redirect (1-2 seconds)
- Manually click "Login here" link

## File Structure
```
backend/
├── admin/
│   ├── login.html           # Login page
│   ├── register.html        # Registration page
│   ├── dashboard.html       # Dashboard (protected)
│   ├── css/
│   │   └── admin.css        # Admin styling
│   └── js/
│       ├── admin-auth.js    # Login/auth logic
│       ├── admin-register.js # Registration logic
│       └── admin-dashboard.js # Dashboard logic
├── api/
│   ├── auth.php             # Authentication endpoints
│   ├── admin_api.php        # Dashboard data endpoints
│   └── ...
└── config/
    ├── db.php               # Database connection
    └── session.php          # Session management
```

## Database Initialization

To initialize the database:

```bash
# Using MySQL command line:
mysql -u root -p < database/cassava.sql

# Or import through phpMyAdmin:
1. Open phpMyAdmin
2. Click "Import"
3. Select database/cassava.sql
4. Click "Go"
```

## Next Steps

1. **Change default admin password**
   - Login with admin/admin123
   - (Feature to be added in future update)

2. **Add more admin accounts**
   - Use registration page
   - or insert via database

3. **Implement password recovery**
   - Future feature

4. **Add email verification**
   - Future feature

## Support

For issues or questions about the authentication system, check:
- Browser console for JavaScript errors
- Network tab to verify API calls
- MySQL error logs for database issues
- PHP error logs for backend issues
