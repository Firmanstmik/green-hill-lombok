import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useLanguage } from '@/contexts/LanguageContext';
import { wholeWords } from '@/lib/wholeWords';

/** A link that leads nowhere any more: Reece looks around, and the way back is one click. */
const NotFound = () => {
  const { t, language } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="gh-home">
      <Navbar />
      <div className="gh-home__sheet">
        <main className="gh-app-shell-main">
          <section className="gh-lost" aria-labelledby="gh-lost-title">
            <HomeHeading as="h1" id="gh-lost-title" text={t('common.notFound.title')} />
            <p>{wholeWords(t('common.notFound.message'))}</p>
            <div className="gh-home__actions">
              <PillButton to={`/${language}`}>{t('common.notFound.returnHome')}</PillButton>
              <Link className="gh-home__link" to={`/${language}/properties`}>{t('footer.exploreOpportunities')}</Link>
            </div>
            <ReeceScene name="look" />
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default NotFound;
