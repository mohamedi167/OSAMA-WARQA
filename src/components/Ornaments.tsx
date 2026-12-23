import type { CSSProperties } from 'react';

export function GoldDefs() {
  return (
    <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
      <defs>
        <linearGradient id="goldFoilGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9C7A1F" />
          <stop offset="32%" stopColor="#F2D985" />
          <stop offset="55%" stopColor="#D4AF37" />
          <stop offset="78%" stopColor="#FFF0BA" />
          <stop offset="100%" stopColor="#9C7A1F" />
        </linearGradient>
        <linearGradient id="goldPetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E7A2" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#D4AF37" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#8F6D18" stopOpacity="0.6" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface CornerFlourishProps {
  className?: string;
}

export function CornerFlourish({ className = '' }: CornerFlourishProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 112V44C8 24 24 8 44 8H112"
        stroke="url(#goldFoilGrad)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M16 96V48C16 30.3 30.3 16 48 16H96"
        stroke="url(#goldFoilGrad)"
        strokeWidth="0.7"
        strokeOpacity="0.65"
      />
      <path
        d="M8 58C18 58 26 52 29 42C32 32 42 24 54 24C58 24 62 21 63 17"
        stroke="url(#goldFoilGrad)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M27 27C23 21 17 19 13 21C13 26 17 31 27 27Z"
        fill="url(#goldFoilGrad)"
        fillOpacity="0.45"
      />
      <path
        d="M27 27C33 23 35 17 33 13C28 13 23 17 27 27Z"
        fill="url(#goldFoilGrad)"
        fillOpacity="0.45"
      />
      <circle cx="8" cy="8" r="2.6" fill="url(#goldFoilGrad)" />
      <circle cx="48" cy="24" r="1.8" fill="url(#goldFoilGrad)" fillOpacity="0.8" />
      <circle cx="24" cy="48" r="1.8" fill="url(#goldFoilGrad)" fillOpacity="0.8" />
    </svg>
  );
}

export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 w-full max-w-[260px] mx-auto ${className}`} aria-hidden="true">
      <div className="h-px flex-1 gold-hairline" />
      <svg viewBox="0 0 44 16" className="w-11 h-4 shrink-0" fill="none">
        <path
          d="M2 8C10 8 15 2 22 2C29 2 34 8 42 8C34 8 29 14 22 14C15 14 10 8 2 8Z"
          stroke="url(#goldFoilGrad)"
          strokeWidth="1"
        />
        <path
          d="M22 4.5L25.5 8L22 11.5L18.5 8L22 4.5Z"
          fill="url(#goldFoilGrad)"
        />
      </svg>
      <div className="h-px flex-1 gold-hairline" />
    </div>
  );
}

export function FingerprintSealSvg({ glowing = false }: { glowing?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-[58%] h-[58%] transition-all duration-700 ${
        glowing
          ? 'drop-shadow-[0_0_16px_rgba(255,244,185,0.95)] scale-110'
          : 'drop-shadow-[0_1px_1px_rgba(65,38,4,0.65)]'
      }`}
      fill="none"
      aria-hidden="true"
    >
      <g
        stroke={glowing ? '#FFF6CC' : '#5F4106'}
        strokeWidth={glowing ? '2.8' : '2.3'}
        strokeLinecap="round"
        strokeOpacity={glowing ? '1' : '0.88'}
      >
        {/* Outer whorls */}
        <path d="M22 46C22 27 34.5 14 50 14C65.5 14 78 27 78 46" />
        <path d="M18 52C18 68 23 80 31 86" />
        <path d="M82 52C82 65 78 75 72 82" />
        {/* Middle ridges */}
        <path d="M28 50C28 33 37.8 22 50 22C62.2 22 72 33 72 50C72 64 68 74 61 82" />
        <path d="M25 60C25 70 29 79 36 85" />
        {/* Inner ridges */}
        <path d="M35 50C35 37.5 41.7 30 50 30C58.3 30 65 37.5 65 50C65 62 61 72 53 81" />
        <path d="M32 60C32 69 36 77 43 84" />
        {/* Core spiral */}
        <path d="M42 50C42 42.5 45.6 38 50 38C54.4 38 58 42.5 58 50C58 60 54 68 47 76" />
        <path d="M41 62C42 68 40 73 37 77" />
        <path d="M49 48C49 56 46 65 40 73" />
      </g>
    </svg>
  );
}

const PETALS = [
  { right: '6%', size: 18, dur: '14s', delay: '0s', dx: '-34px', rot: '260deg' },
  { right: '18%', size: 13, dur: '17s', delay: '2.2s', dx: '26px', rot: '310deg' },
  { right: '32%', size: 16, dur: '15.5s', delay: '5s', dx: '-28px', rot: '220deg' },
  { right: '48%', size: 12, dur: '18s', delay: '1.1s', dx: '38px', rot: '340deg' },
  { right: '62%', size: 20, dur: '16s', delay: '3.6s', dx: '-42px', rot: '280deg' },
  { right: '76%', size: 14, dur: '13.5s', delay: '6.4s', dx: '22px', rot: '240deg' },
  { right: '88%', size: 16, dur: '16.5s', delay: '4.1s', dx: '-24px', rot: '300deg' },
  { right: '25%', size: 11, dur: '19s', delay: '8.2s', dx: '30px', rot: '360deg' },
  { right: '54%', size: 15, dur: '14.8s', delay: '7.4s', dx: '-20px', rot: '250deg' },
  { right: '82%', size: 12, dur: '17.2s', delay: '9.5s', dx: '-30px', rot: '290deg' },
];

export function GoldPetals({ count = 10, className = '' }: { count?: number; className?: string }) {
  return (
    <div
      className={`pointer-events-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {PETALS.slice(0, count).map((p, idx) => {
        const style = {
          right: p.right,
          width: `${p.size}px`,
          height: `${p.size}px`,
          '--drift-dur': p.dur,
          '--drift-delay': p.delay,
          '--drift-x': p.dx,
          '--drift-rot': p.rot,
        } as CSSProperties;
        return (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="absolute -top-8 animate-petal opacity-0"
            style={style}
          >
            <path
              d="M12 2C17 5 20 11 18 17C16.5 21 12 22 12 22C12 22 7.5 21 6 17C4 11 7 5 12 2Z"
              fill="url(#goldPetalGrad)"
            />
            <path
              d="M12 4.5C12.8 9 12.6 15 12 19.5"
              stroke="#FFF4CC"
              strokeWidth="0.6"
              strokeOpacity="0.45"
            />
          </svg>
        );
      })}
    </div>
  );
}
