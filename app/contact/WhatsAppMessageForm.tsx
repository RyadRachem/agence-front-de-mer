'use client';

import { useState } from 'react';
import { getWhatsAppMessageLink } from '@/lib/format';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';

const SUBJECTS = ['Acheter un bien', 'Louer un bien', 'Location saisonnière', 'Vendre ou louer mon bien', 'Autre question'];

const fieldClass =
  'w-full rounded-xl border border-sable bg-white px-4 text-sm text-marine placeholder:text-marine/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40';

interface WhatsAppMessageFormProps {
  whatsapp: string;
}

/**
 * Writes the visitor's message for them and opens WhatsApp with it.
 * Nothing is sent to the server.
 */
export function WhatsAppMessageForm({ whatsapp }: WhatsAppMessageFormProps) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Bonjour, je suis ${name.trim() || 'intéressé(e) par vos services'}.`,
      `Objet : ${subject}`,
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');

    window.open(getWhatsAppMessageLink(whatsapp, text), '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-marine dark:text-blanc-casse">Votre nom</span>
        <input
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ex. Amine B."
          className={`${fieldClass} h-11`}
        />
      </label>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-marine dark:text-blanc-casse">Votre projet</span>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={subject === s}
              onClick={() => setSubject(s)}
              className={`min-h-10 rounded-full px-3.5 text-sm font-medium transition-colors ${
                subject === s
                  ? 'bg-marine text-white dark:bg-white dark:text-marine'
                  : 'bg-sable/50 text-marine hover:bg-sable dark:bg-nuit/60 dark:text-blanc-casse'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-marine dark:text-blanc-casse">Message</span>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Budget, commune recherchée, dates…"
          className={`${fieldClass} resize-none py-3`}
        />
      </label>

      <button
        type="submit"
        className="press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-green-600 font-semibold text-white transition-colors hover:bg-green-700"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Envoyer sur WhatsApp
      </button>
      <p className="text-center text-xs text-marine/50 dark:text-blanc-casse/50">
        Votre message s’ouvre dans WhatsApp, prêt à être envoyé.
      </p>
    </form>
  );
}
