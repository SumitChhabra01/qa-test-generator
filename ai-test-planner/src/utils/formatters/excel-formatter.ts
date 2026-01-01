import * as ExcelJS from 'exceljs';
import { TestCase } from '../../types';

export const formatTestCasesToExcel = async (testCases: TestCase[]): Promise<Buffer> => {
    if (!Array.isArray(testCases) || testCases.length === 0) {
        throw new Error('Test cases must be a non-empty array');
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Test Cases');

    // Add headers
    worksheet.columns = [
        { header: 'Test Case ID', key: 'id', width: 20 },
        { header: 'Requirement ID', key: 'requirementId', width: 20 },
        { header: 'Description', key: 'description', width: 60 },
        { header: 'Expected Result', key: 'expectedResult', width: 60 },
        { header: 'Status', key: 'status', width: 15 },
    ];

    // Style the header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
    };

    // Add test cases
    testCases.forEach((testCase) => {
        worksheet.addRow({
            id: testCase.id,
            requirementId: testCase.requirementId,
            description: testCase.description,
            expectedResult: testCase.expectedResult,
            status: testCase.status || 'not executed',
        });
    });

    // Auto-fit columns
    worksheet.columns.forEach((column) => {
        if (column.width) {
            column.width = Math.min(column.width || 10, 100);
        }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
};