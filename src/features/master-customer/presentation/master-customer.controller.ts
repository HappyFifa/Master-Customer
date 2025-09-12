// src/features/master-customer/presentation/master-customer.controller.ts
import {
  Controller,
  Get,
  Param,
  Post,
  Put,
  Delete,
  Body,
  Query,
  Inject,
  UsePipes,
  ValidationPipe,
  BadRequestException,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { CustomerService } from '../master-customer.service';
import { CustomerRequestDto } from './dto/MasterCustomerRequestDto';
import { CustomerEntity } from '../domain/entity/MasterCustomerEntity';
import { PagingRequestDto } from '@/core/domain/DataTransferObject';

@ApiTags('customer')
@ApiBearerAuth('access-token')
// @Auth('admin')
@Controller('customers')
export class CustomerController {
  constructor(
    @Inject(CustomerService)
    private readonly service: CustomerService,
  ) {}

  @Get()
  @ApiOperation({
    summary:
      'Get all customers with pagination, search, sorting, and filtering',
  })
  @ApiResponse({ status: 200, description: 'Customers retrieved successfully' })
  async findAll(@Query() filters: PagingRequestDto) {
    console.info({ type: 'CONTROLLER', filters });
    return this.service.paging(filters);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new customer' })
  @ApiBody({ type: CustomerRequestDto })
  @ApiResponse({ status: 201, description: 'Customer created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @UsePipes(new ValidationPipe({ transform: true }))
  async create(@Body() dto: CustomerRequestDto) {
    try {
      // Mapping DTO ke entity
      const entity = new CustomerEntity(
        dto.customerId,
        dto.companyId, // temporary default
        dto.customerNm,
        dto.createdBy,
        dto.createdDt ? new Date(dto.createdDt) : new Date(),
        dto.changedBy,
        dto.changedDt ? new Date(dto.changedDt) : new Date(),
      );
      return await this.service.create(entity);
    } catch (err: unknown) {
      // Handle specific known errors
      if (err instanceof Error && err.message) {
        // Database constraint errors (e.g., duplicate customer ID)
        if (err.message.includes('Customer dengan ID')) {
          throw new BadRequestException(err.message);
        }
        // Other specific error messages
        if (err.message.includes('Invalid')) {
          throw new BadRequestException(err.message);
        }
      }
      // Generic error for unknown issues
      throw new BadRequestException('Terjadi kesalahan saat membuat customer');
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async findOne(@Param('id') id: string) {
    return this.service.getById(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a customer by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Customer ID' })
  @ApiBody({ type: CustomerRequestDto })
  @ApiResponse({ status: 200, description: 'Customer updated' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async update(@Param('id') id: string, @Body() dto: CustomerRequestDto) {
    // Mapping DTO ke entity
    const entity = new CustomerEntity(
      id,
      dto.companyId,
      dto.customerNm,
      dto.createdBy,
      dto.createdDt ? new Date(dto.createdDt) : new Date(),
      dto.changedBy,
      dto.changedDt ? new Date(dto.changedDt) : new Date(),
    );
    return this.service.update(entity);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a customer by ID' })
  @ApiParam({ name: 'id', type: String, description: 'Customer ID' })
  @ApiResponse({ status: 200, description: 'Customer deleted' })
  @ApiResponse({ status: 404, description: 'Customer not found' })
  async delete(@Param('id') id: string) {
    return this.service.delete(id);
  }

  /**
   * Endpoint untuk men-download data customer dalam format Excel.
   * Menerima query params untuk filtering.
   * Contoh: GET /customers/download/excel?search=jaya&startDate=2025-01-01
   */
  @Get('download/excel')
  @ApiOperation({ summary: 'Download customer data as Excel file' })
  @ApiResponse({
    status: 200,
    description: 'Excel file downloaded successfully',
    content: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
        schema: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  async downloadExcel(
    @Res() res: Response,
    @Query('search') search?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filterOptions = { search, startDate, endDate };
    const buffer = await this.service.downloadCustomerExcel(filterOptions);

    // Set header agar file di-download oleh browser
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=master_customer_${new Date().toISOString().split('T')[0]}.xlsx`,
    );

    res.send(buffer);
  }

  /**
   * Endpoint untuk meng-upload file Excel berisi data customer.
   * Menggunakan FileInterceptor untuk menangani form-data dengan field bernama 'file'.
   * @returns Laporan hasil upload dalam format JSON.
   */
  @Post('upload/excel')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload customer data from Excel file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Excel file with customer data',
    type: 'multipart/form-data',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Excel file (.xlsx) with customer data',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'File uploaded and processed successfully',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'number' },
        failed: { type: 'number' },
        total: { type: 'number' },
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              row: { type: 'number' },
              error: { type: 'string' },
              data: { type: 'object' },
            },
          },
        },
      },
    },
  })
  async uploadExcel(@UploadedFile() file: Express.Multer.File) {
    // Memeriksa apakah file ada
    if (!file) {
      throw new BadRequestException(
        'File tidak ditemukan! Pastikan untuk mengupload file Excel.',
      );
    }

    // Memeriksa format file
    if (!file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException(
        'Format file tidak valid! Harap upload file Excel (.xlsx atau .xls).',
      );
    }

    // Memanggil service untuk memproses buffer dari file
    return this.service.uploadCustomerExcel(file.buffer);
  }
}
