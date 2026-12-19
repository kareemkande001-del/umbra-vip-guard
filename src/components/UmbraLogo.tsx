import React from 'react';
import umbraLogoTransparent from '../assets/images/umbra_logo_transparent.png';

interface UmbraLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  showSubmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const UmbraLogo: React.FC<UmbraLogoProps> = ({
  variant = 'dark',
  showWordmark = true,
  showSubmark = false,
  size = 'md',
  className = '',
}) => {
  const logoDim =
    size === 'sm'
      ? 'w-8 h-10 sm:w-9 sm:h-11'
      : size === 'lg'
        ? 'w-14 h-18 sm:w-20 sm:h-24'
        : 'w-10 h-13 sm:w-11 sm:h-14';
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#171C2B]';
  const subColor = variant === 'dark' ? 'text-[#C6A66B]' : 'text-[#475569]';
  const textSize =
    size === 'sm'
      ? 'text-sm sm:text-base'
      : size === 'lg'
        ? 'text-lg sm:text-2xl'
        : 'text-base sm:text-lg';

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 shrink-0 min-w-0 ${className}`}>
      <img
        src={umbraLogoTransparent}
        alt="UMBRA VIP SECURITY SERVICES LIMITED Logo"
        className={`${logoDim} shrink-0 object-contain select-none ${
          variant === 'light' ? 'brightness-0' : ''
        }`}
      />

      {showWordmark && (
        <div className="flex flex-col leading-none whitespace-nowrap min-w-0">
          <span className={`font-display font-bold tracking-tight ${textSize} ${titleColor}`}>
            UMBRA VIP GUARD
          </span>
          {showSubmark && (
            <span className={`mt-1 text-[10px] sm:text-[11px] font-medium tracking-[0.14em] sm:tracking-[0.16em] uppercase ${subColor}`}>
              Security Services Limited
            </span>
          )}
        </div>
      )}
    </div>
  );
};
