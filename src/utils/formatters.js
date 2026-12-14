import dayjs from 'dayjs';

// O'zbekcha oy nomlari
export const UZ_MONTHS = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'Iyun',
  'Iyul',
  'Avgust',
  'Sentabr',
  'Oktabr',
  'Noyabr',
  'Dekabr',
];

// O'zbekcha hafta kunlari
export const UZ_WEEKDAYS = [
  { key: 'dushanba', label: 'Dushanba', short: 'Du' },
  { key: 'seshanba', label: 'Seshanba', short: 'Se' },
  { key: 'chorshanba', label: 'Chorshanba', short: 'Ch' },
  { key: 'payshanba', label: 'Payshanba', short: 'Pa' },
  { key: 'juma', label: 'Juma', short: 'Ju' },
  { key: 'shanba', label: 'Shanba', short: 'Sh' },
];

// Pul summasini "1 000 000 so'm" ko'rinishida formatlash
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const formatted = Math.abs(Math.round(num))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${isNegative ? '-' : ''}${formatted} so'm`;
}

// Sanani "kun.oy.yil" formatida chiqarish
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = dayjs(dateStr);
  return d.isValid() ? d.format('DD.MM.YYYY') : '—';
}

// Sana va vaqtni chiqarish
export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = dayjs(dateStr);
  return d.isValid() ? d.format('DD.MM.YYYY HH:mm') : '—';
}

// YYYY-MM formatini "Dekabr 2026" ko'rinishiga o'girish
export function formatMonth(monthKey) {
  if (!monthKey || !monthKey.includes('-')) return monthKey || '—';
  const [year, month] = monthKey.split('-');
  const monthIdx = parseInt(month, 10) - 1;
  if (monthIdx < 0 || monthIdx > 11) return monthKey;
  return `${UZ_MONTHS[monthIdx]} ${year}`;
}

// Tug'ilgan sanadan yoshni hisoblash
export function calculateAge(birthDate) {
  if (!birthDate) return 0;
  const birth = dayjs(birthDate);
  if (!birth.isValid()) return 0;
  return Math.max(0, dayjs().diff(birth, 'year'));
}

// Ishga kirgan sanadan tajribani hisoblash (yil ko'rinishida)
export function calculateExperience(hireDate) {
  if (!hireDate) return '1 yil';
  const years = dayjs().diff(dayjs(hireDate), 'year');
  if (years <= 0) {
    const months = Math.max(1, dayjs().diff(dayjs(hireDate), 'month'));
    return `${months} oy`;
  }
  return `${years} yil`;
}

// Telefon raqamini avtomatik "+998 XX XXX XX XX" ko'rinishiga keltirish
export function formatPhoneInput(value) {
  const digits = String(value || '').replace(/\D/g, '');
  let body = digits;
  if (body.startsWith('998')) {
    body = body.slice(3);
  }
  body = body.slice(0, 9);
  if (!body.length && !value) return '';
  let result = '+998';
  if (body.length > 0) result += ' ' + body.slice(0, 2);
  if (body.length > 2) result += ' ' + body.slice(2, 5);
  if (body.length > 5) result += ' ' + body.slice(5, 7);
  if (body.length > 7) result += ' ' + body.slice(7, 9);
  return result;
}

// Bugungi hafta kunining kalitini olish (dam olish kunlarida dushanba qaytariladi)
export function getTodayWeekdayKey() {
  const day = dayjs().day(); // 0 = Yakshanba, 1 = Dushanba ... 6 = Shanba
  const map = {
    1: 'dushanba',
    2: 'seshanba',
    3: 'chorshanba',
    4: 'payshanba',
    5: 'juma',
  };
  return map[day] || 'dushanba';
}

// Yuklangan rasm faylini kichraytirilgan Data URL ga aylantirish (localStorage hajmini tejash uchun)
export function readImageAsDataUrl(file, maxWidth = 480) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Fayl tanlanmadi'));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Rasmni o'qishda xatolik"));
    reader.readAsDataURL(file);
  });
}

// Rasmlar yuklanmay qolganda chiroyli SVG zaxira avatar/rasm qaytarish
export function getFallbackAvatar(name = 'GK') {
  const initials = String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'GK';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="#20242e"/><circle cx="100" cy="100" r="88" fill="#262b38"/><text x="100" y="114" font-family="Nunito, sans-serif" font-size="64" font-weight="800" fill="#FFC145" text-anchor="middle">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
