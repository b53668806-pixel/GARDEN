import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Phone, UserPlus, Trash2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import ConfirmDialog from '../../components/ConfirmDialog';
import { dispatchMutation } from '../../app/persistMiddleware';
import { updateApplicationStatus, deleteApplication } from '../../features/applications/applicationsSlice';
import { setChildDraftFromApplication, addToast } from '../../features/ui/uiSlice';
import { formatDateTime } from '../../utils/formatters';

const STATUS_LIST = ['Yangi', "Bog'lanildi", 'Qabul qilindi', 'Rad etildi'];

// Arizalar sahifasi: landingdan kelgan so'rovlar va "Qabul qilindi"da bola formasiga o'tkazish
export default function ApplicationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const applications = useSelector((state) => state.applications.items);
  const groups = useSelector((state) => state.groups.items);

  const [statusFilter, setStatusFilter] = useState('all');
  const [deletingApp, setDeletingApp] = useState(null);

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);

  const enriched = useMemo(
    () =>
      applications.map((a) => ({
        ...a,
        groupName: groupMap.get(a.groupId)?.name || 'Tanlanmagan',
      })),
    [applications, groupMap]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return enriched;
    return enriched.filter((a) => a.status === statusFilter);
  }, [enriched, statusFilter]);

  const handleStatusChange = (app, newStatus) => {
    const res = dispatchMutation(dispatch, updateApplicationStatus({ id: app.id, status: newStatus }));
    if (!res.ok) return;
    if (newStatus === 'Qabul qilindi') {
      const approxYears = parseInt(app.childAge, 10) || 3;
      dispatch(
        setChildDraftFromApplication({
          fullName: app.childName,
          birthDate: dayjs().subtract(approxYears, 'year').format('YYYY-MM-DD'),
          groupId: app.groupId || groups[0]?.id || '',
          parentName: app.parentName,
          parentPhone: app.phone,
          note: app.note || '',
        })
      );
      dispatch(
        addToast({
          message: "Ariza qabul qilindi! Ma'lumotlar bola qo'shish formasiga o'tkazildi",
          type: 'success',
        })
      );
      navigate('/admin/children');
    } else {
      dispatch(addToast({ message: `Ariza holati "${newStatus}" ga o'zgartirildi`, type: 'info' }));
    }
  };

  const columns = [
    {
      key: 'childName',
      label: 'Bola va ota-ona',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 800 }}>
            {row.childName} ({row.childAge} yosh)
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Ota-ona: {row.parentName} • {row.phone}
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
      key: 'note',
      label: 'Izoh',
      render: (row) => (
        <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
          {row.note || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Yuborilgan vaqt',
      render: (row) => <span style={{ whiteSpace: 'nowrap' }}>{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'status',
      label: 'Holati',
      render: (row) => (
        <select
          className="form-control"
          style={{ width: 'auto', padding: '5px 10px', fontSize: '0.84rem', fontWeight: 700 }}
          value={row.status}
          onChange={(e) => handleStatusChange(row, e.target.value)}
        >
          {STATUS_LIST.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'actions',
      label: 'Amallar',
      align: 'right',
      render: (row) => (
        <div style={{ display: 'inline-flex', gap: 6 }}>
          <a href={`tel:${row.phone?.replace(/\s/g, '')}`} className="btn btn-secondary btn-sm" title="Qo'ng'iroq qilish">
            <Phone size={14} />
          </a>
          <button
            type="button"
            className="btn btn-success btn-sm"
            title="Qabul qilish va bola qo'shish"
            onClick={() => handleStatusChange(row, 'Qabul qilindi')}
          >
            <UserPlus size={14} />
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            title="O'chirish"
            onClick={() => setDeletingApp(row)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Arizalar va murojaatlar"
        subtitle="Landing sahifadan kelgan arizalar — 'Qabul qilindi' tanlansa avtomatik bola qo'shishga o'tadi"
      />

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Bola, ota-ona yoki telefon bo'yicha..."
        searchKeys={['childName', 'parentName', 'phone', 'note']}
        filters={
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Barcha holatlar</option>
            {STATUS_LIST.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        }
      />

      <ConfirmDialog
        isOpen={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        title="Arizani o'chirish"
        message={`${deletingApp?.parentName} tomonidan yuborilgan ariza o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteApplication(deletingApp.id));
          if (res.ok) {
            dispatch(addToast({ message: "Ariza o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
