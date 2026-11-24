'use client';

import { useState, useCallback } from 'react';
import Image from 'next/image';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Upload, X, GripVertical, ImageIcon, Star } from 'lucide-react';
import { toast } from 'sonner';
import { MAX_IMAGES_PER_PROPERTY } from '@/lib/constants';
import { compressImage, uploadToCloudinary } from '@/lib/utils/image-compression';
import { savePropertyImage, deletePropertyImage, reorderPropertyImages, setCoverImage } from '@/lib/actions/images';

export interface UploadedImage {
  id: string;
  url: string;
  publicId: string;
  isCover: boolean;
  displayOrder: number;
}

interface ImageUploaderProps {
  propertyId?: string;
  initialImages?: UploadedImage[];
  onImagesChange?: (images: UploadedImage[]) => void;
  pendingUploads?: { url: string; publicId: string }[];
  onPendingChange?: (pending: { url: string; publicId: string }[]) => void;
}

interface UploadProgress {
  file: string;
  percent: number;
}

function SortableImage({
  image,
  onRemove,
  onSetCover,
}: {
  image: UploadedImage;
  onRemove: (id: string) => void;
  onSetCover: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group relative aspect-square overflow-hidden rounded-xl border border-sable/50 bg-white shadow-sm dark:border-marine/50 dark:bg-marine"
    >
      <Image
        src={image.url}
        alt=""
        fill
        sizes="150px"
        className="object-cover"
      />

      {/* Cover badge */}
      {image.isCover && (
        <span className="absolute left-1.5 top-1.5 rounded-full bg-or px-2 py-0.5 text-[10px] font-bold text-white">
          Couverture
        </span>
      )}

      {/* Controls overlay */}
      <div       className="absolute inset-0 flex items-start justify-end gap-1 bg-black/20 p-1.5 opacity-100 transition-opacity md:bg-black/0 md:opacity-0 md:group-hover:bg-black/20 md:group-hover:opacity-100">
        <button
          type="button"
          {...listeners}
          {...attributes}
          className="flex h-7 w-7 cursor-grab items-center justify-center rounded-md bg-white/90 text-marine/70 shadow-sm active:cursor-grabbing"
          aria-label="Réordonner"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        {!image.isCover && (
          <button
            type="button"
            onClick={() => onSetCover(image.id)}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-or shadow-sm hover:bg-or hover:text-white"
            aria-label="Définir comme couverture"
          >
            <Star className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => onRemove(image.id)}
          className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-red-500 shadow-sm hover:bg-red-500 hover:text-white"
          aria-label="Supprimer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ImageUploader({
  propertyId,
  initialImages = [],
  onImagesChange,
  pendingUploads,
  onPendingChange,
}: ImageUploaderProps) {
  const [images, setImages] = useState<UploadedImage[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<UploadProgress[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const updateImages = useCallback(
    (newImages: UploadedImage[]) => {
      setImages(newImages);
      onImagesChange?.(newImages);
    },
    [onImagesChange]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const selectedFiles = Array.from(files).filter((f) =>
        f.type.startsWith('image/')
      );
      if (selectedFiles.length === 0) return;

      const currentCount = propertyId ? images.length : pendingUploads?.length ?? 0;
      const remaining = MAX_IMAGES_PER_PROPERTY - currentCount;
      if (remaining <= 0) {
        toast.error(`Un bien ne peut pas contenir plus de ${MAX_IMAGES_PER_PROPERTY} photos.`);
        return;
      }
      const fileArray = selectedFiles.slice(0, remaining);
      if (fileArray.length < selectedFiles.length) {
        toast.error(`Seules ${MAX_IMAGES_PER_PROPERTY} photos par bien sont autorisées.`);
      }

      setUploading(true);
      const newProgress: UploadProgress[] = fileArray.map((f) => ({
        file: f.name,
        percent: 0,
      }));
      setProgress(newProgress);

      const results: { url: string; publicId: string }[] = [];
      let savedImages = [...images];

      for (let i = 0; i < fileArray.length; i++) {
        try {
          const compressed = await compressImage(fileArray[i]);
          const result = await uploadToCloudinary(compressed, (pct) => {
            setProgress((prev) =>
              prev.map((p, idx) => (idx === i ? { ...p, percent: pct } : p))
            );
          });
          results.push(result);

          if (propertyId) {
            const saveResult = await savePropertyImage({
              propertyId,
              imageUrl: result.url,
              publicId: result.publicId,
              displayOrder: savedImages.length,
            });
            if (saveResult.success && saveResult.data?.imageId) {
              const newImg: UploadedImage = {
                id: saveResult.data.imageId as string,
                url: result.url,
                publicId: result.publicId,
                isCover: savedImages.length === 0,
                displayOrder: savedImages.length,
              };
              savedImages = [...savedImages, newImg];
              updateImages(savedImages);
            } else {
              toast.error(saveResult.error ?? `Impossible d'enregistrer ${fileArray[i].name}.`);
            }
          }
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Erreur inconnue';
          toast.error(`${fileArray[i].name} : ${message}`);
        }
      }

      // For new properties (no propertyId yet), store as pending
      if (!propertyId && results.length > 0) {
        onPendingChange?.([...(pendingUploads ?? []), ...results]);
      }

      setProgress([]);
      setUploading(false);
      if (results.length > 0) {
        toast.success(
          `${results.length} image${results.length > 1 ? 's' : ''} uploadée${results.length > 1 ? 's' : ''}`
        );
      }
    },
    [propertyId, images, updateImages, pendingUploads, onPendingChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleRemove = async (imageId: string) => {
    if (propertyId) {
      const result = await deletePropertyImage(imageId);
      if (!result.success) {
        toast.error(result.error ?? 'Erreur');
        return;
      }
    }
    const updated = images.filter((img) => img.id !== imageId);
    // If we removed the cover, promote first remaining
    if (updated.length > 0 && !updated.some((img) => img.isCover)) {
      updated[0].isCover = true;
    }
    updateImages(updated);
    toast.success('Image supprimée');
  };

  const handleSetCover = async (imageId: string) => {
    if (propertyId) {
      const result = await setCoverImage(propertyId, imageId);
      if (!result.success) {
        toast.error(result.error ?? 'Erreur');
        return;
      }
    }
    const updated = images.map((img) => ({
      ...img,
      isCover: img.id === imageId,
    }));
    updateImages(updated);
    toast.success('Image de couverture mise à jour');
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = images.findIndex((img) => img.id === active.id);
    const newIndex = images.findIndex((img) => img.id === over.id);
    const reordered = arrayMove(images, oldIndex, newIndex).map((img, i) => ({
      ...img,
      displayOrder: i,
    }));

    updateImages(reordered);

    if (propertyId) {
      await reorderPropertyImages(
        propertyId,
        reordered.map((img) => img.id)
      );
    }
  };

  return (
    <div>
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors ${
          dragOver
            ? 'border-ocean bg-ocean/5 dark:border-azur dark:bg-azur/5'
            : 'border-sable/50 hover:border-ocean/50 dark:border-marine/50 dark:hover:border-azur/50'
        }`}
      >
        <Upload className="h-8 w-8 text-marine/30 dark:text-blanc-casse/30" />
        <p className="mt-2 text-sm text-marine/60 dark:text-blanc-casse/60">
          Glissez vos photos ici ou{' '}
          <label className="cursor-pointer font-medium text-ocean hover:underline dark:text-white">
            parcourir
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && handleFiles(e.target.files)}
              disabled={uploading}
            />
          </label>
        </p>
        <p className="mt-1 text-xs text-marine/40 dark:text-blanc-casse/40">
          Les images sont compressées automatiquement (max 1600px, WebP)
        </p>
      </div>

      {/* Upload progress */}
      {progress.length > 0 && (
        <div className="mt-4 space-y-2">
          {progress.map((p, i) => (
            <div key={i} className="flex items-center gap-3">
              <ImageIcon className="h-4 w-4 shrink-0 text-marine/40 dark:text-blanc-casse/40" />
              <div className="flex-1">
                <p className="truncate text-xs text-marine/60 dark:text-blanc-casse/60">
                  {p.file}
                </p>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sable/30 dark:bg-marine/30">
                  <div
                    className="h-full rounded-full bg-ocean transition-all dark:bg-azur"
                    style={{ width: `${p.percent}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-marine/40 dark:text-blanc-casse/40">
                {p.percent}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Sortable image grid */}
      {images.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={images.map((i) => i.id)} strategy={rectSortingStrategy}>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
              {images.map((img) => (
                <SortableImage
                  key={img.id}
                  image={img}
                  onRemove={handleRemove}
                  onSetCover={handleSetCover}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Pending uploads for new properties */}
      {!propertyId && pendingUploads && pendingUploads.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
          {pendingUploads.map((img, i) => (
            <div
              key={i}
              className="group relative aspect-square overflow-hidden rounded-xl border border-sable/50 bg-white dark:border-marine/50 dark:bg-marine"
            >
              <Image src={img.url} alt="" fill sizes="150px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-or px-2 py-0.5 text-[10px] font-bold text-white">
                  Couverture
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  onPendingChange?.(pendingUploads.filter((_, idx) => idx !== i));
                }}
                className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-red-500 opacity-100 shadow-sm transition-opacity hover:bg-red-500 hover:text-white md:opacity-0 md:group-hover:opacity-100"
                aria-label="Retirer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
