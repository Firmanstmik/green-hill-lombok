import { Photo } from '@/components/media/Photo';
import { Link } from 'react-router-dom';
import { PillButton } from '@/components/brand/PillButton';
import { HomeHeading } from '@/components/home/HomeHeading';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import { getNoteContent, type NotesArticle } from '@/data/notesData';
import { wholeWords } from '@/lib/wholeWords';
import closePhoto from '@/assets/greenhill/notes/notes-close.webp';
import { formatNoteDate, readingMinutes } from './noteFormat';

/** Topic, date and, for a longer read, how long it takes. */
export function NoteMeta({ note, author = false }: { note: NotesArticle; author?: boolean }) {
  const { t, language } = useLanguage();
  const date = formatNoteDate(note.date, language);
  const minutes = readingMinutes(getNoteContent(note, language));
  return (
    <p className="gh-nt-meta">
      <b>{t(`notes.page.topicNames.${note.topic}`)}</b>
      {note.slug.startsWith('demo-') ? <span>{t('notes.page.sampleNote')}</span> : null}
      {author && note.author ? <span>{note.author}</span> : null}
      {date ? <time dateTime={note.date ?? undefined}>{date}</time> : null}
      {minutes > 1 ? <span>{t('notes.page.minutes').replace('{n}', String(minutes))}</span> : null}
    </p>
  );
}

/** A note in a list: a wide entry beside the vine, or a card. The whole of it opens the note. */
export function NoteEntry({ note, as }: { note: NotesArticle; as: 'row' | 'card' }) {
  const { language } = useLanguage();
  const content = getNoteContent(note, language);
  return (
    <li className={`gh-nt-${as}`}>
      <div className="gh-view">{note.heroImage ? <Photo src={note.heroImage} alt="" loading="lazy" decoding="async" /> : null}</div>
      <div className="gh-nt-words">
        <NoteMeta note={note} />
        <h3>
          <Link to={`/${language}/intelligence/${note.slug}`}>{wholeWords(content.title)}</Link>
        </h3>
        <p>{wholeWords(content.excerpt)}</p>
      </div>
    </li>
  );
}

/** The last view of the land, and the way to Reece. */
export function NotesClosing({ title, lead }: { title: string; lead?: string }) {
  const { t, language } = useLanguage();
  const photo = useContentImage('notes.close', closePhoto);
  return (
    <section className="gh-nt-close" aria-labelledby="gh-nt-close-title">
      <div className="gh-nt-close__photo gh-view">
        <Photo src={photo.src} alt="" style={{ objectPosition: photo.focus }} width={1536} height={1024} loading="lazy" decoding="async" />
      </div>
      <div className="gh-nt-close__words">
        <HomeHeading id="gh-nt-close-title" text={title} />
        {lead ? <p>{wholeWords(lead)}</p> : null}
        <div className="gh-home__actions">
          <PillButton to={`/${language}/enquire`} tone="paper">{t('notes.page.talkCta')}</PillButton>
          <Link className="gh-home__link" to={`/${language}/properties`}>{t('notes.page.exploreCta')}</Link>
        </div>
      </div>
    </section>
  );
}
