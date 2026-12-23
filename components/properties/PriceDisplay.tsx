import { formatPrice } from '@/lib/format';

interface PriceDisplayProps {
  price: number;
  pricePeriod?: string | null;
  priceNegotiable?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function PriceDisplay({
  price,
  pricePeriod,
  priceNegotiable,
  size = 'md',
}: PriceDisplayProps) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl sm:text-4xl',
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className={`font-heading font-bold lining-nums leading-none text-marine dark:text-blanc-casse ${sizeClasses[size]}`}>
        {formatPrice(price, pricePeriod)}
      </span>
      {priceNegotiable && (
        <span className="rounded-full bg-soleil/15 px-2.5 py-1 text-xs font-semibold text-soleil-fonce dark:text-soleil">
          Prix négociable
        </span>
      )}
    </div>
  );
}
