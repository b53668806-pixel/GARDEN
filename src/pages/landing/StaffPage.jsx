import React from 'react';
import { useSelector } from 'react-redux';
import { Phone, Briefcase, Users } from 'lucide-react';
import ScrollReveal from '../../components/ScrollReveal';
import EmptyState from '../../components/EmptyState';
import { calculateExperience, getFallbackAvatar } from '../../utils/formatters';

const ROLE_LABELS = {
  direktor: 'Direktor',
  pedagog: 'Pedagog',
  tarbiyachi: 'Tarbiyachi',
  yordamchi: 'Tarbiyachi yordamchisi',
  oshpaz: 'Oshpaz',
  qorovul: 'Qorovul',
  hamshira: 'Hamshira',
};

// Pedagoglar va xodimlar sahifasi (admin paneldan "landingda ko'rsatilsin" belgilanganlari chiqadi)
export default function StaffPage() {
  const allStaff = useSelector((state) => state.staff.items);
  const visibleStaff = allStaff.filter((s) => s.showOnLanding);

  return (
    <div className="section-pad">
      <div className="container">
        <ScrollReveal>
          <div style={{ marginBottom: 34 }}>
            <span className="badge badge-green" style={{ marginBottom: 10 }}>Bizning jamoa</span>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 900 }}>Pedagoglar va tarbiyachilar</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 6, maxWidth: 620 }}>
              Har bir bolaning qalbiga yo&apos;l topa oladigan mehrli, tajribali va fidoyi ustozlarimiz.
            </p>
          </div>
        </ScrollReveal>

        {visibleStaff.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Xodimlar hali tanlanmagan"
            description="Admin paneldagi Ishchilar bo'limida 'Landingda ko'rsatilsin' belgisini yoqing."
          />
        ) : (
          <div className="grid-3">
            {visibleStaff.map((person, idx) => (
              <ScrollReveal key={person.id} delay={idx * 70}>
                <div className="card card-hover" style={{ overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <img
                    src={person.photo || getFallbackAvatar(person.fullName)}
                    alt={person.fullName}
                    onError={(e) => {
                      e.currentTarget.src = getFallbackAvatar(person.fullName);
                    }}
                    style={{ width: '100%', height: 260, objectFit: 'cover' }}
                  />
                  <div style={{ padding: 22, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <span className="badge badge-yellow" style={{ alignSelf: 'flex-start', marginBottom: 10 }}>
                      {ROLE_LABELS[person.role] || person.role}
                    </span>
                    <h3 style={{ fontSize: '1.18rem', fontWeight: 900 }}>{person.fullName}</h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: 8, flex: 1 }}>
                      {person.bio || "Bolalar bilan ishlashda boy pedagogik tajribaga ega mutaxassis."}
                    </p>
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 14,
                        borderTop: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Briefcase size={15} style={{ color: 'var(--accent-blue)' }} />
                        Tajriba: <strong>{calculateExperience(person.hireDate)}</strong>
                      </span>
                      <a
                        href={`tel:${person.phone?.replace(/\s/g, '')}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-green)', fontWeight: 700 }}
                      >
                        <Phone size={14} />
                        {person.phone}
                      </a>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
