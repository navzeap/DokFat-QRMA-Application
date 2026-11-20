import React, { useState } from 'react';
import logoImg from '../assets/images/dokfat_logo.png';
import { Activity, Leaf } from 'lucide-react';

interface DokfatLogoProps {
  variant?: 'full' | 'compact' | 'light' | 'sidebar' | 'icon-only';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const DokfatLogo: React.FC<DokfatLogoProps> = ({
  variant = 'full',
  className = '',
  size = 'md'
}) => {
  const [imgError, setImgError] = useState(false);

  const heightClasses = {
    sm: 'h-8',
    md: 'h-12',
    lg: 'h-16',
    xl: 'h-24',
  };

  if (imgError) {
    return (
      <div className={`inline-flex items-center gap-2 select-none ${className}`}>
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-900 text-white flex items-center justify-center shadow-md border border-emerald-400/30 shrink-0">
          <div className="relative flex items-center justify-center">
            <Leaf className="w-5 h-5 text-emerald-300" />
            <Activity className="w-3 h-3 text-white absolute -bottom-1 -right-1" />
          </div>
        </div>
        {variant !== 'icon-only' && (
          <div className="text-left">
            <span className="block font-black tracking-tight text-emerald-950 dark:text-emerald-100 text-sm leading-tight">
              DOKFAT
            </span>
            <span className="block text-[9px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider leading-none">
              Naturopathic Health
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <img
        src={logoImg}
        alt="DOKFAT Naturopathic Health Care Services Logo"
        onLoad={(e) => {
          if ((e.target as HTMLImageElement).naturalWidth === 0) {
            setImgError(true);
          }
        }}
        onError={() => setImgError(true)}
        className={`${heightClasses[size]} w-auto object-contain ${
          variant === 'sidebar'
            ? 'bg-white p-1.5 rounded-xl shadow-md ring-1 ring-emerald-400/30'
            : 'rounded-lg'
        }`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};


