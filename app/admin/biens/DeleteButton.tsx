'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { deleteProperty } from '@/lib/actions/properties';

interface DeleteButtonProps {
  propertyId: string;
  propertyTitle: string;
}

export function DeleteButton({ propertyId, propertyTitle }: DeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setLoading(true);
    const result = await deleteProperty(propertyId);
    if (result.success) {
      toast.success('Bien supprimé');
      setOpen(false);
      router.refresh();
    } else {
      toast.error(result.error ?? 'Erreur lors de la suppression');
    }
    setLoading(false);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-marine/30 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-blanc-casse/30 dark:hover:bg-red-900/20 dark:hover:text-red-400"
        aria-label={`Supprimer ${propertyTitle}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => !loading && setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-marine"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                  <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
                    Supprimer ce bien ?
                  </h3>
                  <p className="mt-2 text-sm text-marine/60 dark:text-blanc-casse/60">
                    Êtes-vous sûr de vouloir supprimer{' '}
                    <strong className="text-marine dark:text-blanc-casse">
                      {propertyTitle}
                    </strong>{' '}
                    ? Cette action est irréversible. Toutes les photos seront
                    également supprimées de Cloudinary.
                  </p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  disabled={loading}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-marine/40 hover:bg-sable/50 dark:text-blanc-casse/40 dark:hover:bg-marine/50"
                  aria-label="Fermer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setOpen(false)}
                  disabled={loading}
                  className="flex-1 rounded-xl border border-sable/50 py-2.5 text-sm font-medium text-marine transition-colors hover:bg-sable/30 dark:border-marine/50 dark:text-blanc-casse dark:hover:bg-marine/50"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  {loading ? 'Suppression…' : 'Supprimer'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
