import { siteConfig } from '@/lib/config';

interface LogoProps {
  className?: string;
  showText?: boolean;
  /** Light text, for dark backgrounds */
  inverted?: boolean;
}

export function Logo({ className = '', showText = true, inverted = false }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-9 w-9 shrink-0 sm:h-10 sm:w-10"
      >
        {/* Sun */}
        <circle cx="20" cy="14" r="7" className="fill-soleil" />
        {/* Horizon line */}
        <rect
          x="4"
          y="20"
          width="32"
          height="1.5"
          rx="0.75"
          className={inverted ? 'fill-white/80' : 'fill-ocean dark:fill-white/80'}
        />
        {/* Wave 1 */}
        <path
          d="M4 26 C10 22, 14 30, 20 26 C26 22, 30 30, 36 26"
          className={inverted ? 'stroke-white' : 'stroke-ocean dark:stroke-white'}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Wave 2 */}
        <path
          d="M4 32 C10 28, 14 36, 20 32 C26 28, 30 36, 36 32"
          className="stroke-azur/60 dark:stroke-azur"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {showText && (
        <span
          className={`font-heading text-[17px] font-bold leading-tight tracking-tight sm:text-xl ${
            inverted ? 'text-blanc-casse' : 'text-marine dark:text-blanc-casse'
          }`}
        >
          {siteConfig.name}
        </span>
      )}
    </div>
  );
}
