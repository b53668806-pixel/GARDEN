import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Plus, Wallet, TrendingUp, TrendingDown, Lock, Download, Printer } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { addManualCashTransaction, addShiftClosing } from '../../features/cashbox/cashboxSlice';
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

// Kassa sahifasi: balans, pul harakatlari jurnali, qo'lda kirim/chiqim va kun yopish (smena hisoboti)
export default function CashboxPage() {
  const dispatch = useDispatch();
  const transactions = useSelector((state) => state.cashbox.transactions);
  const closings = useSelector((state) => state.cashbox.closings);

  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [closingModalOpen, setClosingModalOpen] = useState(false);
  const [closingNote, setClosingNote] = useState('');

  const [form, setForm] = useState({
    type: 'kirim',
    amount: '',
    date: dayjs().format('YYYY-MM-DD'),
    note: '',
  });
  const [errors, setErrors] = useState({});

  const todayStr = dayjs().format('YYYY-MM-DD');
  const monthPrefix = dayjs().format('YYYY-MM');

  const summary = useMemo(() => {
    let totalIn = 0;
    let totalOut = 0;
    let todayIn = 0;
    let todayOut = 0;
    let monthIn = 0;
    let monthOut = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      const isIn = t.type === 'kirim';
      if (isIn) totalIn += amt;
      else totalOut += amt;

      if (t.date === todayStr) {
        if (isIn) todayIn += amt;
        else todayOut += amt;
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
    };
  }, [transactions, todayStr, monthPrefix]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (dateFrom && t.date < dateFrom) return false;
      if (dateTo && t.date > dateTo) return false;
      return true;
    });
  }, [transactions, typeFilter, dateFrom, dateTo]);

  const handleSaveManual = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      amount: { required: true, positive: true },
      date: { required: true },
      note: { required: true, requiredMessage: 'Izoh kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    dispatch(addManualCashTransaction({ ...form, amount: Number(form.amount) }));
    dispatch(addToast({ message: "Kassa amaliyoti qo'shildi", type: 'success' }));
    setManualModalOpen(false);
    setForm({ type: 'kirim', amount: '', date: todayStr, note: '' });
  };

  const handleCloseDay = () => {
    const todayCount = transactions.filter((t) => t.date === todayStr).length;
    dispatch(
      addShiftClosing({
        date: todayStr,
        todayIn: summary.todayIn,
        todayOut: summary.todayOut,
        closingBalance: summary.balance,
        transactionsCount: todayCount,
        note: closingNote || 'Kunlik smena muvaffaqiyatli yopildi',
      })
    );
    dispatch(addToast({ message: `${formatDate(todayStr)} smena hisoboti saqlandi`, type: 'success' }));
    setClosingModalOpen(false);
    setClosingNote('');
  };

  const handleExport = () => {
    const rows = filteredTransactions.map((t, idx) => ({
      '№': idx + 1,
      Sana: formatDate(t.date),
      Turi: t.type === 'kirim' ? 'Kirim' : 'Chiqim',
      Manba: SOURCE_LABELS[t.source] || t.source,
      Summa: formatCurrency(t.amount),
      Izoh: t.note,
    }));
    if (exportToExcel(rows, 'Kassa_jurnali', 'Kassa')) {
      dispatch(addToast({ message: 'Kassa jurnali Excelga yuklandi', type: 'success' }));
    }
  };

  const columns = [
    {
      key: 'date',
      label: 'Sana',
      render: (row) => <span style={{ whiteSpace: 'nowrap' }}>{formatDate(row.date)}</span>,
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
  ];

  return (
    <div>
      <PageHeader
        title="Kassa"
        subtitle="Barcha kirim-chiqim harakatlari va kunlik smena hisobotlari"
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={17} />
              <span>Excel eksport</span>
            </button>
            <button type="button" className="btn btn-info" onClick={() => setClosingModalOpen(true)}>
              <Lock size={16} />
              <span>Kun yopish</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setManualModalOpen(true)}>
              <Plus size={18} />
              <span>Qo&apos;lda kirim / chiqim</span>
            </button>
          </>
        }
      />

      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <StatCard
          title="Kassadagi joriy balans"
          value={formatCurrency(summary.balance)}
          subtitle="Jami kirim − chiqim"
          icon={Wallet}
          accent="yellow"
        />
        <StatCard
          title="Bugungi kirim / chiqim"
          value={`+${formatCurrency(summary.todayIn)}`}
          subtitle={`Chiqim: -${formatCurrency(summary.todayOut)}`}
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          title="Shu oylik kirim"
          value={formatCurrency(summary.monthIn)}
          subtitle="Joriy oy tushumlari"
          icon={TrendingUp}
          accent="blue"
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
        searchPlaceholder="Izoh yoki manba bo'yicha qidirish..."
        searchKeys={['note', 'source', 'type']}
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
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Yopilgan smenalar tarixi</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sana / Vaqt</th>
                  <th>Kunlik kirim</th>
                  <th>Kunlik chiqim</th>
                  <th>Yakuniy balans</th>
                  <th>Izoh</th>
                </tr>
              </thead>
              <tbody>
                {closings.map((c) => (
                  <tr key={c.id}>
                    <td>{formatDateTime(c.closedAt)}</td>
                    <td style={{ color: 'var(--accent-green)', fontWeight: 700 }}>+{formatCurrency(c.todayIn)}</td>
                    <td style={{ color: 'var(--accent-red)', fontWeight: 700 }}>-{formatCurrency(c.todayOut)}</td>
                    <td><strong>{formatCurrency(c.closingBalance)}</strong></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Qo'lda kirim/chiqim modali */}
      <Modal
        isOpen={manualModalOpen}
        onClose={() => setManualModalOpen(false)}
        title="Qo'lda kassa amaliyoti"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setManualModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="manual-cash-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="manual-cash-form" onSubmit={handleSaveManual} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
          <FormField label="Summa (so'm)" required error={errors.amount}>
            <input
              type="number"
              min="1000"
              step="10000"
              className="form-control"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </FormField>
          <FormField label="Sana" required>
            <input
              type="date"
              className="form-control"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </FormField>
          <FormField label="Izoh" required error={errors.note}>
            <input
              type="text"
              className="form-control"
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
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={15} />
              <span>Chop etish</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCloseDay}>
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
    </div>
  );
}
