# Script xóa tất cả warehouses

$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTYyNWVjY2Y4ZjE2MDFiYzdmOTQxYTQiLCJ0b2tlblZlcnNpb24iOjcsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwicm9sZXMiOlsiYWRtaW4iXSwiaWF0IjoxNzY5NzY5MDczLCJleHAiOjE3NzAzNzM4NzN9.Kk-X-upnsQEiapoC6MhvShp6CHjkr23maW4iuUJcIzI"

# Get all warehouses
$headers = @{
    "Authorization" = "Bearer $token"
}

try {
    $warehouses = Invoke-RestMethod -Uri "http://localhost:5002/api/stock/warehouses" -Headers $headers
    
    Write-Host "Tìm thấy $($warehouses.warehouses.Count) kho" -ForegroundColor Yellow
    
    foreach ($warehouse in $warehouses.warehouses) {
        $deleteUrl = "http://localhost:5002/api/stock/warehouses/$($warehouse._id)"
        try {
            Invoke-RestMethod -Uri $deleteUrl -Method Delete -Headers $headers
            Write-Host "✅ Đã xóa: $($warehouse.name) ($($warehouse.code))" -ForegroundColor Green
        } catch {
            Write-Host "❌ Lỗi xóa $($warehouse.code): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
} catch {
    Write-Host "❌ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
}
