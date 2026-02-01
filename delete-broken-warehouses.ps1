# Script xóa 2 warehouses bị lỗi font

$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTYyNWVjY2Y4ZjE2MDFiYzdmOTQxYTQiLCJ0b2tlblZlcnNpb24iOjcsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwicm9sZXMiOlsiYWRtaW4iXSwiaWF0IjoxNzY5NzY5MDczLCJleHAiOjE3NzAzNzM4NzN9.Kk-X-upnsQEiapoC6MhvShp6CHjkr23maW4iuUJcIzI"

$headers = @{
    "Authorization" = "Bearer $token"
}

# Get all warehouses
try {
    $warehouses = Invoke-RestMethod -Uri "http://localhost:5002/api/stock/warehouses" -Headers $headers
    
    # Tìm 2 warehouse bị lỗi (WH-HN-001 và WH-HN-002)
    $toDelete = $warehouses.warehouses | Where-Object { $_.code -eq "WH-HN-001" -or $_.code -eq "WH-HN-002" }
    
    Write-Host "Tìm thấy $($toDelete.Count) kho cần xóa`n" -ForegroundColor Yellow
    
    foreach ($warehouse in $toDelete) {
        $deleteUrl = "http://localhost:5002/api/stock/warehouses/$($warehouse._id)"
        try {
            $result = Invoke-RestMethod -Uri $deleteUrl -Method Delete -Headers $headers
            Write-Host "✅ Đã xóa: $($warehouse.code) - $($warehouse.name)" -ForegroundColor Green
        } catch {
            Write-Host "❌ Lỗi xóa $($warehouse.code): $($_.Exception.Message)" -ForegroundColor Red
        }
    }
    
    Write-Host "`n✅ Hoàn tất!" -ForegroundColor Green
} catch {
    Write-Host "❌ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
}
