import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Phone, MapPin, Clock, Mail, Send, CheckCircle2 } from 'lucide-react';
import ScrollReveal from '../../components/ScrollReveal';
import FormField from '../../components/FormField';
import { dispatchMutation } from '../../app/persistMiddleware';
import { addApplication } from '../../features/applications/applicationsSlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatPhoneInput } from '../../utils/formatters';
import { validateForm } from '../../utils/validators';

// Bog'lanish va manzil sahifasi
export default function ContactPage() {
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings);
  const groups = useSelector((state) => state.groups.items);

  const [form, setForm] = useState({
    parentName: '',
    phone: '',
    childName: '',
    childAge: '3',
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    const errs = validateForm(form, {
      parentName: { required: true, requiredMessage: 'Ismingizni kiriting' },
      phone: { required: true, phone: true },
      note: { required: true, requiredMessage: 'Xabar matnini kiriting' },
    });
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      setErrors({});
      const saveRes = dispatchMutation(
        dispatch,
        addApplication({
          parentName: form.parentName,
          phone: form.phone,
          childName: form.childName || 'Ko‘rsatilmagan',
          childAge: form.childAge || '—',
          groupId: groups[0]?.id || '',
          note: form.note,
          source: 'aloqa',
        })
      );
      if (!saveRes.ok) return;
      setSent(true);
      dispatch(addToast({ message: "Xabaringiz yuborildi! Tez orada javob beramiz.", type: 'success' }));

      await dispatch(
        dispatchTelegramNotification({
          eventKey: 'onApplication',
          eventLabel: 'Bog‘lanish xabari',
          variables: {
            ota_ona: form.parentName,
            telefon: form.phone,
            bola: form.childName || 'Aloqa formasi',
            yosh: form.childAge || '—',
            guruh: 'Aloqa sahifasi',
            izoh: form.note,
          },
        })
      );

      setForm({ parentName: '', phone: '', childName: '', childAge: '3', note: '' });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="section-pad">
      <div className="container">
        <ScrollReveal>
          <div style={{ marginBottom: 34 }}>
            <span className="badge badge-blue" style={{ marginBottom: 10 }}>Aloqa</span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 900 }}>Bog&apos;lanish va manzil</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
              Savollaringiz bo&apos;lsa qo&apos;ng&apos;iroq qiling yoki xabar qoldiring.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid-4" style={{ marginBottom: 34 }}>
          {[
            { icon: Phone, title: 'Telefon', value: settings.phone, color: 'var(--accent-yellow)', bg: 'var(--accent-yellow-soft)' },
            { icon: MapPin, title: 'Manzil', value: settings.address, color: 'var(--accent-green)', bg: 'var(--accent-green-soft)' },
            { icon: Clock, title: 'Ish vaqti', value: settings.workingHours, color: 'var(--accent-blue)', bg: 'var(--accent-blue-soft)' },
            { icon: Mail, title: 'Elektron pochta', value: settings.email, color: 'var(--accent-purple)', bg: 'var(--accent-purple-soft)' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="card" style={{ padding: 20 }}>
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: c.bg,
                    color: c.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 12,
                  }}
                >
                  <Icon size={20} />
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 700 }}>{c.title}</div>
                <div style={{ fontWeight: 800, marginTop: 4, fontSize: '0.95rem' }}>{c.value}</div>
              </div>
            );
          })}
        </div>

        <div className="grid-2">
          {/* Google Maps xaritasi */}
          <div className="card" style={{ overflow: 'hidden', minHeight: 380 }}>
            <iframe
              title="GARDENKIDS manzili"
              src="https://www.google.com/maps?q=41.2858,69.2036&hl=uz&z=14&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: 400 }}
              allowFullScreen
              loading="lazy"
            />
          </div>

          {/* Bog'lanish formasi */}
          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: 6 }}>Xabar yuborish</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 }}>
              Qabul yoki ekskursiya bo&apos;yicha savolingizni yozib qoldiring.
            </p>

            {sent && (
              <div
                style={{
                  padding: 12,
                  borderRadius: 12,
                  backgroundColor: 'var(--accent-green-soft)',
                  color: 'var(--accent-green)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginBottom: 16,
                  fontWeight: 700,
                }}
              >
                <CheckCircle2 size={18} />
                <span>Xabaringiz adminga yuborildi!</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <FormField label="Ismingiz" required error={errors.parentName}>
                <input
                  type="text"
                  className={`form-control ${errors.parentName ? 'form-control-error' : ''}`}
                  placeholder="Ism-familiyangiz"
                  value={form.parentName}
                  onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                />
              </FormField>

              <FormField label="Telefon raqam" required error={errors.phone}>
                <input
                  type="tel"
                  className={`form-control ${errors.phone ? 'form-control-error' : ''}`}
                  placeholder="+998 90 123 45 67"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: formatPhoneInput(e.target.value) })}
                />
              </FormField>

              <FormField label="Farzandingiz ismi (ixtiyoriy)">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Bola ismi"
                  value={form.childName}
                  onChange={(e) => setForm({ ...form, childName: e.target.value })}
                />
              </FormField>

              <FormField label="Xabar matni" required error={errors.note}>
                <textarea
                  rows={4}
                  className={`form-control ${errors.note ? 'form-control-error' : ''}`}
                  placeholder="Savolingizni yozing..."
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </FormField>

              <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }} disabled={submitting}>
                <Send size={17} />
                <span>{submitting ? 'Yuborilmoqda...' : 'Xabarni yuborish'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
