import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Baby,
  CheckSquare,
  TrendingUp,
  AlertCircle,
  TrendingDown,
  Wallet,
  ClipboardList,
  Package,
  ArrowRight,
  Zap,
  UserPlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import StatCard from '../../components/StatCard';
import PageHeader from '../../components/PageHeader';
import ChildFormModal from './ChildFormModal';
import QuickChildModal from './QuickChildModal';
import { formatCurrency, formatDate, formatMonth, UZ_MONTHS } from '../../utils/formatters';
import { getAllDebtors, isChildArchived } from '../../utils/finance';

// Admin bosh sahifa: asosiy ko'rsatkichlar, ogohlantirishlar, grafiklar va so'nggi yozuvlar
export default function DashboardPage() {
  const navigate = useNavigate();
  const [quickChildOpen, setQuickChildOpen] = useState(false);
  const [fullChildOpen, setFullChildOpen] = useState(false);
  const allChildren = useSelector((state) => state.children.items);
  const children = useMemo(() => allChildren.filter((c) => !isChildArchived(c)), [allChildren]);
  const payments = useSelector((state) => state.payments.items);
  const expenses = useSelector((state) => state.expenses.items);
  const cashbox = useSelector((state) => state.cashbox.transactions);
  const attendanceRecords = useSelector((state) => state.attendance.records);
  const applications = useSelector((state) => state.applications.items);
  const warehouseItems = useSelector((state) => state.warehouse.items);
  const groups = useSelector((state) => state.groups.items);

  const todayStr = dayjs().format('YYYY-MM-DD');
  const currentMonth = dayjs().format('YYYY-MM');

  // Bugungi davomat foizi
  const todayAttendanceStats = useMemo(() => {
    const dayData = attendanceRecords[todayStr] || {};
    const total = children.length;
    if (total === 0) return { percent: 0, present: 0 };
    const present = children.filter((c) => dayData[c.id] === 'keldi').length;
    return { percent: Math.round((present / total) * 100), present };
  }, [attendanceRecords, children, todayStr]);

  // Shu oylik tushum va xarajat
  const monthlyIncome = useMemo(
    () =>
      payments
        .filter((p) => (p.date || '').startsWith(currentMonth))
        .reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
    [payments, currentMonth]
  );

  const monthlyExpense = useMemo(
    () =>
      expenses
        .filter((e) => (e.date || '').startsWith(currentMonth))
        .reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [expenses, currentMonth]
  );

  // Kassa balansi (kirim - chiqim)
  const cashboxBalance = useMemo(
    () =>
      cashbox.reduce(
        (bal, t) => (t.type === 'kirim' ? bal + (Number(t.amount) || 0) : bal - (Number(t.amount) || 0)),
        0
      ),
    [cashbox]
  );

  const debtors = useMemo(
    () => getAllDebtors(allChildren, groups, payments),
    [allChildren, groups, payments]
  );

  const newApplicationsCount = applications.filter((a) => a.status === 'Yangi').length;
  const lowStockItems = warehouseItems.filter((w) => w.currentStock <= w.minStock);

  // Oxirgi 6 oy tushum grafigi ma'lumotlari
  const monthlyIncomeChart = useMemo(() => {
    const data = [];
    for (let i = 5; i >= 0; i--) {
      const m = dayjs().subtract(i, 'month');
      const key = m.format('YYYY-MM');
      const total = payments
        .filter((p) => (p.date || '').startsWith(key))
        .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      data.push({
        name: UZ_MONTHS[m.month()].slice(0, 3),
        tushum: total,
      });
    }
    return data;
  }, [payments]);

  // Oxirgi 7 kunlik davomat dinamikasi
  const attendanceChart = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = dayjs().subtract(i, 'day');
      const key = d.format('YYYY-MM-DD');
      const rec = attendanceRecords[key] || {};
      const present = children.filter((c) => rec[c.id] === 'keldi').length;
      const pct = children.length ? Math.round((present / children.length) * 100) : 0;
      data.push({
        kun: d.format('DD.MM'),
        foiz: pct,
      });
    }
    return data;
  }, [attendanceRecords, children]);

  const childMap = useMemo(() => new Map(allChildren.map((c) => [c.id, c])), [allChildren]);
  const latestPayments = payments.slice(0, 5);
  const latestApplications = applications.slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Boshqaruv paneli"
        subtitle={`Bugungi sana: ${formatDate(todayStr)} — bog'cha bo'yicha umumiy holat`}
        actions={
          <>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setQuickChildOpen(true)}
            >
              <Zap size={17} />
              <span>Tez bola qo&apos;shish</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setFullChildOpen(true)}
            >
              <UserPlus size={17} />
              <span>Oddiy bola qo&apos;shish</span>
            </button>
          </>
        }
      />

      {/* Kamayib qolgan ombor mahsulotlari haqida ogohlantirish */}
      {lowStockItems.length > 0 && (
        <div
          className="card"
          style={{
            padding: '14px 18px',
            marginBottom: 20,
            borderColor: 'var(--accent-red)',
            backgroundColor: 'var(--accent-red-soft)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Package size={22} style={{ color: 'var(--accent-red)', flexShrink: 0 }} />
            <div>
              <strong style={{ color: 'var(--accent-red)' }}>
                Omborda {lowStockItems.length} ta mahsulot kamayib qoldi!
              </strong>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                {lowStockItems
                  .map((i) => `${i.name} (${i.currentStock} ${i.unit} / min: ${i.minStock})`)
                  .join(' • ')}
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => navigate('/admin/warehouse')}
          >
            Omborga o&apos;tish
            <ArrowRight size={15} />
          </button>
        </div>
      )}

      {/* 7 ta asosiy ko'rsatkich kartochkasi */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <StatCard
          title="Jami bolalar"
          value={`${children.length} nafar`}
          subtitle={`${groups.length} ta faol guruhda`}
          icon={Baby}
          accent="blue"
          onClick={() => navigate('/admin/children')}
        />
        <StatCard
          title="Bugungi davomat"
          value={`${todayAttendanceStats.percent}%`}
          subtitle={`${todayAttendanceStats.present} / ${children.length} bola kelgan`}
          icon={CheckSquare}
          accent="green"
          onClick={() => navigate('/admin/attendance')}
        />
        <StatCard
          title="Shu oylik tushum"
          value={formatCurrency(monthlyIncome)}
          subtitle={formatMonth(currentMonth)}
          icon={TrendingUp}
          accent="yellow"
          onClick={() => navigate('/admin/payments')}
        />
        <StatCard
          title="Qarzdorlar soni"
          value={`${debtors.length} nafar`}
          subtitle="5-sanadan keyingi hisob bo'yicha"
          icon={AlertCircle}
          accent="red"
          onClick={() => navigate('/admin/debtors')}
        />
        <StatCard
          title="Shu oylik xarajat"
          value={formatCurrency(monthlyExpense)}
          subtitle={formatMonth(currentMonth)}
          icon={TrendingDown}
          accent="purple"
          onClick={() => navigate('/admin/expenses')}
        />
        <StatCard
          title="Kassadagi qoldiq"
          value={formatCurrency(cashboxBalance)}
          subtitle="Jami kirim − chiqim"
          icon={Wallet}
          accent="green"
          onClick={() => navigate('/admin/cashbox')}
        />
        <StatCard
          title="Yangi arizalar"
          value={`${newApplicationsCount} ta`}
          subtitle={`Jami ${applications.length} ta murojaat`}
          icon={ClipboardList}
          accent="yellow"
          onClick={() => navigate('/admin/applications')}
        />
      </div>

      {/* 2 ta grafik: Oylik tushum va Davomat dinamikasi */}
      <div className="charts-grid" style={{ marginBottom: 24 }}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 16 }}>
            Oylik tushum dinamikasi
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={monthlyIncomeChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickFormatter={(v) => `${Math.round(v / 1000000)}M`}
                />
                <Tooltip
                  formatter={(v) => [formatCurrency(v), 'Tushum']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: 12,
                  }}
                />
                <Bar dataKey="tushum" fill="#FFC145" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 16 }}>
            Oxirgi 7 kunlik davomat (%)
          </h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={attendanceChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="kun" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Davomat']}
                  contentStyle={{
                    backgroundColor: 'var(--bg-card)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="foiz"
                  stroke="#4ADE80"
                  fill="#4ADE80"
                  fillOpacity={0.2}
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Oxirgi 5 ta to'lov va oxirgi 5 ta ariza */}
      <div className="charts-grid">
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Oxirgi 5 ta to&apos;lov</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/admin/payments')}
            >
              Barchasi
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {latestPayments.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '16px 0', textAlign: 'center' }}>
                Hozircha to&apos;lovlar kiritilmagan
              </div>
            ) : (
              latestPayments.map((p) => {
                const ch = childMap.get(p.childId);
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: '11px 14px',
                      borderRadius: 12,
                      backgroundColor: 'var(--bg-elevated)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                        {ch ? (isChildArchived(ch) ? `${ch.fullName} (Arxiv)` : ch.fullName) : 'Noma’lum bola'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {formatMonth(p.month)} • {p.type} • {formatDate(p.date)}
                      </div>
                    </div>
                    <strong style={{ color: 'var(--accent-green)', whiteSpace: 'nowrap' }}>
                      +{formatCurrency(p.amount)}
                    </strong>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Oxirgi 5 ta ariza</h3>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('/admin/applications')}
            >
              Barchasi
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {latestApplications.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', padding: '16px 0', textAlign: 'center' }}>
                Hozircha arizalar mavjud emas
              </div>
            ) : (
              latestApplications.map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: '11px 14px',
                    borderRadius: 12,
                    backgroundColor: 'var(--bg-elevated)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                      {app.childName} ({app.childAge} yosh)
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {app.parentName} • {app.phone}
                    </div>
                  </div>
                  <span
                    className={`badge ${
                      app.status === 'Yangi'
                        ? 'badge-red'
                        : app.status === 'Qabul qilindi'
                        ? 'badge-green'
                        : app.status === "Bog'lanildi"
                        ? 'badge-blue'
                        : 'badge-neutral'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <QuickChildModal
        isOpen={quickChildOpen}
        onClose={() => setQuickChildOpen(false)}
      />
      <ChildFormModal
        isOpen={fullChildOpen}
        onClose={() => setFullChildOpen(false)}
      />
    </div>
  );
}
