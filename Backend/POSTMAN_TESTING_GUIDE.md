# E-Waste Management API Testing Guide

## Base URL
```
http://localhost:8080
```

## 1. Test Public Endpoint (No Authentication Required)

### GET - Test Public Access
```
GET http://localhost:8080/api/test/all
```
**Expected Response:**
```
Public Content.
```

---

## 2. User Registration

### POST - Register New User
```
POST http://localhost:8080/api/auth/signup
Content-Type: application/json
```

**Request Body:**
```json
{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "1234567890",
    "password": "password123",
    "pickupAddress": "123 Main Street, City, State 12345"
}
```

**Expected Response (Success):**
```json
{
    "message": "User registered successfully!",
    "userId": "1"
}
```

**Expected Response (Error - Email exists):**
```json
{
    "message": "Email is already in use!"
}
```

---

## 3. User Login

### POST - User Login
```
POST http://localhost:8080/api/auth/signin
Content-Type: application/json
```

**Request Body:**
```json
{
    "email": "john.doe@example.com",
    "password": "password123"
}
```

**Expected Response (Success):**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "type": "Bearer",
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "ROLE_USER"
}
```

**Expected Response (Error):**
```json
{
    "message": "Invalid email or password"
}
```

---

## 4. Protected Endpoints (Require Authentication)

### Important: Add Authorization Header
For all protected endpoints, add this header:
```
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### GET - Test User Access
```
GET http://localhost:8080/api/test/user
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Expected Response:**
```
User Content.
```

### GET - Get User Profile
```
GET http://localhost:8080/api/user/profile
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Expected Response:**
```json
{
    "id": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "1234567890",
    "pickupAddress": "123 Main Street, City, State 12345",
    "profilePicture": null,
    "emailVerified": false,
    "phoneVerified": false
}
```

### PUT - Update User Profile
```
PUT http://localhost:8080/api/user/profile
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json
```

**Request Body:**
```json
{
    "name": "John Updated Doe",
    "email": "john.updated@example.com",
    "phone": "9876543210",
    "pickupAddress": "456 Updated Street, New City, State 54321"
}
```

**Expected Response:**
```json
{
    "message": "Profile updated successfully!"
}
```

---

## 5. Admin Endpoints (Require ADMIN Role)

### Default Admin Login
A default admin user is automatically created when the application starts:
- **Email:** `admin@ewaste.com`
- **Password:** `admin123`

### POST - Admin Login
```
POST http://localhost:8080/api/auth/signin
Content-Type: application/json
```

**Request Body:**
```json
{
    "email": "admin@ewaste.com",
    "password": "admin123"
}
```

**Expected Response:**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "type": "Bearer",
    "id": 1,
    "name": "System Administrator",
    "email": "admin@ewaste.com",
    "role": "ROLE_ADMIN"
}
```

### GET - Test Admin Access
```
GET http://localhost:8080/api/test/admin
Authorization: Bearer ADMIN_JWT_TOKEN_HERE
```

**Expected Response:**
```
Admin Board.
```

### GET - Admin Dashboard
```
GET http://localhost:8080/api/admin/dashboard
Authorization: Bearer ADMIN_JWT_TOKEN_HERE
```

**Expected Response:**
```json
{
    "message": "Welcome to Admin Dashboard!",
    "access": "Admin access granted"
}
```

### POST - Create Additional Admin (Admin Only)
```
POST http://localhost:8080/api/admin/create-admin
Authorization: Bearer ADMIN_JWT_TOKEN_HERE
Content-Type: application/json
```

**Request Body:**
```json
{
    "name": "New Admin User",
    "email": "newadmin@ewaste.com",
    "password": "newadmin123"
}
```

**Expected Response:**
```json
{
    "message": "Admin user created successfully!",
    "adminId": "2",
    "email": "newadmin@ewaste.com"
}
```

---

## 6. User Logout

### POST - User Logout
```
POST http://localhost:8080/api/auth/signout
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

**Expected Response:**
```json
{
    "message": "You've been signed out!"
}
```

---

## Testing Scenarios

### Scenario 1: Complete User Flow
1. Register a new user
2. Login with the user credentials
3. Get user profile
4. Update user profile
5. Test protected endpoints
6. Logout

### Scenario 2: Validation Testing
1. Try to register with invalid email format
2. Try to register with short password
3. Try to register with existing email
4. Try to login with wrong credentials

### Scenario 3: Security Testing
1. Try to access protected endpoints without token
2. Try to access admin endpoints with user token
3. Try to use expired or invalid token

---

## Sample Validation Error Responses

### Registration with Invalid Data
**Request:**
```json
{
    "name": "A",
    "email": "invalid-email",
    "password": "123"
}
```

**Response:**
```json
{
    "name": "Name must be between 2 and 100 characters",
    "email": "Please provide a valid email",
    "password": "Password must be at least 6 characters"
}
```

### Unauthorized Access
**Response:**
```json
{
    "status": 401,
    "error": "Unauthorized",
    "message": "Full authentication is required to access this resource",
    "path": "/api/user/profile"
}
```

---

## Quick Test Commands for Terminal (using curl)

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "password": "password123",
    "pickupAddress": "Test Address"
  }'
```

### Login User
```bash
curl -X POST http://localhost:8080/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Profile (Replace TOKEN with actual JWT)
```bash
curl -X GET http://localhost:8080/api/user/profile \
  -H "Authorization: Bearer TOKEN"
```