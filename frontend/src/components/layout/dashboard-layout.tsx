import { ReactNode, useCallback, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Sidebar } from './sidebar';
import { BrandMark } from '@/components/BrandMark';
import { BRAND_TAGLINE, BRAND_VERSION } from '@/lib/brand';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeItem = location.pathname.startsWith('/dashboard/settings') ? 'settings' : 'projects';

  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  const handleNavigate = (id: string) => {
    if (id === 'projects') navigate('/dashboard');
    else if (id === 'settings') navigate('/dashboard/settings');
    closeMobileNav();
  };

  const handleLogout = () => {
    logout();
    closeMobileNav();
    navigate('/login');
  };

  useEffect(() => {
    closeMobileNav();
  }, [location.pathname, closeMobileNav]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileNav();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [mobileNavOpen, closeMobileNav]);

  return (
    <div className="h-screen w-full bg-neutral-950 flex overflow-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:flex-shrink-0">
        <Sidebar
          activeItem={activeItem}
          onNavigate={handleNavigate}
          userEmail={user?.email ?? ''}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile drawer */}
      <div
        className={cn(
          'fixed inset-0 z-40 md:hidden',
          mobileNavOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!mobileNavOpen}
      >
        <button
          type="button"
          className={cn(
            'absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200',
            mobileNavOpen ? 'opacity-100' : 'opacity-0'
          )}
          onClick={closeMobileNav}
          aria-label="Close menu"
          tabIndex={mobileNavOpen ? 0 : -1}
        />
        <aside
          className={cn(
            'absolute inset-y-0 left-0 z-50 w-[min(280px,85vw)] shadow-2xl transition-transform duration-200 ease-out',
            mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
        >
          <Sidebar
            activeItem={activeItem}
            onNavigate={handleNavigate}
            userEmail={user?.email ?? ''}
            onLogout={handleLogout}
            headerAction={
              <button
                type="button"
                onClick={closeMobileNav}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            }
          />
        </aside>
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 w-full border-b border-white/[0.18] bg-neutral-950/80 backdrop-blur-md">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="md:hidden p-2 -ml-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
                aria-label="Open menu"
                aria-expanded={mobileNavOpen}
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="md:hidden min-w-0">
                <BrandMark titleClassName="text-base truncate" className="gap-2" />
              </div>
              <div className="hidden md:flex items-center gap-3 min-w-0">
                <h1 className="text-lg font-bold text-white tracking-tighter truncate">
                  {activeItem === 'settings' ? 'Settings' : 'My Projects'}
                </h1>
                <span className="text-[10px] text-white/50 border border-white/[0.32] rounded px-1.5 py-0.5 shrink-0">
                  {BRAND_VERSION}
                </span>
              </div>
            </div>
            <span className="text-xs text-gray-500 truncate hidden sm:block max-w-[40%] text-right">
              {BRAND_TAGLINE}
            </span>
          </div>
        </header>

        <main className="flex-1 w-full overflow-auto">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-4 sm:py-6">{children}</div>
        </main>
      </div>
    </div>
  );
}