import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Edit2, Copy, Save, Utensils } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import {
  updateDayMenu,
  archiveAndStartNewWeek,
  copyFromPreviousWeek,
} from '../../features/menu/menuSlice';
import { toggleShowMenuOnLanding } from '../../features/settings/settingsSlice';
import { addToast } from '../../features/ui/uiSlice';

const MENU_DAYS = [
  { key: 'dushanba', label: 'Dushanba' },
  { key: 'seshanba', label: 'Seshanba' },
  { key: 'chorshanba', label: 'Chorshanba' },
  { key: 'payshanba', label: 'Payshanba' },
  { key: 'juma', label: 'Juma' },
];

// Haftalik menyu boshqaruvi (Dushanba–Juma, 4 mahal ovqat)
export default function MenuPage() {
  const dispatch = useDispatch();
  const weekMenu = useSelector((state) => state.menu.weekMenu);
  const showMenuOnLanding = useSelector((state) => state.settings.showMenuOnLanding);

  const [editingDay, setEditingDay] = useState(null);
  const [form, setForm] = useState({ nonushta: '', tushlik: '', poldnik: '', kechki: '' });

  const openEdit = (day) => {
    const current = weekMenu[day.key] || { nonushta: '', tushlik: '', poldnik: '', kechki: '' };
    setEditingDay(day);
    setForm({ ...current });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editingDay) return;
    const res = dispatchMutation(dispatch, updateDayMenu({ dayKey: editingDay.key, meals: form }));
    if (!res.ok) return;
    dispatch(addToast({ message: `${editingDay.label} menyusi yangilandi`, type: 'success' }));
    setEditingDay(null);
  };

  return (
    <div>
      <PageHeader
        title="Haftalik menyu"
        subtitle="Dushanba–Juma kunlari uchun 4 mahal ovqatlanish jadvali"
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                const res = dispatchMutation(dispatch, archiveAndStartNewWeek());
                if (res.ok) {
                  dispatch(addToast({ message: "Joriy hafta nusxasi saqlandi", type: 'info' }));
                }
              }}
            >
              <Save size={16} />
              <span>Haftani zaxiralash</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const res = dispatchMutation(dispatch, copyFromPreviousWeek());
                if (res.ok) {
                  dispatch(addToast({ message: "O'tgan hafta menyusi nusxalandi", type: 'success' }));
                }
              }}
            >
              <Copy size={16} />
              <span>O&apos;tgan haftadan nusxalash</span>
            </button>
          </>
        }
      />

      <div
        className="card"
        style={{
          padding: '14px 20px',
          marginBottom: 20,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Utensils size={19} style={{ color: 'var(--accent-green)' }} />
          <span style={{ fontWeight: 700 }}>
            Landing bosh sahifasida &ldquo;Bugungi menyu&rdquo; blokini ko&apos;rsatish
          </span>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${showMenuOnLanding ? 'btn-success' : 'btn-secondary'}`}
          onClick={() => {
            const res = dispatchMutation(dispatch, toggleShowMenuOnLanding());
            if (!res.ok) return;
            dispatch(
              addToast({
                message: !showMenuOnLanding
                  ? "Bugungi menyu landing sahifada yoqildi"
                  : "Bugungi menyu landing sahifadan yashirildi",
                type: 'info',
              })
            );
          }}
        >
          {showMenuOnLanding ? 'Yoqilgan (Ko‘rinmoqda)' : "O'chirilgan"}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 18 }}>
        {MENU_DAYS.map((day) => {
          const dayMenu = weekMenu[day.key] || {};
          return (
            <div key={day.key} className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--accent-yellow)' }}>
                  {day.label}
                </h3>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(day)}>
                  <Edit2 size={14} />
                  <span>Tahrirlash</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { key: 'nonushta', label: 'Nonushta', badge: 'badge-yellow' },
                  { key: 'tushlik', label: 'Tushlik', badge: 'badge-green' },
                  { key: 'poldnik', label: 'Tushlik oldi (Poldnik)', badge: 'badge-blue' },
                  { key: 'kechki', label: 'Kechki ovqat', badge: 'badge-purple' },
                ].map((meal) => (
                  <div
                    key={meal.key}
                    style={{
                      padding: 12,
                      borderRadius: 12,
                      backgroundColor: 'var(--bg-elevated)',
                    }}
                  >
                    <span className={`badge ${meal.badge}`} style={{ marginBottom: 6 }}>
                      {meal.label}
                    </span>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {dayMenu[meal.key] || 'Kiritilmagan'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(editingDay)}
        onClose={() => setEditingDay(null)}
        title={`${editingDay?.label} menyusini tahrirlash`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingDay(null)}>
              Bekor qilish
            </button>
            <button type="submit" form="menu-form" className="btn btn-primary">
              Saqlash
            </button>
          </>
        }
      >
        <form id="menu-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <FormField label="Nonushta">
            <textarea
              rows={2}
              className="form-control"
              value={form.nonushta}
              onChange={(e) => setForm({ ...form, nonushta: e.target.value })}
            />
          </FormField>
          <FormField label="Tushlik">
            <textarea
              rows={2}
              className="form-control"
              value={form.tushlik}
              onChange={(e) => setForm({ ...form, tushlik: e.target.value })}
            />
          </FormField>
          <FormField label="Tushlik oldi (Poldnik)">
            <textarea
              rows={2}
              className="form-control"
              value={form.poldnik}
              onChange={(e) => setForm({ ...form, poldnik: e.target.value })}
            />
          </FormField>
          <FormField label="Kechki ovqat">
            <textarea
              rows={2}
              className="form-control"
              value={form.kechki}
              onChange={(e) => setForm({ ...form, kechki: e.target.value })}
            />
          </FormField>
        </form>
      </Modal>
    </div>
  );
}
