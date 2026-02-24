const ExcelJS = require('exceljs');

async function createTestExcelWithErrors() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Customers');

  // Header
  worksheet.columns = [
    { header: 'Customer ID', key: 'customerId', width: 15 },
    { header: 'Company ID', key: 'companyId', width: 15 },
    { header: 'Customer Name', key: 'customerNm', width: 30 },
    { header: 'Created By', key: 'createdBy', width: 15 },
    { header: 'Created Date', key: 'createdDt', width: 20 },
    { header: 'Changed By', key: 'changedBy', width: 15 },
    { header: 'Changed Date', key: 'changedDt', width: 20 },
  ];

  // Valid data
  worksheet.addRow({
    customerId: 'NEW001',
    companyId: 'COMP001',
    customerNm: 'PT. New Customer 1',
    createdBy: 'admin',
    createdDt: new Date(),
    changedBy: 'admin',
    changedDt: new Date(),
  });

  // Invalid data - missing required field
  worksheet.addRow({
    customerId: '', // empty customer ID
    companyId: 'COMP001',
    customerNm: 'PT. Invalid Customer',
    createdBy: 'admin',
    createdDt: new Date(),
    changedBy: 'admin',
    changedDt: new Date(),
  });

  // Duplicate data
  worksheet.addRow({
    customerId: 'TEST001', // duplicate from previous upload
    companyId: 'COMP001',
    customerNm: 'PT. Duplicate Customer',
    createdBy: 'admin',
    createdDt: new Date(),
    changedBy: 'admin',
    changedDt: new Date(),
  });

  // Save file
  await workbook.xlsx.writeFile('test-customers-with-errors.xlsx');
  console.log('Test Excel file with errors created: test-customers-with-errors.xlsx');
}

createTestExcelWithErrors().catch(console.error);
