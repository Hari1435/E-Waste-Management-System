# 🚀 E-Waste API - Postman Testing Guide

## Base URL
```
http://localhost:8080
```

## 📋 **Test Sequence (Follow this order)**

### **1. Test Health Endpoint (No Auth Required)**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/health/public
Headers: (none required)
```

**Expected Response:**
```json
{
    "message": "Public endpoint is working",
    "status": "accessible"
}
```

### **2. Test Public Endpoint (No Auth Required)**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/test/public
Headers: (none required)
```

**Expected Response:**
```json
{
    "message": "This is a public endpoint"
}
```

---

### **3. Register New User**

**Request:**
```
Method: POST
URL: http://localhost:8080/api/auth/register
Headers:
  Content-Type: application/json
```

**Body (raw JSON):** (Use different phone number since +1234567890 is already taken)
```json
{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "+9876543210",
    "password": "SecurePass@123",
    "pickupAddress": "456 Oak St, City, State"
}
```

**Expected Response:**
```json
{
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
    "type": "Bearer",
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "roles": ["USER"]
}
```

**⚠️ Save the `token` from response - you'll need it for authenticated requests!**

---

### **3. Login with Admin User**

**Request:**
```
Method: POST
URL: http://localhost:8080/api/auth/login
Headers:
  Content-Type: application/json
```

**Body (raw JSON):**
```json
{
    "emailOrPhone": "admin@ewaste.com",
    "password": "Admin@123"
}
```

**Expected Response:**
```json
{
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
    "type": "Bearer",
    "id": 1,
    "name": "System Administrator",
    "email": "admin@ewaste.com",
    "phone": "+1234567890",
    "roles": ["ADMIN", "USER"]
}
```

**⚠️ Save the admin `token` - you'll need it for admin endpoints!**

---

### **4. Login with Regular User**

**Request:**
```
Method: POST
URL: http://localhost:8080/api/auth/login
Headers:
  Content-Type: application/json
```

**Body (raw JSON):**
```json
{
    "emailOrPhone": "john@example.com",
    "password": "SecurePass@123"
}
```

---

### **5. Get Current User Info**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/auth/me
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "authorities": [
        {
            "authority": "ROLE_USER"
        }
    ]
}
```

---

### **6. Get User Profile**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/auth/profile
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "profilePicture": null,
    "pickupAddress": "123 Main St, City, State",
    "isEmailVerified": false,
    "isPhoneVerified": false,
    "roles": ["USER"],
    "createdAt": "2025-08-25T14:30:59.123456",
    "updatedAt": "2025-08-25T14:30:59.123456"
}
```

---

### **7. Update User Profile**

**Request:**
```
Method: PUT
URL: http://localhost:8080/api/auth/profile
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
  Content-Type: application/json
```

**Body (raw JSON):**
```json
{
    "name": "John Updated",
    "email": "john.updated@example.com",
    "phone": "+1987654321",
    "pickupAddress": "456 New Street, Updated City",
    "profilePicture": "base64-image-string-here"
}
```

---

### **8. Test User Endpoint (Requires USER or ADMIN role)**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/test/user
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
    "message": "This is a user endpoint"
}
```

---

### **9. Test Admin Endpoint (Requires ADMIN role only)**

**Request:**
```
Method: GET
URL: http://localhost:8080/api/test/admin
Headers:
  Authorization: Bearer YOUR_ADMIN_TOKEN_HERE
```

**Expected Response:**
```json
{
    "message": "This is an admin endpoint"
}
```

**⚠️ This will fail with regular user token - only admin token works!**

---

### **10. Logout**

**Request:**
```
Method: POST
URL: http://localhost:8080/api/auth/logout
Headers:
  Authorization: Bearer YOUR_TOKEN_HERE
```

**Expected Response:**
```json
{
    "message": "Logged out successfully"
}
```

---

## 🧪 **Error Testing Scenarios**

### **Test 1: Invalid Registration Data**
```json
{
    "name": "A",
    "email": "invalid-email",
    "phone": "123",
    "password": "weak"
}
```
**Expected:** 400 Bad Request with validation errors

### **Test 2: Duplicate Email Registration**
Try registering with `admin@ewaste.com`
**Expected:** 409 Conflict

### **Test 3: Invalid Login**
```json
{
    "emailOrPhone": "wrong@email.com",
    "password": "wrongpassword"
}
```
**Expected:** 401 Unauthorized

### **Test 4: Access Protected Endpoint Without Token**
Try accessing `/api/auth/profile` without Authorization header
**Expected:** 401 Unauthorized

### **Test 5: Access Admin Endpoint with User Token**
Try accessing `/api/test/admin` with regular user token
**Expected:** 403 Forbidden

---

## 📝 **Postman Collection Setup**

### **Environment Variables:**
Create a Postman environment with:
- `baseUrl`: `http://localhost:8080`
- `userToken`: (set after login)
- `adminToken`: (set after admin login)

### **Auto-Save Tokens:**
In login requests, add this to the **Tests** tab:
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("userToken", response.token);
}
```

---

## ✅ **Success Indicators**

1. ✅ Public endpoint works without authentication
2. ✅ User registration returns JWT token
3. ✅ Login works with email/phone
4. ✅ Protected endpoints require valid token
5. ✅ Profile management works
6. ✅ Role-based access control functions
7. ✅ Admin endpoints only accessible to admin
8. ✅ Validation errors return proper messages
9. ✅ Duplicate registration prevented
10. ✅ Logout functionality works

---

## 🔧 **Troubleshooting**

**Issue:** Connection refused
**Solution:** Make sure Spring Boot app is running on port 8080

**Issue:** 401 Unauthorized
**Solution:** Check if Authorization header is set correctly: `Bearer YOUR_TOKEN`

**Issue:** Token expired
**Solution:** Login again to get a fresh token

**Issue:** 403 Forbidden on admin endpoint
**Solution:** Make sure you're using admin token, not regular user token

---

## 📊 **Database Verification**

After testing, check your MySQL database:
```sql
USE ewaste_db;
SELECT * FROM users;
SELECT * FROM user_roles;
```

You should see:
- Admin user (id=1)
- Your test user (id=2)
- Corresponding roles in user_roles table