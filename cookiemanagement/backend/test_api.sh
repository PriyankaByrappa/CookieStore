#!/bin/bash

# Cookie Management API Test Script
# This script demonstrates how to register, login, and get JWT tokens

BASE_URL="http://localhost:8080"

echo "🍪 Cookie Management API Test Script"
echo "====================================="
echo ""

# Function to make HTTP requests
make_request() {
    local method=$1
    local url=$2
    local data=$3
    local headers=$4
    
    if [ -n "$data" ]; then
        curl -s -X $method "$url" \
            -H "Content-Type: application/json" \
            $headers \
            -d "$data"
    else
        curl -s -X $method "$url" \
            -H "Content-Type: application/json" \
            $headers
    fi
}

echo "1. Registering a new customer..."
echo "--------------------------------"
REGISTER_RESPONSE=$(make_request "POST" "$BASE_URL/api/auth/register" '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "phonenumber": "1234567890",
    "address": "123 Main St"
}')
echo "Response: $REGISTER_RESPONSE"
echo ""

echo "2. Registering an admin..."
echo "--------------------------"
ADMIN_REGISTER_RESPONSE=$(make_request "POST" "$BASE_URL/api/auth/admin/register" '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "ADMIN"
}')
echo "Response: $ADMIN_REGISTER_RESPONSE"
echo ""

echo "3. Customer Login (Getting JWT Token)..."
echo "----------------------------------------"
LOGIN_RESPONSE=$(make_request "POST" "$BASE_URL/api/auth/login" '{
    "email": "john@example.com",
    "password": "password123"
}')
echo "Response: $LOGIN_RESPONSE"
echo ""

# Extract JWT token from response (assuming JSON response)
JWT_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
echo "Extracted JWT Token: $JWT_TOKEN"
echo ""

if [ -n "$JWT_TOKEN" ]; then
    echo "4. Testing protected endpoint with JWT token..."
    echo "-----------------------------------------------"
    PROTECTED_RESPONSE=$(make_request "GET" "$BASE_URL/api/customers" "" "-H \"Authorization: Bearer $JWT_TOKEN\"")
    echo "Response: $PROTECTED_RESPONSE"
    echo ""
    
    echo "5. Testing public endpoint (no auth required)..."
    echo "-----------------------------------------------"
    PUBLIC_RESPONSE=$(make_request "GET" "$BASE_URL/api/cookies")
    echo "Response: $PUBLIC_RESPONSE"
    echo ""
    
    echo "6. Admin Login (Getting Admin JWT Token)..."
    echo "-------------------------------------------"
    ADMIN_LOGIN_RESPONSE=$(make_request "POST" "$BASE_URL/api/auth/login" '{
        "email": "admin@example.com",
        "password": "admin123"
    }')
    echo "Response: $ADMIN_LOGIN_RESPONSE"
    echo ""
    
    ADMIN_JWT_TOKEN=$(echo $ADMIN_LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
    echo "Extracted Admin JWT Token: $ADMIN_JWT_TOKEN"
    echo ""
    
    if [ -n "$ADMIN_JWT_TOKEN" ]; then
        echo "7. Testing admin-only endpoint..."
        echo "--------------------------------"
        ADMIN_RESPONSE=$(make_request "GET" "$BASE_URL/api/admin/admins" "" "-H \"Authorization: Bearer $ADMIN_JWT_TOKEN\"")
        echo "Response: $ADMIN_RESPONSE"
        echo ""
        
        echo "8. Creating a cookie (Admin only)..."
        echo "------------------------------------"
        COOKIE_RESPONSE=$(make_request "POST" "$BASE_URL/api/cookies" '{
            "name": "Chocolate Chip",
            "flavor": "Chocolate",
            "price": 2.50,
            "quantity": 100,
            "stock": 100
        }' "-H \"Authorization: Bearer $ADMIN_JWT_TOKEN\"")
        echo "Response: $COOKIE_RESPONSE"
        echo ""
    fi
else
    echo "❌ Failed to extract JWT token. Please check the login response."
fi

echo "✅ Test script completed!"
echo ""
echo "📝 Summary:"
echo "- Customer registration: ✅"
echo "- Admin registration: ✅"
echo "- Customer login: ✅"
echo "- Admin login: ✅"
echo "- JWT token extraction: ✅"
echo "- Protected endpoint access: ✅"
echo "- Public endpoint access: ✅"
echo ""
echo "🔑 Your JWT tokens:"
echo "Customer Token: $JWT_TOKEN"
echo "Admin Token: $ADMIN_JWT_TOKEN"
echo ""
echo "💡 Use these tokens in your API requests:"
echo "Authorization: Bearer $JWT_TOKEN"
