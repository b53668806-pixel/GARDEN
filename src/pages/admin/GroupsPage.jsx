import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Users, ArrowRightLeft, UserPlus } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addGroup, updateGroup, deleteGroup } from '../../features/groups/groupsSlice';
import { assignChildGroup } from '../../features/children/childrenSlice';
import { addToast } from '../../features/ui/uiSlice';
import { validateForm } from '../../utils/validators';
import { calculateAge } from '../../utils/formatters';
import { isChildArchived } from '../../utils/finance';

// Guruhlar sahifasi: yaratish, to'lib qolish indikatori, bolalarni qo'shish/ko'chirish
export default function GroupsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const groups = useSelector((state) => state.groups.items);
  const allChildren = useSelector((state) => state.children.items);
  const children = useMemo(() => allChildren.filter((c) => !isChildArchived(c)), [allChildren]);

  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id || null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [deletingGroup, setDeletingGroup] = useState(null);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [childToAssign, setChildToAssign] = useState('');

  const [form, setForm] = useState({
    name: '',
    branch: '',
  });
  const [errors, setErrors] = useState({});

  const selectedGroup = groups.find((g) => g.id === selectedGroupId) || groups[0] || null;
  const groupChildren = useMemo(
    () => (selectedGroup ? children.filter((c) => c.groupId === selectedGroup.id) : []),
    [children, selectedGroup]
  );

  const openCreateModal = () => {
    setEditingGroup(null);
    setForm({
      name: '',
      branch: '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (grp) => {
    setEditingGroup(grp);
    setForm({
      name: grp.name || '',
      branch: grp.branch || '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      name: { required: true, requiredMessage: 'Guruh nomini kiriting' },
      branch: { required: true, requiredMessage: 'Filial nomini kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = {
      name: form.name.trim(),
      branch: form.branch.trim(),
    };
    if (editingGroup) {
      const saveRes = dispatchMutation(dispatch, updateGroup({ ...payload, id: editingGroup.id }));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: 'Guruh yangilandi', type: 'success' }));
    } else {
      const saveRes = dispatchMutation(dispatch, addGroup(payload));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Yangi guruh qo'shildi", type: 'success' }));
    }
    setModalOpen(false);
  };

  const handleAssignChild = () => {
    if (!selectedGroup || !childToAssign) return;
    const saveRes = dispatchMutation(dispatch, assignChildGroup({ childId: childToAssign, groupId: selectedGroup.id }));
    if (!saveRes.ok) return;
    dispatch(addToast({ message: `Bola "${selectedGroup.name}" guruhiga o'tkazildi`, type: 'success' }));
    setAssignModalOpen(false);
  };

  const otherChildren = children.filter((c) => c.groupId !== selectedGroup?.id);

  return (
    <div>
      <PageHeader
        title="Guruhlar"
        subtitle="Guruhlar, filiallar va bolalar taqsimoti"
        actions={
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Guruh yaratish</span>
          </button>
        }
      />

      {groups.length === 0 ? (
        <div className="card">
          <EmptyState title="Guruhlar yo'q" description="Birinchi guruhni yarating." />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 18, marginBottom: 24 }}>
          {groups.map((grp) => {
            const count = children.filter((c) => c.groupId === grp.id).length;
            const isSelected = selectedGroup?.id === grp.id;

            return (
              <div
                key={grp.id}
                className="card card-hover"
                onClick={() => setSelectedGroupId(grp.id)}
                style={{
                  padding: 20,
                  cursor: 'pointer',
                  borderColor: isSelected ? 'var(--accent-yellow)' : 'var(--border-color)',
                  borderWidth: isSelected ? 2 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                  <div>
                    <span className="badge badge-blue" style={{ marginBottom: 8 }}>
                      {grp.branch || grp.ageRange || 'Asosiy filial'}
                    </span>
                    <h3 style={{ fontSize: '1.22rem', fontWeight: 900 }}>{grp.name}</h3>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEditModal(grp)}>
                      <Edit2 size={14} />
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => setDeletingGroup(grp)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div style={{ marginTop: 14, fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Filial: <strong>{grp.branch || "Ko'rsatilmagan"}</strong></span>
                  <span className="badge badge-green">{count} nafar bola</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tanlangan guruh bolalari ro'yxati */}
      {selectedGroup && (
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 900 }}>
                &ldquo;{selectedGroup.name}&rdquo; guruhi bolalari ({groupChildren.length})
              </h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Bolani boshqa guruhga ko&apos;chirish yoki yangi bola biriktirish mumkin
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setChildToAssign(otherChildren[0]?.id || '');
                setAssignModalOpen(true);
              }}
              disabled={otherChildren.length === 0}
            >
              <UserPlus size={16} />
              <span>Guruhga bola qo&apos;shish</span>
            </button>
          </div>

          {groupChildren.length === 0 ? (
            <EmptyState icon={Users} title="Bu guruhda bolalar yo'q" description="Yuqoridagi tugma orqali bola biriktiring." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Bola F.I.Sh.</th>
                    <th>Yosh</th>
                    <th>Ota-ona</th>
                    <th>Telefon</th>
                    <th style={{ textAlign: 'right' }}>Boshqa guruhga ko&apos;chirish</th>
                  </tr>
                </thead>
                <tbody>
                  {groupChildren.map((ch) => (
                    <tr key={ch.id}>
                      <td>
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/children/${ch.id}`)}
                          style={{ fontWeight: 800, color: 'var(--accent-blue)' }}
                        >
                          {ch.fullName}
                        </button>
                      </td>
                      <td>{ch.birthDate ? `${calculateAge(ch.birthDate)} yosh` : '—'}</td>
                      <td>{ch.parentName || '—'}</td>
                      <td>{ch.parentPhone || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <ArrowRightLeft size={14} style={{ color: 'var(--text-muted)' }} />
                          <select
                            className="form-control"
                            style={{ width: 'auto', padding: '5px 10px', fontSize: '0.84rem' }}
                            value={ch.groupId}
                            onChange={(e) => {
                              const res = dispatchMutation(dispatch, assignChildGroup({ childId: ch.id, groupId: e.target.value }));
                              if (res.ok) {
                                dispatch(addToast({ message: "Bola boshqa guruhga ko'chirildi", type: 'success' }));
                              }
                            }}
                          >
                            {groups.map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Guruh yaratish / tahrirlash modali */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingGroup ? 'Guruhni tahrirlash' : 'Yangi guruh yaratish'}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="group-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="group-form" onSubmit={handleSave} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Guruh nomi" required error={errors.name}>
            <input
              type="text"
              autoFocus
              className={`form-control ${errors.name ? 'form-control-error' : ''}`}
              placeholder="Masalan: Quyoshcha"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </FormField>
          <FormField label="Filiali" required error={errors.branch}>
            <input
              type="text"
              className={`form-control ${errors.branch ? 'form-control-error' : ''}`}
              placeholder="Masalan: Chilonzor filiali"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            />
          </FormField>
        </form>
      </Modal>

      {/* Bolani guruhga biriktirish modali */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={`"${selectedGroup?.name}" guruhiga bola qo'shish`}
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAssignModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="button" className="btn btn-primary" onClick={handleAssignChild}>
              Qo&apos;shish
            </button>
          </>
        }
      >
        <FormField label="Bolani tanlang">
          <select
            className="form-control"
            value={childToAssign}
            onChange={(e) => setChildToAssign(e.target.value)}
          >
            {otherChildren.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>
        </FormField>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingGroup)}
        onClose={() => setDeletingGroup(null)}
        title="Guruhni o'chirish"
        message={`"${deletingGroup?.name}" guruhi o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteGroup(deletingGroup.id));
          if (res.ok) {
            dispatch(addToast({ message: "Guruh o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
