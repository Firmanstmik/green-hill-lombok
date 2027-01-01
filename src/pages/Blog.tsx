import { Photo } from '@/components/media/Photo';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconArrow } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { NoteEntry, NoteMeta, NotesClosing } from '@/components/notes/NoteParts';
import { NotesVine } from '@/components/notes/NotesVine';
import { arrangeNotes } from '@/components/notes/noteFormat';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentState } from '@/content/ContentContext';
import { contentImage, useContentImage, useNotesArticles } from '@/content/hooks';
import { NOTES_PERSPECTIVES, getFeaturedNote, getNoteContent, getPublishedNotes } from '@/data/notesData';
import { SitePager } from '@/components/paging/SitePager';
import { usePages } from '@/lib/usePages';
import { applyPageSeo } from '@/lib/seo';
import { wholeWords } from '@/lib/wholeWords';
import heroPhoto from '@/assets/greenhill/notes/notes-hero.webp';
import openingPhoto from '@/assets/greenhill/notes/note-hills.webp';
import landPhoto from '@/assets/greenhill/notes/note-plain.webp';
import lombokPhoto from '@/assets/greenhill/notes/note-evening.webp';
import buyingPhoto from '@/assets/greenhill/notes/note-beach.webp';
import fieldsPhoto from '@/assets/greenhill/notes/note-fields.webp';

/** Notes on one page, after the lead: full lines of three. */
const PAGE = 9;

/** What the notes will cover: these stand along the vine until there are notes to put there. */
const THEMES = [
  ['land', landPhoto],
  ['lombok', lombokPhoto],
  ['buying', buyingPhoto],
  ['perspective', fieldsPhoto],
] as const;

/**
 * Green Hill Notes: one lead note, then the rest along a vine that grows while
 * someone reads. Every note is written in the admin; with none published the
 * same page opens the journal instead.
 */
const Notes = () => {
  const { t, language } = useLanguage();
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);

  const articles = useNotesArticles();
  const content = useContentState();
  const themes = THEMES.map(([key, photo]) => ({ key, photo: contentImage(content, `notes.theme.${key}`, photo) }));
  const lead = getFeaturedNote(articles);
  const list = useRef<HTMLElement>(null);
  const pages = usePages(getPublishedNotes(articles).filter((note) => note.id !== lead?.id), { size: PAGE });
  const opening = pages.page === 1;
  // The vine opens the journal; the older pages are an even set of cards.
  const { trail, cards } = opening ? arrangeNotes(pages.items) : { trail: [], cards: pages.items };
  const leadText = lead ? getNoteContent(lead, language) : null;

  const hero = useContentImage('notes.hero.background', heroPhoto);
  const journal = useContentImage('notes.journal.photo', openingPhoto);
  const seoImage = useContentImage('notes.seo.image', hero.src);

  useEffect(
    () =>
      applyPageSeo({
        title: t('notes.page.seoTitle'),
        description: t('notes.page.seoDescription'),
        canonicalPath: `/${language}/intelligence`,
        lang: language,
        image: new URL(seoImage.src, window.location.origin).href,
        ogType: 'website',
      }),
    [language, t, seoImage.src],
  );

  return (
    <div className="gh-home gh-nt">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-nt-hero" aria-labelledby="gh-nt-title">
            <div className="gh-nt-hero__photo">
              <Photo src={hero.src} alt="" style={{ objectPosition: hero.focus }} width={2200} height={1350} fetchPriority="high" />
            </div>
            <div className="gh-nt-hero__words">
              <HomeHeading as="h1" id="gh-nt-title" text={t('notes.page.headline')} />
              <p>{wholeWords(t('notes.page.lead'))}</p>
            </div>
          </section>

          {!opening ? null : lead && leadText ? (
            <article className="gh-nt-lead" aria-labelledby="gh-nt-lead-title">
              <div className="gh-view gh-nt-lead__photo">{lead.heroImage ? <Photo src={lead.heroImage} alt={lead.heroAlt} decoding="async" /> : null}</div>
              <div className="gh-nt-lead__words">
                <NoteMeta note={lead} />
                <h2 id="gh-nt-lead-title">
                  <Link to={`/${language}/intelligence/${lead.slug}`}>{wholeWords(leadText.title)}</Link>
                </h2>
                <p>{wholeWords(leadText.excerpt)}</p>
                <PillButton to={`/${language}/intelligence/${lead.slug}`}>{t('notes.page.readNote')}</PillButton>
              </div>
            </article>
          ) : (
            <section className="gh-nt-lead" aria-labelledby="gh-nt-lead-title">
              <div className="gh-view gh-nt-lead__photo">
                <Photo src={journal.src} alt={t('notes.page.journalImageAlt')} style={{ objectPosition: journal.focus }} decoding="async" />
              </div>
              <div className="gh-nt-lead__words">
                <h2 id="gh-nt-lead-title">{wholeWords(t('notes.page.featuredEmptyTitle'))}</h2>
                <p>{wholeWords(t('notes.page.featuredEmptyBody'))}</p>
                <PillButton to={`/${language}/properties`}>{t('notes.page.exploreCta')}</PillButton>
              </div>
            </section>
          )}

          <section ref={list} className="gh-home__section gh-nt-list" data-older={!opening || undefined} aria-labelledby="gh-nt-list-title">
            <div className="gh-nt-trail">
              {opening ? <NotesVine /> : null}
              <div className="gh-nt-head">
                <HomeHeading id="gh-nt-list-title" text={t(pages.total ? 'notes.page.latestTitle' : 'notes.page.themesTitle')} />
                <p>{wholeWords(t(pages.total ? 'notes.page.latestLead' : 'notes.page.emptyBody'))}</p>
              </div>
              {opening ? <ul>
                {trail.length
                  ? trail.map((note) => <NoteEntry key={note.id} note={note} as="row" />)
                  : themes.map(({ key, photo }) => (
                      <li key={key} className="gh-nt-row gh-nt-row--theme">
                        <div className="gh-view"><Photo src={photo.src} alt="" style={{ objectPosition: photo.focus }} loading="lazy" decoding="async" /></div>
                        <div className="gh-nt-words">
                          <h3>{t(`notes.page.themes.${key}.label`)}</h3>
                          <p>{wholeWords(t(`notes.page.themes.${key}.body`))}</p>
                        </div>
                      </li>
                    ))}
              </ul> : null}
            </div>
            {cards.length ? <ul className="gh-nt-cards">{cards.map((note) => <NoteEntry key={note.id} note={note} as="card" />)}</ul> : null}
            <SitePager pages={pages} top={list} />
          </section>

          <section className="gh-home__section" aria-labelledby="gh-nt-view-title">
            <div className="gh-home__panel gh-nt-view">
              <div className="gh-nt-view__words">
                <HomeHeading id="gh-nt-view-title" text={t('notes.page.perspectiveTitle')} />
                <p>{wholeWords(t('notes.page.perspectiveBody'))}</p>
              </div>
              <nav aria-labelledby="gh-nt-more-title">
                <h3 id="gh-nt-more-title">{t('notes.page.topicsTitle')}</h3>
                <ul className="gh-nt-more">
                  {NOTES_PERSPECTIVES.map(({ key, path }) => (
                    <li key={key}>
                      <Link to={`/${language}${path}`}>
                        <b>{t(`notes.page.topics.${key}.label`)}</b>
                        <span>{wholeWords(t(`notes.page.topics.${key}.body`))}</span>
                        <GhIconArrow size={22} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <ReeceScene name="write" />
            </div>
          </section>

          <NotesClosing title={t('notes.page.finalTitle')} lead={t('notes.page.finalLead')} />
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Notes;
