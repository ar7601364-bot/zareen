import { useState } from 'react';
import type { Product } from '../types';

interface FabricArtworkProps {
  src?: string;
  alt: string;
  swatchPattern?: Product['swatchPattern'];
  className?: string;
  fabricLabel?: string;
  yardageLabel?: string;
}

const SWATCH_PALETTES: Record<
  NonNullable<Product['swatchPattern']>,
  { bg: string; weave: string; accent: string; sheen: string }
> = {
  obsidian: {
    bg: '#101014',
    weave: '#1f1f26',
    accent: '#c8a96b',
    sheen: 'rgba(200, 169, 107, 0.14)',
  },
  champagne: {
    bg: '#1a1713',
    weave: '#2d261d',
    accent: '#d9be87',
    sheen: 'rgba(217, 190, 135, 0.18)',
  },
  emerald: {
    bg: '#0c1613',
    weave: '#162922',
    accent: '#b89b62',
    sheen: 'rgba(184, 155, 98, 0.16)',
  },
  oxblood: {
    bg: '#1a0c10',
    weave: '#2d141b',
    accent: '#c9a66b',
    sheen: 'rgba(201, 166, 107, 0.16)',
  },
  charcoal: {
    bg: '#121316',
    weave: '#22242a',
    accent: '#a9a295',
    sheen: 'rgba(244, 241, 234, 0.08)',
  },
  indigo: {
    bg: '#0c101b',
    weave: '#162036',
    accent: '#c8a96b',
    sheen: 'rgba(200, 169, 107, 0.18)',
  },
};

export function FabricArtwork({
  src,
  alt,
  swatchPattern = 'obsidian',
  className = '',
  fabricLabel,
  yardageLabel,
}: FabricArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  const palette = SWATCH_PALETTES[swatchPattern] ?? SWATCH_PALETTES.obsidian;

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative flex flex-col justify-between overflow-hidden p-5 ${className}`}
      style={{
        background: `radial-gradient(circle at 75% 22%, ${palette.sheen}, transparent 58%), ${palette.bg}`,
      }}
    >
      {/* Bespoke woven zari textile SVG motif */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`weave-${swatchPattern}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 14H28M14 0V28"
              stroke={palette.weave}
              strokeWidth="0.9"
            />
            <path
              d="M14 6L20 14L14 22L8 14Z"
              fill="none"
              stroke={palette.accent}
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#weave-${swatchPattern})`} />
        {/* Delicate horizontal zari selvedge borders */}
        <line
          x1="0"
          y1="82%"
          x2="100%"
          y2="82%"
          stroke={palette.accent}
          strokeWidth="0.8"
          strokeOpacity="0.55"
        />
        <line
          x1="0"
          y1="84%"
          x2="100%"
          y2="84%"
          stroke={palette.accent}
          strokeWidth="0.4"
          strokeOpacity="0.35"
        />
      </svg>

      <div className="relative z-10 text-xs tracking-wide text-[#F4F1EA]/70">
        Atelier Loom Swatch
      </div>
      <div className="relative z-10 mt-auto border-t border-[#F4F1EA]/12 pt-3">
        <p className="font-display text-xl leading-snug text-[#F4F1EA]">
          {fabricLabel || 'Handloom Textile'}
        </p>
        {yardageLabel ? (
          <p className="mt-0.5 text-xs tabular-nums text-[#9E988E]">
            {yardageLabel}
          </p>
        ) : null}
      </div>
    </div>
  );
}
