import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Plus, Edit2, Trash2, Upload, Eye, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import { addExpense, updateExpense, deleteExpense } from '../../features/expenses/expensesSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatDate, formatMonth, readImageAsDataUrl } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

const EXPENSE_CATEGORIES = [
  { value: 'maosh', label: 'Maosh' },
  { value: 'oziq-ovqat', label: 'Oziq-ovqat' },
  { value: 'kommunal', label: 'Kommunal' },
  { value: 'ijara', label: 'Ijara' },
  { value: "ta'mirlash", label: "Ta'mirlash" },
  { value: 'jihozlar', label: 'Jihozlar' },
  { value: 'boshqa', label: 'Boshqa' },
];

const PIE_COLORS = ['#FFC145', '#4ADE80', '#5BC0FF', '#A78BFA', '#F87171', '#FB923C', '#94A3B8'];

// Chiqimlar / Rasxodlar sahifasi: xarajatlar jurnali, kategoriya grafigi va kassa bilan sinxronizatsiya
export default function ExpensesPage() {
  const dispatch = useDispatch();
  const expenses = useSelector((state) => state.expenses.items);

  const [monthFilter, setMonthFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [previewReceipt, setPreviewReceipt] = useState('');

  const [form, setForm] = useState({
    category: 'oziq-ovqat',
    amount: '',
    date: dayjs().format('YYYY-MM-DD'),
    note: '',
    receiptImage: '',
  });
  const [errors, setErrors] = useState({});

  const catLabelMap = useMemo(
    () => new Map(EXPENSE_CATEGORIES.map((c) => [c.value, c.label])),
    []
  );

  const monthOptions = useMemo(() => {
    return Array.from(new Set(expenses.map((e) => (e.date || '').slice(0, 7)).filter(Boolean)))
      .sort()
      .reverse();
  }, [expenses]);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (monthFilter !== 'all' && !(e.date || '').startsWith(monthFilter)) return false;
      if (catFilter !== 'all' && e.category !== catFilter) return false;
      return true;
    });
  }, [expenses, monthFilter, catFilter]);

  const totalSum = filtered.reduce((s, e) => s + (Number(e.amount) || 0), 0);

  const pieData = useMemo(() => {
    const sums = {};
    filtered.forEach((e) => {
      const label = catLabelMap.get(e.category) || e.category;
      sums[label] = (sums[label] || 0) + (Number(e.amount) || 0);
    });
    return Object.entries(sums).map(([name, value]) => ({ name, value }));
  }, [filtered, catLabelMap]);

  const openModal = (exp = null) => {
    setEditingExpense(exp);
    setForm(
      exp
        ? { ...exp }
        : {
            category: 'oziq-ovqat',
            amount: '',
            date: dayjs().format('YYYY-MM-DD'),
            note: '',
            receiptImage: '',
          }
    );
    setErrors({});
    setModalOpen(true);
  };

  const handleReceiptUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readImageAsDataUrl(file, 500);
      setForm((prev) => ({ ...prev, receiptImage: url }));
    } catch {
      dispatch(addToast({ message: "Chek rasmini yuklab bo'lmadi", type: 'error' }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      amount: { required: true, positive: true },
      date: { required: true, requiredMessage: 'Sanani kiriting' },
      note: { required: true, requiredMessage: 'Izoh kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = { ...form, amount: Number(form.amount) };
    if (editingExpense) {
      dispatch(updateExpense({ ...payload, id: editingExpense.id }));
      dispatch(addToast({ message: 'Xarajat yangilandi', type: 'success' }));
    } else {
      dispatch(addExpense(payload));
      dispatch(addToast({ message: "Xarajat qo'shildi va kassadan chiqim yozildi", type: 'success' }));
    }
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'category',
      label: 'Kategoriya',
      render: (row) => (
        <span className="badge badge-purple">{catLabelMap.get(row.category) || row.category}</span>
      ),
    },
    {
      key: 'amount',
      label: 'Summa',
      render: (row) => (
        <strong style={{ color: 'var(--accent-red)' }}>-{formatCurrency(row.amount)}</strong>
      ),
    },
    {
      key: 'date',
      label: 'Sana',
      render: (row) => <span>{formatDate(row.date)}</span>,
    },
    {
      key: 'note',
      label: 'Izoh',
      render: (row) => <span style={{ color: 'var(--text-secondary)' }}>{row.note}</span>,
    },
    {
      key: 'receiptImage',
      label: 'Chek',
      sortable: false,
      render: (row) =>
        row.receiptImage ? (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setPreviewReceipt(row.receiptImage)}
          >
            <Eye size={14} />
          </button>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>—</span>
        ),
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openModal(row)}>
            <Edit2 size={14} />
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeletingExpense(row)}>
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Chiqim va rasxodlar"
        subtitle="Barcha xarajatlar avtomatik ravishda Kassadan chiqim sifatida yoziladi"
        actions={
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            <span>Xarajat qo&apos;shish</span>
          </button>
        }
      />

      <div className="charts-grid" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <StatCard
            title="Ko'rsatilgan xarajatlar jami"
            value={formatCurrency(totalSum)}
            subtitle={`${filtered.length} ta chiqim yozuvi`}
            icon={TrendingDown}
            accent="red"
          />
          <div className="card" style={{ padding: 18 }}>
            <h4 style={{ fontWeight: 800, marginBottom: 10 }}>Kategoriyalar bo&apos;yicha taqsimot</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pieData.map((d, idx) => (
                <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                    {d.name}
                  </span>
                  <strong>{formatCurrency(d.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h4 style={{ fontWeight: 800, marginBottom: 8 }}>Xarajatlar ulushi</h4>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={84}>
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [formatCurrency(v), 'Summa']}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Izoh bo'yicha qidirish..."
        searchKeys={['note', 'category']}
        filters={
          <>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            >
              <option value="all">Barcha oylar</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>{formatMonth(m)}</option>
              ))}
            </select>
            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
            >
              <option value="all">Barcha kategoriyalar</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </>
        }
      />

      {/* Xarajat modali */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExpense ? 'Xarajatni tahrirlash' : "Yangi xarajat qo'shish"}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="expense-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <FormField label="Kategoriya">
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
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
          </div>
          <FormField label="Sana" required error={errors.date}>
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
              placeholder="Xarajat tafsiloti"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </FormField>
          <FormField label="Chek rasmi (ixtiyoriy)">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Chek yuklash</span>
                <input type="file" accept="image/*" hidden onChange={handleReceiptUpload} />
              </label>
              {form.receiptImage && (
                <img
                  src={form.receiptImage}
                  alt="Chek"
                  style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }}
                />
              )}
            </div>
          </FormField>
        </form>
      </Modal>

      <Modal isOpen={Boolean(previewReceipt)} onClose={() => setPreviewReceipt('')} title="Chek rasmi">
        <img src={previewReceipt} alt="Chek" style={{ width: '100%', borderRadius: 14 }} />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingExpense)}
        onClose={() => setDeletingExpense(null)}
        title="Xarajatni o'chirish"
        message="Ushbu xarajat o'chirilsa, kassadagi mos chiqim ham o'chiriladi. Tasdiqlaysizmi?"
        onConfirm={() => {
          dispatch(deleteExpense(deletingExpense.id));
          dispatch(addToast({ message: "Xarajat va kassa yozuvi o'chirildi", type: 'info' }));
        }}
      />
    </div>
  );
}
