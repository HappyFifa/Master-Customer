# PLOP Generator untuk NestJS Clean Architecture (OPTIMIZED)

Generator ini telah dioptimasi berdasarkan analisa feature `master-plan` yang menggunakan Clean Architecture pattern dengan struktur yang konsisten dan sesuai dengan best practices project.

## Instalasi

Generator sudah terinstall dengan dependency PLOP. Untuk menggunakan generator:

```bash
#install dulu
npm install --save-dev plop

npm run generate
# atau
npm run generate:feature
```

## Optimasi yang Telah Dilakukan

### 1. **Struktur Directory yang Konsisten**
- Controller dan Module sekarang ditempatkan di folder `presentation/`
- Repository implementation di folder `data/`
- Interface repository tetap di `domain/repository/`
- Mengikuti Clean Architecture pattern yang ketat

### 2. **Naming Convention yang Diperbaiki**
- Datasource menggunakan nama `{FeatureName}PrismaDatasource`
- Konsisten dengan penamaan di master-plan
- Repository dan interface menggunakan pattern yang sama

### 3. **Template DTO yang Lengkap**
- `RequestDto` dengan validasi lengkap menggunakan `@Expose()`, `@Type()`, `@ApiProperty()`
- `ResponseDto` dengan transformation dan serialization
- `PagingFilterDto` dengan validasi query parameters yang ketat
- Sesuai dengan implementation di master-plan

### 4. **Controller Enhancement**
- Query parameter validation yang ketat
- Error handling untuk unknown parameters
- Request object injection untuk advanced validation
- Konsisten dengan pattern master-plan

### 5. **Dependency Injection yang Benar**
- Menggunakan string-based injection untuk repository interface
- Provider configuration yang tepat di module
- Sesuai dengan pattern yang digunakan di master-plan

## Struktur Yang Dihasilkan

Generator akan membuat feature lengkap dengan struktur sebagai berikut:

```
src/features/{feature-name}/
├── {feature-name}.service.ts             # Service layer (root level)
├── presentation/
│   ├── {feature-name}.controller.ts      # REST API Controller
│   ├── {feature-name}.module.ts          # NestJS Module
│   └── dto/
│       ├── {FeatureName}RequestDto.ts    # Request DTO dengan validasi lengkap
│       ├── {FeatureName}ResponseDto.ts   # Response DTO dengan transformation
│       ├── {FeatureName}PagingFilterDto.ts # Paging & Filter DTO
│       └── {FeatureName}{UniqueKey}ParamDto.ts # Parameter DTO
├── domain/
│   ├── entity/
│   │   └── {FeatureName}Entity.ts        # Domain Entity dengan constructor lengkap
│   ├── repository/
│   │   └── I{FeatureName}Repository.ts   # Repository Interface
│   └── usecase/
│       ├── {FeatureName}PagingUsecase.ts # Pagination Use Case
│       ├── {FeatureName}CreateUsecase.ts # Create Use Case
│       ├── {FeatureName}UpdateUsecase.ts # Update Use Case
│       ├── {FeatureName}DeleteUsecase.ts # Delete Use Case
│       └── Get{FeatureName}ByIdUsecase.ts # Get By ID Use Case (BARU)
└── data/
    ├── {FeatureName}Repository.ts        # Repository Implementation
    └── datasource/
        └── {FeatureName}PrismaDatasource.ts # Prisma Data Source
```

## Fitur Generator yang Dioptimasi

### 1. Clean Architecture Pattern
- **Domain Layer**: Entity dengan constructor lengkap, Repository Interface, Use Cases
- **Data Layer**: Repository implementation dan Datasource dengan Prisma ORM
- **Presentation Layer**: Controller, Module, dan DTOs dengan validasi lengkap

### 2. Enhanced NestJS Best Practices
- Dependency Injection dengan string-based provider untuk interfaces
- Swagger documentation yang lengkap dan konsisten
- Authentication guards dengan proper configuration
- Exception handling yang robust
- Request validation yang ketat

### 3. Advanced CRUD Operations
- **GET /**: Pagination dengan search, filter, sorting, field selection
- **GET /:id**: Get by unique identifier dengan proper error handling  
- **POST /**: Create dengan validation dan transformation
- **PUT /:id**: Update dengan validation dan error handling
- **DELETE /:id**: Delete dengan proper response

### 4. Enhanced Features
- Query parameter validation yang ketat (menolak unknown parameters)
- Field selection yang fleksibel
- Advanced filtering dan searching
- Comprehensive error handling dengan BadRequestException
- UUID support untuk unique identifiers
- Proper DTO transformation dengan class-transformer

### 5. Testing Support yang Lengkap
Generator akan membuat file test lengkap jika dipilih:
- Controller tests dengan proper mocking
- Service tests dengan dependency injection
- Repository tests dengan datasource mocking
- Use case tests dengan repository mocking
- Datasource tests dengan Prisma mocking
- DTO validation tests
- Entity tests

## Parameter Generator

Ketika menjalankan generator, Anda akan diminta:

1. **Feature Name**: Nama feature dalam kebab-case (e.g., `user-profile`)
2. **Table Name**: Nama tabel database dalam PascalCase (e.g., `UserProfile`)
3. **Primary Key**: Field primary key (e.g., `USER_ID`)
4. **Unique Key**: Field unique identifier (default: `rowguid`)
5. **Searchable Fields**: Fields yang bisa dicari, comma-separated (e.g., `NAME,CODE`)
6. **Entity Fields**: Fields untuk entity constructor mapping (e.g., `item.NAME,item.CODE`)
7. **Include Auth**: Apakah menggunakan authentication guards
8. **Include Swagger**: Apakah menggunakan Swagger documentation
9. **Include Tests**: Apakah membuat file test
10. **Usecases**: Pilih use cases yang akan digenerate (Create, Paging, Update, Delete)

## Contoh Penggunaan

### 1. Generate Feature Baru (Complete)
```bash
npm run generate:feature
# atau
npm run generate
# pilih "feature"
```

### 2. Menambah Use Case ke Feature Yang Sudah Ada
```bash
npm run generate:usecase
# atau  
npm run generate
# pilih "add-usecase"
```

### Workflow Yang Direkomendasikan:

#### **Scenario A: Feature Baru**
```bash
# Step 1: Generate feature dengan use case minimal
npm run generate:feature
# Pilih hanya: ✅ Paging (Read) 

# Step 2: Tambahkan use case lain secara bertahap
npm run generate:usecase
# Pilih: Create

npm run generate:usecase  
# Pilih: Update

npm run generate:usecase
# Pilih: Delete
```

#### **Scenario B: Feature Sudah Ada, Butuh Use Case Tambahan**
```bash
# Feature 'user-profile' sudah ada dengan Paging + Create
# Ingin menambah Update dan Delete

npm run generate:usecase
# Feature name: user-profile
# Use case: Update

npm run generate:usecase
# Feature name: user-profile  
# Use case: Delete
```

## Keuntungan Approach Ini

### 1. **Flexibility**
- Generate feature minimal dulu, tambah use case sesuai kebutuhan
- Tidak perlu regenerate seluruh feature
- Bisa test satu use case dulu sebelum menambah yang lain

### 2. **Safety**  
- Tidak overwrite file yang sudah ada
- Manual instructions untuk update yang diperlukan
- Kontrol penuh atas kode yang di-generate

### 3. **Incremental Development**
- Start dengan read-only feature (paging)
- Tambah create ketika butuh input
- Tambah update/delete ketika mature

### 4. **Team Collaboration**
- Developer A bisa generate basic feature
- Developer B bisa add use case tanpa conflict
- Clear instructions untuk manual updates

## Generator Commands

| Command | Purpose | Description |
|---------|---------|-------------|
| `npm run generate` | Main menu | Pilih generator yang ingin digunakan |
| `npm run generate:feature` | Complete feature | Generate feature lengkap dengan multiple use cases |
| `npm run generate:usecase` | Add use case | Tambah individual use case ke feature existing |

## Manual Updates Required

Setelah menggunakan `generate:usecase`, Anda perlu melakukan update manual pada:

1. **Module**: Tambah import dan provider untuk use case baru
2. **Service**: Tambah injection dan method untuk use case baru  
3. **Controller**: Tambah endpoint untuk use case baru
4. **Repository Interface**: Tambah method signature jika belum ada
5. **Repository Implementation**: Tambah method implementation
6. **Datasource**: Tambah database operation method

File `MANUAL_UPDATE_INSTRUCTIONS.md` akan di-generate dengan instruksi lengkap.
npm run generate:feature

# Input:
# Feature name: product-category
# Table name: PRODUCT_CATEGORY
# Primary key: CATEGORY_ID
# Unique key: rowguid
# Include auth: Yes
# Include Swagger: Yes
# Include tests: Yes
```

Akan menghasilkan feature lengkap untuk `product-category`.

## Penyesuaian Setelah Generate

Setelah generator selesai, Anda perlu:

1. **Update Entity Constructor**: Sesuaikan parameter constructor dengan field database
2. **Update DTOs**: Tambahkan validation rules sesuai kebutuhan
3. **Update Datasource**: Sesuaikan mapping database field ke entity
4. **Update Search Logic**: Sesuaikan field yang bisa di-search
5. **Update Service**: Sesuaikan logic create entity dari DTO

## Struktur Berdasarkan Master Defect

Generator ini dibuat berdasarkan analisa feature `master-defect` yang memiliki:

- **Entity**: `MasterDefectEntity` dengan field `areaId`, `dfctId`, `idfctNo`, `idfct`, `rowguid`
- **Repository Pattern**: Interface dan implementasi terpisah
- **Use Case Pattern**: Satu use case per operasi (Create, Read, Update, Delete)
- **Prisma Integration**: Menggunakan Prisma ORM untuk database operations
- **Comprehensive Error Handling**: NotFoundException, ConflictException, InternalServerErrorException
- **Advanced Pagination**: Dengan search, filter, sorting, field selection

## Best Practices

1. **Naming Convention**:
   - Feature name: kebab-case
   - Class name: PascalCase
   - File name: kebab-case atau PascalCase sesuai konvensi

2. **Error Handling**:
   - Selalu handle database errors
   - Gunakan appropriate HTTP status codes
   - Log errors untuk debugging

3. **Validation**:
   - Gunakan class-validator untuk DTOs
   - Validate di controller level
   - Return meaningful error messages

4. **Testing**:
   - Mock dependencies di unit tests
   - Test edge cases dan error scenarios
   - Maintain high test coverage

## Kustomisasi Template

Template PLOP tersimpan di folder `plop-templates/`. Anda bisa memodifikasi template sesuai kebutuhan project.

## Troubleshooting

### Generator tidak berjalan
```bash
# Pastikan PLOP terinstall
npm install --save-dev plop

# Jalankan generator
npm run generate
```

### Template error
- Cek syntax di file template `.hbs`
- Pastikan semua variable tersedia di context
- Cek file `plopfile.js` untuk konfigurasi generator

### File tidak terbuat
- Pastikan permission folder
- Cek path di konfigurasi generator
- Pastikan template file ada di `plop-templates/`
