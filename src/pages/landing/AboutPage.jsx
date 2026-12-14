import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldCheck, Utensils, BookOpen, HeartHandshake, Award, Sparkles } from 'lucide-react';
import ScrollReveal from '../../components/ScrollReveal';

// Bog'cha haqida sahifasi: tarix, maqsad, ta'lim dasturi, xavfsizlik va ovqatlanish
export default function AboutPage() {
  const settings = useSelector((state) => state.settings);

  const pillars = [
    {
      icon: BookOpen,
      color: 'var(--accent-blue)',
      bg: 'var(--accent-blue-soft)',
      title: "Zamonaviy ta'lim dasturi",
      desc: "Davlat standarti va xalqaro Montessori hamda STEAM elementlari uyg'unlashtirilgan mashg'ulotlar.",
    },
    {
      icon: ShieldCheck,
      color: 'var(--accent-green)',
      bg: 'var(--accent-green-soft)',
      title: 'Yuqori xavfsizlik darajasi',
      desc: "Har bir xona va hovli videokuzatuv ostida, elektr rozetkalari himoyalangan, burchaklar yumshatilgan.",
    },
    {
      icon: Utensils,
      color: 'var(--accent-yellow)',
      bg: 'var(--accent-yellow-soft)',
      title: 'Halol va parhez ovqatlanish',
      desc: "Har kuni barra meva-sabzavotlar, tabiiy sut mahsulotlari va allergiyasi bor bolalar uchun alohida nazorat.",
    },
    {
      icon: HeartHandshake,
      color: 'var(--accent-purple)',
      bg: 'var(--accent-purple-soft)',
      title: 'Psixologik va tibbiy kuzatuv',
      desc: "Kundalik ertalabki hamshira ko'rigi, bolalar psixologi bilan rivojlanish mashg'ulotlari.",
    },
  ];

  return (
    <div className="section-pad">
      <div className="container">
        <ScrollReveal>
          <div style={{ maxWidth: 780, marginBottom: 42 }}>
            <span className="badge badge-yellow" style={{ marginBottom: 10 }}>
              <Sparkles size={13} /> Biz haqimizda
            </span>
            <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.75rem)', fontWeight: 900, lineHeight: 1.18 }}>
              {settings.name} — mehr, xavfsizlik va bilim uyg&apos;unligi
            </h1>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', marginTop: 14 }}>
              {settings.aboutText}
            </p>
          </div>
        </ScrollReveal>

        {/* Tarix va maqsad kartochkalari */}
        <div className="grid-2" style={{ marginBottom: 42 }}>
          <ScrollReveal>
            <div className="card" style={{ padding: 28, height: '100%' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 12, color: 'var(--accent-yellow)' }}>
                Bog&apos;cha tarixi va qadriyatlari
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>
                2019-yilda kichik bir guruh bilan boshlangan {settings.name} bugungi kunda zamonaviy
                jihozlangan xonalar, keng yashil hovli va o&apos;z ishining ustasi bo&apos;lgan pedagoglar
                jamoasiga ega yetakchi bog&apos;chaga aylandi.
              </p>
              <p style={{ color: 'var(--text-secondary)' }}>
                Bizning asosiy maqsadimiz — bolalarning tabiiy qiziqishini so&apos;ndirmasdan, o&apos;yin
                orqali mustaqil fikrlash, do&apos;stlashish va maktabga ishonch bilan qadam qo&apos;yishga tayyorlashdir.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <div className="card" style={{ padding: 28, height: '100%' }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 14, color: 'var(--accent-green)' }}>
                Qiziqarli ko&apos;rsatkichlar
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { label: 'Bitiruvchilarning maktabga tayyorlik darajasi', val: '98%' },
                  { label: 'Har bir guruhda bolalar soni chegarasi', val: '15–18 nafar' },
                  { label: 'Haftalik ijodiy va sport to‘garaklari', val: '12+ mashg‘ulot' },
                  { label: 'Ota-onalarning mamnunlik ko‘rsatkichi', val: '4.9 / 5.0' },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '11px 14px',
                      borderRadius: 14,
                      backgroundColor: 'var(--bg-elevated)',
                      gap: 12,
                    }}
                  >
                    <span style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{row.label}</span>
                    <strong style={{ color: 'var(--accent-blue)', whiteSpace: 'nowrap' }}>{row.val}</strong>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* 4 ta asosiy yo'nalish */}
        <div className="grid-2" style={{ marginBottom: 42 }}>
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <ScrollReveal key={p.title} delay={idx * 70}>
                <div className="card card-hover" style={{ padding: 26, height: '100%' }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 15,
                      backgroundColor: p.bg,
                      color: p.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 14,
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.18rem', fontWeight: 800, marginBottom: 8 }}>{p.title}</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>{p.desc}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        <ScrollReveal>
          <div
            className="card"
            style={{
              padding: 30,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  backgroundColor: 'var(--accent-yellow-soft)',
                  color: 'var(--accent-yellow)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Award size={28} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 900 }}>Bog&apos;chamizga tashrif buyuring</h3>
                <p style={{ color: 'var(--text-secondary)' }}>
                  Xonalar, oshxona va pedagoglarimiz bilan yaqindan tanishing.
                </p>
              </div>
            </div>
            <Link to="/contact" className="btn btn-primary">
              Aloqa va manzil
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
