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
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl md:text-3xl',
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`font-heading font-bold text-or ${sizeClasses[size]}`}>
        {formatPrice(price, pricePeriod)}
      </span>
      {priceNegotiable && (
        <span className="rounded-full border border-or/30 bg-or/10 px-2 py-0.5 text-xs font-medium text-or">
          Négociable
        </span>
      )}
    </div>
  );
}
