import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (sectionId) => {
    setOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B1020]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            Home
          </Link>
          <Link
            to="/events"
            className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            Explore Events
          </Link>
          <button
            type="button"
            onClick={() => handleSectionNav('features')}
            className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => handleSectionNav('about')}
            className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
          >
            About
          </button>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              to={
                user?.role === 'admin'
                  ? '/admin'
                  : user?.role === 'organizer'
                    ? '/organizer'
                    : '/dashboard'
              }
              className="btn-primary"
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl border border-white/10 p-2 text-[#94A3B8] hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/[0.08] bg-[#11182B] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-white/5"
            >
              Home
            </Link>
            <Link
              to="/events"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-white/5"
            >
              Explore Events
            </Link>
            <button
              type="button"
              onClick={() => handleSectionNav('features')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#F8FAFC] hover:bg-white/5"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleSectionNav('about')}
              className="rounded-lg px-3 py-2 text-left text-sm font-medium text-[#F8FAFC] hover:bg-white/5"
            >
              About
            </button>
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setOpen(false)} className="btn-primary w-full">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
