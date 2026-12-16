import React, { Suspense, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { SkeletonCard, SkeletonTable } from '../../components/Skeleton';
import {
  LayoutDashboard,
  Baby,
  Layers,
  CreditCard,
  AlertCircle,
  Package,
  BarChart3,
  Utensils,
  CalendarClock,
  Users,
  Receipt,
  CheckSquare,
  Send,
  Wallet,
  ClipboardList,
  Image as ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import ThemeToggle from '../../components/ThemeToggle';
import { logoutAdmin } from '../../features/auth/authSlice';
import { isChildArchived } from '../../utils/finance';
import './admin.css';

// Admin panel asosiy qobig'i: yig'iladigan yon menyu, yuqori qidiruv va profil
export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const applications = useSelector((state) => state.applications.items);
  const warehouseItems = useSelector((state) => state.warehouse.items);
  const children = useSelector((state) => state.children.items);
  const staff = useSelector((state) => state.staff.items);

  const newAppsCount = applications.filter((a) => a.status === 'Yangi').length;
  const lowStockCount = warehouseItems.filter((w) => w.currentStock <= w.minStock).length;

  const navItems = useMemo(
    () => [
      { to: '/admin', label: 'Bosh sahifa', icon: LayoutDashboard, end: true },
      { to: '/admin/children', label: 'Bolalar', icon: Baby },
      { to: '/admin/groups', label: 'Guruhlar', icon: Layers },
      { to: '/admin/payments', label: "To'lovlar", icon: CreditCard },
      { to: '/admin/debtors', label: 'Qarzdorlar', icon: AlertCircle },
      { to: '/admin/warehouse', label: 'Ombor', icon: Package, alertCount: lowStockCount },
      { to: '/admin/statistics', label: 'Statistika', icon: BarChart3 },
      { to: '/admin/menu', label: 'Menyu', icon: Utensils },
      { to: '/admin/lessons', label: "Mashg'ulotlar", icon: CalendarClock },
      { to: '/admin/staff', label: 'Ishchilar', icon: Users },
      { to: '/admin/expenses', label: 'Chiqimlar', icon: Receipt },
      { to: '/admin/attendance', label: 'Davomat', icon: CheckSquare },
      { to: '/admin/cashbox', label: 'Kassa', icon: Wallet },
      { to: '/admin/applications', label: 'Arizalar', icon: ClipboardList, badgeCount: newAppsCount },
      { to: '/admin/gallery', label: 'Galereya', icon: ImageIcon },
      { to: '/admin/telegram', label: 'Telegram bot', icon: Send },
      { to: '/admin/settings', label: 'Sozlamalar', icon: Settings },
    ],
    [newAppsCount, lowStockCount]
  );

  // Joriy sahifa nomini aniqlash
  const currentTitle = useMemo(() => {
    if (location.pathname.startsWith('/admin/children/')) return 'Bola profili';
    const match = navItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    );
    return match?.label || 'Admin panel';
  }, [location.pathname, navItems]);

  // Tezkor qidiruv natijalari (bolalar, xodimlar, bo'limlar)
  const searchResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    children
      .filter((c) => !isChildArchived(c) && (c.fullName.toLowerCase().includes(q) || c.parentPhone.includes(q)))
      .slice(0, 4)
      .forEach((c) => {
        results.push({ id: c.id, label: c.fullName, type: 'Bola', path: `/admin/children/${c.id}` });
      });
    staff
      .filter((s) => s.fullName.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((s) => {
        results.push({ id: s.id, label: s.fullName, type: 'Xodim', path: '/admin/staff' });
      });
    navItems
      .filter((n) => n.label.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((n) => {
        results.push({ id: n.to, label: n.label, type: "Bo'lim", path: n.to });
      });
    return results;
  }, [quickSearch, children, staff, navItems]);

  const handleLogout = () => {
    dispatch(logoutAdmin());
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="admin-shell">
      <div
        className={`admin-backdrop ${mobileOpen ? 'mobile-open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`admin-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div
          style={{
            height: 70,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          {!collapsed && (
            <Link to="/admin">
              <BrandLogo size="sm" />
            </Link>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm admin-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Menyuni yig'ish"
            style={{ padding: 7 }}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm admin-burger-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Menyuni yopish"
            style={{ padding: 7 }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
                style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
              >
                <Icon size={19} style={{ flexShrink: 0 }} />
                {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                {item.badgeCount > 0 && (
                  <span
                    style={{
                      backgroundColor: 'var(--accent-red)',
                      color: '#ffffff',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      borderRadius: 999,
                      padding: collapsed ? '2px 5px' : '2px 7px',
                      position: collapsed ? 'absolute' : 'static',
                      top: 4,
                      right: 6,
                    }}
                  >
                    {item.badgeCount}
                  </span>
                )}
                {item.alertCount > 0 && !item.badgeCount && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: 'var(--accent-yellow)',
                    }}
                    title="Kam qolgan mahsulotlar mavjud"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        <div style={{ padding: 12, borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Link
            to="/"
            className="admin-nav-item"
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
            title="Saytga o'tish"
          >
            <ExternalLink size={18} />
            {!collapsed && <span>Saytni ko&apos;rish</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-item"
            style={{
              color: 'var(--accent-red)',
              justifyContent: collapsed ? 'center' : 'flex-start',
              width: '100%',
            }}
            title="Chiqish"
          >
            <LogOut size={18} />
            {!collapsed && <span>Chiqish</span>}
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm admin-burger-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Menyuni ochish"
              style={{ padding: 8 }}
            >
              <Menu size={19} />
            </button>
            <h2 className="admin-topbar-title">{currentTitle}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* Tezkor qidiruv */}
            <div className="admin-quick-search">
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7, fontSize: '0.86rem' }}
                placeholder="Tezkor qidiruv..."
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
              />
              {searchResults.length > 0 && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    right: 0,
                    padding: 6,
                    zIndex: 300,
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  {searchResults.map((res) => (
                    <button
                      key={`${res.type}-${res.id}`}
                      type="button"
                      onClick={() => {
                        setQuickSearch('');
                        navigate(res.path);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        borderRadius: 10,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        textAlign: 'left',
                        fontSize: '0.85rem',
                      }}
                      className="btn-ghost"
                    >
                      <span style={{ fontWeight: 700 }}>{res.label}</span>
                      <span className="badge badge-blue">{res.type}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <ThemeToggle compact />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '5px 12px 5px 6px',
                borderRadius: 999,
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-yellow)',
                  color: '#14171d',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '0.82rem',
                }}
              >
                AD
              </div>
              <span className="admin-profile-name" style={{ fontSize: '0.84rem', fontWeight: 800 }}>
                Administrator
              </span>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Suspense
            fallback={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="stats-grid">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
                <div className="card">
                  <SkeletonTable rows={5} />
                </div>
              </div>
            }
          >
            <div key={location.pathname} className="page-transition">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
