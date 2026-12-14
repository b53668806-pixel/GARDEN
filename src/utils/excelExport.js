import * as XLSX from 'xlsx';

// Ma'lumotlar massivini Excel (.xlsx) fayl sifatida yuklab olish
export function exportToExcel(rows, fileName = 'hisobot', sheetName = "Ma'lumotlar") {
  if (!Array.isArray(rows) || rows.length === 0) {
    return false;
  }
  const worksheet = XLSX.utils.json_to_sheet(rows);
  // Ustun kengliklarini matn uzunligiga qarab avtomatik moslash
  const headers = Object.keys(rows[0]);
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => String(r[header] ?? '').length)
    );
    return { wch: Math.min(Math.max(maxLen + 4, 12), 42) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
  return true;
}
