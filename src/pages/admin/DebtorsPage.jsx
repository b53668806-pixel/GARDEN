import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Phone, Send, CreditCard, Download, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import PaymentFormModal from './PaymentFormModal';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { getAllDebtors } from '../../utils/finance';
import { formatCurrency } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

// Qarzdorlar sahifasi: har oyning 5-kunidan keyin to'lanmagan qarzlarni avtomatik hisoblash
export default function DebtorsPage() {
  const dispatch = useDispatch();
  const children = useSelector((state) => state.children.items);
  const groups = useSelector((state) => state.groups.items);
  const payments = useSelector((state) => state.payments.items);
  const settings = useSelector((state) => state.settings);

  const [groupFilter, setGroupFilter] = useState('all');
  const [payingDebtor, setPayingDebtor] = useState(null);

  const debtors = useMemo(() => getAllDebtors(children, groups, payments), [children, groups, payments]);

  const filteredDebtors = useMemo(() => {
    const list = debtors.filter((d) =>
      groupFilter === 'all' ? true : d.child.groupId === groupFilter
    );
    return list.map((d) => ({
      id: d.child.id,
      child: d.child,
      childName: d.child.fullName,
      isArchived: d.isArchived,
      groupName: d.groupName,
      parentName: d.child.parentName,
      parentPhone: d.child.parentPhone,
      totalDebt: d.totalDebt,
      overdueMonths: d.overdueMonths,
      monthsText: d.overdueMonths.map((m) => `${m.label} (${formatCurrency(m.debt)})`).join(', '),
    }));
  }, [debtors, groupFilter]);

  const totalDebtSum = filteredDebtors.reduce((s, d) => s + d.totalDebt, 0);

  const handleSendTelegram = async (row) => {
    const res = await dispatch(
      dispatchTelegramNotification({
        eventKey: 'onDebtorReminder',
        eventLabel: 'Qarzdorlik eslatmasi',
        photo: row.child.photo || '',
        variables: {
          ota_ona: row.parentName,
          bola: row.childName,
          qarz: formatCurrency(row.totalDebt),
          telefon: settings.phone,
        },
      })
    );

    if (res.ok) {
      dispatch(addToast({ message: `${row.childName} bo'yicha Telegram eslatma yuborildi`, type: 'success' }));
    } else if (res.disabled) {
      dispatch(addToast({ message: "Telegram bo'limida qarzdorlar xabari o'chirilgan", type: 'warning' }));
    } else {
      dispatch(addToast({ message: res.error || "Telegram xabar yuborilmadi", type: 'warning' }));
    }
  };

  const handleExport = () => {
    const rows = filteredDebtors.map((d, i) => ({
      '№': i + 1,
      Bola: d.childName,
      Holat: d.isArchived ? 'Arxiv' : 'Faol',
      Guruh: d.groupName,
      'Ota-ona': d.parentName,
      Telefon: d.parentPhone,
      'Qarz oylari': d.monthsText,
      "Jami qarz (so'm)": Number(d.totalDebt) || 0,
    }));
    if (exportToExcel(rows, 'Qarzdorlar_royxati', 'Qarzdorlar')) {
      dispatch(addToast({ message: "Qarzdorlar ro'yxati Excelga yuklandi", type: 'success' }));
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
            {row.isArchived && <span className="badge badge-neutral">Arxiv</span>}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {row.parentName} • {row.parentPhone}
          </div>
        </div>
      ),
    },
    {
      key: 'groupName',
      label: 'Guruh',
      render: (row) => <span className="badge badge-blue">{row.groupName}</span>,
    },
    {
      key: 'monthsText',
      label: 'Qarzdor oylar',
      render: (row) => (
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{row.monthsText}</span>
      ),
    },
    {
      key: 'totalDebt',
      label: 'Jami qarz',
      render: (row) => (
        <strong style={{ color: 'var(--accent-red)' }}>{formatCurrency(row.totalDebt)}</strong>
      ),
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-info btn-sm"
            title="Telegram orqali eslatma yuborish"
            onClick={() => handleSendTelegram(row)}
          >
            <Send size={14} />
            <span>Telegram</span>
          </button>
          <a
            href={`tel:${row.parentPhone?.replace(/\s/g, '')}`}
            className="btn btn-secondary btn-sm"
            title="Qo'ng'iroq qilish"
          >
            <Phone size={14} />
          </a>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setPayingDebtor(row)}
          >
            <CreditCard size={14} />
            <span>To&apos;lov</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Qarzdorlar"
        subtitle="Har oyning 5-sanasidan keyin to'lanmagan summalar avtomatik hisoblanadi"
        actions={
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={17} />
            <span>Excel eksport</span>
          </button>
        }
      />

      <div className="charts-grid" style={{ marginBottom: 20 }}>
        <StatCard
          title="Qarzdor bolalar soni"
          value={`${filteredDebtors.length} nafar`}
          subtitle="Kechiktirilgan oylik to'lovlar"
          icon={AlertCircle}
          accent="red"
        />
        <StatCard
          title="Umumiy qarzdorlik"
          value={formatCurrency(totalDebtSum)}
          subtitle="Qaytarilishi kutilayotgan summa"
          icon={CreditCard}
          accent="yellow"
        />
      </div>

      <DataTable
        columns={columns}
        data={filteredDebtors}
        searchPlaceholder="Bola, ota-ona yoki telefon bo'yicha qidirish..."
        searchKeys={['childName', 'parentName', 'parentPhone', 'monthsText']}
        emptyTitle="Qarzdorlar mavjud emas"
        emptyDescription="Barcha ota-onalar to'lovlarni o'z vaqtida amalga oshirgan."
        filters={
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
        }
      />

      <PaymentFormModal
        isOpen={Boolean(payingDebtor)}
        onClose={() => setPayingDebtor(null)}
        defaultChildId={payingDebtor?.child?.id || ''}
        defaultMonth={payingDebtor?.overdueMonths?.[0]?.monthKey || ''}
        defaultAmount={payingDebtor?.totalDebt || ''}
      />
    </div>
  );
}
