# Solusi: Generate Individual Use Cases

## **Masalah Yang Diidentifikasi**

Sebelum optimasi, generator plop hanya memiliki satu generator `feature` yang menggunakan checkbox selection untuk use cases. Ini menyebabkan masalah:

1. **One-time Selection**: User hanya bisa pilih use cases sekali saat generate
2. **No Incremental Addition**: Tidak bisa menambah use case ke feature yang sudah ada
3. **Forced Regeneration**: Untuk menambah use case, harus re-generate seluruh feature (overwrite)

## **Solusi Yang Diimplementasikan**

### **1. Generator Baru: `add-usecase`**
```bash
npm run generate:usecase
```

Generator terpisah khusus untuk menambah individual use case ke feature yang sudah ada.

### **2. Validation & Safety**
- ✅ **Feature Existence Check**: Validasi apakah feature directory sudah ada
- ✅ **Skip If Exists**: File tidak akan overwrite jika sudah ada  
- ✅ **Manual Instructions**: Generate instruksi update manual yang diperlukan

### **3. Flexible Workflow**
```bash
# Workflow Lama (Problematic)
npm run generate:feature
# Harus pilih semua use case sekaligus
# ✅ Create, ✅ Paging, ✅ Update, ✅ Delete
# Jika lupa pilih Update -> harus regenerate semua

# Workflow Baru (Flexible)  
npm run generate:feature
# Pilih minimal: ✅ Paging saja

npm run generate:usecase  
# Tambah: Create

npm run generate:usecase
# Tambah: Update  

npm run generate:usecase
# Tambah: Delete
```

## **Fitur Generator `add-usecase`**

### **Input Parameters:**
1. **Feature Name**: Validasi feature sudah ada
2. **Use Case Type**: Pilih Create/Update/Delete/Paging
3. **Table Info**: Database table name, primary key, unique key
4. **Entity Fields**: Constructor mapping fields
5. **Include Tests**: Generate test files atau tidak

### **Generated Files:**
- ✅ Use case implementation file
- ✅ Test file (optional)
- ✅ DTO files yang diperlukan (e.g., PagingFilterDto untuk paging)
- ✅ Manual update instructions

### **Manual Update Instructions:**
Generator menghasilkan file `MANUAL_UPDATE_INSTRUCTIONS.md` dengan instruksi lengkap untuk update:

1. **Module**: Import dan provider baru
2. **Service**: Injection dan method baru
3. **Controller**: Endpoint baru
4. **Repository Interface**: Method signature
5. **Repository Implementation**: Method implementation  
6. **Datasource**: Database operations

## **Benefits**

### **1. Incremental Development**
```bash
# Phase 1: MVP with read-only
npm run generate:feature # hanya Paging

# Phase 2: Add input capability  
npm run generate:usecase # Create

# Phase 3: Add full CRUD
npm run generate:usecase # Update
npm run generate:usecase # Delete
```

### **2. Team Collaboration**
- Developer A: Generate basic feature
- Developer B: Add use case tanpa conflict
- Clear manual instructions untuk synchronization

### **3. Risk Mitigation**
- Tidak ada overwrite yang tidak diinginkan
- Test incremental per use case
- Rollback mudah jika ada masalah

### **4. Maintenance Friendly**
- Update satu use case tidak affect yang lain
- Clear separation of concerns
- Easy debugging per use case

## **Commands Summary**

| Command | Purpose | Use When |
|---------|---------|----------|
| `npm run generate` | Main menu | Pilih generator interaktif |
| `npm run generate:feature` | Complete feature | Feature baru dari nol |
| `npm run generate:usecase` | Individual use case | Tambah ke feature existing |

## **Example Scenarios**

### **Scenario 1: New Feature Development**
```bash
# Step 1: Create minimal feature
npm run generate:feature
# Input: blog-post, BlogPost, POST_ID, rowguid
# Select: ✅ Paging only

# Step 2: Add create capability when needed
npm run generate:usecase
# Feature: blog-post, Use case: Create

# Step 3: Add update capability
npm run generate:usecase  
# Feature: blog-post, Use case: Update
```

### **Scenario 2: Existing Feature Enhancement**
```bash
# Feature 'user-profile' already exists with Paging + Create
# Need to add Update and Delete

npm run generate:usecase
# Feature: user-profile, Use case: Update

npm run generate:usecase
# Feature: user-profile, Use case: Delete
```

### **Scenario 3: Prototyping**
```bash
# Start with read-only for testing
npm run generate:feature
# Select: ✅ Paging only

# Test the feature, validate requirements

# Add write operations when confirmed
npm run generate:usecase # Create
npm run generate:usecase # Update  
npm run generate:usecase # Delete
```

## **Generated File Structure**

```
src/features/existing-feature/
├── domain/usecase/
│   └── ExistingFeatureNewUsecase.ts          # NEW GENERATED
│   └── ExistingFeatureNewUsecase.spec.ts     # NEW GENERATED (optional)
├── presentation/dto/
│   └── ExistingFeaturePagingFilterDto.ts     # NEW GENERATED (if paging)
└── MANUAL_UPDATE_INSTRUCTIONS.md             # NEW GENERATED
```

Solusi ini memberikan flexibility maksimum untuk incremental development sambil tetap menjaga safety dan consistency dengan architecture pattern yang sudah ada.
