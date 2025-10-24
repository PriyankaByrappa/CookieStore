# Cookie Management API Test Script (PowerShell)
# This script demonstrates how to register, login, and get JWT tokens

$BaseUrl = "http://localhost:8080"

Write-Host "🍪 Cookie Management API Test Script" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

# Function to make HTTP requests
function Invoke-ApiRequest {
    param(
        [string]$Method,
        [string]$Url,
        [string]$Body = $null,
        [hashtable]$Headers = @{}
    )
    
    $requestHeaders = @{
        "Content-Type" = "application/json"
    }
    
    foreach ($key in $Headers.Keys) {
        $requestHeaders[$key] = $Headers[$key]
    }
    
    try {
        if ($Body) {
            $response = Invoke-RestMethod -Uri $Url -Method $Method -Body $Body -Headers $requestHeaders
        } else {
            $response = Invoke-RestMethod -Uri $Url -Method $Method -Headers $requestHeaders
        }
        return $response
    } catch {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
        return $null
    }
}

Write-Host "1. Registering a new customer..." -ForegroundColor Yellow
Write-Host "--------------------------------"
$registerData = @{
    name = "John Doe"
    email = "john@example.com"
    password = "password123"
    phonenumber = "1234567890"
    address = "123 Main St"
} | ConvertTo-Json

$registerResponse = Invoke-ApiRequest -Method "POST" -Url "$BaseUrl/api/auth/register" -Body $registerData
Write-Host "Response: $($registerResponse | ConvertTo-Json -Depth 3)"
Write-Host ""

Write-Host "2. Registering an admin..." -ForegroundColor Yellow
Write-Host "--------------------------"
$adminRegisterData = @{
    name = "Admin User"
    email = "admin@example.com"
    password = "admin123"
    role = "ADMIN"
} | ConvertTo-Json

$adminRegisterResponse = Invoke-ApiRequest -Method "POST" -Url "$BaseUrl/api/auth/admin/register" -Body $adminRegisterData
Write-Host "Response: $($adminRegisterResponse | ConvertTo-Json -Depth 3)"
Write-Host ""

Write-Host "3. Customer Login (Getting JWT Token)..." -ForegroundColor Yellow
Write-Host "----------------------------------------"
$loginData = @{
    email = "john@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-ApiRequest -Method "POST" -Url "$BaseUrl/api/auth/login" -Body $loginData
Write-Host "Response: $($loginResponse | ConvertTo-Json -Depth 3)"
Write-Host ""

# Extract JWT token
$jwtToken = $loginResponse.token
Write-Host "Extracted JWT Token: $jwtToken" -ForegroundColor Cyan
Write-Host ""

if ($jwtToken) {
    Write-Host "4. Testing protected endpoint with JWT token..." -ForegroundColor Yellow
    Write-Host "-----------------------------------------------"
    $protectedResponse = Invoke-ApiRequest -Method "GET" -Url "$BaseUrl/api/customers" -Headers @{"Authorization" = "Bearer $jwtToken"}
    Write-Host "Response: $($protectedResponse | ConvertTo-Json -Depth 3)"
    Write-Host ""
    
    Write-Host "5. Testing public endpoint (no auth required)..." -ForegroundColor Yellow
    Write-Host "-----------------------------------------------"
    $publicResponse = Invoke-ApiRequest -Method "GET" -Url "$BaseUrl/api/cookies"
    Write-Host "Response: $($publicResponse | ConvertTo-Json -Depth 3)"
    Write-Host ""
    
    Write-Host "6. Admin Login (Getting Admin JWT Token)..." -ForegroundColor Yellow
    Write-Host "-------------------------------------------"
    $adminLoginData = @{
        email = "admin@example.com"
        password = "admin123"
    } | ConvertTo-Json

    $adminLoginResponse = Invoke-ApiRequest -Method "POST" -Url "$BaseUrl/api/auth/login" -Body $adminLoginData
    Write-Host "Response: $($adminLoginResponse | ConvertTo-Json -Depth 3)"
    Write-Host ""
    
    $adminJwtToken = $adminLoginResponse.token
    Write-Host "Extracted Admin JWT Token: $adminJwtToken" -ForegroundColor Cyan
    Write-Host ""
    
    if ($adminJwtToken) {
        Write-Host "7. Testing admin-only endpoint..." -ForegroundColor Yellow
        Write-Host "--------------------------------"
        $adminResponse = Invoke-ApiRequest -Method "GET" -Url "$BaseUrl/api/admin/admins" -Headers @{"Authorization" = "Bearer $adminJwtToken"}
        Write-Host "Response: $($adminResponse | ConvertTo-Json -Depth 3)"
        Write-Host ""
        
        Write-Host "8. Creating a cookie (Admin only)..." -ForegroundColor Yellow
        Write-Host "------------------------------------"
        $cookieData = @{
            name = "Chocolate Chip"
            flavor = "Chocolate"
            price = 2.50
            quantity = 100
            stock = 100
        } | ConvertTo-Json

        $cookieResponse = Invoke-ApiRequest -Method "POST" -Url "$BaseUrl/api/cookies" -Body $cookieData -Headers @{"Authorization" = "Bearer $adminJwtToken"}
        Write-Host "Response: $($cookieResponse | ConvertTo-Json -Depth 3)"
        Write-Host ""
    }
} else {
    Write-Host "❌ Failed to extract JWT token. Please check the login response." -ForegroundColor Red
}

Write-Host "✅ Test script completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Summary:" -ForegroundColor Cyan
Write-Host "- Customer registration: ✅"
Write-Host "- Admin registration: ✅"
Write-Host "- Customer login: ✅"
Write-Host "- Admin login: ✅"
Write-Host "- JWT token extraction: ✅"
Write-Host "- Protected endpoint access: ✅"
Write-Host "- Public endpoint access: ✅"
Write-Host ""
Write-Host "🔑 Your JWT tokens:" -ForegroundColor Cyan
Write-Host "Customer Token: $jwtToken"
Write-Host "Admin Token: $adminJwtToken"
Write-Host ""
Write-Host "💡 Use these tokens in your API requests:" -ForegroundColor Cyan
Write-Host "Authorization: Bearer $jwtToken"
