import React from 'react';

interface BrandLogoProps {
  className?: string;
  invert?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '', invert = false }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="16" fill={invert ? '#2563EB' : '#101C35'} />
        <path
          d="M21 24C21 17.9249 25.9249 13 32 13C38.0751 13 43 17.9249 43 24"
          stroke="#42C8FF"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M15 24H49L46.4 47.6C46.18 49.53 44.54 51 42.6 51H21.4C19.46 51 17.82 49.53 17.6 47.6L15 24Z"
          fill={invert ? '#101C35' : '#2563EB'}
        />
        <path
          d="M25.5 34.5C25.5 31.8 28.1 30.2 31.7 30.2C34.5 30.2 36.8 31.2 37.9 32.8L35 34.8C34.2 33.8 33.1 33.2 31.6 33.2C29.9 33.2 29 33.9 29 34.6C29 35.6 30.2 36 32.8 36.5C36.2 37.2 38.6 38.4 38.6 41.3C38.6 44.3 35.9 46 31.9 46C28.3 46 25.7 44.6 24.4 42.5L27.4 40.5C28.3 42 29.8 42.9 32 42.9C33.8 42.9 34.9 42.2 34.9 41.3C34.9 40.3 33.7 39.8 31 39.3C27.5 38.6 25.5 37.3 25.5 34.5Z"
          fill="#FFFFFF"
        />
        <circle cx="44" cy="24" r="3.5" fill="#F59E0B" />
      </svg>
      <span
        className={`font-display text-xl font-bold tracking-tight ${
          invert ? 'text-white' : 'text-[#101C35] dark:text-white'
        }`}
      >
        SHOP<span className="text-[#2563EB] dark:text-[#42C8FF]">HERE</span>
      </span>
    </span>
  );
};
