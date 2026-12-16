import dayjs from 'dayjs';
import { formatMonth } from './formatters';

// Bola arxivlanganligini tekshirish
export function isChildArchived(child) {
  return child?.status === 'archived';
}

function clampDiscount(discount) {
  return Math.min(100, Math.max(0, Number(discount) || 0));
}

function computeDiscountedAmount(baseFee, discountPercent) {
  const base = Number(baseFee) || 0;
  const discount = clampDiscount(discountPercent);
  return Math.round(base * (1 - discount / 100));
}

// Bolaning berilgan oy (yoki joriy) uchun chegirma bilan haqiqiy oylik to'lov summasini hisoblash
export function getEffectiveMonthlyFee(child, targetMonth = null) {
  if (!child) return 0;

  const history = Array.isArray(child.feeHistory) ? child.feeHistory : [];
  if (targetMonth && history.length > 0) {
    const sorted = [...history]
      .filter((h) => h && h.effectiveFrom)
      .sort((a, b) => String(a.effectiveFrom).localeCompare(String(b.effectiveFrom)));

    if (sorted.length > 0) {
      let matched = null;
      for (const entry of sorted) {
        if (String(entry.effectiveFrom) <= String(targetMonth)) {
          matched = entry;
        }
      }
      const chosen = matched || sorted[0];
      return computeDiscountedAmount(chosen.monthlyFee, chosen.discountPercent);
    }
  }

  return computeDiscountedAmount(child.monthlyFee, child.discountPercent);
}

// Qabul qilingan oyning birinchi kunidan keyin kelgan bola uchun kunlik proportsional summa hisoblash
export function getProratedMonthFee(monthlyRate, enrolledDateStr, monthKey) {
  const enrolled = dayjs(enrolledDateStr);
  if (!enrolled.isValid()) return monthlyRate;
  if (enrolled.format('YYYY-MM') !== monthKey) return monthlyRate;

  const startDay = enrolled.date();
  if (startDay <= 1) return monthlyRate;

  const daysInMonth = enrolled.daysInMonth();
  const activeDays = Math.max(1, daysInMonth - startDay + 1);
  return Math.round((monthlyRate * activeDays) / daysInMonth);
}

// Bola bo'yicha to'liq hisob-kitob (tarif tarixi, proportsional oy, aniq oy bo'yicha to'lov, qarz va oldindan to'lov)
// Qoidalar:
// 1. Odatiy oyda 5-sanadan keyin to'lanmagan bo'lsa qarzdor hisoblanadi.
// 2. Oy o'rtasida qabul qilingan oyda: summa qolgan kunlarga proportsional hisoblanadi va qabul sanasidan 5 kun o'tgach muddat hisoblanadi.
// 3. To'lov o'zi belgilangan oyga ("YYYY-MM") yoziladi; ortiqcha qismi keyingi oylarga o'tadi, lekin oldingi oylar qarzini avtomatik yopmaydi.
export function calculateChildLedger(child, allPayments, referenceDate = dayjs()) {
  const monthlyRate = getEffectiveMonthlyFee(child);
  const childPayments = (allPayments || []).filter((p) => p.childId === child.id);
  const totalPaid = childPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const refDay = dayjs(referenceDate).startOf('day');
  const enrolledDay = dayjs(child.enrolledDate || refDay).startOf('day');
  const enrolledMonthStart = enrolledDay.startOf('month');
  const enrolledMonthKey = enrolledDay.format('YYYY-MM');
  const currentMonthStart = refDay.startOf('month');

  // Arxivlangan bola uchun yangi oylar hisoblanishi arxivlangan oyda to'xtaydi (lekin o'sha oygacha bo'lgan qarz saqlanadi)
  let billingEndMonth = currentMonthStart;
  if (isChildArchived(child) && child.archivedAt) {
    const archivedMonth = dayjs(child.archivedAt).startOf('month');
    if (archivedMonth.isValid() && archivedMonth.isBefore(currentMonthStart, 'month')) {
      billingEndMonth = archivedMonth;
    }
  }

  // Qabul qilingan oydan hisob davri oxirigacha bo'lgan oylar ro'yxati
  const months = [];
  if (!enrolledMonthStart.isAfter(billingEndMonth, 'month')) {
    let cursor = enrolledMonthStart;
    while (cursor.isBefore(billingEndMonth, 'month') || cursor.isSame(billingEndMonth, 'month')) {
      const monthKey = cursor.format('YYYY-MM');
      const rateForMonth = getEffectiveMonthlyFee(child, monthKey);
      const expected = getProratedMonthFee(rateForMonth, enrolledDay.format('YYYY-MM-DD'), monthKey);
      const isCurrentMonth = cursor.isSame(currentMonthStart, 'month');

      // Qabul oyida 5-sanadan keyin kelgan bo'lsa, qabul sanasidan +5 kun muhlat beriladi
      const dueDate =
        monthKey === enrolledMonthKey && enrolledDay.date() > 5
          ? enrolledDay.add(5, 'day')
          : cursor.date(5);
      const isDue = refDay.isAfter(dueDate, 'day');

      months.push({
        monthKey,
        label: formatMonth(monthKey),
        isDue,
        isCurrentMonth,
        isProrated: monthKey === enrolledMonthKey && enrolledDay.date() > 1,
        dueDate: dueDate.format('YYYY-MM-DD'),
        rateForMonth,
        expected,
      });
      cursor = cursor.add(1, 'month');
    }
  }

  // To'lovlarni oylar bo'yicha guruhlash
  const paymentsByMonth = new Map();
  let earlierUnallocated = 0;
  let futurePaidSum = 0;
  const lastBillingMonthKey =
    months.length > 0 ? months[months.length - 1].monthKey : billingEndMonth.format('YYYY-MM');

  childPayments.forEach((p) => {
    const amt = Number(p.amount) || 0;
    if (amt <= 0) return;
    const payMonth = p.month || (p.date ? String(p.date).slice(0, 7) : currentMonthStart.format('YYYY-MM'));

    if (payMonth < enrolledMonthKey) {
      earlierUnallocated += amt;
    } else if (months.length === 0 || payMonth > lastBillingMonthKey) {
      futurePaidSum += amt;
    } else {
      paymentsByMonth.set(payMonth, (paymentsByMonth.get(payMonth) || 0) + amt);
    }
  });

  // Har bir oyga o'sha oyning to'lovini qo'llash; faqat ortiqcha qismi keyingi oyga o'tadi
  let carryForward = earlierUnallocated;
  const monthBreakdown = months.map((m) => {
    const directPaid = paymentsByMonth.get(m.monthKey) || 0;
    const available = directPaid + carryForward;
    const applied = m.expected > 0 ? Math.min(m.expected, available) : 0;
    carryForward = Math.max(0, available - m.expected);

    const unpaid = Math.max(0, m.expected - applied);
    const debt = m.isDue ? unpaid : 0;

    let status = 'kutilmoqda';
    if (m.expected === 0 || applied >= m.expected) {
      status = 'tolangan';
    } else if (m.isDue) {
      status = applied > 0 ? 'qisman' : 'qarzdor';
    } else if (applied > 0) {
      status = 'qisman';
    }

    return {
      ...m,
      paid: applied,
      directPaid,
      debt,
      remainingForMonth: unpaid,
      status,
    };
  });

  const totalDueExpected = monthBreakdown.filter((m) => m.isDue).reduce((s, m) => s + m.expected, 0);
  const totalDebt = monthBreakdown.reduce((s, m) => s + m.debt, 0);
  const prepayment = carryForward + futurePaidSum;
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

// Barcha qarzdor bolalar ro'yxatini shakllantirish (arxivlangan bolalarning to'lanmagan qarzlari ham saqlanadi)
export function getAllDebtors(children, groups, payments, referenceDate = dayjs()) {
  const groupMap = new Map((groups || []).map((g) => [g.id, g]));
  return (children || [])
    .map((child) => {
      const ledger = calculateChildLedger(child, payments, referenceDate);
      const group = groupMap.get(child.groupId);
      return {
        child,
        groupName: group?.name || 'Guruhsiz',
        isArchived: isChildArchived(child),
        ...ledger,
      };
    })
    .filter((item) => item.totalDebt > 0)
    .sort((a, b) => b.totalDebt - a.totalDebt);
}
