import React from 'react';
import { Printer } from 'lucide-react';
import Modal from './Modal';
import { formatCurrency, formatDate, formatMonth } from '../utils/formatters';

// To'lov kvitansiyasini ko'rish va window.print() orqali chop etish modali
export default function PrintReceiptModal({
  isOpen,
  onClose,
  payment,
  childName,
  groupName,
  settings,
}) {
  if (!payment) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="To'lov kvitansiyasi"
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Yopish
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={17} />
            Chop etish
          </button>
        </>
      }
    >
      <div
        className="print-area"
        style={{
          padding: 20,
          borderRadius: 16,
          backgroundColor: 'var(--bg-elevated)',
          border: '1px dashed var(--border-strong)',
        }}
      >
        <div style={{ textAlign: 'center', borderBottom: '1px dashed var(--border-strong)', paddingBottom: 14, marginBottom: 14 }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '0.04em' }}>
            {settings?.name || 'GARDENKIDS'}
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            {settings?.address || "Toshkent shahri, Chilonzor tumani"}
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Tel: {settings?.phone || '+998 71 200 45 75'}
          </p>
          <div style={{ marginTop: 8, fontWeight: 800, fontSize: '0.92rem' }}>
            TO&apos;LOV KVITANSIYASI № {payment.id.toUpperCase()}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Bola F.I.Sh.:</span>
            <strong>{childName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Guruh:</span>
            <strong>{groupName || '—'}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)' }}>To&apos;lov oyi:</span>
            <strong>{formatMonth(payment.month)}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)' }}>To&apos;lov turi:</span>
            <strong>{payment.type}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            <span style={{ color: 'var(--text-secondary)' }}>Sana:</span>
            <strong>{formatDate(payment.date)}</strong>
          </div>
          {payment.note && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Izoh:</span>
              <span style={{ textAlign: 'right' }}>{payment.note}</span>
            </div>
          )}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px dashed var(--border-strong)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span style={{ fontWeight: 700 }}>JAMI TO&apos;LANDI:</span>
          <span style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--accent-green)' }}>
            {formatCurrency(payment.amount)}
          </span>
        </div>

        <div
          style={{
            marginTop: 22,
            paddingTop: 12,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>Qabul qildi: _____________</span>
          <span>Imzo / Muhr: _____________</span>
        </div>
      </div>
    </Modal>
  );
}
