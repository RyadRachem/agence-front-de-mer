interface StatusBadgeProps {
  status: 'disponible' | 'vendu' | 'loue';
  size?: 'sm' | 'md';
}

const statusConfig = {
  disponible: { label: 'Disponible', className: 'bg-green-500/90 text-white' },
  vendu: { label: 'Vendu', className: 'bg-red-500/90 text-white' },
  loue: { label: 'Loué', className: 'bg-amber-500/90 text-white' },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ${config.className} ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      }`}
    >
      {config.label}
    </span>
  );
}

export function TransactionBadge({
  type,
}: {
  type: 'vente' | 'location' | 'location_saisonniere';
}) {
  const labels: Record<string, string> = {
    vente: 'Vente',
    location: 'Location',
    location_saisonniere: 'Saisonnière',
  };
  return (
    <span className="inline-flex items-center rounded-full bg-ocean/90 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-azur/90">
      {labels[type] ?? type}
    </span>
  );
}
