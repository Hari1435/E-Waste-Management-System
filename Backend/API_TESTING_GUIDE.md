# API Testing Guide - Milestone 2

## Quick Start Testing

### 1. Start the Application
```bash
cd Backend
mvn spring-boot:run
```

### 2. Health Check
```bash
curl -X GET http://localhost:8080/api/health
```

### 3. Check Milestone 2 Status
```bash
curl -X GET http://localhost:8080/api/health/milestone2
```

## Authentication Required Endpoints

First, you need to register and login to get a JWT token:

### Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "1234567890"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the JWT token from the response for subsequent requests.

## E-Waste Request APIs

### Get Device Types
```bash
curl -X GET http://localhost:8080/api/device-types
```

### Get Device Conditions
```bash
curl -X GET http://localhost:8080/api/device-types/conditions
```

### Get Time Slots
```bash
curl -X GET http://localhost:8080/api/device-types/time-slots
```

### Create E-Waste Request
```bash
curl -X POST http://localhost:8080/api/ewaste-requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "deviceType": "LAPTOP",
    "brand": "Dell",
    "model": "Inspiron 15",
    "condition": "working",
    "quantity": 1,
    "pickupAddress": "123 Main St, City, State 12345",
    "description": "Old laptop for disposal",
    "hasData": true,
    "dataWipeRequired": true,
    "preferredDate": "2024-12-01",
    "timeSlot": "morning"
  }'
```

### Get User Requests
```bash
curl -X GET http://localhost:8080/api/ewaste-requests/my-requests \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get User Statistics
```bash
curl -X GET http://localhost:8080/api/ewaste-requests/stats \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Get User Summary
```bash
curl -X GET http://localhost:8080/api/ewaste-requests/summary \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Image Upload Testing

### Upload Images to Request
```bash
curl -X POST http://localhost:8080/api/ewaste-requests/1/images \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.jpg"
```

## Expected Responses

### Successful Request Creation
```json
{
  "success": true,
  "message": "E-waste request created successfully",
  "data": {
    "id": 1,
    "deviceType": "LAPTOP",
    "brand": "Dell",
    "model": "Inspiron 15",
    "condition": "working",
    "quantity": 1,
    "status": "PENDING",
    "createdAt": "2024-01-01T10:00:00",
    ...
  }
}
```

### Device Types Response
```json
{
  "success": true,
  "data": [
    {"value": "LAPTOP", "label": "Laptop"},
    {"value": "MOBILE", "label": "Mobile Phone"},
    {"value": "TV", "label": "Television"},
    ...
  ]
}
```

## Error Handling

### Validation Error
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "deviceType": "Device type is required",
    "brand": "Brand is required"
  }
}
```

### Authentication Error
```json
{
  "success": false,
  "message": "Unauthorized access"
}
```

## Testing Checklist

- [ ] Health check endpoint works
- [ ] Device types endpoint returns data
- [ ] User registration works
- [ ] User login returns JWT token
- [ ] Request creation with valid data succeeds
- [ ] Request creation with invalid data fails with proper errors
- [ ] User can view their requests
- [ ] Image upload works
- [ ] Statistics endpoint returns correct counts
- [ ] Pagination works for request lists

## Postman Collection

Import the provided Postman collection (`E-Waste-Management.postman_collection.json`) for easier testing with a GUI interface.