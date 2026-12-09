import React from 'react';

interface NovaBuddyIconProps {
  className?: string;
}

/**
 * Official Nova AI Logo badge.
 */
export const NovaBuddyIcon: React.FC<NovaBuddyIconProps> = ({ className = 'w-8 h-8' }) => (
  <img
    src="/nova-logo.jpg"
    alt="Nova AI"
    className={`${className} object-cover rounded-xl shadow-xs`}
  />
);
