import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addPayment, updatePayment } from '../../features/payments/paymentsSlice';
import { isCashDateClosed } from '../../features/cashbox/cashboxSlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import {
  calculateChildLedger,
  getEffectiveMonthlyFee,
  isChildArchived,
} from '../../utils/finance';
import { formatCurrency, formatDate, formatMonth } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// To'lov qo'shish va tahrirlash modali (dublikat yozuvdan himoya, yopilgan sana nazorati)
export default function PaymentFormModal({
  isOpen,
  onClose,
  editingPayment = null,
  defaultChildId = '',
  defaultMonth = '',
  defaultAmount = '',
}) {
  const dispatch = useDispatch();
  const allChildren = useSelector((state) => state.children.items);
  const payments = useSelector((state) => state.payments.items);
  const closings = useSelector((state) => state.cashbox.closings);

  const selectableChildren = useMemo(
    () =>
      allChildren.filter(
        (c) =>
          !isChildArchived(c) ||
          c.id === defaultChildId ||
          c.id === editingPayment?.childId
      ),
    [allChildren, defaultChildId, editingPayment?.childId]
  );

  const [form, setForm] = useState({
    childId: '',
    month: dayjs().format('YYYY-MM'),
    amount: '',
    type: 'Naqd',
    date: dayjs().format('YYYY-MM-DD'),
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!isOpen) return;
    submittingRef.current = false;
    setSubmitting(false);
    if (editingPayment) {
      setForm({
        childId: editingPayment.childId,
        month: editingPayment.month,
        amount: editingPayment.amount,
        type: editingPayment.type,
        date: editingPayment.date,
        note: editingPayment.note || '',
      });
    } else {
      const initialChildId = defaultChildId || selectableChildren[0]?.id || '';
      const targetChild = allChildren.find((c) => c.id === initialChildId);
      const initialAmount =
        defaultAmount !== '' ? defaultAmount : targetChild ? getEffectiveMonthlyFee(targetChild) : '';
      setForm({
        childId: initialChildId,
        month: defaultMonth || dayjs().format('YYYY-MM'),
        amount: initialAmount,
        type: 'Naqd',
        date: dayjs().format('YYYY-MM-DD'),
        note: '',
      });
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingPayment, defaultChildId, defaultMonth, defaultAmount]);

  const selectedChild = allChildren.find((c) => c.id === form.childId);
  const ledger = selectedChild ? calculateChildLedger(selectedChild, payments) : null;
  const targetMonthlyFee = selectedChild ? getEffectiveMonthlyFee(selectedChild, form.month) : 0;

  const handleChildChange = (childId) => {
    const ch = allChildren.find((c) => c.id === childId);
    setForm((prev) => ({
      ...prev,
      childId,
      amount: ch ? getEffectiveMonthlyFee(ch, prev.month) : prev.amount,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const errs = validateForm(form, {
      childId: { required: true, requiredMessage: 'Bolani tanlang' },
      month: { required: true, requiredMessage: 'Oyni tanlang' },
      amount: { required: true, positive: true },
      date: {
        required: true,
        requiredMessage: 'Sanani kiriting',
        custom: (val) =>
          isCashDateClosed(closings, val)
            ? `${formatDate(val)} sanasi uchun kassa smenasi yopilgan`
            : '',
      },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const childName = selectedChild?.fullName || 'Bola';
      const payload = {
        ...form,
        amount: Number(form.amount),
        cashboxNote: `${childName} — ${formatMonth(form.month)} (${form.type})`,
      };

      if (editingPayment) {
        const saveRes = dispatchMutation(dispatch, updatePayment({ ...payload, id: editingPayment.id }));
        if (!saveRes.ok) return;
        dispatch(addToast({ message: "To'lov yangilandi va kassa sinxronlandi", type: 'success' }));
      } else {
        const saveRes = dispatchMutation(dispatch, addPayment(payload));
        if (!saveRes.ok) return;
        dispatch(addToast({ message: "To'lov qabul qilindi va kassaga kirim yozildi", type: 'success' }));

        await dispatch(
          dispatchTelegramNotification({
            eventKey: 'onPayment',
            eventLabel: "To'lov qabul qilindi",
            variables: {
              bola: childName,
              oy: formatMonth(form.month),
              summa: formatCurrency(payload.amount),
              turi: form.type,
              sana: formatDate(form.date),
            },
          })
        );
      }

      onClose();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!submitting) onClose();
      }}
      title={editingPayment ? "To'lovni tahrirlash" : "Yangi to'lov qo'shish"}
      subtitle="Har bir to'lov avtomatik ravishda Kassaga kirim sifatida yoziladi"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Bekor qilish
          </button>
          <button type="submit" form="payment-form" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Saqlanmoqda...'
              : editingPayment
              ? 'Yangilash'
              : "To'lovni saqlash"}
          </button>
        </>
      }
    >
      <form id="payment-form" onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
        <FormField label="Bola" required error={errors.childId}>
          <select
            className={`form-control ${errors.childId ? 'form-control-error' : ''}`}
            value={form.childId}
            onChange={(e) => handleChildChange(e.target.value)}
            disabled={submitting}
          >
            <option value="">Bolani tanlang</option>
            {selectableChildren.map((c) => (
              <option key={c.id} value={c.id}>
                {isChildArchived(c) ? `${c.fullName} (Arxiv)` : c.fullName}
              </option>
            ))}
          </select>
        </FormField>

        {selectedChild && ledger && (
          <div
            style={{
              padding: 13,
              borderRadius: 14,
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 10,
              fontSize: '0.86rem',
            }}
          >
            <span>
              {formatMonth(form.month)} tarifi: <strong>{formatCurrency(targetMonthlyFee)}</strong>
            </span>
            {ledger.totalDebt > 0 ? (
              <span style={{ color: 'var(--accent-red)', fontWeight: 800 }}>
                Joriy qarz: {formatCurrency(ledger.totalDebt)}
              </span>
            ) : ledger.prepayment > 0 ? (
              <span style={{ color: 'var(--accent-blue)', fontWeight: 800 }}>
                Oldindan to&apos;lov: {formatCurrency(ledger.prepayment)}
              </span>
            ) : (
              <span style={{ color: 'var(--accent-green)', fontWeight: 800 }}>Qarzdorlik yo&apos;q</span>
            )}
          </div>
        )}

        <div className="form-grid">
          <FormField label="Qaysi oy uchun" required error={errors.month}>
            <input
              type="month"
              className="form-control"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
              disabled={submitting}
            />
          </FormField>

          <FormField
            label="To'lov summasi (so'm)"
            required
            error={errors.amount}
            hint={
              Number(form.amount) > 0 && targetMonthlyFee > 0
                ? Number(form.amount) < targetMonthlyFee
                  ? "Qisman to'lov sifatida hisoblanadi"
                  : Number(form.amount) > targetMonthlyFee
                  ? "Ortiqcha qismi oldindan to'lovga o'tadi"
                  : "To'liq oylik to'lov"
                : ''
            }
          >
            <input
              type="number"
              min="1"
              step="any"
              className={`form-control ${errors.amount ? 'form-control-error' : ''}`}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              disabled={submitting}
            />
          </FormField>

          <FormField label="To'lov turi" required>
            <select
              className="form-control"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              disabled={submitting}
            >
              <option value="Naqd">Naqd</option>
              <option value="Karta">Karta</option>
              <option value="O'tkazma">O&apos;tkazma</option>
            </select>
          </FormField>

          <FormField label="To'lov sanasi" required error={errors.date}>
            <input
              type="date"
              className={`form-control ${errors.date ? 'form-control-error' : ''}`}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              disabled={submitting}
            />
          </FormField>
        </div>

        <FormField label="Izoh">
          <input
            type="text"
            className="form-control"
            placeholder="Masalan: Dekabr oyi uchun to'lov"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            disabled={submitting}
          />
        </FormField>
      </form>
    </Modal>
  );
}
