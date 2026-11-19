'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Save, Loader2 } from 'lucide-react';
import {
  propertyFormSchema,
  type PropertyFormData,
} from '@/lib/validations/property';
import { createProperty, updateProperty } from '@/lib/actions/properties';
import { PROPERTY_TYPES, TRANSACTION_TYPES, ROOMS_OPTIONS, PROPERTY_FEATURES } from '@/lib/constants';
import { getTiziOuzouCommunes } from '@/lib/data/tizi-ouzou-communes';
import { ImageUploader, type UploadedImage } from './ImageUploader';

const communes = getTiziOuzouCommunes();

interface PropertyFormProps {
  mode: 'create' | 'edit';
  propertyId?: string;
  defaultValues?: Partial<PropertyFormData>;
  existingImages?: UploadedImage[];
}

export function PropertyForm({
  mode,
  propertyId,
  defaultValues,
  existingImages = [],
}: PropertyFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [pendingImages, setPendingImages] = useState<{ url: string; publicId: string }[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PropertyFormData>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: {
      title: '',
      description: '',
      type: undefined,
      transactionType: undefined,
      price: undefined as unknown as number,
      priceNegotiable: false,
      pricePeriod: null,
      wilaya: 'Tizi Ouzou',
      commune: '',
      address: '',
      surfaceSqm: undefined as unknown as number,
      rooms: null,
      bedrooms: null,
      bathrooms: null,
      features: [],
      status: 'disponible',
      isFeatured: false,
      ...defaultValues,
    },
  });

  const transactionType = watch('transactionType');
  const selectedFeatures = watch('features') ?? [];

  const toggleFeature = (feature: string) => {
    const current = selectedFeatures;
    const updated = current.includes(feature)
      ? current.filter((f) => f !== feature)
      : [...current, feature];
    setValue('features', updated);
  };

  const onSubmit = async (data: PropertyFormData) => {
    setSubmitting(true);
    try {
      let result;
      if (mode === 'create') {
        result = await createProperty(data, pendingImages);
      } else if (propertyId) {
        result = await updateProperty(propertyId, data);
      } else {
        toast.error('ID du bien manquant');
        return;
      }

      if (result?.success) {
        toast.success(mode === 'create' ? 'Bien créé !' : 'Bien mis à jour !');
        router.push('/admin/biens');
        router.refresh();
      } else {
        toast.error(result?.error ?? 'Une erreur est survenue');
      }
    } catch {
      toast.error('Une erreur est survenue');
    } finally {
      setSubmitting(false);
    }
  };

  const labelClass = 'mb-1 block text-sm font-medium text-marine dark:text-blanc-casse';
  const inputClass =
    'h-11 w-full rounded-lg border border-sable/50 bg-blanc-casse/50 px-4 text-sm text-marine placeholder:text-marine/40 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-marine/50 dark:bg-nuit/50 dark:text-blanc-casse dark:placeholder:text-blanc-casse/40 dark:focus:border-azur dark:focus:ring-azur/20';
  const selectClass = inputClass;
  const errorClass = 'mt-1 text-xs text-red-500';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="static transform-none space-y-8">
      {/* Basic info */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Informations générales
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Titre *</label>
            <input type="text" placeholder="Villa vue mer à Azeffoun" className={inputClass} {...register('title')} />
            {errors.title && <p className={errorClass}>{errors.title.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Type de bien *</label>
            <select className={selectClass} {...register('type')}>
              <option value="">Sélectionner…</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.type && <p className={errorClass}>{errors.type.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Transaction *</label>
            <select className={selectClass} {...register('transactionType')}>
              <option value="">Sélectionner…</option>
              {TRANSACTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.transactionType && <p className={errorClass}>{errors.transactionType.message}</p>}
          </div>

          <div>
            <label className={labelClass}>Prix (DZD) *</label>
            <input type="number" placeholder="18000000" className={inputClass} {...register('price', { valueAsNumber: true })} />
            {errors.price && <p className={errorClass}>{errors.price.message}</p>}
          </div>

          <div className="flex items-end gap-4">
            {transactionType === 'location_saisonniere' && (
              <div className="flex-1">
                <label className={labelClass}>Période</label>
                <select className={selectClass} {...register('pricePeriod')}>
                  <option value="nuit">/ nuit</option>
                  <option value="semaine">/ semaine</option>
                </select>
              </div>
            )}
            <label className="flex h-11 items-center gap-2 text-sm text-marine dark:text-blanc-casse">
              <input type="checkbox" className="h-4 w-4 rounded border-sable/50 text-ocean focus:ring-ocean" {...register('priceNegotiable')} />
              Négociable
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Description *</label>
            <textarea
              rows={5}
              placeholder="Description détaillée du bien…"
              className={`${inputClass} h-auto resize-none py-3`}
              {...register('description')}
            />
            {errors.description && <p className={errorClass}>{errors.description.message}</p>}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Localisation
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Commune *</label>
            <select className={selectClass} {...register('commune')}>
              <option value="">Sélectionner…</option>
              {communes.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.commune && <p className={errorClass}>{errors.commune.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Adresse / Lieu-dit</label>
            <input type="text" placeholder="Quartier, rue…" className={inputClass} {...register('address')} />
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Caractéristiques
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className={labelClass}>Surface (m²) *</label>
            <input type="number" placeholder="120" className={inputClass} {...register('surfaceSqm', { valueAsNumber: true })} />
            {errors.surfaceSqm && <p className={errorClass}>{errors.surfaceSqm.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Pièces</label>
            <select className={selectClass} {...register('rooms')}>
              <option value="">—</option>
              {ROOMS_OPTIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Chambres</label>
            <input type="number" min={0} placeholder="3" className={inputClass} {...register('bedrooms', { setValueAs: (v) => (v === '' ? null : Number(v)) })} />
          </div>
          <div>
            <label className={labelClass}>Salles de bain</label>
            <input type="number" min={0} placeholder="2" className={inputClass} {...register('bathrooms', { setValueAs: (v) => (v === '' ? null : Number(v)) })} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Équipements
        </h2>
        <div className="flex flex-wrap gap-2">
          {PROPERTY_FEATURES.map((feature) => {
            const checked = selectedFeatures.includes(feature);
            return (
              <button
                key={feature}
                type="button"
                onClick={() => toggleFeature(feature)}
                className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  checked
                    ? 'border-ocean bg-ocean/10 font-medium text-ocean dark:border-azur dark:bg-azur/10 dark:text-white'
                    : 'border-sable/50 text-marine/60 hover:border-ocean/30 dark:border-marine/50 dark:text-blanc-casse/60'
                }`}
              >
                {feature}
              </button>
            );
          })}
        </div>
      </section>

      {/* Images */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Photos
        </h2>
        <ImageUploader
          propertyId={propertyId}
          initialImages={existingImages}
          pendingUploads={pendingImages}
          onPendingChange={setPendingImages}
        />
      </section>

      {/* Options */}
      <section className="rounded-xl border border-sable/50 bg-white p-6 shadow-sm dark:border-marine/50 dark:bg-marine">
        <h2 className="mb-4 font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
          Options
        </h2>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm text-marine dark:text-blanc-casse">
            <input type="checkbox" className="h-4 w-4 rounded border-sable/50 text-or focus:ring-or" {...register('isFeatured')} />
            Mettre en vedette
          </label>
          {mode === 'edit' && (
            <div>
              <label className={labelClass}>Statut</label>
              <select className={selectClass} {...register('status')}>
                <option value="disponible">Disponible</option>
                <option value="vendu">Vendu</option>
                <option value="loue">Loué</option>
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-sable/50 px-6 py-2.5 text-sm font-medium text-marine transition-colors hover:bg-sable/30 dark:border-marine/50 dark:text-blanc-casse dark:hover:bg-marine/50"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-ocean px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 disabled:opacity-50 dark:bg-azur dark:hover:bg-azur/90"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {mode === 'create' ? 'Créer le bien' : 'Enregistrer'}
        </button>
      </div>
    </form>
  );
}
