import { CdnImage as Image } from '@/components/ui/CdnImage';
import { MapPinned, BadgeCheck, Handshake } from 'lucide-react';
import { siteImages } from '@/lib/config';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { AnimatedText } from '@/components/ui/AnimatedText';

const reasons = [
  {
    icon: MapPinned,
    title: 'Expertise locale',
    description:
      "Une connaissance approfondie du marché de la côte de Tizi Ouzou, d'Azeffoun à Tigzirt.",
  },
  {
    icon: BadgeCheck,
    title: 'Biens vérifiés',
    description:
      'Chaque bien est vérifié pour vous garantir qualité, conformité et transparence.',
  },
  {
    icon: Handshake,
    title: 'Accompagnement personnalisé',
    description:
      "Un interlocuteur dédié, de la première visite jusqu'à la signature.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="bg-sable/35 dark:bg-marine/30">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <AnimatedSection className="relative hidden aspect-[4/5] max-h-[560px] overflow-hidden rounded-3xl lg:block">
          <Image
            src={siteImages.about}
            alt="Falaises et phare au-dessus de la Méditerranée, côte kabyle"
            fill
            sizes="50vw"
            className="object-cover"
          />
        </AnimatedSection>

        <div>
          <AnimatedText as="h2" mode="words" trigger="view" className="font-heading text-[1.7rem] font-bold text-dore dark:text-dore-clair sm:text-3xl lg:text-4xl" text="Une agence de confiance, ancrée sur la côte" />

          <AnimatedSection>
            <ul className="mt-8 space-y-3 sm:space-y-4">
              {reasons.map((reason) => (
                <li
                  key={reason.title}
                  className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-sable/70 dark:bg-marine dark:ring-white/10 sm:p-5"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ocean text-white">
                    <reason.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-marine dark:text-blanc-casse">{reason.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-marine/65 dark:text-blanc-casse/65">
                      {reason.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}
