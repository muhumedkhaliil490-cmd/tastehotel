import React, { useState } from 'react';
import { OFFICIAL_LOGO_SVG } from '../data/tasteHavenData';

interface TasteHavenLogoProps {
  className?: string;
  alt?: string;
}

export const TasteHavenLogo: React.FC<TasteHavenLogoProps> = ({
  className = 'h-10 w-auto object-contain',
  alt = 'Taste Haven Official Logo',
}) => {
  const [useFallback, setUseFallback] = useState(false);

  return (
    <img
      src={
        useFallback
          ? OFFICIAL_LOGO_SVG
          : '/assets/aistudio/WhatsApp_Image_2026-12-17_at_4.35.22_PM_3b770baa.jpeg'
      }
      alt={alt}
      className={className}
      onError={() => {
        if (!useFallback) setUseFallback(true);
      }}
    />
  );
};
