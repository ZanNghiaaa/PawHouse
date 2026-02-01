# Script tạo Warehouse với tên tiếng Anh (tránh lỗi encoding)

$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2OTYyNWVjY2Y4ZjE2MDFiYzdmOTQxYTQiLCJ0b2tlblZlcnNpb24iOjcsImVtYWlsIjoiYWRtaW5AZ21haWwuY29tIiwicm9sZXMiOlsiYWRtaW4iXSwiaWF0IjoxNzY5NzY5MDczLCJleHAiOjE3NzAzNzM4NzN9.Kk-X-upnsQEiapoC6MhvShp6CHjkr23maW4iuUJcIzI"
$url = "http://localhost:5002/api/stock/warehouses"

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

$body = @{
    name = "Kho Hanoi"
    code = "WH-HN-003"
    address = @{
        street = "123 Pho Hue"
        city = "Hanoi"
        state = "Hanoi"
        zipCode = "100000"
        country = "Vietnam"
    }
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ContentType "application/json"
    Write-Host "Success!" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 5
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host $_.ErrorDetails.Message -ForegroundColor Red
    }
}
