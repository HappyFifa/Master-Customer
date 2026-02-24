import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { CustomerPagingUsecase } from './domain/usecase/MasterCustomerPagingUsecase';
import { CustomerCreateUsecase } from './domain/usecase/MasterCustomerCreateUsecase';
import { CustomerUpdateUsecase } from './domain/usecase/MasterCustomerUpdateUsecase';
import { CustomerDeleteUsecase } from './domain/usecase/MasterCustomerDeleteUsecase';
import { GetCustomerByIdUsecase } from './domain/usecase/GetMasterCustomerByIdUsecase';
import {
  CustomerGetAllUsecase,
  CustomerFilterOptions,
} from './domain/usecase/MasterCustomerGetAllUsecase';
import {
  CustomerBulkCreateUsecase,
  BulkCreateResult,
} from './domain/usecase/MasterCustomerBulkCreateUsecase';
import { CustomerEntity } from './domain/entity/MasterCustomerEntity';
import { CustomerRequestDto } from './presentation/dto/MasterCustomerRequestDto';
import {
  PagingDataResponse,
  PagingRequestDto,
} from 'src/core/domain/DataTransferObject';

@Injectable()
export class CustomerService {
  constructor(
    private readonly pagingUsecase: CustomerPagingUsecase,
    private readonly createUsecase: CustomerCreateUsecase,
    private readonly updateUsecase: CustomerUpdateUsecase,
    private readonly deleteUsecase: CustomerDeleteUsecase,
    private readonly getByIdUsecase: GetCustomerByIdUsecase,
    private readonly getAllUsecase: CustomerGetAllUsecase,
    private readonly bulkCreateUsecase: CustomerBulkCreateUsecase,
  ) {}

  async paging(
    filters: PagingRequestDto,
  ): Promise<PagingDataResponse<CustomerEntity>> {
    console.info({ type: 'SERVICES', filters });
    return this.pagingUsecase.execute(filters);
  }

  async create(entity: CustomerEntity): Promise<CustomerEntity> {
    return this.createUsecase.execute(entity);
  }

  async getById(id: string): Promise<CustomerEntity> {
    return this.getByIdUsecase.execute(id);
  }

  async update(entity: CustomerEntity): Promise<CustomerEntity> {
    return this.updateUsecase.execute(entity);
  }

  async delete(id: string): Promise<void> {
    return this.deleteUsecase.execute(id);
  }

  /**
   * Membuat file Excel dari data customer.
   * @param filterOptions Objek berisi kriteria filter dari controller.
   * @returns Buffer dari file Excel yang sudah dibuat.
   */
  async downloadCustomerExcel(
    filterOptions: CustomerFilterOptions,
  ): Promise<ExcelJS.Buffer> {
    // 1. Panggil use case untuk mendapatkan data dengan filter
    const customers = await this.getAllUsecase.execute(filterOptions);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Master Customer');

    // 2. Definisikan header kolom
    worksheet.columns = [
      { header: 'Customer ID', key: 'customerId', width: 15 },
      { header: 'Company ID', key: 'companyId', width: 15 },
      { header: 'Customer Name', key: 'customerNm', width: 30 },
      { header: 'Created By', key: 'createdBy', width: 20 },
      { header: 'Created Date', key: 'createdDt', width: 20 },
      { header: 'Changed By', key: 'changedBy', width: 20 },
      { header: 'Changed Date', key: 'changedDt', width: 20 },
    ];

    // 3. Tambahkan baris data
    if (customers && customers.length > 0) {
      const rows = customers.map((customer) => ({
        customerId: customer.customerId,
        companyId: customer.companyId,
        customerNm: customer.customerNm,
        createdBy: customer.createdBy,
        createdDt: customer.createdDt,
        changedBy: customer.changedBy,
        changedDt: customer.changedDt,
      }));
      worksheet.addRows(rows);
    }

    // 4. Style the header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' },
    };

    // 5. Generate buffer untuk dikirim ke controller
    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  }

  /**
   * Memproses buffer file Excel yang di-upload.
   * @param buffer Buffer dari file Excel.
   * @returns Objek laporan hasil pemrosesan.
   */
  async uploadCustomerExcel(buffer: Buffer): Promise<BulkCreateResult> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer as any);

    const worksheet = workbook.getWorksheet(1); // Ambil sheet pertama
    const customersToProcess: CustomerRequestDto[] = [];

    if (!worksheet) {
      throw new Error('Worksheet tidak ditemukan dalam file Excel');
    }

    // Iterasi setiap baris, lewati baris header (baris 1)
    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header

      // Mapping data dari sel ke DTO
      const customerDto = new CustomerRequestDto();
      // Diasumsikan urutan kolom sesuai dengan proses download
      customerDto.customerId = this.getCellValueAsString(row.getCell(1).value);
      customerDto.companyId = this.getCellValueAsString(row.getCell(2).value);
      customerDto.customerNm = this.getCellValueAsString(row.getCell(3).value);
      customerDto.createdBy =
        this.getCellValueAsString(row.getCell(4).value) || 'system';
      customerDto.changedBy =
        this.getCellValueAsString(row.getCell(6).value) || 'system';

      customersToProcess.push(customerDto);
    });

    // Panggil use case untuk validasi, cek duplikat, dan simpan ke database
    return this.bulkCreateUsecase.execute(customersToProcess);
  }

  private getCellValueAsString(cellValue: unknown): string {
    if (cellValue === null || cellValue === undefined) {
      return '';
    }
    if (typeof cellValue === 'object' && cellValue !== null) {
      return JSON.stringify(cellValue);
    }
    return String(cellValue);
  }
}
