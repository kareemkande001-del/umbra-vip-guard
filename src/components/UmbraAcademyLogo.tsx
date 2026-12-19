import React, {useId} from 'react';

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
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const goldId = `academyGold-${uid}`;
  const navyId = `academyNavy-${uid}`;

  const emblemDim = size === 'sm' ? 'w-8 h-9 sm:w-9 sm:h-10' : size === 'lg' ? 'w-12 h-12 sm:w-16 sm:h-16' : 'w-10 h-10 sm:w-12 sm:h-12';
  const titleColor = variant === 'dark' ? 'text-white' : 'text-[#171C2B]';
  const subColor = variant === 'dark' ? 'text-[#C6A66B]' : 'text-[#9D7D43]';
  const textSize =
    size === 'sm' ? 'text-sm sm:text-base' : size === 'lg' ? 'text-base sm:text-xl' : 'text-sm sm:text-lg';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3.5 max-w-full min-w-0 ${className}`}>
      <svg
        viewBox="0 0 96 96"
        className={`${emblemDim} shrink-0`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="UMBRA VIP Training Academy Crest Logo"
      >
        <defs>
          <linearGradient id={goldId} x1="12" y1="8" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6CC96" />
            <stop offset="50%" stopColor="#C6A66B" />
            <stop offset="100%" stopColor="#94743B" />
          </linearGradient>
          <linearGradient id={navyId} x1="48" y1="8" x2="48" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#212B44" />
            <stop offset="100%" stopColor="#10131D" />
          </linearGradient>
        </defs>

        {/* Outer Laurel Wreath Arcs */}
        <path
          d="M22 70C13 60 10 44 15 29C17 24 20 20 23 17"
          stroke={`url(#${goldId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15 47C12 44 11 40 12 36M18 58C14 55 12 52 13 48M25 68C20 66 17 63 17 59M18 35C16 31 17 27 20 24"
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M74 70C83 60 86 44 81 29C79 24 76 20 73 17"
          stroke={`url(#${goldId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M81 47C84 44 85 40 84 36M78 58C82 55 84 52 83 48M71 68C76 66 79 63 79 59M78 35C80 31 79 27 76 24"
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Central Academy Shield */}
        <path
          d="M48 11L72 19V44C72 60.5 61.5 74 48 80C34.5 74 24 60.5 24 44V19L48 11Z"
          fill={`url(#${navyId})`}
          stroke={`url(#${goldId})`}
          strokeWidth="2.6"
        />

        {/* Inner Shield Line */}
        <path
          d="M48 16L67 22.5V44C67 57.5 58.6 68.7 48 74C37.4 68.7 29 57.5 29 44V22.5L48 16Z"
          stroke="#B8BEC9"
          strokeOpacity="0.32"
          strokeWidth="1.1"
        />

        {/* Academic Mortarboard / Winged Chevron */}
        <path
          d="M48 23L62 29.5L48 36L34 29.5L48 23Z"
          fill={`url(#${goldId})`}
        />
        <path
          d="M39 33.5V39.5C39 41.5 43 43.5 48 43.5C53 43.5 57 41.5 57 39.5V33.5"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M61 30.5V38.5"
          stroke={`url(#${goldId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Central Torch & Open Book Emblem */}
        <path
          d="M36 48C40 46.5 44 47 48 49.5C52 47 56 46.5 60 48V60C56 58.5 52 59 48 61.5C44 59 40 58.5 36 60V48Z"
          fill="#101116"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M48 49.5V61.5"
          stroke={`url(#${goldId})`}
          strokeWidth="1.6"
        />

        {/* Base Foundation Ribbon */}
        <path
          d="M34 83L48 87L62 83"
          stroke={`url(#${goldId})`}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-tight sm:leading-none min-w-0">
          <span className={`font-display font-bold tracking-tight ${textSize} ${titleColor}`}>
            UMBRA TRAINING ACADEMY
          </span>
          {showSubmark && (
            <span className={`mt-1 text-[10px] sm:text-[11px] font-mono tracking-[0.1em] sm:tracking-[0.14em] uppercase ${subColor}`}>
              Security &amp; Risk Training Institute
            </span>
          )}
        </div>
      )}
    </div>
  );
};
