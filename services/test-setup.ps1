# Test if all services can be started
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Testing PawCare Services Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check package.json
Write-Host "[1/4] Checking package.json..." -ForegroundColor Yellow
if (Test-Path "package.json") {
    Write-Host "  OK - package.json found" -ForegroundColor Green
} else {
    Write-Host "  ERROR - Must run from services/ directory" -ForegroundColor Red
    exit 1
}

# Check node_modules
Write-Host ""
Write-Host "[2/4] Checking node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "  OK - Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "  ERROR - Run: npm install" -ForegroundColor Red
    exit 1
}

# Check services
Write-Host ""
Write-Host "[3/4] Checking services..." -ForegroundColor Yellow

$services = @("auth-service", "product-service", "post-service")
$allOk = $true

foreach ($service in $services) {
    if (Test-Path $service) {
        Write-Host "  OK - $service found" -ForegroundColor Green
        
        if (Test-Path "$service/node_modules") {
            Write-Host "       Dependencies installed" -ForegroundColor Green
        } else {
            Write-Host "       WARNING - Run: npm run install:all" -ForegroundColor Yellow
            $allOk = $false
        }
        
        if (Test-Path "$service/.env") {
            Write-Host "       .env configured" -ForegroundColor Green
        } else {
            Write-Host "       WARNING - Copy .env.example to .env" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ERROR - $service not found" -ForegroundColor Red
        $allOk = $false
    }
}

# Check ports
Write-Host ""
Write-Host "[4/4] Checking ports..." -ForegroundColor Yellow

$ports = @(5001, 5002, 5003)
foreach ($port in $ports) {
    try {
        $connection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($connection) {
            Write-Host "  WARNING - Port $port is in use" -ForegroundColor Yellow
        } else {
            Write-Host "  OK - Port $port is available" -ForegroundColor Green
        }
    } catch {
        Write-Host "  OK - Port $port is available" -ForegroundColor Green
    }
}

# Summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
if ($allOk) {
    Write-Host "Setup looks good! Run: npm run dev" -ForegroundColor Green
} else {
    Write-Host "Please fix warnings above" -ForegroundColor Yellow
}
Write-Host "========================================" -ForegroundColor Cyan
