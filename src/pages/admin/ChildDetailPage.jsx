import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ArrowLeft,
  Edit2,
  Plus,
  Phone,
  MapPin,
  HeartPulse,
  Calendar,
  CreditCard,
  AlertCircle,
  Printer,
} from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import StoredImage from '../../components/StoredImage';
import ChildFormModal from './ChildFormModal';
import PaymentFormModal from './PaymentFormModal';
import PrintReceiptModal from '../../components/PrintReceiptModal';
import { calculateChildLedger, isChildArchived } from '../../utils/finance';
import {
  calculateAge,
  formatCurrency,
  formatDate,
  formatMonth,
  getFallbackAvatar,
} from '../../utils/formatters';

// Bola haqida batafsil kartochka sahifasi (/admin/children/:id)
export default function ChildDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const child = useSelector((state) => state.children.items.find((c) => c.id === id));
  const groups = useSelector((state) => state.groups.items);
  const payments = useSelector((state) => state.payments.items);
  const attendanceRecords = useSelector((state) => state.attendance.records);
  const settings = useSelector((state) => state.settings);

  const [activeTab, setActiveTab] = useState('info');
  const [editOpen, setEditOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(dayjs().format('YYYY-MM'));

  const group = groups.find((g) => g.id === child?.groupId);
  const ledger = useMemo(
    () => (child ? calculateChildLedger(child, payments) : null),
    [child, payments]
  );

  // Tanlangan oy uchun kalendar kunlari va davomat holatlari
  const calendarData = useMemo(() => {
    if (!child) return { days: [], counts: { keldi: 0, kelmadi: 0, kasal: 0, uzrli: 0 } };
    const monthStart = dayjs(`${calendarMonth}-01`);
    const daysInMonth = monthStart.daysInMonth();
    const startWeekday = (monthStart.day() + 6) % 7; // Dushanbadan boshlanadi (0 = Du)
    const days = [];
    const counts = { keldi: 0, kelmadi: 0, kasal: 0, uzrli: 0 };

    for (let b = 0; b < startWeekday; b++) {
      days.push({ blank: true, key: `b-${b}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = monthStart.date(d).format('YYYY-MM-DD');
      const status = attendanceRecords[dateStr]?.[child.id] || null;
      if (status && counts[status] !== undefined) {
        counts[status] += 1;
      }
      days.push({ day: d, dateStr, status, key: dateStr });
    }
    return { days, counts };
  }, [calendarMonth, attendanceRecords, child]);

  if (!child) {
    return (
      <div className="card">
        <EmptyState
          title="Bola topilmadi"
          description="Ushbu bola o'chirilgan yoki havola noto'g'ri."
          action={
            <button type="button" className="btn btn-primary" onClick={() => navigate('/admin/children')}>
              Bolalar ro&apos;yxatiga qaytish
            </button>
          }
        />
      </div>
    );
  }

  const statusColors = {
    keldi: { bg: 'var(--accent-green-soft)', color: 'var(--accent-green)', label: 'Keldi' },
    kelmadi: { bg: 'var(--accent-red-soft)', color: 'var(--accent-red)', label: 'Kelmadi' },
    kasal: { bg: 'var(--accent-yellow-soft)', color: 'var(--accent-yellow)', label: 'Kasal' },
    uzrli: { bg: 'var(--accent-blue-soft)', color: 'var(--accent-blue)', label: 'Uzrli' },
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/admin/children')}
        >
          <ArrowLeft size={16} />
          <span>Orqaga</span>
        </button>

        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditOpen(true)}>
            <Edit2 size={15} />
            <span>Tahrirlash</span>
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setPayOpen(true)}>
            <Plus size={16} />
            <span>To&apos;lov qo&apos;shish</span>
          </button>
        </div>
      </div>

      {/* Katta profil kartochkasi */}
      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
            <StoredImage
              src={child.photo}
              fallback={getFallbackAvatar(child.fullName)}
              alt={child.fullName}
              style={{ width: 92, height: 92, borderRadius: 22, objectFit: 'cover' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.55rem', fontWeight: 900 }}>{child.fullName}</h1>
                <span className="badge badge-blue">{group?.name || 'Guruhsiz'}</span>
                {child.birthDate && (
                  <span className="badge badge-neutral">{calculateAge(child.birthDate)} yosh</span>
                )}
                {isChildArchived(child) && <span className="badge badge-red">Arxivda</span>}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 10, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <span>Ota-ona: <strong>{child.parentName || '—'}</strong></span>
                <a href={`tel:${child.parentPhone?.replace(/\s/g, '')}`} style={{ color: 'var(--accent-blue)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Phone size={14} /> {child.parentPhone}
                </a>
                <span>Qabul: <strong>{formatDate(child.enrolledDate)}</strong></span>
              </div>
            </div>
          </div>

          {/* Joriy qarz va oldindan to'lov */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ padding: '12px 18px', borderRadius: 16, backgroundColor: 'var(--bg-elevated)', minWidth: 160 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>Oylik to&apos;lov</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900 }}>{formatCurrency(ledger.monthlyRate)}</div>
            </div>
            <div
              style={{
                padding: '12px 18px',
                borderRadius: 16,
                backgroundColor: ledger.totalDebt > 0 ? 'var(--accent-red-soft)' : 'var(--accent-green-soft)',
                minWidth: 160,
              }}
            >
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: ledger.totalDebt > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                {ledger.totalDebt > 0 ? 'Joriy qarz' : "Oldindan to'lov"}
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: ledger.totalDebt > 0 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                {ledger.totalDebt > 0
                  ? formatCurrency(ledger.totalDebt)
                  : formatCurrency(ledger.prepayment)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tablar */}
      <div className="tabs-bar">
        {[
          { key: 'info', label: "Ma'lumot" },
          { key: 'payments', label: `To'lovlar tarixi (${ledger.payments.length})` },
          { key: 'attendance', label: 'Davomat tarixi' },
          { key: 'debt', label: 'Qarz holati' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'info' && (
        <div className="card" style={{ padding: 24 }}>
          <div className="form-grid" style={{ gap: 18 }}>
            <div style={{ padding: 16, borderRadius: 16, backgroundColor: 'var(--bg-elevated)' }}>
              <h4 style={{ fontWeight: 800, marginBottom: 12 }}>Shaxsiy ma&apos;lumotlar</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.92rem' }}>
                <div>Tug&apos;ilgan sana: <strong>{formatDate(child.birthDate)}</strong></div>
                <div>Jinsi: <strong>{child.gender || '—'}</strong></div>
                <div>
                  Guruh:{' '}
                  <strong>
                    {group?.name || '—'}
                    {group?.branch || group?.ageRange ? ` (${group.branch || group.ageRange})` : ''}
                  </strong>
                </div>
                <div>Asosiy tarif: <strong>{formatCurrency(child.monthlyFee)}</strong></div>
                <div>Chegirma: <strong>{child.discountPercent || 0}%</strong></div>
              </div>
            </div>

            <div style={{ padding: 16, borderRadius: 16, backgroundColor: 'var(--bg-elevated)' }}>
              <h4 style={{ fontWeight: 800, marginBottom: 12 }}>Kontakt va sog&apos;liq</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.92rem' }}>
                <div>Ota-ona: <strong>{child.parentName || '—'}</strong></div>
                <div>Telefon: <strong>{child.parentPhone}</strong></div>
                {child.extraPhone && <div>Qo&apos;shimcha tel: <strong>{child.extraPhone}</strong></div>}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <MapPin size={15} style={{ color: 'var(--accent-blue)' }} />
                  <span>{child.address || "Manzil ko'rsatilmagan"}</span>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <HeartPulse size={15} style={{ color: 'var(--accent-red)' }} />
                  <span>{child.healthNote || "Sog'lom"}</span>
                </div>
              </div>
            </div>
          </div>
          {child.note && (
            <div style={{ marginTop: 16, padding: 14, borderRadius: 14, backgroundColor: 'var(--bg-elevated)' }}>
              <strong>Qo&apos;shimcha izoh: </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{child.note}</span>
            </div>
          )}
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontWeight: 800 }}>To&apos;lovlar tarixi</h3>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setPayOpen(true)}>
              <Plus size={16} />
              <span>To&apos;lov qo&apos;shish</span>
            </button>
          </div>
          {ledger.payments.length === 0 ? (
            <EmptyState icon={CreditCard} title="To'lovlar yo'q" description="Bu bola uchun hali to'lov kiritilmagan." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Oy</th>
                    <th>Summa</th>
                    <th>Turi</th>
                    <th>Sana</th>
                    <th>Izoh</th>
                    <th style={{ textAlign: 'right' }}>Kvitansiya</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.payments.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{formatMonth(p.month)}</strong></td>
                      <td style={{ color: 'var(--accent-green)', fontWeight: 800 }}>{formatCurrency(p.amount)}</td>
                      <td><span className="badge badge-blue">{p.type}</span></td>
                      <td>{formatDate(p.date)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{p.note || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setReceiptPayment(p)}
                        >
                          <Printer size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="card" style={{ padding: 22 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Calendar size={20} style={{ color: 'var(--accent-yellow)' }} />
              <h3 style={{ fontWeight: 800 }}>{formatMonth(calendarMonth)} — davomat kalendari</h3>
            </div>
            <input
              type="month"
              className="form-control"
              style={{ width: 'auto' }}
              value={calendarMonth}
              onChange={(e) => setCalendarMonth(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            <span className="badge badge-green">Keldi: {calendarData.counts.keldi} kun</span>
            <span className="badge badge-red">Kelmadi: {calendarData.counts.kelmadi} kun</span>
            <span className="badge badge-yellow">Kasal: {calendarData.counts.kasal} kun</span>
            <span className="badge badge-blue">Uzrli: {calendarData.counts.uzrli} kun</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
            {['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((wd) => (
              <div key={wd} style={{ textAlign: 'center', fontWeight: 800, fontSize: '0.82rem', color: 'var(--text-muted)', paddingBottom: 6 }}>
                {wd}
              </div>
            ))}
            {calendarData.days.map((item) => {
              if (item.blank) {
                return <div key={item.key} />;
              }
              const meta = item.status ? statusColors[item.status] : null;
              return (
                <div
                  key={item.key}
                  style={{
                    padding: '10px 6px',
                    borderRadius: 12,
                    backgroundColor: meta ? meta.bg : 'var(--bg-elevated)',
                    border: '1px solid var(--border-color)',
                    textAlign: 'center',
                    minHeight: 62,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <span style={{ fontWeight: 800, fontSize: '0.88rem' }}>{item.day}</span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: meta ? meta.color : 'var(--text-muted)' }}>
                    {meta ? meta.label : '—'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'debt' && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div>
              <h3 style={{ fontWeight: 800 }}>Oylar bo&apos;yicha hisob-kitob</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Jami to&apos;langan: {formatCurrency(ledger.totalPaid)} • Joriy qarz: {formatCurrency(ledger.totalDebt)} • Oldindan: {formatCurrency(ledger.prepayment)}
              </p>
            </div>
            {ledger.totalDebt > 0 && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setPayOpen(true)}>
                <AlertCircle size={15} />
                <span>Qarzni yopish</span>
              </button>
            )}
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Oy</th>
                  <th>Belgilangan summa</th>
                  <th>To&apos;langan</th>
                  <th>Qarz</th>
                  <th>Holat</th>
                </tr>
              </thead>
              <tbody>
                {ledger.monthBreakdown.map((m) => (
                  <tr key={m.monthKey}>
                    <td>
                      <strong>{m.label}</strong>
                      {m.isProrated && (
                        <span className="badge badge-blue" style={{ marginLeft: 8, fontSize: '0.7rem' }}>
                          Proportsional
                        </span>
                      )}
                    </td>
                    <td>{formatCurrency(m.expected)}</td>
                    <td style={{ color: 'var(--accent-green)', fontWeight: 700 }}>{formatCurrency(m.paid)}</td>
                    <td style={{ color: m.debt > 0 ? 'var(--accent-red)' : 'var(--text-muted)', fontWeight: 800 }}>
                      {formatCurrency(m.debt)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          m.status === 'tolangan'
                            ? 'badge-green'
                            : m.status === 'qisman'
                            ? 'badge-yellow'
                            : m.status === 'qarzdor'
                            ? 'badge-red'
                            : 'badge-neutral'
                        }`}
                      >
                        {m.status === 'tolangan'
                          ? "To'langan"
                          : m.status === 'qisman'
                          ? "Qisman to'langan"
                          : m.status === 'qarzdor'
                          ? 'Qarzdor'
                          : 'Muddati kelmagan'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ChildFormModal isOpen={editOpen} onClose={() => setEditOpen(false)} editingChild={child} />
      <PaymentFormModal
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        defaultChildId={child.id}
        defaultAmount={ledger.totalDebt > 0 ? ledger.totalDebt : ledger.monthlyRate}
      />
      <PrintReceiptModal
        isOpen={Boolean(receiptPayment)}
        onClose={() => setReceiptPayment(null)}
        payment={receiptPayment}
        childName={child.fullName}
        groupName={group?.name}
        settings={settings}
      />
    </div>
  );
}
