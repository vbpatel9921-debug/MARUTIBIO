import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COMPANY_LOGO_PATH } from '../data/defaults';
import type { BannerSettings, CompanySettings, RoutePath } from '../types';

interface HeaderProps {
  company: CompanySettings;
  banner: BannerSettings;
  route: RoutePath;
  onNavigate: (route: RoutePath) => void;
}

export function Header({ company, banner, route, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; target: RoutePath; isActive: boolean }[] = [
    { label: 'Home', target: { page: 'home' }, isActive: route.page === 'home' },
    {
      label: 'Products',
      target: { page: 'products' },
      isActive: route.page === 'products' || route.page === 'product-detail',
    },
    { label: 'About', target: { page: 'about' }, isActive: route.page === 'about' },
    { label: 'Process', target: { page: 'process' }, isActive: route.page === 'process' },
    { label: 'Contact', target: { page: 'contact' }, isActive: route.page === 'contact' },
  ];

  const handleNav = (target: RoutePath) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {banner.showAnnouncement && banner.announcementText.trim() && (
        <div className="bg-[#123324] text-white text-xs py-1.5 px-4 text-center truncate">
          {banner.announcementText}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ page: 'home' })}
          className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A] rounded-md"
        >
          <img
            src={COMPANY_LOGO_PATH}
            alt={`${company.companyName} logo`}
            referrerPolicy="no-referrer"
            className="w-9 h-9 object-contain rounded border border-slate-200 bg-white p-0.5 shrink-0"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#123324] whitespace-nowrap shrink-0">
            {company.companyName}
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                item.isActive
                  ? 'text-[#123324] border-[#16A34A]'
                  : 'text-slate-600 border-transparent hover:text-[#123324] hover:border-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav({ page: 'contact' })}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#123324] hover:bg-[#1A4732] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Quote
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNav(item.target)}
              className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                item.isActive
                  ? 'bg-[#F4F7F5] text-[#123324] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleNav({ page: 'contact' })}
              className="w-full py-3 px-4 bg-[#123324] text-white text-sm font-semibold rounded-lg hover:bg-[#1A4732] transition-colors cursor-pointer"
            >
              Request Quote
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
