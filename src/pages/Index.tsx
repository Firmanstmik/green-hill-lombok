import { useRef } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { FounderSection } from '@/components/home/FounderSection';
import { SelectedOpportunities } from '@/components/home/SelectedOpportunities';
import { GreenHillPrivate } from '@/components/home/GreenHillPrivate';
import { TrustEducation } from '@/components/home/TrustEducation';
import { FinalCTA } from '@/components/home/FinalCTA';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { useCmsPageSeo } from '@/content/hooks';

const Index = () => {
  useCmsPageSeo({ titleKey: 'cms.home.seo.title', descriptionKey: 'cms.home.seo.description', imageSlot: 'home.seo.image', path: '' });
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);
  return (
    <div className="gh-home">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <HeroSection />
          <FounderSection />
          <SelectedOpportunities />
          <GreenHillPrivate />
          <TrustEducation />
          <FinalCTA />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Index;
