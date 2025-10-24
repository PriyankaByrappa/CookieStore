# Test script to verify frontend-backend integration
Write-Host "Testing Cookie Management API Integration..." -ForegroundColor Green

# Test 1: Check if backend is running
Write-Host "`n1. Testing backend connectivity..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/cookies" -Method GET -ErrorAction Stop
    Write-Host "✓ Backend is running and accessible" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json -Depth 2)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Backend is not accessible: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please start the backend with: mvn spring-boot:run" -ForegroundColor Yellow
    exit 1
}

# Test 2: Test CORS headers
Write-Host "`n2. Testing CORS configuration..." -ForegroundColor Yellow
try {
    $headers = @{
        'Origin' = 'http://localhost:3000'
        'Access-Control-Request-Method' = 'GET'
        'Access-Control-Request-Headers' = 'Content-Type'
    }
    $response = Invoke-WebRequest -Uri "http://localhost:8080/api/cookies" -Method OPTIONS -Headers $headers -ErrorAction Stop
    Write-Host "✓ CORS preflight request successful" -ForegroundColor Green
    Write-Host "CORS Headers: $($response.Headers | ConvertTo-Json)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ CORS preflight failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Test authentication endpoint
Write-Host "`n3. Testing authentication endpoint..." -ForegroundColor Yellow
try {
    $loginData = @{
        email = "test@example.com"
        password = "password123"
    } | ConvertTo-Json -Compress
    
    $response = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method POST -Body $loginData -ContentType "application/json" -ErrorAction Stop
    Write-Host "✓ Authentication endpoint is working" -ForegroundColor Green
    Write-Host "Response: $($response | ConvertTo-Json -Depth 2)" -ForegroundColor Cyan
} catch {
    Write-Host "✗ Authentication failed (expected if no users exist): $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`nIntegration test completed!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start the frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "2. Start the backend: mvn spring-boot:run" -ForegroundColor White
Write-Host "3. Open http://localhost:3000 in your browser" -ForegroundColor White
