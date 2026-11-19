'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { updatePropertyStatus } from '@/lib/actions/properties';

interface StatusToggleProps {
  propertyId: string;
  currentStatus: string;
}

const statusOptions = [
  { value: 'disponible', label: 'Disponible', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'vendu', label: 'Vendu', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  { value: 'loue', label: 'Loué', className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
];

export function StatusToggle({ propertyId, currentStatus }: StatusToggleProps) {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const handleChange = async (newStatus: string) => {
    if (newStatus === status) return;
    setLoading(true);
    const result = await updatePropertyStatus(
      propertyId,
      newStatus as 'disponible' | 'vendu' | 'loue'
    );
    if (result.success) {
      setStatus(newStatus);
      toast.success('Statut mis à jour');
    } else {
      toast.error(result.error ?? 'Erreur');
    }
    setLoading(false);
  };

  const current = statusOptions.find((s) => s.value === status) ?? statusOptions[0];

  return (
    <select
      value={status}
      onChange={(e) => handleChange(e.target.value)}
      disabled={loading}
      className={`cursor-pointer rounded-full border-0 px-2.5 py-0.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-ocean/30 disabled:opacity-50 ${current.className}`}
      aria-label="Changer le statut"
    >
      {statusOptions.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
