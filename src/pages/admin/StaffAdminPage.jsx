import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Plus, Edit2, Trash2, Banknote, Upload, Check, X } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import {
  addStaff,
  updateStaff,
  deleteStaff,
  saveStaffAttendance,
  recordSalaryLog,
} from '../../features/staff/staffSlice';
import { addExpense } from '../../features/expenses/expensesSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatDate, formatPhoneInput, getFallbackAvatar, readImageAsDataUrl } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

const ROLES = [
  { value: 'direktor', label: 'Direktor' },
  { value: 'pedagog', label: 'Pedagog' },
  { value: 'tarbiyachi', label: 'Tarbiyachi' },
  { value: 'yordamchi', label: 'Tarbiyachi yordamchisi' },
  { value: 'oshpaz', label: 'Oshpaz' },
  { value: 'qorovul', label: 'Qorovul' },
  { value: 'hamshira', label: 'Hamshira' },
];

// Xodimlar sahifasi: ro'yxat, maosh to'lash (Chiqim+Kassa) va xodimlar davomati
export default function StaffAdminPage() {
  const dispatch = useDispatch();
  const staff = useSelector((state) => state.staff.items);
  const staffAttendance = useSelector((state) => state.staff.attendance);
  const salaryLogs = useSelector((state) => state.staff.salaryLogs);

  const [tab, setTab] = useState('list');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deletingStaff, setDeletingStaff] = useState(null);
  const [payingStaff, setPayingStaff] = useState(null);
  const [salaryForm, setSalaryForm] = useState({
    month: dayjs().format('YYYY-MM'),
    amount: 0,
    date: dayjs().format('YYYY-MM-DD'),
  });

  // Davomat sanasi
  const [attDate, setAttDate] = useState(dayjs().format('YYYY-MM-DD'));
  const dayAtt = staffAttendance[attDate] || {};

  const [form, setForm] = useState({
    fullName: '',
    role: 'tarbiyachi',
    phone: '',
    birthDate: '1992-01-01',
    hireDate: dayjs().format('YYYY-MM-DD'),
    salary: 3500000,
    photo: '',
    bio: '',
    showOnLanding: true,
  });
  const [errors, setErrors] = useState({});

  const currentMonth = dayjs().format('YYYY-MM');

  const openModal = (person = null) => {
    setEditingStaff(person);
    setForm(
      person
        ? { ...person }
        : {
            fullName: '',
            role: 'tarbiyachi',
            phone: '',
            birthDate: '1992-01-01',
            hireDate: dayjs().format('YYYY-MM-DD'),
            salary: 3500000,
            photo: '',
            bio: '',
            showOnLanding: true,
          }
    );
    setErrors({});
    setModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readImageAsDataUrl(file, 400);
      setForm((prev) => ({ ...prev, photo: url }));
    } catch {
      dispatch(addToast({ message: "Rasmni yuklab bo'lmadi", type: 'error' }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      fullName: { required: true, requiredMessage: 'Xodim ismini kiriting' },
      phone: { required: true, phone: true },
      salary: { required: true, positive: true },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = { ...form, salary: Number(form.salary) };
    if (editingStaff) {
      dispatch(updateStaff({ ...payload, id: editingStaff.id }));
      dispatch(addToast({ message: "Xodim ma'lumotlari yangilandi", type: 'success' }));
    } else {
      dispatch(addStaff(payload));
      dispatch(addToast({ message: "Yangi xodim qo'shildi", type: 'success' }));
    }
    setModalOpen(false);
  };

  const openPaySalary = (person) => {
    setPayingStaff(person);
    setSalaryForm({
      month: currentMonth,
      amount: person.salary,
      date: dayjs().format('YYYY-MM-DD'),
    });
  };

  const handleConfirmSalary = (e) => {
    e.preventDefault();
    if (!payingStaff || Number(salaryForm.amount) <= 0) return;
    dispatch(
      addExpense({
        category: 'maosh',
        source: 'maosh',
        amount: Number(salaryForm.amount),
        date: salaryForm.date,
        note: `Oylik maosh: ${payingStaff.fullName} (${salaryForm.month})`,
        receiptImage: '',
      })
    );
    dispatch(
      recordSalaryLog({
        staffId: payingStaff.id,
        month: salaryForm.month,
        amount: Number(salaryForm.amount),
        date: salaryForm.date,
      })
    );
    dispatch(
      addToast({
        message: `${payingStaff.fullName}ga maosh to'landi va Chiqim + Kassaga yozildi`,
        type: 'success',
      })
    );
    setPayingStaff(null);
  };

  const setStaffStatus = (staffId, status) => {
    dispatch(
      saveStaffAttendance({
        date: attDate,
        entries: { [staffId]: status },
      })
    );
  };

  const roleMap = useMemo(() => new Map(ROLES.map((r) => [r.value, r.label])), []);

  const columns = [
    {
      key: 'fullName',
      label: 'Xodim',
      render: (row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
          <img
            src={row.photo || getFallbackAvatar(row.fullName)}
            alt={row.fullName}
            onError={(e) => {
              e.currentTarget.src = getFallbackAvatar(row.fullName);
            }}
            style={{ width: 40, height: 40, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }}
          />
          <div>
            <div style={{ fontWeight: 800 }}>{row.fullName}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {roleMap.get(row.role) || row.role}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Telefon',
      render: (row) => <span>{row.phone}</span>,
    },
    {
      key: 'hireDate',
      label: 'Ishga kirgan sana',
      render: (row) => <span>{formatDate(row.hireDate)}</span>,
    },
    {
      key: 'salary',
      label: 'Oylik maosh',
      render: (row) => {
        const paidThisMonth = salaryLogs.some(
          (l) => l.staffId === row.id && l.month === currentMonth
        );
        return (
          <div>
            <strong>{formatCurrency(row.salary)}</strong>
            {paidThisMonth && (
              <div style={{ fontSize: '0.74rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                Shu oy to&apos;langan
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'showOnLanding',
      label: 'Landingda',
      render: (row) => (
        <span className={`badge ${row.showOnLanding ? 'badge-green' : 'badge-neutral'}`}>
          {row.showOnLanding ? "Ko'rsatiladi" : 'Yashirin'}
        </span>
      ),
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
            title="Maosh to'lash"
            onClick={() => openPaySalary(row)}
          >
            <Banknote size={14} />
            <span>Maosh</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => openModal(row)}
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setDeletingStaff(row)}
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
        title="Ishchilar va pedagoglar"
        subtitle={`Jami ${staff.length} nafar xodim, maosh to'lovlari va davomati`}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => openModal()}>
            <Plus size={18} />
            <span>Xodim qo&apos;shish</span>
          </button>
        }
      />

      <div className="tabs-bar">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'list' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('list')}
        >
          Xodimlar ro&apos;yxati
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'attendance' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('attendance')}
        >
          Xodimlar davomati
        </button>
      </div>

      {tab === 'list' ? (
        <DataTable
          columns={columns}
          data={staff}
          searchPlaceholder="Ism, lavozim yoki telefon bo'yicha..."
          searchKeys={['fullName', 'role', 'phone']}
        />
      ) : (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="form-label">Sana:</label>
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => {
                const allPresent = {};
                staff.forEach((s) => {
                  allPresent[s.id] = 'keldi';
                });
                dispatch(saveStaffAttendance({ date: attDate, entries: allPresent }));
                dispatch(addToast({ message: "Barcha xodimlar 'Keldi' deb belgilandi", type: 'success' }));
              }}
            >
              <Check size={15} />
              <span>Hammasini keldi deb belgilash</span>
            </button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Xodim</th>
                  <th>Lavozim</th>
                  <th style={{ textAlign: 'right' }}>Davomat holati</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => {
                  const st = dayAtt[s.id] || '';
                  return (
                    <tr key={s.id}>
                      <td><strong>{s.fullName}</strong></td>
                      <td>{roleMap.get(s.role) || s.role}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: 6 }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${st === 'keldi' ? 'btn-success' : 'btn-secondary'}`}
                            onClick={() => setStaffStatus(s.id, 'keldi')}
                          >
                            <Check size={14} /> Keldi
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${st === 'kelmadi' ? 'btn-danger' : 'btn-secondary'}`}
                            onClick={() => setStaffStatus(s.id, 'kelmadi')}
                          >
                            <X size={14} /> Kelmadi
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm ${st === 'tatilda' ? 'btn-info' : 'btn-secondary'}`}
                            onClick={() => setStaffStatus(s.id, 'tatilda')}
                          >
                            Ta&apos;tilda
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Xodim qo'shish / tahrirlash modali */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStaff ? "Xodimni tahrirlash" : "Yangi xodim qo'shish"}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Bekor qilish
            </button>
            <button type="submit" form="staff-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <FormField label="F.I.Sh." required error={errors.fullName}>
              <input
                type="text"
                className="form-control"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </FormField>
            <FormField label="Lavozim">
              <select
                className="form-control"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Telefon" required error={errors.phone}>
              <input
                type="tel"
                className="form-control"
                placeholder="+998 90 123 45 67"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: formatPhoneInput(e.target.value) })}
              />
            </FormField>
            <FormField label="Oylik maosh (so'm)" required error={errors.salary}>
              <input
                type="number"
                min="0"
                step="100000"
                className="form-control"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
              />
            </FormField>
            <FormField label="Tug'ilgan sana">
              <input
                type="date"
                className="form-control"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
              />
            </FormField>
            <FormField label="Ishga kirgan sana">
              <input
                type="date"
                className="form-control"
                value={form.hireDate}
                onChange={(e) => setForm({ ...form, hireDate: e.target.value })}
              />
            </FormField>
          </div>

          <FormField label="Rasm URL yoki fayl yuklash">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <input
                type="text"
                className="form-control"
                placeholder="https://..."
                value={form.photo}
                onChange={(e) => setForm({ ...form, photo: e.target.value })}
              />
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Yuklash</span>
                <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </label>
            </div>
          </FormField>

          <FormField label="Qisqa ma'lumot">
            <textarea
              rows={2}
              className="form-control"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </FormField>

          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700 }}>
            <input
              type="checkbox"
              checked={Boolean(form.showOnLanding)}
              onChange={(e) => setForm({ ...form, showOnLanding: e.target.checked })}
            />
            <span>Landing sahifadagi &ldquo;Pedagoglar&rdquo; bo&apos;limida ko&apos;rsatilsin</span>
          </label>
        </form>
      </Modal>

      {/* Maosh to'lash modali */}
      <Modal
        isOpen={Boolean(payingStaff)}
        onClose={() => setPayingStaff(null)}
        title={`Maosh to'lash — ${payingStaff?.fullName}`}
        subtitle="Tasdiqlanganda Chiqimlar va Kassa bo'limlariga avtomatik yoziladi"
        size="sm"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setPayingStaff(null)}>
              Bekor qilish
            </button>
            <button type="submit" form="salary-form" className="btn btn-success">
              To&apos;lash
            </button>
          </>
        }
      >
        <form id="salary-form" onSubmit={handleConfirmSalary} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Qaysi oy uchun">
            <input
              type="month"
              className="form-control"
              value={salaryForm.month}
              onChange={(e) => setSalaryForm({ ...salaryForm, month: e.target.value })}
            />
          </FormField>
          <FormField label="Summa (so'm)">
            <input
              type="number"
              min="10000"
              step="50000"
              className="form-control"
              value={salaryForm.amount}
              onChange={(e) => setSalaryForm({ ...salaryForm, amount: e.target.value })}
            />
          </FormField>
          <FormField label="Sana">
            <input
              type="date"
              className="form-control"
              value={salaryForm.date}
              onChange={(e) => setSalaryForm({ ...salaryForm, date: e.target.value })}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingStaff)}
        onClose={() => setDeletingStaff(null)}
        title="Xodimni o'chirish"
        message={`${deletingStaff?.fullName} ro'yxatdan o'chirilsinmi?`}
        onConfirm={() => {
          dispatch(deleteStaff(deletingStaff.id));
          dispatch(addToast({ message: "Xodim o'chirildi", type: 'info' }));
        }}
      />
    </div>
  );
}
