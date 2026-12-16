import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  Lock,
  Download,
  Printer,
  Edit2,
  Trash2,
  Banknote,
  CreditCard,
  ArrowLeftRight,
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import { dispatchMutation } from '../../app/persistMiddleware';
import {
  PAYMENT_METHODS,
  addManualCashTransaction,
  updateManualCashTransaction,
  deleteCashTransaction,
  addShiftClosing,
  inferPaymentMethod,
  isCashDateClosed,
} from '../../features/cashbox/cashboxSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';
import { validateForm } from '../../utils/validators';

const SOURCE_LABELS = {
  tolov: "To'lov",
  xarajat: 'Xarajat',
  maosh: 'Maosh',
  ombor: 'Ombor',
  qolda: "Qo'lda",
};

// Kassa sahifasi: Naqd/Karta/O'tkazma balanslari, qo'lda yozuvlarni tahrirlash/o'chirish va smena qulfi
export default function CashboxPage() {
  const dispatch = useDispatch();
  const transactions = useSelector((state) => state.cashbox.transactions);
  const closings = useSelector((state) => state.cashbox.closings);

  const [typeFilter, setTypeFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const [closingModalOpen, setClosingModalOpen] = useState(false);
  const [closingNote, setClosingNote] = useState('');

  const todayStr = dayjs().format('YYYY-MM-DD');
  const monthPrefix = dayjs().format('YYYY-MM');

  const [form, setForm] = useState({
    type: 'kirim',
    paymentMethod: 'Naqd',
    amount: '',
    date: todayStr,
    note: '',
  });
  const [errors, setErrors] = useState({});

  const isTodayClosed = isCashDateClosed(closings, todayStr);

  const summary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let todayIn = 0;
    let todayOut = 0;
    let monthIn = 0;
    let monthOut = 0;
    const methodBalances = { Naqd: 0, Karta: 0, "O'tkazma": 0 };
    const todayMethodNet = { Naqd: 0, Karta: 0, "O'tkazma": 0 };

    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      const isIn = t.type === 'kirim';
      const signed = isIn ? amt : -amt;
      const method = inferPaymentMethod(t);

      methodBalances[method] = (methodBalances[method] || 0) + signed;

      if (isIn) totalIn += amt;
      else totalOut += amt;

      if (t.date === todayStr) {
        if (isIn) todayIn += amt;
        else todayOut += amt;
        todayMethodNet[method] = (todayMethodNet[method] || 0) + signed;
      }
      if ((t.date || '').startsWith(monthPrefix)) {
        if (isIn) monthIn += amt;
        else monthOut += amt;
      }
    });

    return {
      balance: totalIn - totalOut,
      todayIn,
      todayOut,
      monthIn,
      monthOut,
      methodBalances,
      todayMethodNet,
    };
  }, [transactions, todayStr, monthPrefix]);

  const enrichedTransactions = useMemo(
    () =>
      transactions.map((t) => ({
        ...t,
        paymentMethod: inferPaymentMethod(t),
        isLocked: isCashDateClosed(closings, t.date),
      })),
    [transactions, closings]
  );

  const filteredTransactions = useMemo(() => {
    return enrichedTransactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (methodFilter !== 'all' && t.paymentMethod !== methodFilter) return false;
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      return true;
    });
  }, [enrichedTransactions, typeFilter, methodFilter, dateFrom, dateTo]);

  const openManualModal = (tx = null) => {
    setEditingTx(tx);
    setForm(
      tx
        ? {
            type: tx.type,
            paymentMethod: inferPaymentMethod(tx),
            amount: tx.amount,
            date: tx.date,
            note: tx.note || '',
          }
        : {
            type: 'kirim',
            paymentMethod: 'Naqd',
            amount: '',
            date: todayStr,
            note: '',
          }
    );
    setErrors({});
    setManualModalOpen(true);
  };

  const handleSaveManual = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      amount: { required: true, positive: true },
      date: {
        required: true,
        requiredMessage: 'Sanani kiriting',
        custom: (val) =>
          isCashDateClosed(closings, val)
            ? `${formatDate(val)} sanasi uchun kassa smenasi yopilgan`
            : '',
      },
      note: { required: true, requiredMessage: 'Izoh kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = { ...form, amount: Number(form.amount) };
    if (editingTx) {
      const res = dispatchMutation(
        dispatch,
        updateManualCashTransaction({ ...payload, id: editingTx.id })
      );
      if (!res.ok) return;
      dispatch(addToast({ message: 'Kassa yozuvi yangilandi', type: 'success' }));
    } else {
      const res = dispatchMutation(dispatch, addManualCashTransaction(payload));
      if (!res.ok) return;
      dispatch(addToast({ message: "Kassa amaliyoti qo'shildi", type: 'success' }));
    }
    setManualModalOpen(false);
    setEditingTx(null);
    setForm({ type: 'kirim', paymentMethod: 'Naqd', amount: '', date: todayStr, note: '' });
  };

  const handleCloseDay = () => {
    if (isTodayClosed) {
      dispatch(addToast({ message: 'Bugungi smena allaqachon yopilgan', type: 'warning' }));
      return;
    }
    const todayCount = transactions.filter((t) => t.date === todayStr).length;
    const res = dispatchMutation(
      dispatch,
      addShiftClosing({
        date: todayStr,
        todayIn: summary.todayIn,
        todayOut: summary.todayOut,
        closingBalance: summary.balance,
        breakdown: { ...summary.methodBalances },
        transactionsCount: todayCount,
        note: closingNote || 'Kunlik smena muvaffaqiyatli yopildi',
      })
    );
    if (!res.ok) return;
    dispatch(addToast({ message: `${formatDate(todayStr)} smena hisoboti saqlandi va kun yopildi`, type: 'success' }));
    setClosingModalOpen(false);
    setClosingNote('');
  };

  const handleExport = () => {
    const rows = filteredTransactions.map((t, idx) => {
      const amt = Number(t.amount) || 0;
      return {
        '№': idx + 1,
        Sana: formatDate(t.date),
        Turi: t.type === 'kirim' ? 'Kirim' : 'Chiqim',
        "To'lov usuli": t.paymentMethod,
        Manba: SOURCE_LABELS[t.source] || t.source,
        "Kirim (so'm)": t.type === 'kirim' ? amt : 0,
        "Chiqim (so'm)": t.type === 'chiqim' ? amt : 0,
        Izoh: t.note,
      };
    });
    if (exportToExcel(rows, 'Kassa_jurnali', 'Kassa')) {
      dispatch(addToast({ message: 'Kassa jurnali Excelga yuklandi', type: 'success' }));
    }
  };

  const columns = [
    {
      key: 'date',
      label: 'Sana',
      render: (row) => (
        <span style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          {formatDate(row.date)}
          {row.isLocked && (
            <Lock size={13} style={{ color: 'var(--accent-yellow)' }} title="Smena yopilgan" />
          )}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'Turi',
      render: (row) => (
        <span className={`badge ${row.type === 'kirim' ? 'badge-green' : 'badge-red'}`}>
          {row.type === 'kirim' ? 'Kirim' : 'Chiqim'}
        </span>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Usul',
      render: (row) => <span className="badge badge-yellow">{row.paymentMethod}</span>,
    },
    {
      key: 'source',
      label: 'Manba',
      render: (row) => (
        <span className="badge badge-blue">{SOURCE_LABELS[row.source] || row.source}</span>
      ),
    },
    {
      key: 'amount',
      label: 'Summa',
      render: (row) => (
        <strong style={{ color: row.type === 'kirim' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
          {row.type === 'kirim' ? '+' : '-'}
          {formatCurrency(row.amount)}
        </strong>
      ),
    },
    {
      key: 'note',
      label: 'Izoh',
      render: (row) => <span style={{ color: 'var(--text-secondary)' }}>{row.note}</span>,
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) =>
        row.source === 'qolda' ? (
          <div style={{ display: 'inline-flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={row.isLocked}
              title={row.isLocked ? 'Yopilgan smena — tahrirlab bo‘lmaydi' : 'Tahrirlash'}
              onClick={() => openManualModal(row)}
            >
              <Edit2 size={14} />
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={row.isLocked}
              title={row.isLocked ? 'Yopilgan smena — o‘chirib bo‘lmaydi' : "O'chirish"}
              onClick={() => setDeletingTx(row)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            {row.isLocked ? 'Qulflangan' : 'Bog‘liq yozuv'}
          </span>
        ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Kassa"
        subtitle="Naqd, karta va bank o'tkazmalari kesimidagi balans hamda smena hisobotlari"
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={17} />
              <span>Excel eksport</span>
            </button>
            <button
              type="button"
              className="btn btn-info"
              disabled={isTodayClosed}
              title={isTodayClosed ? 'Bugungi smena allaqachon yopilgan' : 'Bugungi smenani yopish'}
              onClick={() => setClosingModalOpen(true)}
            >
              <Lock size={16} />
              <span>{isTodayClosed ? 'Bugun yopilgan' : 'Kun yopish'}</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openManualModal()}
            >
              <Plus size={18} />
              <span>Qo&apos;lda kirim / chiqim</span>
            </button>
          </>
        }
      />

      {/* To'lov usullari bo'yicha alohida balanslar + umumiy balans */}
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <StatCard
          title="Naqd pul qoldig'i"
          value={formatCurrency(summary.methodBalances.Naqd)}
          subtitle="Kassadagi naqd pul"
          icon={Banknote}
          accent="green"
        />
        <StatCard
          title="Karta / Terminal qoldig'i"
          value={formatCurrency(summary.methodBalances.Karta)}
          subtitle="Plastik karta hisobida"
          icon={CreditCard}
          accent="blue"
        />
        <StatCard
          title="O'tkazma / Bank qoldig'i"
          value={formatCurrency(summary.methodBalances["O'tkazma"])}
          subtitle="Bank hisob raqamida"
          icon={ArrowLeftRight}
          accent="purple"
        />
        <StatCard
          title="Jami umumiy balans"
          value={formatCurrency(summary.balance)}
          subtitle={`Bugun: +${formatCurrency(summary.todayIn)} / -${formatCurrency(summary.todayOut)}`}
          icon={Wallet}
          accent="yellow"
        />
      </div>

      <div className="charts-grid" style={{ marginBottom: 22 }}>
        <StatCard
          title="Shu oylik kirim"
          value={formatCurrency(summary.monthIn)}
          subtitle="Joriy oy tushumlari"
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          title="Shu oylik chiqim"
          value={formatCurrency(summary.monthOut)}
          subtitle="Joriy oy xarajatlari"
          icon={TrendingDown}
          accent="red"
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredTransactions}
        searchPlaceholder="Izoh, manba yoki usul bo'yicha qidirish..."
        searchKeys={['note', 'source', 'type', 'paymentMethod']}
        filters={
          <>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">Barcha harakatlar</option>
              <option value="kirim">Faqat kirim</option>
              <option value="chiqim">Faqat chiqim</option>
            </select>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
            >
              <option value="all">Barcha usullar</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="date"
              className="form-control"
              style={{ width: 'auto' }}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Sanadan"
            />
            <input
              type="date"
              className="form-control"
              style={{ width: 'auto' }}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Sanagacha"
            />
          </>
        }
      />

      {/* Smena yopish hisobotlari tarixi */}
      {closings.length > 0 && (
        <div className="card" style={{ padding: 20, marginTop: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Yopilgan smenalar tarixi (qulflangan kunlar)</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Smena sanasi</th>
                  <th>Yopilgan vaqt</th>
                  <th>Kunlik kirim</th>
                  <th>Kunlik chiqim</th>
                  <th>Yakuniy balans</th>
                  <th>Usullar kesimi</th>
                  <th>Izoh</th>
                </tr>
              </thead>
              <tbody>
                {closings.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="badge badge-yellow">
                        <Lock size={12} /> {formatDate(c.date)}
                      </span>
                    </td>
                    <td>{formatDateTime(c.closedAt)}</td>
                    <td style={{ color: 'var(--accent-green)', fontWeight: 700 }}>+{formatCurrency(c.todayIn)}</td>
                    <td style={{ color: 'var(--accent-red)', fontWeight: 700 }}>-{formatCurrency(c.todayOut)}</td>
                    <td><strong>{formatCurrency(c.closingBalance)}</strong></td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {c.breakdown
                        ? `Naqd: ${formatCurrency(c.breakdown.Naqd || 0)} • Karta: ${formatCurrency(c.breakdown.Karta || 0)} • O'tkazma: ${formatCurrency(c.breakdown["O'tkazma"] || 0)}`
                        : '—'}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Qo'lda kirim/chiqim qo'shish va tahrirlash modali */}
      <Modal
        isOpen={manualModalOpen}
        onClose={() => {
          setManualModalOpen(false);
          setEditingTx(null);
        }}
        title={editingTx ? "Kassa yozuvini tahrirlash" : "Qo'lda kassa amaliyoti"}
        size="sm"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setManualModalOpen(false);
                setEditingTx(null);
              }}
            >
              Bekor qilish
            </button>
            <button type="submit" form="manual-cash-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="manual-cash-form" onSubmit={handleSaveManual} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <FormField label="Amaliyot turi">
              <select
                className="form-control"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="kirim">Kirim</option>
                <option value="chiqim">Chiqim</option>
              </select>
            </FormField>
            <FormField label="To'lov usuli">
              <select
                className="form-control"
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField label="Summa (so'm)" required error={errors.amount}>
            <input
              type="number"
              min="1"
              step="any"
              className={`form-control ${errors.amount ? 'form-control-error' : ''}`}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </FormField>
          <FormField label="Sana" required error={errors.date}>
            <input
              type="date"
              className={`form-control ${errors.date ? 'form-control-error' : ''}`}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </FormField>
          <FormField label="Izoh" required error={errors.note}>
            <input
              type="text"
              className={`form-control ${errors.note ? 'form-control-error' : ''}`}
              placeholder="Amaliyot sababi"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </FormField>
        </form>
      </Modal>

      {/* Kun yopish (smena hisoboti) modali */}
      <Modal
        isOpen={closingModalOpen}
        onClose={() => setClosingModalOpen(false)}
        title="Kun yopish — Smena hisoboti"
        subtitle="Kun yopilgandan so'ng ushbu sana yozuvlari tahrirlash va o'chirishdan qulflanadi"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={15} />
              <span>Chop etish</span>
            </button>
            <button type="button" className="btn btn-primary" disabled={isTodayClosed} onClick={handleCloseDay}>
              Smenani yopish
            </button>
          </>
        }
      >
        <div className="print-area" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 14, backgroundColor: 'var(--bg-elevated)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Sana:</span>
              <strong>{formatDate(todayStr)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Bugungi kirim:</span>
              <strong style={{ color: 'var(--accent-green)' }}>+{formatCurrency(summary.todayIn)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Bugungi chiqim:</span>
              <strong style={{ color: 'var(--accent-red)' }}>-{formatCurrency(summary.todayOut)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, borderTop: '1px solid var(--border-color)', fontSize: '0.86rem' }}>
              <span>Naqd qoldiq:</span>
              <strong>{formatCurrency(summary.methodBalances.Naqd)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
              <span>Karta qoldiq:</span>
              <strong>{formatCurrency(summary.methodBalances.Karta)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
              <span>O&apos;tkazma qoldiq:</span>
              <strong>{formatCurrency(summary.methodBalances["O'tkazma"])}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
              <strong>Kassa yakuniy balansi:</strong>
              <strong style={{ color: 'var(--accent-yellow)' }}>{formatCurrency(summary.balance)}</strong>
            </div>
          </div>

          <FormField label="Smena izohi">
            <input
              type="text"
              className="form-control"
              placeholder="Kun yakuni bo'yicha eslatma..."
              value={closingNote}
              onChange={(e) => setClosingNote(e.target.value)}
            />
          </FormField>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        title="Kassa yozuvini o'chirish"
        message={`"${deletingTx?.note}" (${formatCurrency(deletingTx?.amount)}) yozuvi o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteCashTransaction(deletingTx.id));
          if (res.ok) {
            dispatch(addToast({ message: "Kassa yozuvi o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
