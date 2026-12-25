import React from 'react';
import academyLogoImg from '../assets/images/umbra_academy_logo.png';

interface UmbraAcademyLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  showSubmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const UmbraAcademyLogo: React.FC<UmbraAcademyLogoProps> = ({
  variant = 'dark',
  showWordmark = true,
  showSubmark = true,
  size = 'md',
  className = '',
}) => {
  const imgHeight =
    size === 'sm'
      ? 'h-9 sm:h-10'
      : size === 'lg'
        ? 'h-24 sm:h-28'
        : 'h-14 sm:h-16';
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#171C2B]';
  const subColor = variant === 'dark' ? 'text-[#C6A66B]' : 'text-[#9D7D43]';
  const textSize =
    size === 'sm'
      ? 'text-sm sm:text-base'
      : size === 'lg'
        ? 'text-base sm:text-xl'
        : 'text-sm sm:text-lg';
  const badgePadding =
    size === 'lg' ? 'px-2.5 py-2 rounded-lg' : 'px-1.5 py-0.5 rounded-md';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3.5 max-w-full min-w-0 ${className}`}>
      {variant === 'dark' ? (
        <div
          className={`shrink-0 bg-white ${badgePadding} border border-[#C6A66B]/65 shadow-sm flex items-center justify-center`}
        >
          <img
            src={academyLogoImg}
            alt="UMBRA Training Academy Official Crest"
            className={`${imgHeight} w-auto object-contain block select-none`}
          />
        </div>
      ) : (
        <img
          src={academyLogoImg}
          alt="UMBRA Training Academy Official Crest"
          className={`${imgHeight} w-auto object-contain shrink-0 block mix-blend-multiply select-none`}
        />
      )}

      {showWordmark && (
        <div className="flex flex-col leading-tight sm:leading-none min-w-0">
          <span className={`font-display font-bold tracking-tight ${textSize} ${titleColor}`}>
            UMBRA TRAINING ACADEMY
          </span>
          {showSubmark && (
            <span
              className={`mt-1 text-[10px] sm:text-[11px] font-mono tracking-[0.1em] sm:tracking-[0.14em] uppercase ${subColor}`}
            >
              Security &amp; Risk Training Institute
            </span>
          )}
        </div>
      )}
    </div>
  );
};
