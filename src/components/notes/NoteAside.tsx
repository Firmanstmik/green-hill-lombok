import { useEffect, useState, type MouseEvent } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { getNoteContent, type NotesArticle } from '@/data/notesData';
import { formatNoteDate, readingMinutes } from './noteFormat';

export interface NotePart {
  id: string;
  title: string;
}

/** Who wrote the note, when, and a way to pass it on. */
export function NoteFacts({ note }: { note: NotesArticle }) {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const date = formatNoteDate(note.date, language);
  const minutes = readingMinutes(getNoteContent(note, language));

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0]);
      setCopied(true);
    } catch {
      // The browser keeps its clipboard closed; the address bar still has the link.
    }
  };

  return (
    <aside className="gh-nt-facts">
      <dl>
        {note.author ? <div><dt>{t('notes.page.writtenBy')}</dt><dd>{note.author}</dd></div> : null}
        {date ? <div><dt>{t('notes.page.publishedOn')}</dt><dd><time dateTime={note.date ?? undefined}>{date}</time></dd></div> : null}
        <div className="gh-nt-facts__topic"><dt>{t('notes.page.topicLabel')}</dt><dd>{t(`notes.page.topicNames.${note.topic}`)}</dd></div>
        {minutes > 1 ? <div><dt>{t('notes.page.readingTime')}</dt><dd>{t('notes.page.minutes').replace('{n}', String(minutes))}</dd></div> : null}
      </dl>
      <button type="button" onClick={copy} data-copied={copied || undefined}>
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
          {copied ? <path d="M4 10.500l4 4L16 6" /> : <path d="M8.300 11.700a3.200 3.200 0 0 0 4.600 0l2.700-2.700a3.250 3.250 0 0 0-4.600-4.600l-1 1M11.700 8.300a3.200 3.200 0 0 0-4.600 0L4.400 11a3.250 3.250 0 0 0 4.600 4.600l1-1" />}
        </svg>
        <span aria-live="polite">{t(copied ? 'notes.page.linkCopied' : 'notes.page.copyLink')}</span>
      </button>
    </aside>
  );
}

/** The parts of the note; a leaf marks the one being read. */
export function NoteContents({ parts }: { parts: NotePart[] }) {
  const { t } = useLanguage();
  const [active, setActive] = useState(parts[0]?.id);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      const line = window.innerHeight * 0.42;
      const passed = parts.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line);
      setActive((passed[passed.length - 1] ?? parts[0])?.id);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(look);
    };
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [parts]);

  const go = (event: MouseEvent, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const quiet = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: quiet ? 'auto' : 'smooth', block: 'start' });
    target.focus({ preventScroll: true });
  };

  return (
    <nav className="gh-nt-toc" aria-labelledby="gh-nt-toc-title">
      <h2 id="gh-nt-toc-title">{t('notes.page.inThisNote')}</h2>
      <ol>
        {parts.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={(event) => go(event, id)}>
              <svg viewBox="-15 -34 30 35" width="18" height="20" aria-hidden focusable="false">
                <path d="M0 0C-3-5-11-5-14-12C-10-13-8-14-8-17C-7-23-3-27 0-33C3-27 7-23 8-17C8-14 10-13 14-12C11-5 3-5 0 0Z" fill="currentColor" />
                <path d="M0-2V-27M0-9L-8-12M0-9L8-12" fill="none" stroke="#fbfbf6" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
