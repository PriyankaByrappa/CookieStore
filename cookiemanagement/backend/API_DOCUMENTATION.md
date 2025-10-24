# Cookie Management API Documentation

## Base URL
```
http://localhost:8080
```

## Authentication

### Getting JWT Token

#### 1. Register a Customer
```http
POST /api/auth/register
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phonenumber": "1234567890",
    "address": "123 Main St"
}
```

#### 2. Register an Admin
```http
POST /api/auth/admin/register
Content-Type: application/json

{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "ADMIN"
}
```

#### 3. Login (Get JWT Token)
```http
POST /api/auth/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "password123"
}
```

**Response:**
```json
{
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "type": "Bearer",
    "email": "john@example.com",
    "role": "ROLE_USER"
}
```

## Using JWT Token
Include the token in the Authorization header for protected endpoints:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## API Endpoints

### 🔐 Authentication Endpoints (Public)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new customer | No |
| POST | `/api/auth/admin/register` | Register new admin | No |
| POST | `/api/auth/login` | Login and get JWT token | No |

### 👥 Customer Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/customers` | Get all customers | Yes | ADMIN |
| GET | `/api/customers/{id}` | Get customer by ID | Yes | USER, ADMIN |
| PUT | `/api/customers/{id}` | Update customer | Yes | USER, ADMIN |
| DELETE | `/api/customers/{id}` | Delete customer | Yes | ADMIN |

### 🍪 Cookie Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/cookies` | Get all cookies | No | - |
| GET | `/api/cookies/page` | Get cookies with pagination | No | - |
| GET | `/api/cookies/{id}` | Get cookie by ID | No | - |
| POST | `/api/cookies` | Create new cookie | Yes | ADMIN |
| PUT | `/api/cookies/{id}` | Update cookie | Yes | ADMIN |
| DELETE | `/api/cookies/{id}` | Delete cookie | Yes | ADMIN |

### 🛒 Cart Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/carts` | Get all carts | Yes | ADMIN |
| GET | `/api/carts/{id}` | Get cart by ID | Yes | USER, ADMIN |
| POST | `/api/carts` | Create new cart | Yes | USER, ADMIN |
| PUT | `/api/carts/{id}` | Update cart | Yes | USER, ADMIN |
| DELETE | `/api/carts/{id}` | Delete cart | Yes | ADMIN |

### 🛍️ Cart Items Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/cart-items` | Get all cart items | Yes | ADMIN |
| GET | `/api/cart-items/{id}` | Get cart item by ID | Yes | USER, ADMIN |
| POST | `/api/cart-items` | Add item to cart | Yes | USER, ADMIN |
| PUT | `/api/cart-items/{id}` | Update cart item | Yes | USER, ADMIN |
| DELETE | `/api/cart-items/{id}` | Remove item from cart | Yes | USER, ADMIN |

### 📦 Order Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/orders` | Get all orders | Yes | ADMIN |
| GET | `/api/orders/{id}` | Get order by ID | Yes | USER, ADMIN |
| POST | `/api/orders` | Create new order | Yes | USER, ADMIN |
| PUT | `/api/orders/{id}` | Update order | Yes | ADMIN |
| DELETE | `/api/orders/{id}` | Delete order | Yes | ADMIN |

### 📋 Order Items Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/order-items` | Get all order items | Yes | ADMIN |
| GET | `/api/order-items/{id}` | Get order item by ID | Yes | USER, ADMIN |
| POST | `/api/order-items` | Create order item | Yes | USER, ADMIN |
| PUT | `/api/order-items/{id}` | Update order item | Yes | ADMIN |
| DELETE | `/api/order-items/{id}` | Delete order item | Yes | ADMIN |

### 💳 Payment Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/payments` | Get all payments | Yes | ADMIN |
| GET | `/api/payments/{id}` | Get payment by ID | Yes | USER, ADMIN |
| POST | `/api/payments` | Create payment | Yes | USER, ADMIN |
| PUT | `/api/payments/{id}` | Update payment | Yes | ADMIN |
| DELETE | `/api/payments/{id}` | Delete payment | Yes | ADMIN |

### 👨‍💼 Admin Management
| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|--------------|
| GET | `/api/admin/admins` | Get all admins | Yes | ADMIN |
| GET | `/api/admin/admins/{id}` | Get admin by ID | Yes | ADMIN |
| POST | `/api/admin/admins` | Create new admin | Yes | ADMIN |
| PUT | `/api/admin/admins/{id}` | Update admin | Yes | ADMIN |
| DELETE | `/api/admin/admins/{id}` | Delete admin | Yes | ADMIN |

---

## Sample Requests

### 1. Register Customer
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phonenumber": "1234567890",
    "address": "123 Main St"
  }'
```

### 2. Login and Get Token
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### 3. Get All Cookies (Public)
```bash
curl -X GET http://localhost:8080/api/cookies
```

### 4. Create Cookie (Admin Only)
```bash
curl -X POST http://localhost:8080/api/cookies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "Chocolate Chip",
    "flavor": "Chocolate",
    "price": 2.50,
    "quantity": 100,
    "stock": 100
  }'
```

### 5. Add Item to Cart
```bash
curl -X POST http://localhost:8080/api/cart-items \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "quantity": 2,
    "price": 5.00,
    "cart": {
      "cartId": 1
    },
    "cookie": {
      "cookieId": 1
    }
  }'
```

### 6. Create Order
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "orderDate": "2024-01-15T10:30:00",
    "status": "PENDING",
    "totalAmount": 25.00,
    "customer": {
      "customerId": 1
    }
  }'
```

### 7. Create Payment
```bash
curl -X POST http://localhost:8080/api/payments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "amount": 25.00,
    "paymentMethod": "CREDIT_CARD",
    "status": "PENDING",
    "paymentDate": "2024-01-15T10:35:00",
    "order": {
      "orderId": 1
    }
  }'
```

---

## Pagination Example

### Get Cookies with Pagination
```bash
curl -X GET "http://localhost:8080/api/cookies/page?page=0&size=10&sortBy=name&sortDir=asc"
```

**Query Parameters:**
- `page`: Page number (starts from 0)
- `size`: Number of items per page
- `sortBy`: Field to sort by (default: cookieId)
- `sortDir`: Sort direction (asc/desc, default: asc)

---

## Error Responses

### 401 Unauthorized
```json
{
    "timestamp": "2024-01-15T10:30:00.000+00:00",
    "status": 401,
    "error": "Unauthorized",
    "message": "Full authentication is required to access this resource"
}
```

### 403 Forbidden
```json
{
    "timestamp": "2024-01-15T10:30:00.000+00:00",
    "status": 403,
    "error": "Forbidden",
    "message": "Access Denied"
}
```

### 400 Bad Request
```json
{
    "timestamp": "2024-01-15T10:30:00.000+00:00",
    "status": 400,
    "error": "Bad Request",
    "message": "Invalid credentials"
}
```

---

## Database Schema

The application uses MySQL database with the following tables:
- `customers` - Customer information
- `admins` - Admin user information
- `cookies` - Cookie product catalog
- `carts` - Shopping carts
- `cart_items` - Items in shopping carts
- `orders` - Customer orders
- `order_items` - Items in orders
- `payments` - Payment information

---

## Getting Started

1. **Start the application:**
   ```bash
   mvn spring-boot:run
   ```

2. **Register a customer:**
   ```bash
   curl -X POST http://localhost:8080/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Test User","email":"test@example.com","password":"password123","phonenumber":"1234567890","address":"Test Address"}'
   ```

3. **Login to get JWT token:**
   ```bash
   curl -X POST http://localhost:8080/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password123"}'
   ```

4. **Use the token in subsequent requests:**
   ```bash
   curl -X GET http://localhost:8080/api/customers \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

---

## Swagger UI

Once the application is running, you can access the Swagger UI at:
```
http://localhost:8080/swagger-ui/index.html
```

This provides an interactive API documentation where you can test all endpoints directly from the browser.
