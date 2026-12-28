import type { ActiveView } from '../types';

interface FooterProps {
  onNavigate: (view: ActiveView, options?: { section?: string; accountTab?: 'orders' | 'wishlist' | 'profile' }) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#F4F1EA]/10 bg-[#09090B]">
      <div className="mx-auto max-w-[1320px] px-5 py-14 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl tracking-[0.06em] text-[#F4F1EA]"
            >
              Zareen
            </button>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#9E988E]">
              Unstitched couture fabrics and traditional ensembles milled in small batches.
              Worldwide Cash on Delivery with complimentary dispatch on orders over $150.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-medium tracking-wide text-[#F4F1EA]">Store</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9E988E]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', { section: 'collection' })}
                  className="transition-colors hover:text-[#C8A96B]"
                >
                  All Collections
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', { section: 'craftsmanship' })}
                  className="transition-colors hover:text-[#C8A96B]"
                >
                  Atelier & Yardage Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', { accountTab: 'wishlist' })}
                  className="transition-colors hover:text-[#C8A96B]"
                >
                  Saved Wishlist
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-medium tracking-wide text-[#F4F1EA]">Orders & Care</p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#9E988E]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('account', { accountTab: 'orders' })}
                  className="transition-colors hover:text-[#C8A96B]"
                >
                  Track Order History
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="transition-colors hover:text-[#C8A96B]"
                >
                  Store Admin Console
                </button>
              </li>
              <li className="text-xs text-[#9E988E]/80">
                Cash on Delivery · First order code: WELCOME15
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-[#F4F1EA]/8 pt-6 text-xs text-[#9E988E] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Zareen Textile House. All rights reserved.</p>
          <p>Prices listed in USD ($) · Local browser storefront</p>
        </div>
      </div>
    </footer>
  );
}
