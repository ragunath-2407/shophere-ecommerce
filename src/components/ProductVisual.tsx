import React, { useState } from 'react';
import {
  Armchair,
  BookOpen,
  Coffee,
  Droplets,
  Dumbbell,
  Gamepad2,
  Headphones,
  Keyboard,
  Laptop,
  Package,
  Shirt,
  Smartphone,
  Speaker,
  Utensils,
  Watch,
  Wind,
} from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  categorySlug?: string;
  className?: string;
  compact?: boolean;
}

const SVG_STUDIO_MAP: Record<
  string,
  {
    bg: string;
    accent: string;
    label: string;
    render: () => React.ReactNode;
  }
> = {
  keyboard: {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'CNC 75% Mechanical',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <rect x="20" y="38" width="200" height="84" rx="10" fill="#101C35" />
        <rect x="26" y="44" width="188" height="72" rx="6" fill="#1E293B" />
        {[0, 1, 2, 3].map((row) =>
          Array.from({ length: 10 }).map((_, col) => (
            <rect
              key={`${row}-${col}`}
              x={34 + col * 17.4}
              y={51 + row * 15}
              width={row === 3 && col === 4 ? 32 : 14}
              height="11"
              rx="2.5"
              fill={
                row === 0 && col === 0
                  ? '#F59E0B'
                  : row === 3 && col === 9
                    ? '#2563EB'
                    : '#F8FAFC'
              }
            />
          )),
        )}
      </svg>
    ),
  },
  jacket: {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#101C35',
    label: 'Merino Wool Blend',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <path
          d="M65 30 L85 24 Q100 34 115 24 L135 30 L165 62 L148 80 L138 68 L138 152 L62 152 L62 68 L52 80 L35 62 Z"
          fill="#101C35"
        />
        <line x1="100" y1="34" x2="100" y2="152" stroke="#42C8FF" strokeWidth="2" />
        <rect x="70" y="68" width="20" height="22" rx="2" fill="#1E293B" stroke="#475569" />
        <rect x="110" y="68" width="20" height="22" rx="2" fill="#1E293B" stroke="#475569" />
      </svg>
    ),
  },
  dress: {
    bg: 'from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'Mulberry Silk Midi',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <path
          d="M78 24 L86 58 L114 58 L122 24 L112 24 L106 46 L94 46 L88 24 Z"
          fill="#2563EB"
        />
        <path d="M84 58 L116 58 L142 154 L58 154 Z" fill="#101C35" />
        <rect x="83" y="56" width="34" height="7" rx="2" fill="#F59E0B" />
      </svg>
    ),
  },
  'kids-jacket': {
    bg: 'from-sky-50 to-slate-100 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: 'Organic Cotton',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <path
          d="M68 34 L132 34 L160 66 L144 82 L134 70 L134 146 L66 146 L66 70 L56 82 L40 66 Z"
          fill="#2563EB"
        />
        <line x1="66" y1="92" x2="134" y2="92" stroke="#42C8FF" strokeWidth="3" />
        <line x1="66" y1="118" x2="134" y2="118" stroke="#42C8FF" strokeWidth="3" />
        <rect x="88" y="26" width="24" height="12" rx="4" fill="#101C35" />
      </svg>
    ),
  },
  purifier: {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: 'HEPA-13 Filtration',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="64" y="24" width="72" height="132" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <rect x="74" y="84" width="52" height="58" rx="8" fill="#101C35" />
        <circle cx="100" cy="52" r="14" fill="#101C35" />
        <circle cx="100" cy="52" r="9" fill="#42C8FF" />
      </svg>
    ),
  },
  chair: {
    bg: 'from-stone-100 to-amber-50/40 dark:from-slate-800 dark:to-slate-900',
    accent: '#F59E0B',
    label: 'White Oak + Boucle',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="58" y="34" width="84" height="54" rx="14" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2" />
        <rect x="52" y="84" width="96" height="24" rx="10" fill="#CBD5E1" />
        <path d="M62 108 L54 152 M138 108 L146 152 M72 108 L78 144 M128 108 L122 144" stroke="#B45309" strokeWidth="7" strokeLinecap="round" />
      </svg>
    ),
  },
  serum: {
    bg: 'from-amber-50/70 to-stone-100 dark:from-slate-800 dark:to-slate-900',
    accent: '#F59E0B',
    label: '15% Vitamin C',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="92" y="20" width="16" height="24" rx="8" fill="#101C35" />
        <rect x="82" y="42" width="36" height="16" rx="3" fill="#334155" />
        <rect x="70" y="58" width="60" height="94" rx="12" fill="#B45309" />
        <rect x="76" y="78" width="48" height="54" rx="4" fill="#FFFFFF" />
        <line x1="84" y1="96" x2="116" y2="96" stroke="#101C35" strokeWidth="3" />
        <line x1="84" y1="108" x2="108" y2="108" stroke="#F59E0B" strokeWidth="3" />
      </svg>
    ),
  },
  dumbbell: {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: '2.5–24kg Select',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <rect x="72" y="72" width="76" height="16" rx="4" fill="#94A3B8" />
        <rect x="34" y="38" width="16" height="84" rx="4" fill="#101C35" />
        <rect x="52" y="46" width="18" height="68" rx="4" fill="#1E293B" />
        <rect x="150" y="46" width="18" height="68" rx="4" fill="#1E293B" />
        <rect x="170" y="38" width="16" height="84" rx="4" fill="#101C35" />
        <rect x="44" y="58" width="6" height="44" rx="2" fill="#F59E0B" />
        <rect x="170" y="58" width="6" height="44" rx="2" fill="#F59E0B" />
      </svg>
    ),
  },
  book: {
    bg: 'from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'Hardcover Edition',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="54" y="24" width="92" height="132" rx="6" fill="#101C35" />
        <rect x="54" y="24" width="14" height="132" rx="3" fill="#2563EB" />
        <rect x="82" y="46" width="48" height="8" rx="2" fill="#FFFFFF" />
        <rect x="82" y="62" width="36" height="5" rx="2" fill="#42C8FF" />
        <circle cx="110" cy="112" r="18" stroke="#F59E0B" strokeWidth="3" fill="none" />
      </svg>
    ),
  },
  gamepad: {
    bg: 'from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'Hall-Effect 1000Hz',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <path
          d="M52 54 Q110 40 168 54 L184 114 Q176 130 156 122 L134 102 L86 102 L64 122 Q44 130 36 114 Z"
          fill="#101C35"
        />
        <circle cx="74" cy="76" r="10" fill="#2563EB" />
        <circle cx="146" cy="76" r="5" fill="#42C8FF" />
        <circle cx="158" cy="66" r="5" fill="#F59E0B" />
        <circle cx="134" cy="66" r="5" fill="#FFFFFF" />
        <circle cx="146" cy="56" r="5" fill="#2563EB" />
      </svg>
    ),
  },
  espresso: {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#101C35',
    label: 'PID Dual-Boiler',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="52" y="28" width="96" height="124" rx="10" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
        <rect x="64" y="42" width="72" height="32" rx="4" fill="#101C35" />
        <circle cx="100" cy="58" r="10" fill="#FFFFFF" />
        <rect x="84" y="80" width="32" height="14" rx="3" fill="#1E293B" />
        <rect x="116" y="84" width="34" height="6" rx="3" fill="#101C35" />
        <rect x="86" y="114" width="28" height="24" rx="4" fill="#FFFFFF" />
        <rect x="56" y="142" width="88" height="10" rx="3" fill="#334155" />
      </svg>
    ),
  },
  blocks: {
    bg: 'from-amber-50/60 to-sky-50/50 dark:from-slate-800 dark:to-slate-900',
    accent: '#F59E0B',
    label: '120-Piece Beechwood',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="44" y="102" width="52" height="44" rx="4" fill="#2563EB" />
        <rect x="104" y="102" width="52" height="44" rx="4" fill="#F59E0B" />
        <rect x="74" y="58" width="52" height="44" rx="4" fill="#101C35" />
        <polygon points="100,26 128,58 72,58" fill="#42C8FF" />
      </svg>
    ),
  },
  speaker: {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'IP67 Portable Hi-Fi',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="68" y="24" width="64" height="132" rx="28" fill="#101C35" />
        <circle cx="100" cy="64" r="18" fill="#1E293B" stroke="#42C8FF" strokeWidth="2.5" />
        <circle cx="100" cy="116" r="22" fill="#1E293B" stroke="#2563EB" strokeWidth="2.5" />
      </svg>
    ),
  },
  dock: {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: 'Thunderbolt 4 · 12-in-1',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <rect x="30" y="60" width="160" height="40" rx="8" fill="#334155" />
        <rect x="42" y="74" width="18" height="10" rx="2" fill="#0F172A" />
        <rect x="68" y="74" width="18" height="10" rx="2" fill="#0F172A" />
        <rect x="94" y="76" width="14" height="6" rx="3" fill="#42C8FF" />
        <rect x="116" y="76" width="14" height="6" rx="3" fill="#42C8FF" />
        <rect x="142" y="73" width="24" height="12" rx="2" fill="#0F172A" />
      </svg>
    ),
  },
  knife: {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#101C35',
    label: '67-Layer VG-10',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <path d="M36 92 Q104 96 156 64 L156 90 Q100 108 36 92 Z" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
        <rect x="156" y="66" width="52" height="16" rx="4" fill="#451A03" />
        <rect x="154" y="66" width="8" height="16" fill="#F59E0B" />
      </svg>
    ),
  },
  'headphones-detail': {
    bg: 'from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: '45mm Beryllium Driver',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <circle cx="100" cy="90" r="56" fill="#101C35" />
        <circle cx="100" cy="90" r="42" fill="#1E293B" stroke="#42C8FF" strokeWidth="2.5" />
        <circle cx="100" cy="90" r="18" fill="#2563EB" />
      </svg>
    ),
  },
  'headphones-case': {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#101C35',
    label: 'Hardshell Travel Case',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="44" y="34" width="112" height="112" rx="36" fill="#101C35" />
        <rect x="52" y="42" width="96" height="96" rx="30" fill="none" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="94" y="28" width="12" height="12" rx="3" fill="#F59E0B" />
      </svg>
    ),
  },
  'smartphone-camera': {
    bg: 'from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'Triple 50MP Optical Array',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="46" y="32" width="108" height="116" rx="22" fill="#101C35" stroke="#475569" strokeWidth="2" />
        <circle cx="80" cy="66" r="18" fill="#1E293B" stroke="#42C8FF" strokeWidth="2.5" />
        <circle cx="80" cy="114" r="18" fill="#1E293B" stroke="#2563EB" strokeWidth="2.5" />
        <circle cx="122" cy="90" r="16" fill="#1E293B" stroke="#F59E0B" strokeWidth="2.5" />
      </svg>
    ),
  },
  'smartphone-charger': {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: '65W GaN + MagCharge',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <circle cx="100" cy="90" r="48" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <circle cx="100" cy="90" r="24" fill="none" stroke="#2563EB" strokeWidth="5" />
        <path d="M104 72 L92 92 H102 L96 108 L110 88 H100 Z" fill="#F59E0B" />
      </svg>
    ),
  },
  'laptop-ports': {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: 'Dual Thunderbolt 4 + HDMI',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <rect x="24" y="64" width="172" height="32" rx="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <rect x="44" y="75" width="22" height="10" rx="5" fill="#42C8FF" />
        <rect x="76" y="75" width="22" height="10" rx="5" fill="#42C8FF" />
        <rect x="112" y="73" width="32" height="14" rx="2" fill="#0F172A" stroke="#94A3B8" strokeWidth="1.5" />
        <circle cx="164" cy="80" r="6" fill="#F59E0B" />
      </svg>
    ),
  },
  'laptop-keyboard': {
    bg: 'from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'Scissor-Switch Backlit Deck',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <rect x="24" y="34" width="172" height="92" rx="8" fill="#101C35" />
        {[0, 1, 2].map((row) =>
          Array.from({ length: 8 }).map((_, col) => (
            <rect
              key={`${row}-${col}`}
              x={36 + col * 19}
              y={46 + row * 16}
              width="15"
              height="11"
              rx="2"
              fill="#1E293B"
              stroke="#42C8FF"
              strokeWidth="0.8"
            />
          )),
        )}
        <rect x="74" y="96" width="72" height="22" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
      </svg>
    ),
  },
  'watch-dial': {
    bg: 'from-slate-100 to-blue-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#F59E0B',
    label: 'Sunray Dial & Chronograph',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <circle cx="100" cy="90" r="54" fill="#101C35" stroke="#94A3B8" strokeWidth="6" />
        <circle cx="100" cy="90" r="44" fill="#172554" />
        <line x1="100" y1="90" x2="100" y2="56" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <line x1="100" y1="90" x2="124" y2="104" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="100" cy="90" r="4" fill="#42C8FF" />
      </svg>
    ),
  },
  'watch-box': {
    bg: 'from-stone-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#101C35',
    label: 'Walnut Collector Box',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="44" y="46" width="112" height="88" rx="8" fill="#451A03" stroke="#78350F" strokeWidth="3" />
        <rect x="58" y="60" width="84" height="60" rx="4" fill="#101C35" />
        <rect x="86" y="70" width="28" height="40" rx="6" fill="#CBD5E1" />
        <rect x="92" y="130" width="16" height="6" rx="2" fill="#F59E0B" />
      </svg>
    ),
  },
  'sneaker-sole': {
    bg: 'from-sky-50 to-slate-100 dark:from-slate-800 dark:to-slate-900',
    accent: '#2563EB',
    label: 'NitroFoam Outsole Tread',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <path d="M36 92 Q90 62 184 78 Q192 98 168 106 Q92 114 36 92 Z" fill="#101C35" stroke="#42C8FF" strokeWidth="2.5" />
        <line x1="64" y1="84" x2="72" y2="104" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        <line x1="96" y1="78" x2="104" y2="104" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
        <line x1="128" y1="78" x2="136" y2="104" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  'sneaker-profile': {
    bg: 'from-slate-100 to-sky-50 dark:from-slate-800 dark:to-slate-900',
    accent: '#42C8FF',
    label: '8mm AeroKnit Profile',
    render: () => (
      <svg viewBox="0 0 220 160" className="w-4/5 h-4/5 drop-shadow-md" aria-hidden="true">
        <path d="M44 98 L68 58 L98 68 L138 86 L180 96 L180 112 L40 112 Z" fill="#2563EB" />
        <path d="M38 110 H184 V122 H38 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <path d="M84 82 L126 94" stroke="#42C8FF" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    ),
  },
  'keyboard-switches': {
    bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900',
    accent: '#F59E0B',
    label: 'Hot-Swap Tactile Switches',
    render: () => (
      <svg viewBox="0 0 200 180" className="w-3/4 h-3/4 drop-shadow-md" aria-hidden="true">
        <rect x="64" y="68" width="72" height="58" rx="6" fill="#101C35" />
        <rect x="82" y="42" width="36" height="26" rx="4" fill="#F59E0B" />
        <rect x="94" y="32" width="12" height="12" rx="2" fill="#FFFFFF" />
        <rect x="80" y="126" width="6" height="16" fill="#F59E0B" />
        <rect x="114" y="126" width="6" height="16" fill="#F59E0B" />
      </svg>
    ),
  },
};

function getFallbackIcon(slug?: string) {
  switch (slug) {
    case 'electronics':
      return <Headphones className="w-10 h-10 text-[#2563EB]" />;
    case 'smartphones':
      return <Smartphone className="w-10 h-10 text-[#2563EB]" />;
    case 'laptops':
      return <Laptop className="w-10 h-10 text-[#2563EB]" />;
    case 'computers-accessories':
      return <Keyboard className="w-10 h-10 text-[#2563EB]" />;
    case 'mens-fashion':
    case 'womens-fashion':
    case 'kids-fashion':
      return <Shirt className="w-10 h-10 text-[#2563EB]" />;
    case 'watches':
      return <Watch className="w-10 h-10 text-[#2563EB]" />;
    case 'home-appliances':
      return <Wind className="w-10 h-10 text-[#2563EB]" />;
    case 'furniture':
      return <Armchair className="w-10 h-10 text-[#2563EB]" />;
    case 'beauty-personal-care':
      return <Droplets className="w-10 h-10 text-[#2563EB]" />;
    case 'sports-fitness':
      return <Dumbbell className="w-10 h-10 text-[#2563EB]" />;
    case 'books':
      return <BookOpen className="w-10 h-10 text-[#2563EB]" />;
    case 'gaming-accessories':
      return <Gamepad2 className="w-10 h-10 text-[#2563EB]" />;
    case 'kitchen-products':
      return <Utensils className="w-10 h-10 text-[#2563EB]" />;
    case 'electronics-speaker':
      return <Speaker className="w-10 h-10 text-[#2563EB]" />;
    default:
      return <Package className="w-10 h-10 text-[#2563EB]" />;
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  alt,
  categorySlug,
  className = '',
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl.startsWith('svg://')) {
    const key = imageUrl.replace('svg://', '');
    const studio = SVG_STUDIO_MAP[key];
    if (studio) {
      return (
        <div
          className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${studio.bg} select-none overflow-hidden ${className}`}
        >
          {studio.render()}
          {!compact && (
            <span className="mt-1 px-2 text-center text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
              {studio.label}
            </span>
          )}
        </div>
      );
    }
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 p-2 text-center ${className}`}
      >
        {getFallbackIcon(categorySlug)}
        {!compact && (
          <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
            {alt}
          </span>
        )}
      </div>
    );
  }

  if (imgError || !imageUrl) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 p-2 text-center ${className}`}
      >
        <Coffee className="hidden" />
        {getFallbackIcon(categorySlug)}
        {!compact && (
          <span className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
            {alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
