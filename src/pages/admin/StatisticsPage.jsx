import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { formatCurrency, UZ_MONTHS } from '../../utils/formatters';
import { getAllDebtors, isChildArchived } from '../../utils/finance';

const CHART_COLORS = ['#FFC145', '#5BC0FF', '#4ADE80', '#A78BFA', '#F87171'];

// Statistika va tahlillar sahifasi (davr tanlash + 5 ta interaktiv grafik)
export default function StatisticsPage() {
  const [period, setPeriod] = useState('quarter'); // 'month' | 'quarter' | 'year'

  const allChildren = useSelector((state) => state.children.items);
  const children = useMemo(() => allChildren.filter((c) => !isChildArchived(c)), [allChildren]);
  const groups = useSelector((state) => state.groups.items);
  const payments = useSelector((state) => state.payments.items);
  const expenses = useSelector((state) => state.expenses.items);
  const attendanceRecords = useSelector((state) => state.attendance.records);

  const monthsCount = period === 'month' ? 1 : period === 'quarter' ? 3 : 12;

  // Oylik tushum, xarajat va foyda taqqoslash
  const financeChartData = useMemo(() => {
    const rows = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const m = dayjs().subtract(i, 'month');
      const key = m.format('YYYY-MM');
      const income = payments
        .filter((p) => (p.date || '').startsWith(key))
        .reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const expense = expenses
        .filter((e) => (e.date || '').startsWith(key))
        .reduce((s, e) => s + (Number(e.amount) || 0), 0);
      rows.push({
        oy: UZ_MONTHS[m.month()].slice(0, 3),
        tushum: income,
        xarajat: expense,
        foyda: income - expense,
      });
    }
    return rows;
  }, [monthsCount, payments, expenses]);

  const periodSummary = useMemo(() => {
    const totalIncome = financeChartData.reduce((s, r) => s + r.tushum, 0);
    const totalExpense = financeChartData.reduce((s, r) => s + r.xarajat, 0);
    return {
      totalIncome,
      totalExpense,
      profit: totalIncome - totalExpense,
    };
  }, [financeChartData]);

  // Guruhlar bo'yicha bolalar soni
  const groupPieData = useMemo(
    () =>
      groups.map((g) => ({
        name: g.name,
        value: children.filter((c) => c.groupId === g.id).length,
      })),
    [groups, children]
  );

  // To'lov turlari ulushi
  const paymentTypeData = useMemo(() => {
    const cutoff = dayjs().subtract(monthsCount - 1, 'month').startOf('month');
    const totals = { Naqd: 0, Karta: 0, "O'tkazma": 0 };
    payments.forEach((p) => {
      if (dayjs(p.date).isAfter(cutoff.subtract(1, 'day'))) {
        totals[p.type] = (totals[p.type] || 0) + (Number(p.amount) || 0);
      }
    });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [payments, monthsCount]);

  // Davomat foizi dinamikasi
  const attendanceTrendData = useMemo(() => {
    const daysCount = period === 'month' ? 14 : period === 'quarter' ? 21 : 30;
    const rows = [];
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = dayjs().subtract(i, 'day');
      const key = d.format('YYYY-MM-DD');
      const rec = attendanceRecords[key] || {};
      const present = children.filter((c) => rec[c.id] === 'keldi').length;
      const pct = children.length ? Math.round((present / children.length) * 100) : 0;
      rows.push({ sana: d.format('DD.MM'), foiz: pct });
    }
    return rows;
  }, [attendanceRecords, children, period]);

  // Eng ko'p qarzdor guruhlar
  const debtorGroupsData = useMemo(() => {
    const debtors = getAllDebtors(allChildren, groups, payments);
    return groups.map((g) => {
      const sum = debtors
        .filter((d) => d.child.groupId === g.id)
        .reduce((s, d) => s + d.totalDebt, 0);
      return { name: g.name, qarz: sum };
    });
  }, [children, groups, payments]);

  return (
    <div>
      <PageHeader
        title="Statistika va tahlillar"
        subtitle="Moliyaviy ko'rsatkichlar, davomat va guruhlar bo'yicha hisobotlar"
        actions={
          <div className="tabs-bar" style={{ marginBottom: 0 }}>
            {[
              { key: 'month', label: 'Shu oy' },
              { key: 'quarter', label: 'Chorak (3 oy)' },
              { key: 'year', label: 'Yil (12 oy)' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={`btn btn-sm ${period === item.key ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPeriod(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid-3" style={{ marginBottom: 22 }}>
        <StatCard
          title="Tanlangan davr tushumi"
          value={formatCurrency(periodSummary.totalIncome)}
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          title="Tanlangan davr xarajati"
          value={formatCurrency(periodSummary.totalExpense)}
          icon={TrendingDown}
          accent="red"
        />
        <StatCard
          title="Sof foyda"
          value={formatCurrency(periodSummary.profit)}
          icon={DollarSign}
          accent={periodSummary.profit >= 0 ? 'yellow' : 'red'}
        />
      </div>

      {/* Grafik 1: Tushum, xarajat va foyda */}
      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 800, marginBottom: 16 }}>Oylik tushum, xarajat va sof foyda</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={financeChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="oy" stroke="var(--text-muted)" />
              <YAxis stroke="var(--text-muted)" tickFormatter={(v) => `${Math.round(v / 1000000)}M`} />
              <Tooltip
                formatter={(val, name) => [formatCurrency(val), name]}
                contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
              />
              <Legend />
              <Bar dataKey="tushum" name="Tushum" fill="#4ADE80" radius={[6, 6, 0, 0]} />
              <Bar dataKey="xarajat" name="Xarajat" fill="#F87171" radius={[6, 6, 0, 0]} />
              <Bar dataKey="foyda" name="Sof foyda" fill="#FFC145" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid" style={{ marginBottom: 20 }}>
        {/* Grafik 2: Guruhlar bo'yicha bolalar */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Guruhlar bo&apos;yicha bolalar soni</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={groupPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {groupPieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [`${v} nafar`, 'Bolalar']}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik 3: To'lov turlari ulushi */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>To&apos;lov turlari ulushi</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={paymentTypeData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={90}>
                  {paymentTypeData.map((entry, idx) => (
                    <Cell key={entry.name} fill={CHART_COLORS[(idx + 1) % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => [formatCurrency(v), 'Summa']}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        {/* Grafik 4: Davomat dinamikasi */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Davomat foizi dinamikasi</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <AreaChart data={attendanceTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="sana" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" domain={[0, 100]} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Davomat']}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
                />
                <Area type="monotone" dataKey="foiz" stroke="#5BC0FF" fill="#5BC0FF" fillOpacity={0.22} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Grafik 5: Eng ko'p qarzdor guruhlar */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 800, marginBottom: 14 }}>Guruhlar kesimida qarzdorlik</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={debtorGroupsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" tickFormatter={(v) => `${Math.round(v / 1000000)}M`} />
                <Tooltip
                  formatter={(v) => [formatCurrency(v), 'Qarz']}
                  contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-strong)', borderRadius: 12 }}
                />
                <Bar dataKey="qarz" fill="#F87171" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
