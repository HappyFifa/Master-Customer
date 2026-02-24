const ExcelJS = require('exceljs');
const fs = require('fs');

async function createTestExcel() {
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

  // Sample data
  worksheet.addRow({
    customerId: 'TEST001',
    companyId: 'COMP001',
    customerNm: 'PT. Test Customer 1',
    createdBy: 'admin',
    createdDt: new Date(),
    changedBy: 'admin',
    changedDt: new Date(),
  });

  worksheet.addRow({
    customerId: 'TEST002',
    companyId: 'COMP001',
    customerNm: 'PT. Test Customer 2',
    createdBy: 'admin',
    createdDt: new Date(),
    changedBy: 'admin',
    changedDt: new Date(),
  });

  // Save file
  await workbook.xlsx.writeFile('test-customers.xlsx');
  console.log('Test Excel file created: test-customers.xlsx');
}

createTestExcel().catch(console.error);
