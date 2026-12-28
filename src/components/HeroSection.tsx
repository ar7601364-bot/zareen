import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/seedData';
import { FabricArtwork } from './FabricArtwork';

interface HeroSectionProps {
  onExplore: () => void;
}

export function HeroSection({ onExplore }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#F4F1EA]/10 bg-[#09090B]">
      {/* Seamless Full-Bleed Campaign Photography with Smooth Left Scrim */}
      <div className="relative mx-auto min-h-[560px] max-w-[1440px] lg:min-h-[680px]">
        <div className="absolute inset-0">
          <FabricArtwork
            src={HERO_IMAGE_URL}
            alt="Luxury obsidian velvet and champagne raw silk unstitched drapes with antique gold zari embroidery"
            swatchPattern="obsidian"
            className="h-full w-full object-cover object-right"
          />
          {/* Smooth multi-stop gradient blends the left shadow cleanly with canvas */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/92 via-[38%] to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/25"
          />
        </div>

        {/* Left Editorial Typography Anchor */}
        <div className="relative z-10 flex min-h-[560px] max-w-[1320px] flex-col justify-center px-5 py-20 md:px-8 lg:min-h-[680px]">
          <div className="max-w-xl">
            <p className="text-xs tracking-[0.14em] text-[#C8A96B]">
              Winter Archive · Unstitched Couture
            </p>
            <h1 className="font-display headline-balance mt-5 text-[clamp(2.6rem,5vw,4.4rem)] font-normal leading-[1.06] tracking-[-0.01em] text-[#F4F1EA]">
              Heirloom textiles, tailored to your silhouette
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#F4F1EA]/78">
              Small-batch unstitched three-piece ensembles, antique Jamawar shawls, and
              combed Egyptian cotton suiting finished with fine hand-guided zari.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 whitespace-nowrap bg-[#C8A96B] px-7 py-3.5 text-xs font-medium tracking-[0.06em] text-[#09090B] transition-colors hover:bg-[#D9BE87] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A96B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#9E988E]">
                Cash on Delivery · Free over $150
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Full-Width Atelier Info Strip */}
      <div className="border-t border-[#F4F1EA]/8 bg-[#0C0C0F]">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-y divide-[#F4F1EA]/8 px-5 md:grid-cols-4 md:divide-x md:divide-y-0 md:px-8">
          {[
            { label: 'Yardage Cut', value: '7.5 yd · 3-Piece Sets' },
            { label: 'Payment', value: 'Cash on Delivery' },
            { label: 'Dispatch', value: 'Free over $150 USD' },
            { label: 'First Order', value: 'Code WELCOME15 (15% off)' },
          ].map((item) => (
            <div key={item.label} className="px-2 py-4 md:px-6 md:first:pl-0">
              <p className="text-[11px] tracking-wide text-[#9E988E]">{item.label}</p>
              <p className="mt-1 text-sm tabular-nums text-[#F4F1EA]">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
