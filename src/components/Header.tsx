import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { ActiveView } from '../types';

interface HeaderProps {
  activeView: ActiveView;
  bagCount: number;
  isAdmin: boolean;
  onNavigate: (view: ActiveView, options?: { section?: string; accountTab?: 'orders' | 'wishlist' | 'profile' }) => void;
  onOpenBag: () => void;
}

export function Header({
  activeView,
  bagCount,
  isAdmin,
  onNavigate,
  onOpenBag,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: {
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      label: 'Shop',
      active: activeView === 'home',
      onClick: () => onNavigate('home', { section: 'collection' }),
    },
    {
      label: 'Craft',
      active: false,
      onClick: () => onNavigate('home', { section: 'craftsmanship' }),
    },
    {
      label: 'Wishlist',
      active: false,
      onClick: () => onNavigate('account', { accountTab: 'wishlist' }),
    },
    {
      label: 'Account',
      active: activeView === 'account',
      onClick: () => onNavigate('account', { accountTab: 'orders' }),
    },
  ];

  if (isAdmin) {
    navItems.push({
      label: 'Admin',
      active: activeView === 'admin',
      onClick: () => onNavigate('admin'),
    });
  }

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#F4F1EA]/10 bg-[#09090B]/92 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1320px] items-center justify-between gap-8 px-5 md:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onNavigate('home');
          }}
          className="font-display shrink-0 whitespace-nowrap text-2xl font-medium tracking-[0.06em] text-[#F4F1EA] transition-colors hover:text-[#C8A96B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B]"
        >
          Zareen
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-8 md:flex"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`shrink-0 whitespace-nowrap border-b pb-0.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B] ${
                item.active
                  ? 'border-[#C8A96B] text-[#F4F1EA]'
                  : 'border-transparent text-[#9E988E] hover:border-[#F4F1EA]/30 hover:text-[#F4F1EA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenBag}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-[#C8A96B]/55 bg-[#C8A96B]/10 px-4 py-2 text-xs font-medium tracking-wide text-[#F4F1EA] transition-colors hover:border-[#C8A96B] hover:bg-[#C8A96B] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C8A96B]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">Bag ({bagCount})</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[#F4F1EA] transition-colors hover:text-[#C8A96B] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-[#F4F1EA]/10 bg-[#0D0D10] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  item.onClick();
                }}
                className={`flex min-h-[44px] items-center justify-between border-b border-[#F4F1EA]/5 px-1 text-left text-sm transition-colors ${
                  item.active ? 'text-[#C8A96B]' : 'text-[#F4F1EA]/85 hover:text-[#C8A96B]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
