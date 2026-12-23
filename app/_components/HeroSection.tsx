import { CdnImage as Image } from '@/components/ui/CdnImage';
import { siteConfig, siteImages } from '@/lib/config';
import { PropertySearchForm } from '@/components/properties/PropertySearchForm';
import { AnimatedText } from '@/components/ui/AnimatedText';

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-marine">
      {/* Background photo */}
      <Image
        src={siteImages.hero}
        alt="La baie au coucher du soleil, sur la côte kabyle"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[center_40%]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-marine/70 via-marine/50 to-marine/85" />

      <div className="mx-auto flex max-w-7xl flex-col items-center px-4 text-center pb-8 pt-10 sm:px-6 sm:pb-12 sm:pt-16 md:min-h-[70vh] md:justify-center md:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <AnimatedText
            as="h1"
            mode="chars"
            trigger="load"
            delay={0.05}
            className="mt-4 font-heading text-[2.4rem] font-bold leading-[1.05] text-dore-clair sm:text-5xl lg:text-6xl"
            text={siteConfig.slogan}
          />
          <AnimatedText
            as="p"
            mode="words"
            trigger="load"
            delay={0.35}
            stagger={0.02}
            className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg"
            text="Vente, location et location saisonnière de maisons, appartements et terrains sur le littoral kabyle."
          />
        </div>

        <div className="mx-auto mt-7 w-full max-w-3xl text-left animate-fade-up [animation-delay:250ms] sm:mt-10">
          <PropertySearchForm />
        </div>
      </div>
    </section>
  );
}
