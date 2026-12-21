import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Upload } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import StoredImage from '../../components/StoredImage';
import { addChild, updateChild } from '../../features/children/childrenSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatCurrency, formatPhoneInput } from '../../utils/formatters';
import { saveUploadedImage } from '../../utils/imageStore';
import { validateForm } from '../../utils/validators';

// Bola qo'shish va tahrirlash uchun umumiy modal komponenti
export default function ChildFormModal({ isOpen, onClose, editingChild = null, draftData = null }) {
  const dispatch = useDispatch();
  const groups = useSelector((state) => state.groups.items);
  const children = useSelector((state) => state.children.items);

  // Guruh bo'yicha standart oylik to'lov summasini aniqlash
  const getGroupDefaultFee = (targetGroupId) => {
    const sampleChild = children.find((c) => c.groupId === targetGroupId);
    if (sampleChild?.monthlyFee) return Number(sampleChild.monthlyFee);
    if (targetGroupId === 'grp-2') return 2000000;
    if (targetGroupId === 'grp-3') return 2200000;
    return 1800000;
  };

  const buildInitialForm = (targetGroupId = groups[0]?.id || '') => ({
    fullName: '',
    birthDate: dayjs().subtract(3, 'year').format('YYYY-MM-DD'),
    gender: "O'g'il",
    groupId: targetGroupId,
    parentName: '',
    parentPhone: '',
    extraPhone: '',
    address: '',
    healthNote: "Sog'lom",
    note: '',
    photo: '',
    enrolledDate: dayjs().format('YYYY-MM-DD'),
    monthlyFee: getGroupDefaultFee(targetGroupId),
    discountPercent: 0,
    tariffEffectiveFrom: dayjs().format('YYYY-MM'),
  });

  const [form, setForm] = useState(() => buildInitialForm());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingChild) {
      setForm({
        ...buildInitialForm(editingChild.groupId),
        ...editingChild,
        tariffEffectiveFrom: dayjs().format('YYYY-MM'),
      });
    } else if (draftData) {
      const targetGroupId = draftData.groupId || groups[0]?.id || '';
      setForm({ ...buildInitialForm(targetGroupId), ...draftData });
    } else {
      setForm(buildInitialForm());
    }
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingChild, draftData]);

  const tariffChanged = Boolean(
    editingChild &&
      (Number(form.monthlyFee) !== Number(editingChild.monthlyFee) ||
        Number(form.discountPercent) !== Number(editingChild.discountPercent))
  );

  const effectiveFee = Math.round(
    (Number(form.monthlyFee) || 0) * (1 - Math.min(100, Math.max(0, Number(form.discountPercent) || 0)) / 100)
  );

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await saveUploadedImage(file, 360);
    if (res.ok) {
      setForm((prev) => ({ ...prev, photo: res.ref }));
    } else {
      dispatch(addToast({ message: res.error || "Rasmni yuklab bo'lmadi", type: 'error' }));
    }
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      fullName: { required: true, requiredMessage: 'Bola ism-familiyasini kiriting' },
      birthDate: { required: true, requiredMessage: "Tug'ilgan sanani kiriting" },
      parentName: { required: true, requiredMessage: 'Ota-ona ismini kiriting' },
      parentPhone: { required: true, phone: true },
      extraPhone: { phone: true },
      enrolledDate: { required: true, requiredMessage: 'Qabul qilingan sanani kiriting' },
      monthlyFee: { required: true, positive: true },
      discountPercent: { min: 0, max: 100 },
    });

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const payload = {
      ...form,
      monthlyFee: Number(form.monthlyFee),
      discountPercent: Number(form.discountPercent) || 0,
    };

    if (editingChild) {
      const saveRes = dispatchMutation(dispatch, updateChild({ ...payload, id: editingChild.id }));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Bola ma'lumotlari yangilandi", type: 'success' }));
    } else {
      const saveRes = dispatchMutation(dispatch, addChild(payload));
      if (!saveRes.ok) return;
      dispatch(addToast({ message: "Yangi bola muvaffaqiyatli qo'shildi", type: 'success' }));
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingChild ? "Bola ma'lumotlarini tahrirlash" : "Yangi bola qo'shish"}
      subtitle="Barcha majburiy maydonlarni to'ldiring"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Bekor qilish
          </button>
          <button type="submit" form="child-form" className="btn btn-primary">
            {editingChild ? 'Saqlash' : "Qo'shish"}
          </button>
        </>
      }
    >
      <form id="child-form" onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-grid">
          <FormField label="Bola F.I.Sh." required error={errors.fullName}>
            <input
              type="text"
              className={`form-control ${errors.fullName ? 'form-control-error' : ''}`}
              placeholder="Masalan: Amirbek Alimov"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </FormField>

          <FormField label="Tug'ilgan sana" required error={errors.birthDate}>
            <input
              type="date"
              className={`form-control ${errors.birthDate ? 'form-control-error' : ''}`}
              value={form.birthDate}
              onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
            />
          </FormField>

          <FormField label="Jinsi" required>
            <select
              className="form-control"
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
            >
              <option value="O'g'il">O&apos;g&apos;il</option>
              <option value="Qiz">Qiz</option>
            </select>
          </FormField>

          <FormField label="Guruh" error={errors.groupId}>
            <select
              className={`form-control ${errors.groupId ? 'form-control-error' : ''}`}
              value={form.groupId}
              onChange={(e) => {
                const nextGroupId = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  groupId: nextGroupId,
                  monthlyFee: editingChild ? prev.monthlyFee : getGroupDefaultFee(nextGroupId),
                }));
              }}
            >
              <option value="">
                {groups.length === 0 ? 'Guruhsiz (hali guruh yaratilmagan)' : 'Guruhsiz / Tanlang'}
              </option>
              {groups.map((g) => {
                const meta = g.branch || g.ageRange;
                return (
                  <option key={g.id} value={g.id}>
                    {meta ? `${g.name} (${meta})` : g.name}
                  </option>
                );
              })}
            </select>
          </FormField>

          <FormField label="Ota-ona F.I.Sh." required error={errors.parentName}>
            <input
              type="text"
              className={`form-control ${errors.parentName ? 'form-control-error' : ''}`}
              placeholder="Ota yoki ona ismi"
              value={form.parentName}
              onChange={(e) => setForm({ ...form, parentName: e.target.value })}
            />
          </FormField>

          <FormField label="Asosiy telefon" required error={errors.parentPhone}>
            <input
              type="tel"
              className={`form-control ${errors.parentPhone ? 'form-control-error' : ''}`}
              placeholder="+998 90 123 45 67"
              value={form.parentPhone}
              onChange={(e) => setForm({ ...form, parentPhone: formatPhoneInput(e.target.value) })}
            />
          </FormField>

          <FormField label="Qo'shimcha telefon" error={errors.extraPhone}>
            <input
              type="tel"
              className={`form-control ${errors.extraPhone ? 'form-control-error' : ''}`}
              placeholder="+998 90 123 45 67"
              value={form.extraPhone}
              onChange={(e) => setForm({ ...form, extraPhone: formatPhoneInput(e.target.value) })}
            />
          </FormField>

          <FormField label="Qabul qilingan sana" required error={errors.enrolledDate}>
            <input
              type="date"
              className="form-control"
              value={form.enrolledDate}
              onChange={(e) => setForm({ ...form, enrolledDate: e.target.value })}
            />
          </FormField>

          <FormField label="Oylik to'lov summasi (so'm)" required error={errors.monthlyFee}>
            <input
              type="number"
              min="1"
              step="any"
              className={`form-control ${errors.monthlyFee ? 'form-control-error' : ''}`}
              value={form.monthlyFee}
              onChange={(e) => setForm({ ...form, monthlyFee: e.target.value })}
            />
          </FormField>

          <FormField
            label="Chegirma foizi (%)"
            error={errors.discountPercent}
            hint={`Yakuniy oylik to'lov: ${formatCurrency(effectiveFee)}`}
          >
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              className={`form-control ${errors.discountPercent ? 'form-control-error' : ''}`}
              value={form.discountPercent}
              onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
            />
          </FormField>

          {tariffChanged && (
            <FormField
              label="Yangi tarif kuchga kirish oyi"
              hint="O'tgan oylar eski tarifda qoladi, faqat tanlangan oydan boshlab yangi tarif qo'llanadi"
            >
              <input
                type="month"
                className="form-control"
                value={form.tariffEffectiveFrom || dayjs().format('YYYY-MM')}
                onChange={(e) => setForm({ ...form, tariffEffectiveFrom: e.target.value })}
              />
            </FormField>
          )}
        </div>

        <FormField label="Yashash manzili">
          <input
            type="text"
            className="form-control"
            placeholder="Tuman, ko'cha, uy raqami"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </FormField>

        <div className="form-grid">
          <FormField label="Allergiya / sog'liq ma'lumoti">
            <input
              type="text"
              className="form-control"
              placeholder="Masalan: Sitrus mevalarga allergiya"
              value={form.healthNote}
              onChange={(e) => setForm({ ...form, healthNote: e.target.value })}
            />
          </FormField>

          <FormField label="Rasm yuklash">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>Rasm tanlash</span>
                <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
              </label>
              {form.photo && (
                <StoredImage
                  src={form.photo}
                  alt="Bola rasmi"
                  style={{ width: 40, height: 40, borderRadius: 10, objectFit: 'cover' }}
                />
              )}
            </div>
          </FormField>
        </div>

        <FormField label="Qo'shimcha izoh">
          <textarea
            rows={2}
            className="form-control"
            placeholder="Bola haqida qo'shimcha ma'lumot..."
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
        </FormField>
      </form>
    </Modal>
  );
}
