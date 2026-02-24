$uri = "http://localhost:3000/customers/upload/excel"
$filePath = "test-customers-with-errors.xlsx"

# Read file as bytes
$fileBytes = [System.IO.File]::ReadAllBytes($filePath)
$fileContent = [System.Text.Encoding]::GetEncoding('iso-8859-1').GetString($fileBytes)

# Create boundary for multipart form
$boundary = [System.Guid]::NewGuid().ToString()

# Create multipart form data
$LF = "`r`n"
$bodyLines = (
    "--$boundary",
    "Content-Disposition: form-data; name=`"file`"; filename=`"test-customers-with-errors.xlsx`"",
    "Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet$LF",
    $fileContent,
    "--$boundary--$LF"
) -join $LF

# Send request
try {
    $response = Invoke-RestMethod -Uri $uri -Method POST -Body $bodyLines -ContentType "multipart/form-data; boundary=$boundary"
    Write-Host "Upload completed!" -ForegroundColor Green
    Write-Host "Success: $($response.success)" -ForegroundColor Green
    Write-Host "Failed: $($response.failed)" -ForegroundColor Yellow
    Write-Host "Total: $($response.total)" -ForegroundColor Cyan
    if ($response.errors.Count -gt 0) {
        Write-Host "Errors found:" -ForegroundColor Red
        $response.errors | ForEach-Object {
            Write-Host "  Row $($_.row): $($_.error)" -ForegroundColor Red
        }
    }
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response | Out-String)"
}
