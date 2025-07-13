#!/bin/bash

# Test registration endpoint with valid data
echo "Testing /auth/register endpoint..."

curl -X POST \
  'http://localhost:3000/auth/register' \
  -H 'accept: */*' \
  -H 'Content-Type: application/json' \
  -d '{
  "company_nm": "Tech Corp",
  "company_email": "company@techcorp.com",
  "company_phone": "+1234567890",
  "domain_url": "https://techcorp.com",
  "logo_url": "https://techcorp.com/logo.png",
  "admin_full_nm": "John Doe",
  "admin_email": "admin@techcorp.com", 
  "admin_passwd_hash": "satu2tiga",
  "admin_phone": "+0987654321",
  "trial_days": 30
}' \
  -w "\nHTTP Status: %{http_code}\n"

echo -e "\n\n=== Testing with minimal data (only required fields) ==="

curl -X POST \
  'http://localhost:3000/auth/register' \
  -H 'accept: */*' \
  -H 'Content-Type: application/json' \
  -d '{
  "company_nm": "Minimal Corp",
  "company_email": "minimal@corp.com",
  "company_phone": "123456789",
  "domain_url": "https://minimal.com",
  "logo_url": "https://minimal.com/logo.png",
  "admin_full_nm": "Admin",
  "admin_email": "admin@minimal.com",
  "admin_passwd_hash": "password123"
}' \
  -w "\nHTTP Status: %{http_code}\n"
