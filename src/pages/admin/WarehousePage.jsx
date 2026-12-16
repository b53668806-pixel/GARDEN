import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import {
  Plus,
  ArrowDownCircle,
  ArrowUpCircle,
  Edit2,
  Trash2,
  Download,
  AlertTriangle,
  Package,
  SlidersHorizontal,
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import { dispatchMutation } from '../../app/persistMiddleware';
import {
  addWarehouseItem,
  updateWarehouseItem,
  deleteWarehouseItem,
  recordWarehouseIn,
  recordWarehouseOut,
  adjustWarehouseStock,
} from '../../features/warehouse/warehouseSlice';
import { addExpense } from '../../features/expenses/expensesSlice';
import { PAYMENT_METHODS, isCashDateClosed } from '../../features/cashbox/cashboxSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';
import { validateForm } from '../../utils/validators';

const CATEGORIES = [
  'Oziq-ovqat',
  'Tozalash vositalari',
  "O'quv qurollari",
  "O'yinchoqlar",
  'Kanselyariya',
  'Boshqa',
];
const UNITS = ['kg', 'dona', 'litr', 'qop'];
const OUT_REASONS = ['oshxonaga', 'tozalash uchun', 'bolalar uchun', 'yaroqsiz'];

// Ombor (Sklad) sahifasi: katalog, kirim-chiqim, inventarizatsiya tuzatish va xarajatlar bilan sinxronizatsiya
export default function WarehousePage() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.warehouse.items);
  const movements = useSelector((state) => state.warehouse.movements);
  const closings = useSelector((state) => state.cashbox.closings);

  const [tab, setTab] = useState('catalog');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Katalog modali
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    category: CATEGORIES[0],
    unit: 'kg',
    currentStock: 0,
    minStock: 5,
    avgPrice: 10000,
  });
  const [itemErrors, setItemErrors] = useState({});

  // Kirim modali
  const [inModalOpen, setInModalOpen] = useState(false);
  const [inForm, setInForm] = useState({
    itemId: '',
    supplier: '',
    quantity: '',
    unitPrice: '',
    date: dayjs().format('YYYY-MM-DD'),
    writeToExpense: true,
    paymentMethod: 'Naqd',
  });
  const [inErrors, setInErrors] = useState({});

  // Chiqim modali
  const [outModalOpen, setOutModalOpen] = useState(false);
  const [outForm, setOutForm] = useState({
    itemId: '',
    reason: 'oshxonaga',
    quantity: '',
    recipient: '',
    date: dayjs().format('YYYY-MM-DD'),
  });
  const [outErrors, setOutErrors] = useState({});

  // Inventarizatsiya / qoldiq tuzatish modali
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustForm, setAdjustForm] = useState({
    itemId: '',
    nextStock: '',
    reason: 'Inventarizatsiya (qayta sanash)',
    recipient: 'Omborchi',
    date: dayjs().format('YYYY-MM-DD'),
  });
  const [adjustErrors, setAdjustErrors] = useState({});

  const itemMap = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const lowStockItems = items.filter((i) => i.currentStock <= i.minStock);
  const totalValue = items.reduce((s, i) => s + i.currentStock * i.avgPrice, 0);

  const filteredItems = useMemo(() => {
    return items.filter((i) => {
      if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
      if (lowStockOnly && i.currentStock > i.minStock) return false;
      return true;
    });
  }, [items, categoryFilter, lowStockOnly]);

  const enrichedMovements = useMemo(
    () =>
      movements.map((m) => {
        const it = itemMap.get(m.itemId);
        return {
          ...m,
          itemName: it?.name || "O'chirilgan mahsulot",
          unit: it?.unit || '',
        };
      }),
    [movements, itemMap]
  );

  const openItemModal = (item = null) => {
    setEditingItem(item);
    setItemForm(
      item
        ? { ...item }
        : {
            name: '',
            category: CATEGORIES[0],
            unit: 'kg',
            currentStock: 0,
            minStock: 5,
            avgPrice: 15000,
          }
    );
    setItemErrors({});
    setItemModalOpen(true);
  };

  const handleSaveItem = (e) => {
    e.preventDefault();
    const errs = validateForm(itemForm, {
      name: { required: true, requiredMessage: 'Mahsulot nomini kiriting' },
      minStock: { min: 0 },
      avgPrice: { min: 0 },
    });
    if (Object.keys(errs).length > 0) {
      setItemErrors(errs);
      return;
    }
    if (editingItem) {
      const saveRes = dispatchMutation(
        dispatch,
        updateWarehouseItem({
          id: editingItem.id,
          name: itemForm.name,
          category: itemForm.category,
          unit: itemForm.unit,
          minStock: Number(itemForm.minStock),
          avgPrice: Number(itemForm.avgPrice),
        })
      );
      if (!saveRes.ok) return;
      dispatch(addToast({ message: 'Mahsulot ma’lumotlari yangilandi', type: 'success' }));
    } else {
      const saveRes = dispatchMutation(dispatch, addWarehouseItem(itemForm));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Yangi mahsulot qo'shildi", type: 'success' }));
    }
    setItemModalOpen(false);
  };

  const openInModal = (presetItemId = '') => {
    const targetId = presetItemId || items[0]?.id || '';
    const target = itemMap.get(targetId);
    setInForm({
      itemId: targetId,
      supplier: '',
      quantity: '',
      unitPrice: target?.avgPrice || '',
      date: dayjs().format('YYYY-MM-DD'),
      writeToExpense: true,
      paymentMethod: 'Naqd',
    });
    setInErrors({});
    setInModalOpen(true);
  };

  const handleRecordIn = (e) => {
    e.preventDefault();
    const errs = validateForm(inForm, {
      itemId: { required: true, requiredMessage: 'Mahsulotni tanlang' },
      supplier: { required: true, requiredMessage: 'Yetkazib beruvchini kiriting' },
      quantity: { required: true, positive: true },
      unitPrice: { required: true, positive: true },
      date: {
        required: true,
        custom: (val, values) =>
          values.writeToExpense && isCashDateClosed(closings, val)
            ? `${formatDate(val)} sanasi uchun kassa smenasi yopilgan`
            : '',
      },
    });
    if (Object.keys(errs).length > 0) {
      setInErrors(errs);
      return;
    }

    const item = itemMap.get(inForm.itemId);
    const totalCost = Math.round(Number(inForm.quantity) * Number(inForm.unitPrice));

    if (inForm.writeToExpense) {
      const movementId = `wm-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
      const expenseAction = addExpense({
        category: item?.category === 'Oziq-ovqat' ? 'oziq-ovqat' : 'jihozlar',
        source: 'ombor',
        paymentMethod: inForm.paymentMethod || 'Naqd',
        amount: totalCost,
        date: inForm.date,
        note: `Ombor kirimi: ${item?.name} (${inForm.quantity} ${item?.unit}) — ${inForm.supplier}`,
        receiptImage: '',
        warehouseMovementId: movementId,
      });

      const expRes = dispatchMutation(dispatch, expenseAction);
      if (!expRes.ok) return;

      const inRes = dispatchMutation(
        dispatch,
        recordWarehouseIn({
          ...inForm,
          id: movementId,
          expenseId: expenseAction.payload.id,
        })
      );
      if (!inRes.ok) return;

      dispatch(
        addToast({
          message: "Ombor kirimi saqlandi va Chiqimlar + Kassaga xarajat yozildi",
          type: 'success',
        })
      );
    } else {
      const inRes = dispatchMutation(dispatch, recordWarehouseIn(inForm));
      if (!inRes.ok) return;
      dispatch(addToast({ message: 'Ombor kirimi saqlandi', type: 'success' }));
    }

    setInModalOpen(false);
  };

  const openOutModal = (presetItemId = '') => {
    setOutForm({
      itemId: presetItemId || items[0]?.id || '',
      reason: 'oshxonaga',
      quantity: '',
      recipient: '',
      date: dayjs().format('YYYY-MM-DD'),
    });
    setOutErrors({});
    setOutModalOpen(true);
  };

  const handleRecordOut = (e) => {
    e.preventDefault();
    const selected = itemMap.get(outForm.itemId);
    const errs = validateForm(outForm, {
      itemId: { required: true, requiredMessage: 'Mahsulotni tanlang' },
      quantity: {
        required: true,
        positive: true,
        custom: (val) =>
          selected && Number(val) > selected.currentStock
            ? `Ombordagi qoldiqdan (${selected.currentStock} ${selected.unit}) ortiq chiqim qilib bo'lmaydi`
            : '',
      },
      recipient: { required: true, requiredMessage: 'Kim olganini kiriting' },
      date: { required: true },
    });
    if (Object.keys(errs).length > 0) {
      setOutErrors(errs);
      return;
    }

    const outRes = dispatchMutation(dispatch, recordWarehouseOut(outForm));
    if (!outRes.ok) return;
    dispatch(addToast({ message: 'Ombor chiqimi bajarildi va qoldiq yangilandi', type: 'success' }));
    setOutModalOpen(false);
  };

  const openAdjustModal = (item) => {
    setAdjustForm({
      itemId: item.id,
      nextStock: item.currentStock,
      reason: 'Inventarizatsiya (qayta sanash)',
      recipient: 'Omborchi',
      date: dayjs().format('YYYY-MM-DD'),
    });
    setAdjustErrors({});
    setAdjustModalOpen(true);
  };

  const handleRecordAdjust = (e) => {
    e.preventDefault();
    const targetItem = itemMap.get(adjustForm.itemId);
    const errs = validateForm(adjustForm, {
      itemId: { required: true },
      nextStock: {
        required: true,
        min: 0,
        custom: (val) =>
          targetItem && Number(val) === Number(targetItem.currentStock)
            ? 'Yangi qoldiq joriy qoldiqdan farq qilishi kerak'
            : '',
      },
      reason: { required: true, requiredMessage: 'Tuzatish sababini kiriting' },
      date: { required: true },
    });
    if (Object.keys(errs).length > 0) {
      setAdjustErrors(errs);
      return;
    }

    const res = dispatchMutation(dispatch, adjustWarehouseStock(adjustForm));
    if (!res.ok) return;
    dispatch(addToast({ message: 'Qoldiq tuzatildi va harakatlar tarixiga yozildi', type: 'success' }));
    setAdjustModalOpen(false);
  };

  const handleExport = () => {
    const rows = filteredItems.map((i, idx) => ({
      '№': idx + 1,
      Mahsulot: i.name,
      Kategoriya: i.category,
      Qoldiq: Number(i.currentStock) || 0,
      Birlik: i.unit,
      'Min chegara': Number(i.minStock) || 0,
      "O'rtacha narx (so'm)": Number(i.avgPrice) || 0,
      "Umumiy qiymat (so'm)": Number(i.currentStock * i.avgPrice) || 0,
    }));
    if (exportToExcel(rows, 'Ombor_qoldiqlari', 'Ombor')) {
      dispatch(addToast({ message: "Ombor ma'lumotlari Excelga yuklandi", type: 'success' }));
    }
  };

  const catalogColumns = [
    {
      key: 'name',
      label: 'Mahsulot nomi',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 800 }}>{row.name}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{row.category}</div>
        </div>
      ),
    },
    {
      key: 'currentStock',
      label: 'Joriy qoldiq',
      render: (row) => {
        const isLow = row.currentStock <= row.minStock;
        return (
          <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
            {isLow && <AlertTriangle size={12} />}
            {row.currentStock} {row.unit}
          </span>
        );
      },
    },
    {
      key: 'minStock',
      label: 'Min. chegara',
      render: (row) => <span>{row.minStock} {row.unit}</span>,
    },
    {
      key: 'avgPrice',
      label: "O'rtacha narx",
      render: (row) => <span>{formatCurrency(row.avgPrice)}</span>,
    },
    {
      key: 'totalValue',
      label: 'Jami qiymat',
      sortValue: (row) => row.currentStock * row.avgPrice,
      render: (row) => <strong>{formatCurrency(row.currentStock * row.avgPrice)}</strong>,
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-success btn-sm"
            title="Kirim"
            onClick={() => openInModal(row.id)}
          >
            <ArrowDownCircle size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            title="Chiqim"
            onClick={() => openOutModal(row.id)}
          >
            <ArrowUpCircle size={14} />
          </button>
          <button
            type="button"
            className="btn btn-info btn-sm"
            title="Inventarizatsiya / Qoldiq tuzatish"
            onClick={() => openAdjustModal(row)}
          >
            <SlidersHorizontal size={14} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            title="Tahrirlash"
            onClick={() => openItemModal(row)}
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            title="O'chirish"
            onClick={() => setDeletingItem(row)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  const movementColumns = [
    {
      key: 'date',
      label: 'Sana',
      render: (row) => <span>{formatDate(row.date)}</span>,
    },
    {
      key: 'type',
      label: 'Harakat',
      render: (row) => (
        <span
          className={`badge ${
            row.type === 'kirim'
              ? 'badge-green'
              : row.type === 'tuzatish'
              ? 'badge-blue'
              : 'badge-yellow'
          }`}
        >
          {row.type === 'kirim' ? 'Kirim' : row.type === 'tuzatish' ? 'Tuzatish' : 'Chiqim'}
        </span>
      ),
    },
    {
      key: 'itemName',
      label: 'Mahsulot',
      render: (row) => <strong>{row.itemName}</strong>,
    },
    {
      key: 'quantity',
      label: 'Miqdor',
      render: (row) => {
        const prefix =
          row.type === 'kirim'
            ? '+'
            : row.type === 'tuzatish'
            ? row.quantity > 0
              ? '+'
              : ''
            : '-';
        return (
          <strong>
            {prefix}
            {row.quantity} {row.unit}
          </strong>
        );
      },
    },
    {
      key: 'totalCost',
      label: 'Summa',
      render: (row) => <span>{formatCurrency(row.totalCost)}</span>,
    },
    {
      key: 'details',
      label: 'Tafsilot',
      render: (row) => (
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
          {row.type === 'kirim'
            ? `Yetkazuvchi: ${row.supplier}`
            : `Sabab: ${row.reason} • Mas'ul: ${row.recipient}`}
        </span>
      ),
    },
  ];

  const adjustingItem = itemMap.get(adjustForm.itemId);

  return (
    <div>
      <PageHeader
        title="Ombor (Sklad)"
        subtitle="Mahsulotlar katalogi, kirim-chiqim, inventarizatsiya va qoldiq ogohlantirishlari"
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={17} />
              <span>Excel eksport</span>
            </button>
            <button type="button" className="btn btn-success" onClick={() => openInModal()}>
              <ArrowDownCircle size={17} />
              <span>Kirim</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => openOutModal()}>
              <ArrowUpCircle size={17} />
              <span>Chiqim</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={() => openItemModal()}>
              <Plus size={18} />
              <span>Mahsulot qo&apos;shish</span>
            </button>
          </>
        }
      />

      <div className="charts-grid" style={{ marginBottom: 20 }}>
        <StatCard
          title="Ombor umumiy qiymati"
          value={formatCurrency(totalValue)}
          subtitle={`Jami ${items.length} xil mahsulot`}
          icon={Package}
          accent="blue"
        />
        <StatCard
          title="Kamayib qolgan mahsulotlar"
          value={`${lowStockItems.length} ta`}
          subtitle="Minimal chegaraga tushgan yoki kam"
          icon={AlertTriangle}
          accent={lowStockItems.length > 0 ? 'red' : 'green'}
          onClick={() => setLowStockOnly((v) => !v)}
        />
      </div>

      <div className="tabs-bar">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'catalog' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('catalog')}
        >
          Mahsulotlar katalogi ({items.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'movements' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('movements')}
        >
          Harakatlar tarixi ({movements.length})
        </button>
      </div>

      {tab === 'catalog' ? (
        <DataTable
          columns={catalogColumns}
          data={filteredItems}
          searchPlaceholder="Mahsulot nomi bo'yicha qidirish..."
          searchKeys={['name', 'category']}
          filters={
            <>
              <select
                className="form-control"
                style={{ width: 'auto' }}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">Barcha kategoriyalar</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className={`btn btn-sm ${lowStockOnly ? 'btn-danger' : 'btn-secondary'}`}
                onClick={() => setLowStockOnly((v) => !v)}
              >
                <AlertTriangle size={15} />
                <span>Faqat kam qolganlar</span>
              </button>
            </>
          }
        />
      ) : (
        <DataTable
          columns={movementColumns}
          data={enrichedMovements}
          searchPlaceholder="Mahsulot, yetkazuvchi yoki oluvchi bo'yicha..."
          searchKeys={['itemName', 'supplier', 'recipient', 'reason']}
        />
      )}

      {/* Mahsulot modali */}
      <Modal
        isOpen={itemModalOpen}
        onClose={() => setItemModalOpen(false)}
        title={editingItem ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setItemModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="wh-item-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="wh-item-form" onSubmit={handleSaveItem} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Mahsulot nomi" required error={itemErrors.name}>
            <input
              type="text"
              className="form-control"
              value={itemForm.name}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
            />
          </FormField>
          <div className="form-grid">
            <FormField label="Kategoriya">
              <select
                className="form-control"
                value={itemForm.category}
                onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </FormField>
            <FormField label="O'lchov birligi">
              <select
                className="form-control"
                value={itemForm.unit}
                onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
              >
                {UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </FormField>
            <FormField
              label="Joriy qoldiq"
              hint={
                editingItem
                  ? "Qoldiqni o'zgartirish uchun Kirim, Chiqim yoki Tuzatish tugmasidan foydalaning"
                  : undefined
              }
            >
              <input
                type="number"
                min="0"
                step="any"
                className="form-control"
                disabled={Boolean(editingItem)}
                value={itemForm.currentStock}
                onChange={(e) => setItemForm({ ...itemForm, currentStock: Number(e.target.value) })}
              />
            </FormField>
            <FormField label="Minimal chegara">
              <input
                type="number"
                min="0"
                step="any"
                className="form-control"
                value={itemForm.minStock}
                onChange={(e) => setItemForm({ ...itemForm, minStock: Number(e.target.value) })}
              />
            </FormField>
          </div>
          <FormField label="O'rtacha narx (1 birlik uchun, so'm)">
            <input
              type="number"
              min="0"
              step="any"
              className="form-control"
              value={itemForm.avgPrice}
              onChange={(e) => setItemForm({ ...itemForm, avgPrice: Number(e.target.value) })}
            />
          </FormField>
        </form>
      </Modal>

      {/* Ombor kirimi modali */}
      <Modal
        isOpen={inModalOpen}
        onClose={() => setInModalOpen(false)}
        title="Omborga kirim qilish"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setInModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="wh-in-form" className="btn btn-success">
              Kirimni saqlash
            </button>
          </>
        }
      >
        <form id="wh-in-form" onSubmit={handleRecordIn} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Mahsulot" required error={inErrors.itemId}>
            <select
              className="form-control"
              value={inForm.itemId}
              onChange={(e) => {
                const it = itemMap.get(e.target.value);
                setInForm({ ...inForm, itemId: e.target.value, unitPrice: it?.avgPrice || '' });
              }}
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} (qoldiq: {i.currentStock} {i.unit})
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Yetkazib beruvchi" required error={inErrors.supplier}>
            <input
              type="text"
              className="form-control"
              placeholder="Masalan: Baraka Agro MCHJ"
              value={inForm.supplier}
              onChange={(e) => setInForm({ ...inForm, supplier: e.target.value })}
            />
          </FormField>
          <div className="form-grid">
            <FormField label="Miqdor" required error={inErrors.quantity}>
              <input
                type="number"
                min="0.01"
                step="any"
                className="form-control"
                value={inForm.quantity}
                onChange={(e) => setInForm({ ...inForm, quantity: e.target.value })}
              />
            </FormField>
            <FormField label="Birlik narxi (so'm)" required error={inErrors.unitPrice}>
              <input
                type="number"
                min="1"
                step="any"
                className="form-control"
                value={inForm.unitPrice}
                onChange={(e) => setInForm({ ...inForm, unitPrice: e.target.value })}
              />
            </FormField>
          </div>
          <div className="form-grid">
            <FormField label="Sana" required error={inErrors.date}>
              <input
                type="date"
                className={`form-control ${inErrors.date ? 'form-control-error' : ''}`}
                value={inForm.date}
                onChange={(e) => setInForm({ ...inForm, date: e.target.value })}
              />
            </FormField>
            {inForm.writeToExpense && (
              <FormField label="To'lov usuli">
                <select
                  className="form-control"
                  value={inForm.paymentMethod}
                  onChange={(e) => setInForm({ ...inForm, paymentMethod: e.target.value })}
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </FormField>
            )}
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
            <input
              type="checkbox"
              checked={inForm.writeToExpense}
              onChange={(e) => setInForm({ ...inForm, writeToExpense: e.target.checked })}
            />
            <span>Kirim summasini avtomatik &ldquo;Chiqimlar&rdquo; va &ldquo;Kassa&rdquo;ga yozish</span>
          </label>
          {inForm.quantity > 0 && inForm.unitPrice > 0 && (
            <div style={{ padding: 12, borderRadius: 12, backgroundColor: 'var(--bg-elevated)', fontWeight: 800 }}>
              Jami kirim qiymati: {formatCurrency(Number(inForm.quantity) * Number(inForm.unitPrice))}
            </div>
          )}
        </form>
      </Modal>

      {/* Ombor chiqimi modali */}
      <Modal
        isOpen={outModalOpen}
        onClose={() => setOutModalOpen(false)}
        title="Ombordan chiqim qilish"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setOutModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="wh-out-form" className="btn btn-primary">
              Chiqimni tasdiqlash
            </button>
          </>
        }
      >
        <form id="wh-out-form" onSubmit={handleRecordOut} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Mahsulot" required error={outErrors.itemId}>
            <select
              className="form-control"
              value={outForm.itemId}
              onChange={(e) => setOutForm({ ...outForm, itemId: e.target.value })}
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} (mavjud: {i.currentStock} {i.unit})
                </option>
              ))}
            </select>
          </FormField>
          <div className="form-grid">
            <FormField label="Sabab">
              <select
                className="form-control"
                value={outForm.reason}
                onChange={(e) => setOutForm({ ...outForm, reason: e.target.value })}
              >
                {OUT_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Miqdor" required error={outErrors.quantity}>
              <input
                type="number"
                min="0.01"
                step="any"
                className="form-control"
                value={outForm.quantity}
                onChange={(e) => setOutForm({ ...outForm, quantity: e.target.value })}
              />
            </FormField>
          </div>
          <div className="form-grid">
            <FormField label="Kim oldi" required error={outErrors.recipient}>
              <input
                type="text"
                className="form-control"
                placeholder="Masalan: Gulnora Qodirova"
                value={outForm.recipient}
                onChange={(e) => setOutForm({ ...outForm, recipient: e.target.value })}
              />
            </FormField>
            <FormField label="Sana" required error={outErrors.date}>
              <input
                type="date"
                className="form-control"
                value={outForm.date}
                onChange={(e) => setOutForm({ ...outForm, date: e.target.value })}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      {/* Inventarizatsiya / Qoldiq tuzatish modali */}
      <Modal
        isOpen={adjustModalOpen}
        onClose={() => setAdjustModalOpen(false)}
        title={`Qoldiqni tuzatish — ${adjustingItem?.name || ''}`}
        subtitle="Barcha o'zgarishlar Harakatlar tarixiga 'Tuzatish' sifatida yoziladi"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAdjustModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="wh-adjust-form" className="btn btn-primary">
              Tuzatishni saqlash
            </button>
          </>
        }
      >
        <form id="wh-adjust-form" onSubmit={handleRecordAdjust} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ padding: 12, borderRadius: 12, backgroundColor: 'var(--bg-elevated)', fontSize: '0.88rem' }}>
            Joriy qoldiq: <strong>{adjustingItem?.currentStock ?? 0} {adjustingItem?.unit}</strong>
          </div>
          <FormField label={`Haqiqiy qoldiq (${adjustingItem?.unit || ''})`} required error={adjustErrors.nextStock}>
            <input
              type="number"
              min="0"
              step="any"
              className={`form-control ${adjustErrors.nextStock ? 'form-control-error' : ''}`}
              value={adjustForm.nextStock}
              onChange={(e) => setAdjustForm({ ...adjustForm, nextStock: e.target.value })}
            />
          </FormField>
          <FormField label="Sabab" required error={adjustErrors.reason}>
            <input
              type="text"
              className={`form-control ${adjustErrors.reason ? 'form-control-error' : ''}`}
              value={adjustForm.reason}
              onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })}
            />
          </FormField>
          <div className="form-grid">
            <FormField label="Mas'ul xodim">
              <input
                type="text"
                className="form-control"
                value={adjustForm.recipient}
                onChange={(e) => setAdjustForm({ ...adjustForm, recipient: e.target.value })}
              />
            </FormField>
            <FormField label="Sana" required error={adjustErrors.date}>
              <input
                type="date"
                className="form-control"
                value={adjustForm.date}
                onChange={(e) => setAdjustForm({ ...adjustForm, date: e.target.value })}
              />
            </FormField>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Mahsulotni o'chirish"
        message={`"${deletingItem?.name}" ombordan o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteWarehouseItem(deletingItem.id));
          if (res.ok) {
            dispatch(addToast({ message: "Mahsulot o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
