import React from 'react';

interface NovaBuddyIconProps {
  className?: string;
}

/**
 * Cute, warm Study Buddy mascot SVG for Nova (replacing generic robot icons).
 */
export const NovaBuddyIcon: React.FC<NovaBuddyIconProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="novaWarmBg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="55%" stopColor="#FDBA74" />
        <stop offset="100%" stopColor="#FB7185" />
      </linearGradient>
    </defs>
    {/* Cute little star/cat ears */}
    <path d="M16 24 L13 11 L25 18 Z" fill="#FDBA74" stroke="#FFFBEB" strokeWidth="2" strokeLinejoin="round" />
    <path d="M48 24 L51 11 L39 18 Z" fill="#FDBA74" stroke="#FFFBEB" strokeWidth="2" strokeLinejoin="round" />
    {/* Chubby warm face */}
    <circle cx="32" cy="34" r="21" fill="url(#novaWarmBg)" stroke="#FFFBEB" strokeWidth="2.5" />
    {/* Sparkle eyes */}
    <circle cx="24.5" cy="32" r="3" fill="#312E81" />
    <circle cx="39.5" cy="32" r="3" fill="#312E81" />
    <circle cx="25.5" cy="30.8" r="1.1" fill="#FFFFFF" />
    <circle cx="40.5" cy="30.8" r="1.1" fill="#FFFFFF" />
    {/* Rosy cheeks */}
    <ellipse cx="19" cy="37.5" rx="3.5" ry="2.1" fill="#FB7185" fillOpacity="0.6" />
    <ellipse cx="45" cy="37.5" rx="3.5" ry="2.1" fill="#FB7185" fillOpacity="0.6" />
    {/* Happy warm smile */}
    <path d="M26.5 38.5 Q32 43.5 37.5 38.5" stroke="#312E81" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    {/* Little forehead star */}
    <path d="M32 18 L33.4 21.1 L36.7 21.5 L34.2 23.7 L34.9 27 L32 25.3 L29.1 27 L29.8 23.7 L27.3 21.5 L30.6 21.1 Z" fill="#FFFBEB" />
  </svg>
);
