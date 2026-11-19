import { siteConfig } from '@/lib/config';

interface LogoProps {
  className?: string;
  showText?: boolean;
}

export function Logo({ className = '', showText = true }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Sun */}
        <circle cx="20" cy="14" r="7" className="fill-or" />
        {/* Horizon line */}
        <rect x="4" y="20" width="32" height="1.5" rx="0.75" className="fill-ocean dark:fill-azur" />
        {/* Wave 1 */}
        <path
          d="M4 26 C10 22, 14 30, 20 26 C26 22, 30 30, 36 26"
          className="stroke-ocean dark:stroke-azur"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        {/* Wave 2 */}
        <path
          d="M4 32 C10 28, 14 36, 20 32 C26 28, 30 36, 36 32"
          className="stroke-azur/50 dark:stroke-ocean/50"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {showText && (
        <span className="font-heading text-xl font-bold tracking-tight text-marine dark:text-blanc-casse">
          {siteConfig.name}
        </span>
      )}
    </div>
  );
}
