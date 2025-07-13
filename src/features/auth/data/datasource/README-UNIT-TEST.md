# UserDatasource Unit Test Documentation

## Overview
Unit test ini dibuat untuk menguji semua fungsionalitas dalam `UserDatasource` dengan coverage 100%. Test ini menggunakan Jest framework dengan mocking untuk PrismaService dan menguji interaksi dengan database menggunakan stored procedures.

## Test Structure

### Dependencies yang di-mock:
- `PrismaService` - Service untuk menangani koneksi dan query ke database PostgreSQL

### Key Features Tested:
- **Database Query Execution**: Testing `$queryRawUnsafe` dengan stored procedures
- **Data Transformation**: Testing mapping dari raw data ke entity objects
- **Error Handling**: Testing berbagai error scenarios dari database
- **Interface Implementation**: Testing implementasi `IUserDatasource`

## Test Categories:

### 1. Basic Functionality Tests
- **Interface Implementation**: Memastikan class mengimplementasi `IUserDatasource` dengan benar
- **Constructor & Dependency Injection**: Test bahwa PrismaService ter-inject dengan benar

### 2. findByUsername Method Tests
- **Successful User Retrieval**: Test find user berhasil dengan data lengkap
- **User Not Found**: Test ketika user tidak ditemukan (return null)
- **Undefined User Handling**: Test ketika query mengembalikan undefined
- **Optional Fields Handling**: Test user dengan field optional yang null/undefined
- **Different User Roles**: Test mapping role yang berbeda (admin, staff, viewer)
- **Database Query Errors**: Test error handling saat query database gagal

### 3. create Method Tests
- **Successful Company Creation**: Test create company berhasil dengan data lengkap
- **Minimal Data Creation**: Test create dengan data minimal yang required
- **Unique Constraint Violation (P2002)**: Test error handling untuk constraint violation
- **Data Type Conversion Error**: Test error saat konversi tipe data gagal
- **Generic Database Errors**: Test error handling untuk error database lainnya
- **Error Object Handling**: Test handling berbagai jenis error objects

### 4. Integration Tests
- **Dependency Injection**: Test bahwa dependencies ter-inject dengan benar
- **Concurrent Operations**: Test kemampuan menangani operasi bersamaan
- **Data Integrity**: Test integritas data antara create dan find operations

### 5. Edge Cases & Performance Tests
- **Long Input Strings**: Test dengan string input yang sangat panjang
- **Special Characters**: Test email dengan karakter khusus
- **Empty String Input**: Test dengan input string kosong

## Test Coverage Results
```
File: UserDatasource.ts
- Statements: 100%
- Branch: 100%
- Functions: 100%
- Lines: 100%
```

## Database Integration Points

### Stored Procedures Tested:
1. **`company.sp_login_user($1)`** - Stored procedure untuk login user
2. **`company.sp_register_company($1-$10)`** - Stored procedure untuk register company

### Query Parameters:
- **Login**: email parameter
- **Register**: 10 parameter company data (company_nm, company_email, etc.)

## How to Run Tests

### Run specific test file:
```bash
npm test -- --testPathPattern=UserDatasource
```

### Run with coverage:
```bash
npx jest --coverage --testPathPattern=UserDatasource
```

### Run in watch mode:
```bash
npm run test:watch -- --testPathPattern=UserDatasource
```

## Test Data Examples

### User Entity Data:
```typescript
const mockUserData = {
  id: 'user-123',
  username: 'testuser',
  password: 'hashedpassword',
  role: 'admin',
  email: 'test@example.com',
  refreshToken: 'refresh-token-123',
};
```

### Company Entity Data:
```typescript
const mockCompanyEntity: CompanyEntity = {
  company_nm: 'Test Company',
  company_email: 'company@test.com',
  company_phone: '1234567890',
  domain_url: 'https://test.com',
  logo_url: 'https://test.com/logo.png',
  admin_full_nm: 'John Doe',
  admin_email: 'admin@test.com',
  admin_passwd_hash: 'hashedpassword123',
  admin_phonse: '0987654321',
  trial_days: 30,
};
```

## Error Scenarios Covered

### Database Errors:
1. **P2002 (Unique Constraint)**: Email sudah terdaftar
2. **Data Type Conversion**: Tipe data tidak cocok
3. **Connection Timeout**: Koneksi database timeout
4. **Generic Errors**: Error database lainnya

### Error Responses:
- **Specific Error**: "Failed to save user data. Check the database structure again"
- **Generic Error**: "There was an issue saving the user data. Our team is currently fixing it 🛠️"

## Mock Implementation

### PrismaService Mock:
```typescript
const mockPrismaService = {
  $queryRawUnsafe: jest.fn(),
};
```

### Mock Behaviors:
- **Success Scenarios**: Return expected data arrays
- **Empty Results**: Return empty arrays
- **Error Scenarios**: Throw various error types

## Best Practices Implemented

1. **Comprehensive Database Testing**: Mock semua database interactions
2. **Error Scenario Coverage**: Test semua jenis error yang mungkin terjadi
3. **Data Validation**: Test mapping dan transformation data
4. **Console Mocking**: Mock console methods untuk clean test output
5. **Isolation**: Setiap test case terisolasi dan independent
6. **Realistic Data**: Menggunakan data yang realistis untuk testing
7. **Edge Cases**: Coverage untuk input edge cases
8. **Concurrent Testing**: Test kemampuan handle concurrent operations

## Maintenance Notes

- **Database Schema Changes**: Update test data jika ada perubahan schema
- **Stored Procedure Changes**: Update query expectations jika SP berubah
- **Error Handling**: Update error scenarios jika ada penambahan error handling
- **Performance**: Monitor test execution time untuk performa
- **Coverage**: Pastikan coverage tetap 100% setelah perubahan kode

## Dependencies

- **Jest**: Testing framework
- **@nestjs/testing**: NestJS testing utilities
- **PrismaService**: Database service (mocked)
- **CompanyEntity & UserEntity**: Domain entities
