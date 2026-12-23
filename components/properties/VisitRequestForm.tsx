'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { useState } from 'react';
import {
  visitRequestSchema,
  type VisitRequestFormData,
} from '@/lib/validations/visit-request';
import { submitVisitRequest } from '@/lib/actions/visit-requests';

interface VisitRequestFormProps {
  propertyId: string;
  propertyTitle: string;
}

export function VisitRequestForm({
  propertyId,
  propertyTitle,
}: VisitRequestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VisitRequestFormData>({
    resolver: zodResolver(visitRequestSchema),
    defaultValues: {
      propertyId,
      name: '',
      phone: '',
      message: '',
      website: '',
    },
  });

  const onSubmit = async (data: VisitRequestFormData) => {
    setIsSubmitting(true);
    try {
      const result = await submitVisitRequest(data);
      if (result.success) {
        toast.success('Demande envoyée !', {
          description:
            'Nous reviendrons vers vous dans les plus brefs délais.',
        });
        reset();
      } else {
        toast.error(result.error ?? 'Une erreur est survenue');
      }
    } catch {
      toast.error('Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="demande-visite" className="scroll-mt-24 rounded-3xl bg-white p-5 ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10 sm:p-6">
      <h3 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
        Demander une visite
      </h3>
      <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
        Pour « {propertyTitle} »
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
        {/* Honeypot — hidden from users */}
        <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
          <input type="text" tabIndex={-1} {...register('website')} />
        </div>

        <input type="hidden" {...register('propertyId')} />

        {/* Name */}
        <div>
          <label
            htmlFor="visit-name"
            className="mb-1 block text-sm font-medium text-marine dark:text-blanc-casse"
          >
            Nom complet *
          </label>
          <input
            id="visit-name"
            type="text"
            placeholder="Votre nom"
            autoComplete="name"
            className="h-11 w-full rounded-xl border border-sable bg-white px-4 text-sm text-marine placeholder:text-marine/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40 dark:focus:border-azur dark:focus:ring-azur/20"
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label
            htmlFor="visit-phone"
            className="mb-1 block text-sm font-medium text-marine dark:text-blanc-casse"
          >
            Téléphone *
          </label>
          <input
            id="visit-phone"
            type="tel"
            placeholder="05 XX XX XX XX"
            autoComplete="tel"
            inputMode="tel"
            className="h-11 w-full rounded-xl border border-sable bg-white px-4 text-sm text-marine placeholder:text-marine/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40 dark:focus:border-azur dark:focus:ring-azur/20"
            {...register('phone')}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
          )}
        </div>

        {/* Message */}
        <div>
          <label
            htmlFor="visit-message"
            className="mb-1 block text-sm font-medium text-marine dark:text-blanc-casse"
          >
            Message (optionnel)
          </label>
          <textarea
            id="visit-message"
            rows={3}
            placeholder="Précisions, disponibilités..."
            className="w-full resize-none rounded-xl border border-sable bg-white px-4 py-3 text-sm text-marine placeholder:text-marine/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-white/10 dark:bg-nuit/60 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40 dark:focus:border-azur dark:focus:ring-azur/20"
            {...register('message')}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-red-500">
              {errors.message.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ocean font-semibold text-white transition-colors hover:bg-azur disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Envoi en cours…' : 'Envoyer ma demande'}
        </button>
      </form>
    </div>
  );
}
