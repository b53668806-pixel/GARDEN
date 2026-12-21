import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import dayjs from 'dayjs';
import { Zap } from 'lucide-react';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addChild } from '../../features/children/childrenSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatPhoneInput } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// Tez bola qo'shish modali (faqat ism-familiya va ota-ona telefon raqami bilan)
export default function QuickChildModal({ isOpen, onClose }) {
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    fullName: '',
    parentPhone: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setForm({
      fullName: '',
      parentPhone: '',
    });
    setErrors({});
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateForm(form, {
      fullName: { required: true, requiredMessage: 'Bola ism-familiyasini kiriting' },
      parentPhone: { required: true, phone: true },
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
        groupId: '',
        parentName: '',
        extraPhone: '',
        birthDate: '',
        gender: '',
        address: '',
        healthNote: "Sog'lom",
        note: '',
        photo: '',
        enrolledDate: dayjs().format('YYYY-MM-DD'),
        monthlyFee: 0,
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
      subtitle="Faqat bola F.I.Sh. va ota-ona telefon raqamini kiriting"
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

        <FormField label="Ota-ona telefon raqami" required error={errors.parentPhone}>
          <input
            type="tel"
            className={`form-control ${errors.parentPhone ? 'form-control-error' : ''}`}
            placeholder="+998 90 123 45 67"
            value={form.parentPhone}
            onChange={(e) => setForm({ ...form, parentPhone: formatPhoneInput(e.target.value) })}
          />
        </FormField>
      </form>
    </Modal>
  );
}
