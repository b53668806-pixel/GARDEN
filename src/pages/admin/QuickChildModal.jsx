import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Zap } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addChild } from '../../features/children/childrenSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatPhoneInput } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// Tez bola qo'shish modali (eng zarur maydonlar bilan tezkor ro'yxatga olish)
export default function QuickChildModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const groups = useSelector((state) => state.groups.items);
  const children = useSelector((state) => state.children.items);

  const getGroupDefaultFee = (targetGroupId) => {
    const sampleChild = children.find((c) => c.groupId === targetGroupId);
    if (sampleChild?.monthlyFee) return Number(sampleChild.monthlyFee);
    return 1800000;
  };

  const buildInitialForm = (targetGroupId = groups[0]?.id || '') => ({
    fullName: '',
    parentPhone: '',
    groupId: targetGroupId,
    monthlyFee: getGroupDefaultFee(targetGroupId),
  });

  const [form, setForm] = useState(() => buildInitialForm());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setForm(buildInitialForm(groups[0]?.id || ''));
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      fullName: { required: true, requiredMessage: 'Bola ism-familiyasini kiriting' },
      parentPhone: { required: true, phone: true },
      monthlyFee: { required: true, positive: true },
    });

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const saveRes = dispatchMutation(
      dispatch,
      addChild({
        fullName: form.fullName.trim(),
        parentPhone: form.parentPhone.trim(),
        groupId: form.groupId || '',
        parentName: '',
        extraPhone: '',
        birthDate: '',
        gender: '',
        address: '',
        healthNote: "Sog'lom",
        note: '',
        photo: '',
        enrolledDate: dayjs().format('YYYY-MM-DD'),
        monthlyFee: Number(form.monthlyFee),
        discountPercent: 0,
      })
    );

    if (!saveRes.ok) return;
    dispatch(addToast({ message: "Bola tez ro'yxatga olindi", type: 'success' }));
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tez bola qo'shish"
      subtitle="Faqat asosiy ma'lumotlar bilan tezkor ro'yxatga olish"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Bekor qilish
          </button>
          <button type="submit" form="quick-child-form" className="btn btn-primary">
            <Zap size={16} />
            <span>Tez qo&apos;shish</span>
          </button>
        </>
      }
    >
      <form
        id="quick-child-form"
        onSubmit={handleSubmit}
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      >
        <FormField label="Bola F.I.Sh." required error={errors.fullName}>
          <input
            type="text"
            autoFocus
            className={`form-control ${errors.fullName ? 'form-control-error' : ''}`}
            placeholder="Masalan: Amirbek Alimov"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
        </FormField>

        <FormField label="Telefon raqami" required error={errors.parentPhone}>
          <input
            type="tel"
            className={`form-control ${errors.parentPhone ? 'form-control-error' : ''}`}
            placeholder="+998 90 123 45 67"
            value={form.parentPhone}
            onChange={(e) => setForm({ ...form, parentPhone: formatPhoneInput(e.target.value) })}
          />
        </FormField>

        <FormField label="Guruh">
          <select
            className="form-control"
            value={form.groupId}
            onChange={(e) => {
              const nextGroupId = e.target.value;
              setForm((prev) => ({
                ...prev,
                groupId: nextGroupId,
                monthlyFee: getGroupDefaultFee(nextGroupId),
              }));
            }}
          >
            <option value="">
              {groups.length === 0 ? 'Guruhsiz (hali guruh yaratilmagan)' : 'Guruhsiz'}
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
      </form>
    </Modal>
  );
}
