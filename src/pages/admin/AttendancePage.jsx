import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { Check, X, ThermometerSun, Clock4, Send, Save, Download } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import { dispatchMutation } from '../../app/persistMiddleware';
import { saveDayAttendance } from '../../features/attendance/attendanceSlice';
import { dispatchTelegramNotification } from '../../features/telegram/telegramSlice';
import { addToast } from '../../features/ui/uiSlice';
import { formatDate, formatMonth } from '../../utils/formatters';
import { isChildArchived } from '../../utils/finance';
import { exportToExcel } from '../../utils/excelExport';

const STATUS_OPTIONS = [
  { key: 'keldi', label: 'Keldi', short: 'K', btnClass: 'btn-success', color: 'var(--accent-green)', bg: 'var(--accent-green-soft)' },
  { key: 'kelmadi', label: 'Kelmadi', short: 'Y', btnClass: 'btn-danger', color: 'var(--accent-red)', bg: 'var(--accent-red-soft)' },
  { key: 'kasal', label: 'Kasal', short: 'S', btnClass: 'btn-primary', color: 'var(--accent-yellow)', bg: 'var(--accent-yellow-soft)' },
  { key: 'uzrli', label: 'Uzrli', short: 'U', btnClass: 'btn-info', color: 'var(--accent-blue)', bg: 'var(--accent-blue-soft)' },
];

// Bolalar davomati sahifasi: kunlik tezkor belgilash, Telegram xabar va oylik matritsa hisobot
export default function AttendancePage() {
  const dispatch = useDispatch();
  const allChildren = useSelector((state) => state.children.items);
  const children = useMemo(() => allChildren.filter((c) => !isChildArchived(c)), [allChildren]);
  const groups = useSelector((state) => state.groups.items);
  const records = useSelector((state) => state.attendance.records);

  const [tab, setTab] = useState('daily');
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [groupId, setGroupId] = useState(groups[0]?.id || 'all');
  const [reportMonth, setReportMonth] = useState(dayjs().format('YYYY-MM'));
  const [draftEntries, setDraftEntries] = useState({});

  const groupChildren = useMemo(
    () => (groupId === 'all' ? children : children.filter((c) => c.groupId === groupId)),
    [children, groupId]
  );

  useEffect(() => {
    const daySaved = records[date] || {};
    const next = {};
    groupChildren.forEach((c) => {
      if (daySaved[c.id]) next[c.id] = daySaved[c.id];
    });
    setDraftEntries(next);
  }, [date, groupChildren, records]);

  const handleMarkAllPresent = () => {
    const next = { ...draftEntries };
    groupChildren.forEach((c) => {
      next[c.id] = 'keldi';
    });
    setDraftEntries(next);
  };

  const handleSaveAttendance = () => {
    const res = dispatchMutation(dispatch, saveDayAttendance({ date, entries: draftEntries }));
    if (!res.ok) return;
    dispatch(addToast({ message: `${formatDate(date)} kunlik davomat saqlandi`, type: 'success' }));
  };

  const handleNotifyAbsent = async (child) => {
    const res = await dispatch(
      dispatchTelegramNotification({
        eventKey: 'onAbsent',
        eventLabel: 'Kelmagan bola xabari',
        photo: child.photo || '',
        variables: {
          ota_ona: child.parentName,
          bola: child.fullName,
          sana: formatDate(date),
        },
      })
    );
    if (res.ok) {
      dispatch(addToast({ message: `${child.fullName} ota-onasiga Telegram xabar yuborildi`, type: 'success' }));
    } else if (res.disabled) {
      dispatch(addToast({ message: "Telegram bo'limida davomat xabari o'chirilgan", type: 'warning' }));
    } else {
      dispatch(addToast({ message: res.error || "Telegram xabar yuborilmadi", type: 'warning' }));
    }
  };

  // Oylik hisobot matritsasi (Bola x Kunlar)
  const monthlyReport = useMemo(() => {
    const monthStart = dayjs(`${reportMonth}-01`);
    const daysCount = monthStart.daysInMonth();
    const dayNumbers = Array.from({ length: daysCount }, (_, i) => i + 1);

    const rows = groupChildren.map((child) => {
      let present = 0;
      let marked = 0;
      const dayCells = dayNumbers.map((d) => {
        const dStr = monthStart.date(d).format('YYYY-MM-DD');
        const st = records[dStr]?.[child.id] || null;
        if (st) {
          marked += 1;
          if (st === 'keldi') present += 1;
        }
        return { day: d, status: st };
      });
      const percent = marked > 0 ? Math.round((present / marked) * 100) : 0;
      return {
        child,
        dayCells,
        present,
        marked,
        percent,
      };
    });

    return { dayNumbers, rows };
  }, [reportMonth, groupChildren, records]);

  const handleExportMonthly = () => {
    const rows = monthlyReport.rows.map((r, i) => {
      const obj = {
        '№': i + 1,
        Bola: r.child.fullName,
        'Keldi (kun)': r.present,
        'Davomat (%)': `${r.percent}%`,
      };
      r.dayCells.forEach((c) => {
        const found = STATUS_OPTIONS.find((s) => s.key === c.status);
        obj[String(c.day)] = found ? found.short : '—';
      });
      return obj;
    });
    if (exportToExcel(rows, `Davomat_${reportMonth}`, 'Davomat')) {
      dispatch(addToast({ message: 'Oylik davomat hisoboti Excelga yuklandi', type: 'success' }));
    }
  };

  return (
    <div>
      <PageHeader
        title="Davomat"
        subtitle="Kunlik davomatni belgilash, Telegram xabarnoma va oylik hisobot"
      />

      <div className="tabs-bar">
        <button
          type="button"
          className={`btn btn-sm ${tab === 'daily' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('daily')}
        >
          Kunlik belgilash
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'monthly' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTab('monthly')}
        >
          Oylik hisobot
        </button>
      </div>

      {tab === 'daily' ? (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <input
                type="date"
                className="form-control"
                style={{ width: 'auto' }}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 170 }}
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
              >
                <option value="all">Barcha guruhlar</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleMarkAllPresent}>
                <Check size={15} />
                <span>Hammasini keldi deb belgilash</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSaveAttendance}>
                <Save size={15} />
                <span>Saqlash</span>
              </button>
            </div>
          </div>

          {groupChildren.length === 0 ? (
            <EmptyState title="Bolalar topilmadi" description="Tanlangan guruhda bolalar mavjud emas." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Bola</th>
                    <th>Ota-ona</th>
                    <th>Holat</th>
                    <th style={{ textAlign: 'right' }}>Telegram</th>
                  </tr>
                </thead>
                <tbody>
                  {groupChildren.map((ch) => {
                    const currentStatus = draftEntries[ch.id] || '';
                    return (
                      <tr key={ch.id}>
                        <td><strong>{ch.fullName}</strong></td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                          {ch.parentName} ({ch.parentPhone})
                        </td>
                        <td>
                          <div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 6 }}>
                            {STATUS_OPTIONS.map((opt) => {
                              const active = currentStatus === opt.key;
                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  className={`btn btn-sm ${active ? opt.btnClass : 'btn-secondary'}`}
                                  onClick={() =>
                                    setDraftEntries((prev) => ({ ...prev, [ch.id]: opt.key }))
                                  }
                                >
                                  {opt.key === 'keldi' && <Check size={13} />}
                                  {opt.key === 'kelmadi' && <X size={13} />}
                                  {opt.key === 'kasal' && <ThermometerSun size={13} />}
                                  {opt.key === 'uzrli' && <Clock4 size={13} />}
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {currentStatus === 'kelmadi' ? (
                            <button
                              type="button"
                              className="btn btn-info btn-sm"
                              onClick={() => handleNotifyAbsent(ch)}
                            >
                              <Send size={13} />
                              <span>Xabar</span>
                            </button>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <input
                type="month"
                className="form-control"
                style={{ width: 'auto' }}
                value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)}
              />
              <select
                className="form-control"
                style={{ width: 'auto', minWidth: 170 }}
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
              >
                <option value="all">Barcha guruhlar</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportMonthly}>
              <Download size={15} />
              <span>Excel eksport</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, fontSize: '0.82rem' }}>
            <span className="badge badge-green">K — Keldi</span>
            <span className="badge badge-red">Y — Kelmadi</span>
            <span className="badge badge-yellow">S — Kasal</span>
            <span className="badge badge-blue">U — Uzrli</span>
            <span style={{ color: 'var(--text-muted)', alignSelf: 'center' }}>
              Oy: <strong>{formatMonth(reportMonth)}</strong>
            </span>
          </div>

          {monthlyReport.rows.length === 0 ? (
            <EmptyState title="Bolalar topilmadi" description="Oylik hisobot uchun tanlangan guruhda bolalar mavjud emas." />
          ) : (
            <div className="table-wrapper">
              <table className="data-table" style={{ fontSize: '0.82rem' }}>
                <thead>
                  <tr>
                    <th>Bola</th>
                    {monthlyReport.dayNumbers.map((d) => (
                      <th key={d} style={{ padding: '8px 6px', textAlign: 'center' }}>{d}</th>
                    ))}
                    <th style={{ textAlign: 'right' }}>Foiz</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyReport.rows.map((r) => (
                    <tr key={r.child.id}>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 800 }}>{r.child.fullName}</td>
                      {r.dayCells.map((cell) => {
                        const opt = STATUS_OPTIONS.find((o) => o.key === cell.status);
                        return (
                          <td
                            key={cell.day}
                            style={{
                              padding: '6px 4px',
                              textAlign: 'center',
                              backgroundColor: opt ? opt.bg : undefined,
                              color: opt ? opt.color : 'var(--text-muted)',
                              fontWeight: 800,
                            }}
                          >
                            {opt ? opt.short : '·'}
                          </td>
                        );
                      })}
                      <td style={{ textAlign: 'right', fontWeight: 900, color: 'var(--accent-green)' }}>
                        {r.percent}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
