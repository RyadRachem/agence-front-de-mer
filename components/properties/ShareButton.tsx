'use client';

import { Share2 } from 'lucide-react';
import { toast } from 'sonner';

interface ShareButtonProps {
  title: string;
  className?: string;
}

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareButton({ title, className = '' }: ShareButtonProps) {
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // Share sheet closed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Lien copié', { description: 'Vous pouvez le coller dans un message.' });
    } catch {
      toast.error("Impossible de copier le lien");
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-marine ring-1 ring-sable transition-colors hover:bg-sable/40 dark:text-blanc-casse dark:ring-white/15 dark:hover:bg-white/5 ${className}`}
    >
      <Share2 className="h-4 w-4" />
      Partager
    </button>
  );
}
