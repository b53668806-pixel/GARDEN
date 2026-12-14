import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { addPayment, updatePayment } from '../../features/payments/paymentsSlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { calculateChildLedger, getEffectiveMonthlyFee } from '../../utils/finance';
import { formatCurrency, formatDate, formatMonth } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// To'lov qo'shish va tahrirlash modali (To'lovlar, Qarzdorlar va Bola profili sahifalarida ishlatiladi)
export default function PaymentFormModal({
  isOpen,
  onClose,
  editingPayment = null,
  defaultChildId = '',
  defaultMonth = '',
  defaultAmount = '',
}) {
  const dispatch = useDispatch();
  const children = useSelector((state) => state.children.items);
  const payments = useSelector((state) => state.payments.items);

  const [form, setForm] = useState({
    childId: '',
    month: dayjs().format('YYYY-MM'),
    amount: '',
    type: 'Naqd',
    date: dayjs().format('YYYY-MM-DD'),
    note: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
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
      const initialChildId = defaultChildId || children[0]?.id || '';
      const targetChild = children.find((c) => c.id === initialChildId);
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
  }, [isOpen, editingPayment, defaultChildId, defaultMonth, defaultAmount, children]);

  const selectedChild = children.find((c) => c.id === form.childId);
  const ledger = selectedChild ? calculateChildLedger(selectedChild, payments) : null;
  const targetMonthlyFee = selectedChild ? getEffectiveMonthlyFee(selectedChild) : 0;

  const handleChildChange = (childId) => {
    const ch = children.find((c) => c.id === childId);
    setForm((prev) => ({
      ...prev,
      childId,
      amount: ch ? getEffectiveMonthlyFee(ch) : prev.amount,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      childId: { required: true, requiredMessage: 'Bolani tanlang' },
      month: { required: true, requiredMessage: 'Oyni tanlang' },
      amount: { required: true, positive: true },
      date: { required: true, requiredMessage: 'Sanani kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const childName = selectedChild?.fullName || 'Bola';
    const payload = {
      ...form,
      amount: Number(form.amount),
      cashboxNote: `${childName} — ${formatMonth(form.month)} (${form.type})`,
    };

    if (editingPayment) {
      dispatch(updatePayment({ ...payload, id: editingPayment.id }));
      dispatch(addToast({ message: "To'lov yangilandi va kassa sinxronlandi", type: 'success' }));
    } else {
      dispatch(addPayment(payload));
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
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPayment ? "To'lovni tahrirlash" : "Yangi to'lov qo'shish"}
      subtitle="Har bir to'lov avtomatik ravishda Kassaga kirim sifatida yoziladi"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Bekor qilish
          </button>
          <button type="submit" form="payment-form" className="btn btn-primary">
            {editingPayment ? 'Yangilash' : "To'lovni saqlash"}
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
          >
            <option value="">Bolani tanlang</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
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
              Oylik tarif: <strong>{formatCurrency(targetMonthlyFee)}</strong>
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
              min="1000"
              step="10000"
              className={`form-control ${errors.amount ? 'form-control-error' : ''}`}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </FormField>

          <FormField label="To'lov turi" required>
            <select
              className="form-control"
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              <option value="Naqd">Naqd</option>
              <option value="Karta">Karta</option>
              <option value="O'tkazma">O&apos;tkazma</option>
            </select>
          </FormField>

          <FormField label="To'lov sanasi" required error={errors.date}>
            <input
              type="date"
              className="form-control"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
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
          />
        </FormField>
      </form>
    </Modal>
  );
}
