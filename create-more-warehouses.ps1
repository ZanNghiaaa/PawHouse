# Script tạo 2 warehouses: Can Tho và Sai Gon

$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTYyNWVjY2Y4ZjE2MDFiYzdmOTQxYTQiLCJ0b2tlblZlcnNpb24iOjcsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwicm9sZXMiOlsiYWRtaW4iXSwiaWF0IjoxNzY5NzY5MDczLCJleHAiOjE3NzAzNzM4NzN9.Kk-X-upnsQEiapoC6MhvShp6CHjkr23maW4iuUJcIzI"
$url = "http://localhost:5002/api/stock/warehouses"

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

# Warehouse 1: Can Tho
$body1 = @{
    name = "Kho Can Tho"
    code = "WH-CT-001"
    address = @{
        street = "456 Nguyen Van Cu"
        city = "Can Tho"
        state = "Can Tho"
        zipCode = "900000"
        country = "Vietnam"
    }
} | ConvertTo-Json

Write-Host "`n=== Tạo Kho Can Tho ===" -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body1 -ContentType "application/json"
    Write-Host "✅ Tạo Kho Can Tho thành công!" -ForegroundColor Green
    Write-Host "   ID: $($response.warehouse._id)"
    Write-Host "   Code: $($response.warehouse.code)"
} catch {
    Write-Host "❌ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
}

# Warehouse 2: Sai Gon
$body2 = @{
    name = "Kho Sai Gon"
    code = "WH-SG-001"
    address = @{
        street = "789 Le Lai"
        city = "Ho Chi Minh"
        state = "Ho Chi Minh"
        zipCode = "700000"
        country = "Vietnam"
    }
} | ConvertTo-Json

Write-Host "`n=== Tạo Kho Sai Gon ===" -ForegroundColor Cyan
try {
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body2 -ContentType "application/json"
    Write-Host "✅ Tạo Kho Sai Gon thành công!" -ForegroundColor Green
    Write-Host "   ID: $($response.warehouse._id)"
    Write-Host "   Code: $($response.warehouse.code)"
} catch {
    Write-Host "❌ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n✅ Hoàn tất! Đã tạo xong 2 kho." -ForegroundColor Green
