import ExcelJS from 'exceljs';

export function toCsv(rows: Array<Record<string, unknown>>) {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const body = rows.map((row) => headers.map((header) => JSON.stringify(row[header] ?? '')).join(','));
  return [headers.join(','), ...body].join('\n');
}

export interface ProfitSummaryRow {
  storeName: string;
  month: string;
  income: number;
  expense: number;
  profit: number;
}

export async function generateProfitExcel(data: ProfitSummaryRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('利润汇总');

  worksheet.columns = [
    { header: '门店', key: 'storeName', width: 20 },
    { header: '月份', key: 'month', width: 15 },
    { header: '收入(元)', key: 'income', width: 15 },
    { header: '支出(元)', key: 'expense', width: 15 },
    { header: '利润(元)', key: 'profit', width: 15 }
  ];

  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, size: 12 };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F4FE' } };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

  data.forEach((row) => {
    worksheet.addRow({
      storeName: row.storeName,
      month: row.month,
      income: Number(row.income.toFixed(2)),
      expense: Number(row.expense.toFixed(2)),
      profit: Number(row.profit.toFixed(2))
    });
  });

  const dataRows = worksheet.getRows(2, data.length) || [];
  dataRows.forEach((row) => {
    row.alignment = { horizontal: 'center', vertical: 'middle' };
    const profitCell = row.getCell('profit');
    if (Number(profitCell.value) >= 0) {
      profitCell.font = { color: { argb: 'FF67C23A' } };
    } else {
      profitCell.font = { color: { argb: 'FFF56C6C' } };
    }
  });

  if (data.length > 0) {
    const totalRow = worksheet.addRow({
      storeName: '合计',
      month: '-',
      income: Number(data.reduce((sum, row) => sum + row.income, 0).toFixed(2)),
      expense: Number(data.reduce((sum, row) => sum + row.expense, 0).toFixed(2)),
      profit: Number(data.reduce((sum, row) => sum + row.profit, 0).toFixed(2))
    });
    totalRow.font = { bold: true };
    totalRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F2F5' } };
    totalRow.alignment = { horizontal: 'center', vertical: 'middle' };
    const totalProfitCell = totalRow.getCell('profit');
    if (Number(totalProfitCell.value) >= 0) {
      totalProfitCell.font = { bold: true, color: { argb: 'FF67C23A' } };
    } else {
      totalProfitCell.font = { bold: true, color: { argb: 'FFF56C6C' } };
    }
  }

  worksheet.eachRow((row) => {
    row.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as Buffer;
}
