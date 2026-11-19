import { Shield, Award, Handshake } from 'lucide-react';
import { AnimatedSection } from '@/components/ui/AnimatedSection';
import { WaveSeparator } from '@/components/ui/WaveSeparator';

const reasons = [
  {
    icon: Shield,
    title: 'Expertise locale',
    description:
      'Une connaissance approfondie du marché immobilier de la côte de Tizi Ouzou, d\'Azeffoun à Tigzirt.',
  },
  {
    icon: Award,
    title: 'Biens sélectionnés',
    description:
      'Chaque bien est rigoureusement vérifié pour vous garantir qualité, conformité et transparence.',
  },
  {
    icon: Handshake,
    title: 'Accompagnement personnalisé',
    description:
      'Un interlocuteur dédié vous accompagne de la première visite jusqu\'à la signature.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="relative">
      <WaveSeparator className="text-sable/20 dark:text-white/30" />
      <div className="bg-sable/20 py-16 dark:bg-marine/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center">
            <h2 className="font-heading text-3xl font-bold text-marine dark:text-blanc-casse">
              Pourquoi nous choisir
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-marine/60 dark:text-blanc-casse/60">
              Une agence de confiance à votre service
            </p>
          </AnimatedSection>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {reasons.map((reason, idx) => (
              <AnimatedSection key={reason.title} delay={idx * 0.15}>
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white">
                    <reason.icon className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-heading text-xl font-semibold text-marine dark:text-blanc-casse">
                    {reason.title}
                  </h3>
                  <p className="mt-2 text-sm text-marine/60 dark:text-blanc-casse/60">
                    {reason.description}
                  </p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
