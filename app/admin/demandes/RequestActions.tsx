'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Check, MailOpen, Trash2 } from 'lucide-react';
import {
  markAsRead,
  markAsUnread,
  deleteVisitRequest,
} from '@/lib/actions/visit-requests';

interface RequestActionsProps {
  requestId: string;
  isRead: boolean;
}

export function RequestActions({ requestId, isRead }: RequestActionsProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleToggleRead = async () => {
    setLoading(true);
    const result = isRead
      ? await markAsUnread(requestId)
      : await markAsRead(requestId);
    if (result.success) {
      toast.success(isRead ? 'Marquée comme non lue' : 'Marquée comme lue');
      router.refresh();
    } else {
      toast.error(result.error ?? 'Erreur');
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Supprimer cette demande ?')) return;
    setLoading(true);
    const result = await deleteVisitRequest(requestId);
    if (result.success) {
      toast.success('Demande supprimée');
      router.refresh();
    } else {
      toast.error(result.error ?? 'Erreur');
    }
    setLoading(false);
  };

  return (
    <div className="flex shrink-0 gap-1">
      <button
        onClick={handleToggleRead}
        disabled={loading}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-marine/40 transition-colors hover:bg-sable/50 hover:text-ocean dark:text-blanc-casse/40 dark:hover:bg-marine/50 dark:hover:text-white disabled:opacity-50"
        aria-label={isRead ? 'Marquer comme non lue' : 'Marquer comme lue'}
        title={isRead ? 'Marquer comme non lue' : 'Marquer comme lue'}
      >
        {isRead ? (
          <MailOpen className="h-4 w-4" />
        ) : (
          <Check className="h-4 w-4" />
        )}
      </button>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-marine/30 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-blanc-casse/30 dark:hover:bg-red-900/20 dark:hover:text-red-400 disabled:opacity-50"
        aria-label="Supprimer"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
