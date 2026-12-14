import dayjs from 'dayjs';
import { formatMonth } from './formatters';

// Bolaning chegirma bilan haqiqiy oylik to'lov summasini hisoblash
export function getEffectiveMonthlyFee(child) {
  if (!child) return 0;
  const base = Number(child.monthlyFee) || 0;
  const discount = Math.min(100, Math.max(0, Number(child.discountPercent) || 0));
  return Math.round(base * (1 - discount / 100));
}

// Bola bo'yicha to'liq hisob-kitob (qarz, oldindan to'lov, oylar kesimida holat)
// Qoida: har oyning 5-kunidan keyin to'lanmagan bo'lsa qarzdor hisoblanadi
export function calculateChildLedger(child, allPayments, referenceDate = dayjs()) {
  const monthlyRate = getEffectiveMonthlyFee(child);
  const childPayments = (allPayments || []).filter((p) => p.childId === child.id);
  const totalPaid = childPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const enrolled = dayjs(child.enrolledDate || referenceDate).startOf('month');
  const currentMonthStart = dayjs(referenceDate).startOf('month');
  const dayOfMonth = dayjs(referenceDate).date();

  // Qabul qilingan oydan joriy oygacha bo'lgan oylar ro'yxati
  const months = [];
  let cursor = enrolled.isAfter(currentMonthStart) ? currentMonthStart : enrolled;
  while (cursor.isBefore(currentMonthStart) || cursor.isSame(currentMonthStart, 'month')) {
    const monthKey = cursor.format('YYYY-MM');
    const isPastMonth = cursor.isBefore(currentMonthStart, 'month');
    const isCurrentMonth = cursor.isSame(currentMonthStart, 'month');
    const isDue = isPastMonth || (isCurrentMonth && dayOfMonth > 5);
    months.push({
      monthKey,
      label: formatMonth(monthKey),
      isDue,
      isCurrentMonth,
      expected: monthlyRate,
    });
    cursor = cursor.add(1, 'month');
  }

  // Jami to'lanishi shart bo'lgan summa (faqat muddati o'tgan oylar uchun)
  const dueMonths = months.filter((m) => m.isDue);
  const totalDueExpected = dueMonths.length * monthlyRate;

  // To'lovlarni oylar bo'yicha xronologik taqsimlash
  let remainingFunds = totalPaid;
  const monthBreakdown = months.map((m) => {
    const allocated = monthlyRate > 0 ? Math.min(monthlyRate, Math.max(0, remainingFunds)) : 0;
    remainingFunds -= allocated;
    const unpaid = Math.max(0, monthlyRate - allocated);
    let status = 'kutilmoqda';
    if (monthlyRate === 0 || allocated >= monthlyRate) {
      status = 'tolangan';
    } else if (m.isDue) {
      status = allocated > 0 ? 'qisman' : 'qarzdor';
    } else if (allocated > 0) {
      status = 'qisman';
    }
    return {
      ...m,
      paid: allocated,
      debt: m.isDue ? unpaid : 0,
      remainingForMonth: unpaid,
      status,
    };
  });

  const totalDebt = Math.max(0, totalDueExpected - totalPaid);
  const prepayment = Math.max(0, totalPaid - totalDueExpected);
  const overdueMonths = monthBreakdown.filter((m) => m.debt > 0);

  let overallStatus = 'tolangan';
  if (totalDebt > 0) {
    overallStatus = 'qarzdor';
  } else if (prepayment > 0) {
    overallStatus = 'oldindan';
  }

  return {
    monthlyRate,
    totalPaid,
    totalDueExpected,
    totalDebt,
    prepayment,
    overallStatus,
    overdueMonths,
    monthBreakdown,
    payments: childPayments,
  };
}

// Barcha qarzdor bolalar ro'yxatini shakllantirish
export function getAllDebtors(children, groups, payments, referenceDate = dayjs()) {
  const groupMap = new Map((groups || []).map((g) => [g.id, g]));
  return (children || [])
    .map((child) => {
      const ledger = calculateChildLedger(child, payments, referenceDate);
      const group = groupMap.get(child.groupId);
      return {
        child,
        groupName: group?.name || 'Guruhsiz',
        ...ledger,
      };
    })
    .filter((item) => item.totalDebt > 0)
    .sort((a, b) => b.totalDebt - a.totalDebt);
}
