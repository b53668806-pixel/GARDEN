import React, { Suspense, useState } from 'react';
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { SkeletonCard, SkeletonTable } from '../../components/Skeleton';
import {
  Menu,
  X,
  Phone,
  MapPin,
  Clock,
  Mail,
  Send,
  Instagram,
  Youtube,
  Facebook,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import ThemeToggle from '../../components/ThemeToggle';
import './landing.css';

// Landing sahifalar uchun umumiy Navbar va Footer qobig'i
export default function LandingLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const settings = useSelector((state) => state.settings);
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Bosh sahifa', end: true },
    { to: '/about', label: "Bog'cha haqida" },
    { to: '/gallery', label: 'Galereya' },
    { to: '/staff', label: 'Pedagoglar' },
    { to: '/contact', label: "Bog'lanish" },
  ];

  const handleApplicationClick = () => {
    setMobileOpen(false);
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById('ariza');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="landing-nav">
        <div className="container landing-nav-inner">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            <BrandLogo />
          </Link>

          <nav className="landing-links" aria-label="Asosiy menyu">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `landing-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ThemeToggle compact />
            <button
              type="button"
              className="btn btn-primary btn-sm landing-desktop-cta"
              onClick={handleApplicationClick}
            >
              Ariza qoldirish
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm landing-mobile-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Menyuni ochish"
              style={{ padding: 8 }}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="landing-drawer">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `landing-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 6 }}
              onClick={handleApplicationClick}
            >
              Ariza qoldirish
            </button>
          </div>
        )}
      </header>

      <main style={{ flex: 1 }}>
        <Suspense
          fallback={
            <div className="container" style={{ padding: '32px 20px', display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="grid-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
              <div className="card">
                <SkeletonTable rows={4} />
              </div>
            </div>
          }
        >
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </Suspense>
      </main>

      <footer
        style={{
          backgroundColor: 'var(--bg-card)',
          borderTop: '1px solid var(--border-color)',
          paddingTop: 56,
          paddingBottom: 26,
        }}
      >
        <div className="container">
          <div className="grid-4" style={{ gap: 32, marginBottom: 40 }}>
            <div>
              <BrandLogo />
              <p
                style={{
                  marginTop: 14,
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.65,
                }}
              >
                {settings.slogan}
              </p>
              <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                {[
                  { icon: Send, label: 'Telegram', href: 'https://t.me' },
                  { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                  { icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
                  { icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                ].map((soc) => {
                  const Icon = soc.icon;
                  return (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={soc.label}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: 9, borderRadius: 12 }}
                    >
                      <Icon size={17} />
                    </a>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 style={{ fontWeight: 800, marginBottom: 14 }}>Tezkor havolalar</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h4 style={{ fontWeight: 800, marginBottom: 14 }}>Aloqa ma&apos;lumotlari</h4>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 11,
                  fontSize: '0.9rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <a
                  href={`tel:${settings.phone.replace(/\s/g, '')}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 9 }}
                >
                  <Phone size={16} style={{ color: 'var(--accent-yellow)', flexShrink: 0 }} />
                  <span>{settings.phone}</span>
                </a>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <MapPin size={16} style={{ color: 'var(--accent-green)', flexShrink: 0, marginTop: 3 }} />
                  <span>{settings.address}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <Mail size={16} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
                  <span>{settings.email}</span>
                </div>
              </div>
            </div>

            <div>
              <h4 style={{ fontWeight: 800, marginBottom: 14 }}>Ish vaqti</h4>
              <div
                className="card"
                style={{
                  padding: 16,
                  backgroundColor: 'var(--bg-elevated)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                }}
              >
                <Clock size={18} style={{ color: 'var(--accent-yellow)', flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {settings.workingHours}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: 20,
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              © {new Date().getFullYear()} {settings.name}. Barcha huquqlar himoyalangan.
            </span>
            <Link
              to="/admin/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: 'var(--text-muted)',
                fontWeight: 700,
              }}
            >
              <ShieldCheck size={14} />
              <span>Admin panel</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
