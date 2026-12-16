import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Printer, Edit2, Trash2, Download, Lock } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import ConfirmDialog from '../../components/ConfirmDialog';
import PaymentFormModal from './PaymentFormModal';
import PrintReceiptModal from '../../components/PrintReceiptModal';
import { dispatchMutation } from '../../app/persistMiddleware';
import { deletePayment } from '../../features/payments/paymentsSlice';
import { isCashDateClosed } from '../../features/cashbox/cashboxSlice';
import { addToast } from '../../features/ui/uiSlice';
import { isChildArchived } from '../../utils/finance';
import { formatCurrency, formatDate, formatMonth } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

// To'lovlar sahifasi: kirimlar, kvitansiya chop etish, yopilgan kun qulfi va Excel eksport
export default function PaymentsPage() {
  const dispatch = useDispatch();
  const payments = useSelector((state) => state.payments.items);
  const children = useSelector((state) => state.children.items);
  const groups = useSelector((state) => state.groups.items);
  const closings = useSelector((state) => state.cashbox.closings);
  const settings = useSelector((state) => state.settings);

  const [monthFilter, setMonthFilter] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [childFilter, setChildFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(null);
  const [receiptPayment, setReceiptPayment] = useState(null);

  const childMap = useMemo(() => new Map(children.map((c) => [c.id, c])), [children]);
  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const monthOptions = useMemo(() => {
    return Array.from(new Set(payments.map((p) => p.month).filter(Boolean))).sort().reverse();
  }, [payments]);

  const enrichedPayments = useMemo(() => {
    return payments.map((p) => {
      const ch = childMap.get(p.childId);
      const grp = ch ? groupMap.get(ch.groupId) : null;
      return {
        ...p,
        childName: ch?.fullName || 'Noma’lum bola',
        childArchived: isChildArchived(ch),
        groupId: ch?.groupId || '',
        groupName: grp?.name || 'Guruhsiz',
        isLocked: isCashDateClosed(closings, p.date),
      };
    });
  }, [payments, childMap, groupMap, closings]);

  const filteredPayments = useMemo(() => {
    return enrichedPayments.filter((p) => {
      if (monthFilter !== 'all' && p.month !== monthFilter) return false;
      if (groupFilter !== 'all' && p.groupId !== groupFilter) return false;
      if (childFilter !== 'all' && p.childId !== childFilter) return false;
      return true;
    });
  }, [enrichedPayments, monthFilter, groupFilter, childFilter]);

  const totalSum = filteredPayments.reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const handleExport = () => {
    const rows = filteredPayments.map((p, idx) => ({
      '№': idx + 1,
      Bola: p.childArchived ? `${p.childName} (Arxiv)` : p.childName,
      Guruh: p.groupName,
      Oy: formatMonth(p.month),
      "Summa (so'm)": Number(p.amount) || 0,
      Turi: p.type,
      Sana: formatDate(p.date),
      Izoh: p.note || '—',
    }));
    if (exportToExcel(rows, 'Tolovlar_jurnali', "To'lovlar")) {
      dispatch(addToast({ message: "To'lovlar Excel faylga yuklandi", type: 'success' }));
    }
  };

  const columns = [
    {
      key: 'childName',
      label: 'Bola',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>{row.childName}</span>
            {row.childArchived && <span className="badge badge-neutral">Arxiv</span>}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{row.groupName}</div>
        </div>
      ),
    },
    {
      key: 'month',
      label: "To'lov oyi",
      render: (row) => <strong>{formatMonth(row.month)}</strong>,
    },
    {
      key: 'amount',
      label: 'Summa',
      render: (row) => (
        <span style={{ color: 'var(--accent-green)', fontWeight: 900 }}>
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: 'type',
      label: 'Turi',
      render: (row) => <span className="badge badge-blue">{row.type}</span>,
    },
    {
      key: 'date',
      label: 'Sana',
      render: (row) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          {formatDate(row.date)}
          {row.isLocked && (
            <Lock size={13} style={{ color: 'var(--accent-yellow)' }} title="Smena yopilgan" />
          )}
        </span>
      ),
    },
    {
      key: 'note',
      label: 'Izoh',
      render: (row) => <span style={{ color: 'var(--text-secondary)' }}>{row.note || '—'}</span>,
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            title="Kvitansiya chop etish"
            onClick={() => setReceiptPayment(row)}
          >
            <Printer size={15} />
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={row.isLocked}
            title={row.isLocked ? 'Yopilgan smena — tahrirlab bo‘lmaydi' : 'Tahrirlash'}
            onClick={() => {
              setEditingPayment(row);
              setModalOpen(true);
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={row.isLocked}
            title={row.isLocked ? 'Yopilgan smena — o‘chirib bo‘lmaydi' : "O'chirish"}
            onClick={() => setDeletingPayment(row)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="To'lovlar"
        subtitle={`Ko'rsatilgan to'lovlar jami: ${formatCurrency(totalSum)}`}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={17} />
              <span>Excel eksport</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingPayment(null);
                setModalOpen(true);
              }}
            >
              <Plus size={18} />
              <span>To&apos;lov qo&apos;shish</span>
            </button>
          </>
        }
      />

      <DataTable
        columns={columns}
        data={filteredPayments}
        searchPlaceholder="Bola ismi yoki izoh bo'yicha qidirish..."
        searchKeys={['childName', 'groupName', 'note', 'type']}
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
                <option key={m} value={m}>
                  {formatMonth(m)}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
            >
              <option value="all">Barcha guruhlar</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>

            <select
              className="form-control"
              style={{ width: 'auto' }}
              value={childFilter}
              onChange={(e) => setChildFilter(e.target.value)}
            >
              <option value="all">Barcha bolalar</option>
              {children.map((c) => (
                <option key={c.id} value={c.id}>
                  {isChildArchived(c) ? `${c.fullName} (Arxiv)` : c.fullName}
                </option>
              ))}
            </select>
          </>
        }
      />

      <PaymentFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPayment(null);
        }}
        editingPayment={editingPayment}
      />

      <PrintReceiptModal
        isOpen={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        payment={receiptPayment}
        childName={receiptPayment?.childName}
        groupName={receiptPayment?.groupName}
        settings={settings}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingPayment)}
        onClose={() => setDeletingPayment(null)}
        title="To'lovni o'chirish"
        message="Ushbu to'lov o'chirilsa, kassadagi mos kirim yozuvi ham o'chiriladi. Davom etasizmi?"
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deletePayment(deletingPayment.id));
          if (res.ok) {
            dispatch(addToast({ message: "To'lov va kassa yozuvi o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
