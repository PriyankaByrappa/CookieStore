# Test script for Orders and Settings functionality
Write-Host "Testing Orders and Settings Integration..." -ForegroundColor Green

# Test 1: Check if frontend builds without errors
Write-Host "`n1. Testing frontend build..." -ForegroundColor Yellow
try {
    Set-Location frontend
    $buildResult = npm run build 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Frontend builds successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Frontend build failed:" -ForegroundColor Red
        Write-Host $buildResult -ForegroundColor Red
    }
    Set-Location ..
} catch {
    Write-Host "✗ Frontend build test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Check if backend compiles
Write-Host "`n2. Testing backend compilation..." -ForegroundColor Yellow
try {
    $compileResult = mvn compile -q 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Backend compiles successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ Backend compilation failed:" -ForegroundColor Red
        Write-Host $compileResult -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Backend compilation test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Check if all required files exist
Write-Host "`n3. Checking required files..." -ForegroundColor Yellow
$requiredFiles = @(
    "frontend/src/types/order.ts",
    "frontend/src/services/orderService.ts",
    "frontend/src/components/dashboard/OrdersDashboard.tsx",
    "frontend/src/components/dashboard/OrderDetailsModal.tsx",
    "frontend/src/components/dashboard/CreateOrderModal.tsx",
    "frontend/src/components/dashboard/SettingsDashboard.tsx",
    "frontend/src/components/ui/separator.tsx"
)

$allFilesExist = $true
foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✓ $file" -ForegroundColor Green
    } else {
        Write-Host "✗ $file - MISSING" -ForegroundColor Red
        $allFilesExist = $false
    }
}

if ($allFilesExist) {
    Write-Host "✓ All required files exist" -ForegroundColor Green
} else {
    Write-Host "✗ Some required files are missing" -ForegroundColor Red
}

# Test 4: Check TypeScript compilation
Write-Host "`n4. Testing TypeScript compilation..." -ForegroundColor Yellow
try {
    Set-Location frontend
    $tscResult = npx tsc --noEmit 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ TypeScript compilation successful" -ForegroundColor Green
    } else {
        Write-Host "✗ TypeScript compilation failed:" -ForegroundColor Red
        Write-Host $tscResult -ForegroundColor Red
    }
    Set-Location ..
} catch {
    Write-Host "✗ TypeScript compilation test failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nIntegration test completed!" -ForegroundColor Green
Write-Host "`nNew Features Added:" -ForegroundColor Yellow
Write-Host "✓ Orders Management Dashboard" -ForegroundColor White
Write-Host "  - View all orders with filtering and search" -ForegroundColor White
Write-Host "  - Create new orders with customer information" -ForegroundColor White
Write-Host "  - Update order status" -ForegroundColor White
Write-Host "  - Detailed order view with items and payment info" -ForegroundColor White
Write-Host "✓ Settings Dashboard" -ForegroundColor White
Write-Host "  - Profile management" -ForegroundColor White
Write-Host "  - Notification preferences" -ForegroundColor White
Write-Host "  - Theme settings" -ForegroundColor White
Write-Host "  - Security settings" -ForegroundColor White
Write-Host "  - Business information" -ForegroundColor White
Write-Host "  - Data import/export" -ForegroundColor White

Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Start the backend: mvn spring-boot:run" -ForegroundColor White
Write-Host "2. Start the frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "3. Open http://localhost:3000 and test the new features" -ForegroundColor White
