import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Save, Trash2 } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import FormField from '../../components/FormField';
import ConfirmDialog from '../../components/ConfirmDialog';
import { dispatchMutation } from '../../app/persistMiddleware';
import { updateSettings } from '../../features/settings/settingsSlice';
import { addToast } from '../../features/ui/uiSlice';
import { CLEAR_ALL_DATA } from '../../app/store';

// Umumiy sozlamalar sahifasi: bog'cha ma'lumotlari, tariflar va landing matnlari
export default function SettingsPage() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings);

  const [form, setForm] = useState({
    ...settings,
    pricingPlans: JSON.parse(JSON.stringify(settings.pricingPlans || [])),
  });
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    setForm({
      ...settings,
      pricingPlans: JSON.parse(JSON.stringify(settings.pricingPlans || [])),
    });
  }, [settings]);

  const handlePlanChange = (idx, field, value) => {
    setForm((prev) => {
      const next = [...prev.pricingPlans];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, pricingPlans: next };
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    const res = dispatchMutation(dispatch, updateSettings(form));
    if (!res.ok) return;
    dispatch(addToast({ message: 'Sozlamalar saqlandi va landing sahifada yangilandi', type: 'success' }));
  };

  return (
    <div>
      <PageHeader
        title="Sozlamalar"
        subtitle="Bog'cha aloqa ma'lumotlari, landing matnlari va tariflar boshqaruvi"
        actions={
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setResetConfirmOpen(true)}
          >
            <Trash2 size={15} />
            <span>Barcha ma&apos;lumotlarni tozalash</span>
          </button>
        }
      />

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 16 }}>Asosiy ma&apos;lumotlar</h3>
          <div className="form-grid">
            <FormField label="Bog'cha nomi">
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </FormField>
            <FormField label="Telefon raqam">
              <input
                type="text"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </FormField>
            <FormField label="Elektron pochta">
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </FormField>
            <FormField label="Ish vaqti">
              <input
                type="text"
                className="form-control"
                value={form.workingHours}
                onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
              />
            </FormField>
          </div>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FormField label="Manzil">
              <input
                type="text"
                className="form-control"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </FormField>
            <FormField label="Shior (Footer uchun)">
              <input
                type="text"
                className="form-control"
                value={form.slogan}
                onChange={(e) => setForm({ ...form, slogan: e.target.value })}
              />
            </FormField>
          </div>
        </div>

        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 16 }}>Landing matnlari</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <FormField label="Hero sarlavha">
              <input
                type="text"
                className="form-control"
                value={form.heroTitle}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              />
            </FormField>
            <FormField label="Hero qisqa ta'rifi">
              <textarea
                rows={2}
                className="form-control"
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
              />
            </FormField>
            <FormField label="Bog'cha haqida matni">
              <textarea
                rows={3}
                className="form-control"
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
              />
            </FormField>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={Boolean(form.showMenuOnLanding)}
                onChange={(e) => setForm({ ...form, showMenuOnLanding: e.target.checked })}
              />
              <span>Landing bosh sahifasida &ldquo;Bugungi menyu&rdquo; blokini ko&apos;rsatish</span>
            </label>
          </div>
        </div>

        {/* Tariflar / Narxlar bloki matnlarini tahrirlash */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 16 }}>Tariflar / Narxlar bloki</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            {form.pricingPlans.map((plan, idx) => (
              <div
                key={plan.id}
                style={{
                  padding: 16,
                  borderRadius: 16,
                  backgroundColor: 'var(--bg-elevated)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <FormField label="Tarif nomi">
                  <input
                    type="text"
                    className="form-control"
                    value={plan.name}
                    onChange={(e) => handlePlanChange(idx, 'name', e.target.value)}
                  />
                </FormField>
                <FormField label="Narx (so'm)">
                  <input
                    type="text"
                    className="form-control"
                    value={plan.price}
                    onChange={(e) => handlePlanChange(idx, 'price', e.target.value)}
                  />
                </FormField>
                <FormField label="Tavsif">
                  <textarea
                    rows={2}
                    className="form-control"
                    value={plan.description}
                    onChange={(e) => handlePlanChange(idx, 'description', e.target.value)}
                  />
                </FormField>
              </div>
            ))}
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary btn-lg">
            <Save size={18} />
            <span>Barcha sozlamalarni saqlash</span>
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Barcha ma'lumotlarni tozalash"
        message="Barcha bolalar, guruhlar, ishchilar, to'lovlar, xarajatlar, kassa, ombor, darslar, menyu, galereya va arizalar butunlay o'chiriladi. Davom etasizmi?"
        confirmText="Ha, hammasini o'chirish"
        onConfirm={() => {
          const res = dispatchMutation(dispatch, { type: CLEAR_ALL_DATA });
          if (res.ok) {
            dispatch(addToast({ message: "Barcha ma'lumotlar tozalandi", type: 'info' }));
          }
        }}
      />
    </div>
  );
}
