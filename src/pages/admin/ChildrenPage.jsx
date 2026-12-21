import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Eye, Edit2, Archive, RotateCcw, Trash2, Zap } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import ConfirmDialog from '../../components/ConfirmDialog';
import { dispatchMutation } from '../../app/persistMiddleware';
import StoredImage from '../../components/StoredImage';
import ChildFormModal from './ChildFormModal';
import QuickChildModal from './QuickChildModal';
import { archiveChild, deleteChild, restoreChild } from '../../features/children/childrenSlice';
import { addToast, clearChildDraftFromApplication } from '../../features/ui/uiSlice';
import { calculateChildLedger, isChildArchived } from '../../utils/finance';
import { calculateAge, formatCurrency, formatDate, getFallbackAvatar } from '../../utils/formatters';
import { exportToExcel } from '../../utils/excelExport';

// Bolalar ro'yxati sahifasi: faol/arxiv tablari, jadval, filtrlar, qo'shish/tahrirlash, Excel eksport
export default function ChildrenPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const children = useSelector((state) => state.children.items);
  const groups = useSelector((state) => state.groups.items);
  const payments = useSelector((state) => state.payments.items);
  const draft = useSelector((state) => state.ui.childDraftFromApplication);

  const [tab, setTab] = useState('active'); // 'active' | 'archived'
  const [groupFilter, setGroupFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [draftData, setDraftData] = useState(null);
  const [archivingChild, setArchivingChild] = useState(null);
  const [permanentDeletingChild, setPermanentDeletingChild] = useState(null);

  // Arizalar bo'limidan "Qabul qilindi" bosilganda modalni avtomatik to'ldirib ochish
  useEffect(() => {
    if (draft) {
      setEditingChild(null);
      setDraftData(draft);
      setModalOpen(true);
      dispatch(clearChildDraftFromApplication());
    }
  }, [draft, dispatch]);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const enrichedRows = useMemo(() => {
    return children.map((child) => {
      const ledger = calculateChildLedger(child, payments);
      const group = groupMap.get(child.groupId);
      return {
        ...child,
        archived: isChildArchived(child),
        age: calculateAge(child.birthDate),
        groupName: group?.name || 'Guruhsiz',
        paymentStatus: ledger.overallStatus,
        totalDebt: ledger.totalDebt,
        prepayment: ledger.prepayment,
        effectiveFee: ledger.monthlyRate,
        paymentsCount: ledger.payments.length,
      };
    });
  }, [children, payments, groupMap]);

  const activeCount = useMemo(() => enrichedRows.filter((r) => !r.archived).length, [enrichedRows]);
  const archivedCount = useMemo(() => enrichedRows.filter((r) => r.archived).length, [enrichedRows]);

  const filteredRows = useMemo(() => {
    return enrichedRows.filter((row) => {
      if (tab === 'active' && row.archived) return false;
      if (tab === 'archived' && !row.archived) return false;
      if (groupFilter !== 'all' && row.groupId !== groupFilter) return false;
      if (statusFilter === 'tolangan' && row.paymentStatus === 'qarzdor') return false;
      if (statusFilter === 'qarzdor' && row.paymentStatus !== 'qarzdor') return false;
      return true;
    });
  }, [enrichedRows, tab, groupFilter, statusFilter]);

  const handleExport = () => {
    const exportRows = filteredRows.map((r, i) => ({
      '№': i + 1,
      'Bola F.I.Sh.': r.fullName,
      Holat: r.archived ? 'Arxiv' : 'Faol',
      Guruh: r.groupName,
      Yosh: r.age,
      "Tug'ilgan sana": formatDate(r.birthDate),
      'Ota-ona': r.parentName,
      Telefon: r.parentPhone,
      "Oylik tarif (so'm)": Number(r.effectiveFee) || 0,
      "Qarzdorlik (so'm)": Number(r.totalDebt) || 0,
      "Oldindan to'lov (so'm)": Number(r.prepayment) || 0,
      "To'lov holati":
        r.paymentStatus === 'qarzdor'
          ? 'Qarzdor'
          : r.paymentStatus === 'oldindan'
          ? 'Oldindan'
          : "To'langan",
    }));
    const ok = exportToExcel(exportRows, 'Bolalar_royxati', 'Bolalar');
    if (ok) {
      dispatch(addToast({ message: "Bolalar ro'yxati Excel faylga yuklandi", type: 'success' }));
    }
  };

  const handleRestore = (row) => {
    const res = dispatchMutation(dispatch, restoreChild(row.id));
    if (res.ok) {
      dispatch(addToast({ message: `${row.fullName} faol ro'yxatga qaytarildi`, type: 'success' }));
    }
  };

  const columns = [
    {
      key: 'fullName',
      label: 'Bola',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <StoredImage
            src={row.photo}
            fallback={getFallbackAvatar(row.fullName)}
            alt={row.fullName}
            style={{ width: 38, height: 38, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
          />
          <div>
            <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>{row.fullName}</span>
              {row.archived && <span className="badge badge-neutral">Arxiv</span>}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {[row.gender, row.parentName].filter(Boolean).join(' • ') || "Tez ro'yxatga olingan"}
            </div>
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
      key: 'age',
      label: 'Yosh',
      render: (row) => <span>{row.birthDate ? `${row.age} yosh` : '—'}</span>,
    },
    {
      key: 'parentPhone',
      label: 'Ota-ona telefoni',
      render: (row) => <span style={{ whiteSpace: 'nowrap' }}>{row.parentPhone}</span>,
    },
    {
      key: 'effectiveFee',
      label: "Oylik to'lov",
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700 }}>{formatCurrency(row.effectiveFee)}</div>
          {row.discountPercent > 0 && (
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-yellow)' }}>
              -{row.discountPercent}% chegirma
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'paymentStatus',
      label: "To'lov holati",
      render: (row) => {
        if (row.paymentStatus === 'qarzdor') {
          return (
            <span className="badge badge-red">
              Qarzdor ({formatCurrency(row.totalDebt)})
            </span>
          );
        }
        if (row.paymentStatus === 'oldindan') {
          return (
            <span className="badge badge-blue">
              Oldindan (+{formatCurrency(row.prepayment)})
            </span>
          );
        }
        return <span className="badge badge-green">To&apos;langan</span>;
      },
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div
          style={{ display: 'inline-flex', gap: 6 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            title="Profilni ko'rish"
            onClick={() => navigate(`/admin/children/${row.id}`)}
          >
            <Eye size={15} />
          </button>
          {!row.archived ? (
            <>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                title="Tahrirlash"
                onClick={() => {
                  setDraftData(null);
                  setEditingChild(row);
                  setModalOpen(true);
                }}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                title="Arxivlash"
                onClick={() => setArchivingChild(row)}
              >
                <Archive size={15} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-success btn-sm"
                title="Faol ro'yxatga qaytarish"
                onClick={() => handleRestore(row)}
              >
                <RotateCcw size={15} />
              </button>
              {row.totalDebt === 0 && row.paymentsCount === 0 && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  title="Butunlay o'chirish"
                  onClick={() => setPermanentDeletingChild(row)}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Bolalar"
        subtitle={`Faol: ${activeCount} nafar • Arxivda: ${archivedCount} nafar`}
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={17} />
              <span>Excel eksport</span>
            </button>
            <button
              type="button"
              className="btn btn-info"
              onClick={() => setQuickModalOpen(true)}
            >
              <Zap size={17} />
              <span>Tez bola qo&apos;shish</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditingChild(null);
                setDraftData(null);
                setModalOpen(true);
              }}
            >
              <Plus size={18} />
              <span>Oddiy bola qo&apos;shish</span>
            </button>
          </>
        }
      />

      <div className="tabs-bar">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'active' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('active')}
        >
          Faol bolalar ({activeCount})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'archived' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('archived')}
        >
          Arxiv ({archivedCount})
        </button>
      </div>

      <DataTable
        columns={columns}
        data={filteredRows}
        searchPlaceholder="Ism, ota-ona yoki telefon bo'yicha qidirish..."
        searchKeys={['fullName', 'parentName', 'parentPhone', 'groupName']}
        onRowClick={(row) => navigate(`/admin/children/${row.id}`)}
        filters={
          <>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 160 }}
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
              style={{ width: 'auto', minWidth: 160 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Barcha holatlar</option>
              <option value="tolangan">To&apos;langan</option>
              <option value="qarzdor">Qarzdorlar</option>
            </select>
          </>
        }
      />

      <QuickChildModal
        isOpen={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
      />

      <ChildFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingChild(null);
          setDraftData(null);
        }}
        editingChild={editingChild}
        draftData={draftData}
      />

      <ConfirmDialog
        isOpen={Boolean(archivingChild)}
        onClose={() => setArchivingChild(null)}
        title="Bolani arxivga o'tkazish"
        message={`${archivingChild?.fullName} arxivga o'tkazilsinmi? Mavjud to'lov tarixi va qarzdorligi saqlanib qoladi.`}
        confirmText="Ha, arxivlash"
        onConfirm={() => {
          const res = dispatchMutation(dispatch, archiveChild(archivingChild.id));
          if (res.ok) {
            dispatch(addToast({ message: "Bola arxivga o'tkazildi", type: 'info' }));
          }
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(permanentDeletingChild)}
        onClose={() => setPermanentDeletingChild(null)}
        title="Bolani butunlay o'chirish"
        message={`${permanentDeletingChild?.fullName} arxivdan butunlay o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteChild(permanentDeletingChild.id));
          if (res.ok) {
            dispatch(addToast({ message: "Bola butunlay o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
