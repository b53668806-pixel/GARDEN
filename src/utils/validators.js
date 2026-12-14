// Formalar uchun tekshiruv (validatsiya) funksiyalari

export const PHONE_REGEX = /^\+998 \d{2} \d{3} \d{2} \d{2}$/;

export function isValidPhone(phone) {
  return PHONE_REGEX.test(String(phone || '').trim());
}

export function isRequired(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}

export function isPositiveNumber(value) {
  const num = Number(value);
  return !Number.isNaN(num) && num > 0;
}

// Formani qoidalar to'plami bo'yicha tekshirish
export function validateForm(values, rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, fieldRules]) => {
    const val = values[field];
    if (fieldRules.required && !isRequired(val)) {
      errors[field] = fieldRules.requiredMessage || "Ushbu maydonni to'ldirish majburiy";
      return;
    }
    if (fieldRules.phone && isRequired(val) && !isValidPhone(val)) {
      errors[field] = "Telefon raqam +998 XX XXX XX XX formatida bo'lishi kerak";
      return;
    }
    if (fieldRules.positive && !isPositiveNumber(val)) {
      errors[field] = "Qiymat 0 dan katta bo'lishi kerak";
      return;
    }
    if (fieldRules.min !== undefined && Number(val) < fieldRules.min) {
      errors[field] = `Eng kam qiymat: ${fieldRules.min}`;
      return;
    }
    if (fieldRules.max !== undefined && Number(val) > fieldRules.max) {
      errors[field] = `Eng katta qiymat: ${fieldRules.max}`;
      return;
    }
    if (fieldRules.custom) {
      const msg = fieldRules.custom(val, values);
      if (msg) errors[field] = msg;
    }
  });
  return errors;
}
