import {
  Waves,
  Umbrella,
  Car,
  ParkingCircle,
  ArrowUpDown,
  TreePine,
  Droplets,
  Sun,
  Snowflake,
  Flame,
  CookingPot,
  Sofa,
  Zap,
  Droplet,
  Wind,
  Container,
  ShieldCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const featureIcons: Record<string, LucideIcon> = {
  'Vue sur mer': Waves,
  'Accès direct plage': Umbrella,
  Garage: Car,
  Parking: ParkingCircle,
  Ascenseur: ArrowUpDown,
  Jardin: TreePine,
  Piscine: Droplets,
  'Terrasse/Balcon': Sun,
  Climatisation: Snowflake,
  'Chauffage central': Flame,
  'Cuisine équipée': CookingPot,
  Meublé: Sofa,
  Électricité: Zap,
  'Eau courante': Droplet,
  'Gaz de ville': Wind,
  'Bâche à eau': Container,
  'Sécurité / Gardiennage': ShieldCheck,
};

interface PropertyFeaturesProps {
  features: string[] | null;
  compact?: boolean;
}

export function PropertyFeatures({
  features,
  compact = false,
}: PropertyFeaturesProps) {
  if (!features || features.length === 0) return null;

  return (
    <div className={`flex flex-wrap ${compact ? 'gap-1.5' : 'gap-2'}`}>
      {features.map((feature) => {
        const Icon = featureIcons[feature];
        return (
          <span
            key={feature}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-sable/50 bg-sable/20 text-marine/80 dark:border-marine/50 dark:bg-marine/30 dark:text-blanc-casse/80 ${
              compact ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'
            }`}
          >
            {Icon && <Icon className={compact ? 'h-3 w-3' : 'h-4 w-4'} />}
            {feature}
          </span>
        );
      })}
    </div>
  );
}
