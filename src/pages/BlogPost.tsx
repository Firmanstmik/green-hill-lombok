import { Photo } from '@/components/media/Photo';
import { useEffect, useMemo, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconArrow } from '@/components/brand/GhIcons';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { NoteEntry, NoteMeta, NotesClosing } from '@/components/notes/NoteParts';
import { NoteContents, NoteFacts } from '@/components/notes/NoteAside';
import { NotesVine } from '@/components/notes/NotesVine';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNotesArticles } from '@/content/hooks';
import { getNoteBySlug, getNoteContent, getRelatedNotes } from '@/data/notesData';
import { applyPageSeo } from '@/lib/seo';
import { wholeWords } from '@/lib/wholeWords';

/**
 * One note: its title as wide as the photograph below it, then the words with
 * their facts on one side and their contents on the other. The vine grows along
 * the text as it is read.
 */
const NotesArticle = () => {
  const { slug } = useParams<{ slug: string }>();
  const { t, language } = useLanguage();
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);
  const notesHref = `/${language}/intelligence`;

  const articles = useNotesArticles();
  const note = slug ? getNoteBySlug(slug, articles) : null;
  const content = note ? getNoteContent(note, language) : null;
  const parts = useMemo(
    () => (content?.sections ?? []).flatMap((part, index) => (part.heading ? [{ id: `note-${index + 1}`, title: part.heading }] : [])),
    [content],
  );
  const related = note ? getRelatedNotes(note, 3, articles) : [];

  useEffect(() => {
    if (!note || !content) {
      return applyPageSeo({
        title: `${t('notes.page.notFoundTitle')} | Green Hill Lombok`,
        description: t('notes.page.notFoundLead'),
        canonicalPath: `/${language}/intelligence/${slug ?? ''}`,
        lang: language,
        ogType: 'website',
      });
    }
    const image = note.ogImage || note.heroImage;
    const home = `${window.location.origin}/${language}`;
    const address = `${home}/intelligence/${note.slug}`;
    const green = { '@type': 'Organization', name: 'Green Hill Lombok', url: window.location.origin, logo: { '@type': 'ImageObject', url: `${window.location.origin}/favicon-512.png` } };
    return applyPageSeo({
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'BlogPosting',
            headline: content.title,
            description: content.seoDescription || content.excerpt,
            image: image ? [new URL(image, window.location.origin).href] : undefined,
            datePublished: note.date ?? undefined,
            author: !note.author || /^green hill/i.test(note.author) ? green : { '@type': 'Person', name: note.author },
            publisher: green,
            mainEntityOfPage: address,
            inLanguage: language,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Green Hill Lombok', item: home },
              { '@type': 'ListItem', position: 2, name: 'Green Hill Notes', item: `${home}/intelligence` },
              { '@type': 'ListItem', position: 3, name: content.title, item: address },
            ],
          },
        ],
      },
      title: content.seoTitle || `${content.title} | Green Hill`,
      description: content.seoDescription || content.excerpt,
      canonicalPath: `/${language}/intelligence/${note.slug}`,
      lang: language,
      image: image ? new URL(image, window.location.origin).href : undefined,
      ogType: 'article',
      robots: note.slug.startsWith('demo-') ? 'noindex, nofollow' : undefined,
    });
  }, [note, content, language, slug, t]);

  return (
    <div className="gh-home gh-nt">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          {note && content ? (
            <>
              <article className="gh-nt-note" key={note.id}>
                <header>
                  <Link className="gh-nt-back" to={notesHref}>
                    <span><GhIconArrow size={22} /></span>
                    {t('notes.page.backToNotes')}
                  </Link>
                  <div className="gh-nt-note__title">
                    <NoteMeta note={note} author />
                    <h1 className="gh-home__title">{wholeWords(content.title)}</h1>
                    <p className="gh-nt-note__dek">{wholeWords(content.dek || content.excerpt)}</p>
                  </div>
                </header>
                {note.heroImage ? (
                  <div className="gh-view gh-nt-note__photo">
                    <Photo src={note.heroImage} alt={note.heroAlt} fetchPriority="high" decoding="async" />
                  </div>
                ) : null}
                <div className="gh-nt-read">
                  <NoteFacts note={note} />
                  <NotesVine />
                  <div className="gh-nt-note__body">
                    {content.sections.map((part, index) => (
                      <section key={index} id={`note-${index + 1}`} tabIndex={-1}>
                        {part.pullQuote ? <blockquote>{wholeWords(part.pullQuote)}</blockquote> : null}
                        {part.heading ? <h2>{wholeWords(part.heading)}</h2> : null}
                        {part.content.split(/\n\s*\n/).filter((text) => text.trim()).map((text, i) => <p key={i}>{wholeWords(text.trim())}</p>)}
                        {part.image ? (
                          <figure>
                            <Photo src={part.image} alt={part.imageAlt || ''} loading="lazy" decoding="async" />
                            {part.caption ? <figcaption>{part.caption}</figcaption> : null}
                          </figure>
                        ) : null}
                      </section>
                    ))}
                  </div>
                  {parts.length > 1 ? <NoteContents key={language} parts={parts} /> : null}
                </div>
              </article>
              {related.length ? (
                <section className="gh-home__section" aria-labelledby="gh-nt-related-title">
                  <div className="gh-nt-head gh-nt-head--plain">
                    <HomeHeading id="gh-nt-related-title" text={t('notes.page.relatedTitle')} />
                  </div>
                  <ul className="gh-nt-cards">{related.map((item) => <NoteEntry key={item.id} note={item} as="card" />)}</ul>
                </section>
              ) : null}
              <NotesClosing title={t('notes.page.articleEndTitle')} />
            </>
          ) : (
            <section className="gh-nt-note gh-nt-missing" aria-labelledby="gh-nt-missing-title">
              <header>
                <h1 id="gh-nt-missing-title" className="gh-home__title">{t('notes.page.notFoundTitle')}</h1>
                <p className="gh-nt-note__dek">{t('notes.page.notFoundLead')}</p>
                <div className="gh-home__actions">
                  <PillButton to={notesHref}>{t('notes.page.backToNotes')}</PillButton>
                  <Link className="gh-home__link" to={`/${language}/properties`}>{t('notes.page.exploreCta')}</Link>
                </div>
              </header>
            </section>
          )}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default NotesArticle;
