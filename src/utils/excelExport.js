import * as XLSX from 'xlsx';

// Ma'lumotlar massivini Excel (.xlsx) fayl sifatida yuklab olish (sonlar haqiqiy numeric katakda saqlanadi)
export function exportToExcel(rows, fileName = 'hisobot', sheetName = "Ma'lumotlar") {
  if (!Array.isArray(rows) || rows.length === 0) {
    return false;
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const headers = Object.keys(rows[0]);

  // Raqamli kataklarga Excel formatini qo'llash (SUM va formulalar ishlashi uchun tipi 'n' bo'lib qoladi)
  const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  for (let R = range.s.r + 1; R <= range.e.r; R++) {
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = worksheet[addr];
      if (cell && cell.t === 'n') {
        cell.z = Number.isInteger(cell.v) ? '#,##0' : '#,##0.##';
      }
    }
  }

  // Ustun kengliklarini matn uzunligiga qarab avtomatik moslash
  worksheet['!cols'] = headers.map((header) => {
    const maxLen = Math.max(
      header.length,
      ...rows.map((r) => {
        const val = r[header];
        if (typeof val === 'number') {
          return val.toLocaleString('en-US').length + 2;
        }
        return String(val ?? '').length;
      })
    );
    return { wch: Math.min(Math.max(maxLen + 4, 12), 42) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
  return true;
}
