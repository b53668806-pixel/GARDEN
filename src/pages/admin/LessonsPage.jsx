import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Edit2, Trash2, Clock, User } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addLesson, updateLesson, deleteLesson } from '../../features/lessons/lessonsSlice';
import { addToast } from '../../features/ui/uiSlice';
import { UZ_WEEKDAYS } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// Haftalik mashg'ulotlar (dars jadvali) sahifasi
export default function LessonsPage() {
  const dispatch = useDispatch();
  const lessons = useSelector((state) => state.lessons.items);
  const groups = useSelector((state) => state.groups.items);
  const staff = useSelector((state) => state.staff.items);

  const [groupFilter, setGroupFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [deletingLesson, setDeletingLesson] = useState(null);

  const [form, setForm] = useState({
    groupId: groups[0]?.id || '',
    title: '',
    day: 'dushanba',
    time: '09:30 - 10:15',
    teacherId: staff[0]?.id || '',
    room: '1-xona',
  });
  const [errors, setErrors] = useState({});

  const groupMap = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);

  const filteredLessons = useMemo(
    () =>
      lessons.filter((l) => (groupFilter === 'all' ? true : l.groupId === groupFilter)),
    [lessons, groupFilter]
  );

  const openModal = (lesson = null) => {
    setEditingLesson(lesson);
    setForm(
      lesson
        ? { ...lesson }
        : {
            groupId: groupFilter !== 'all' ? groupFilter : groups[0]?.id || '',
            title: '',
            day: 'dushanba',
            time: '09:30 - 10:15',
            teacherId: staff[0]?.id || '',
            room: '1-xona',
          }
    );
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      groupId: { required: true, requiredMessage: 'Guruhni tanlang' },
      title: { required: true, requiredMessage: "Mashg'ulot nomini kiriting" },
      time: { required: true, requiredMessage: 'Vaqtni kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editingLesson) {
      const saveRes = dispatchMutation(dispatch, updateLesson({ ...form, id: editingLesson.id }));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Mashg'ulot yangilandi", type: 'success' }));
    } else {
      const saveRes = dispatchMutation(dispatch, addLesson(form));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Yangi mashg'ulot qo'shildi", type: 'success' }));
    }
    setModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Mashg'ulotlar jadvali"
        subtitle="Guruhlar bo'yicha haftalik dars va to'garaklar taqvimi"
        actions={
          <>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 170 }}
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
            >
              <option value="all">Barcha guruhlar</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            <button type="button" className="btn btn-primary" onClick={() => openModal()}>
              <Plus size={18} />
              <span>Mashg&apos;ulot qo&apos;shish</span>
            </button>
          </>
        }
      />

      {/* Hafta kunlari kalendar ko'rinishida */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
        {UZ_WEEKDAYS.map((day) => {
          const dayLessons = filteredLessons
            .filter((l) => l.day === day.key)
            .sort((a, b) => a.time.localeCompare(b.time));

          return (
            <div key={day.key} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontWeight: 900, fontSize: '1.08rem', color: 'var(--accent-blue)' }}>
                  {day.label}
                </h3>
                <span className="badge badge-neutral">{dayLessons.length} ta</span>
              </div>

              {dayLessons.length === 0 ? (
                <EmptyState title="Darslar yo'q" description="Bu kun uchun mashg'ulot belgilanmagan." />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {dayLessons.map((les) => {
                    const grp = groupMap.get(les.groupId);
                    const teacher = staffMap.get(les.teacherId);
                    return (
                      <div
                        key={les.id}
                        style={{
                          padding: 13,
                          borderRadius: 14,
                          backgroundColor: 'var(--bg-elevated)',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                          <span className="badge badge-yellow">{grp?.name || 'Guruh'}</span>
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 4 }} onClick={() => openModal(les)}>
                              <Edit2 size={14} />
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm" style={{ padding: 4, color: 'var(--accent-red)' }} onClick={() => setDeletingLesson(les)}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div style={{ fontWeight: 800, marginTop: 8 }}>{les.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6, display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <Clock size={13} /> {les.time} {les.room ? `• ${les.room}` : ''}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <User size={13} /> {teacher?.fullName || 'Tayinlanmagan'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLesson ? "Mashg'ulotni tahrirlash" : "Yangi mashg'ulot qo'shish"}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="lesson-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="lesson-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Mashg'ulot nomi" required error={errors.title}>
            <input
              type="text"
              className="form-control"
              placeholder="Masalan: Ingliz tili, Rasm chizish"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </FormField>
          <div className="form-grid">
            <FormField label="Guruh" required error={errors.groupId}>
              <select
                className="form-control"
                value={form.groupId}
                onChange={(e) => setForm({ ...form, groupId: e.target.value })}
              >
                <option value="">Guruhni tanlang</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Hafta kuni">
              <select
                className="form-control"
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
              >
                {UZ_WEEKDAYS.map((d) => (
                  <option key={d.key} value={d.key}>{d.label}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Vaqti" required error={errors.time}>
              <input
                type="text"
                className="form-control"
                placeholder="09:30 - 10:15"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </FormField>
            <FormField label="O'qituvchi / Tarbiyachi">
              <select
                className="form-control"
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              >
                <option value="">Tanlanmagan</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>{s.fullName}</option>
                ))}
              </select>
            </FormField>
          </div>
          <FormField label="Xona">
            <input
              type="text"
              className="form-control"
              placeholder="Masalan: 2-xona yoki Sport zali"
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingLesson)}
        onClose={() => setDeletingLesson(null)}
        title="Mashg'ulotni o'chirish"
        message={`"${deletingLesson?.title}" mashg'uloti jadvaldan o'chirilsinmi?`}
        onConfirm={() => {
          const res = dispatchMutation(dispatch, deleteLesson(deletingLesson.id));
          if (res.ok) {
            dispatch(addToast({ message: "Mashg'ulot o'chirildi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
