import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Ticket,
  Sparkles,
  Map,
  UserCircle,
  LogOut,
  BarChart3,
  CalendarPlus,
  ShieldCheck,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function DashboardLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const mainLinks = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/events', label: 'Explore Events', icon: Compass },
    { to: '/my-registrations', label: 'My Registrations', icon: Ticket },
    { to: '/skill-analysis', label: 'Skill Analysis', icon: Sparkles },
    { to: '/career-roadmap', label: 'Career Roadmap', icon: Map },
    { to: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const organizerLinks = [
    { to: '/organizer', label: 'Organizer Analytics', icon: BarChart3 },
    { to: '/organizer/events', label: 'Manage Events', icon: CalendarPlus },
  ];

  const adminLinks = [{ to: '/admin', label: 'Admin Console', icon: ShieldCheck }];

  const renderLinks = (links) =>
    links.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/organizer' || to === '/admin' || to === '/dashboard'}
        onClick={() => setMobileOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
            isActive
              ? 'bg-gradient-to-r from-[#7C5CFC]/20 to-[#22D3EE]/10 text-[#F8FAFC] border border-[#7C5CFC]/30 shadow-glow'
              : 'text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]'
          }`
        }
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </NavLink>
    ));

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-6 flex items-center justify-between px-1">
          <BrandLogo to="/" size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
          <p className="truncate text-sm font-semibold text-[#F8FAFC]">{user?.name}</p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="truncate text-xs capitalize text-[#22D3EE]">{user?.role}</span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] ${
                isConnected ? 'text-emerald-400' : 'text-[#94A3B8]'
              }`}
            >
              <Radio className="h-3 w-3" />
              {isConnected ? 'Live' : 'Offline'}
            </span>
          </div>
        </div>

        <nav className="space-y-1">{renderLinks(mainLinks)}</nav>

        {(user?.role === 'organizer' || user?.role === 'admin') && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]/70">
              Organizer
            </p>
            <nav className="space-y-1">{renderLinks(organizerLinks)}</nav>
          </div>
        )}

        {user?.role === 'admin' && (
          <div className="mt-6">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]/70">
              Administration
            </p>
            <nav className="space-y-1">{renderLinks(adminLinks)}</nav>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-6 flex w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout</span>
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#0B1020] text-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.08] bg-[#11182B]/70 lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 border-r border-white/10 bg-[#11182B]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#0B1020]/85 px-4 py-3.5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/10 p-2 text-[#94A3B8] hover:text-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              {title && (
                <h1 className="font-display text-lg font-bold tracking-tight text-[#F8FAFC] sm:text-xl">
                  {title}
                </h1>
              )}
              {subtitle && <p className="text-xs text-[#94A3B8] sm:text-sm">{subtitle}</p>}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
