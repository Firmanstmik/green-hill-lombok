import { useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Archive, ArrowDown, ArrowLeft, ArrowUp, Check, Eye, ImagePlus, Loader2, Plus, RotateCcw, Send, Trash2, Undo2, X } from '../ui/icons';
import type { NotesLocale, NotesTopic } from '@/data/notesData';
import { plain, type PreviewTarget, type ToPreview } from '@/content/previewBridge';
import { CONTENT_LOCALES, LOCALE_LABEL } from '@/content/schema';
import { fieldRoute, findElsewhere, sameImage } from '../content/fieldIndex';
import { LivePreview, useHeadHeight, useLivePreviewPref, type Pick, type SideDevice } from '../content/LivePreview';
import { useContentRows, useNoteActions, useNotesList } from '../data/queries';
import { ConflictError, IMAGE_TYPES } from '../data/repository';
import {
  NOTE_TOPICS,
  emptyNote,
  emptySection,
  emptyText,
  noteProblems,
  noteToDbRow,
  type NoteRecord,
  type NoteSection,
  type NoteText,
} from '../domain/content';
import { slugify } from '../domain/opportunity';
import { PreviewDialog } from '../editor/PreviewDialog';
import { useAdminPath } from '../paths';
import { timeAgo } from '../ui/format';
import { MediaImg } from '../ui/media';
import { GhIconGlobe } from '@/components/brand/GhIcons';
import { GhIconMore, GhIconPage, GhIconPen } from '../ui/AdminIcons';
import { EditorRail, StepBar, type RailStep } from '../ui/EditorRail';
import { ActionMenu, ConfirmDialog, type MenuEntry } from '../ui/overlays';
import { CharCount, EmptyState, ErrorState, Field } from '../ui/primitives';
import { Select } from '../ui/Select';
import { NOTE_STATUS } from './NotesPage';

type SaveState = 'idle' | 'dirty' | 'saving' | 'saved' | 'error' | 'conflict';

const AUTOSAVE_MS = 1500;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

type NoteStep = 'opening' | 'story' | 'details' | 'sharing';
/** Which part of the editor holds a field. */
const stepOf = (field: string): NoteStep => (field.startsWith('part.') ? 'story' : field === 'cover' || field === 'author' ? 'details' : 'opening');

/** Every language being edited starts with at least one part to write in. */
function withParts(note: NoteRecord): NoteRecord {
  const translations = Object.fromEntries(
    Object.entries(note.translations).map(([locale, text]) => [locale, text && text.sections.length ? text : { ...text, sections: [emptySection()] }]),
  ) as NoteRecord['translations'];
  return { ...note, translations };
}

const today = () => new Date().toISOString().slice(0, 10);

/** Editor for one note. Drafts autosave; a published note changes only when you save. */
export default function NoteEditorPage() {
  const { id } = useParams();
  const notes = useNotesList();
  const { admin } = useAdminPath();
  const location = useLocation();
  // A new note keeps the same editor when its address changes to /notes/:id after the first save.
  const editorKey = (location.state as { editorKey?: string } | null)?.editorKey ?? id ?? 'new';
  if (notes.error) return <ErrorState message={(notes.error as Error).message} />;
  if (!notes.data) {
    return (
      <div role="status" style={{ padding: '24px 0' }}>
        <span className="gha-skel" style={{ width: 320, height: 30 }} />
        <span className="gha-sr-only">Opening the note…</span>
      </div>
    );
  }
  const existing = id ? notes.data.find((note) => note.id === id) : undefined;
  if (id && !existing) {
    return (
      <div className="gha-panel">
        <EmptyState
          title="This note no longer exists"
          action={
            <Link className="gha-btn gha-btn--secondary" to={admin('/notes')}>
              Back to Notes
            </Link>
          }
        />
      </div>
    );
  }
  return <NoteEditor key={editorKey} initial={withParts(existing ?? emptyNote())} />;
}

function NoteEditor({ initial }: { initial: NoteRecord }) {
  const { admin, site } = useAdminPath();
  const navigate = useNavigate();
  const actions = useNoteActions();
  const [note, setNote] = useState<NoteRecord>(initial);
  const [locale, setLocale] = useState<NotesLocale>('en');
  const [step, setStep] = useState<NoteStep>('opening');
  const [state, setState] = useState<SaveState>('idle');
  const [message, setMessage] = useState('');
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.slug));
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<'delete' | 'unpublish' | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());
  const latest = useRef(note);
  latest.current = note;
  const pending = useRef(false);
  const saving = useRef<Promise<NoteRecord | null> | null>(null);

  const contentRows = useContentRows();
  const head = useHeadHeight(true);
  const [livePreview, toggleLivePreview] = useLivePreviewPref();
  const [sideDevice, setSideDevice] = useState<SideDevice>('phone');
  const [target, setTarget] = useState<PreviewTarget | null>(null);
  /** The preview keeps one address, so it never reloads while the title is typed. */
  const [liveAddress] = useState(() => initial.slug || 'new-note');
  const content = useMemo<ToPreview>(() => ({ type: 'gh-cms:note', note: { ...noteToDbRow(note), id: note.id ?? '' } }), [note]);

  const live = note.status === 'published';
  const problems = useMemo(() => noteProblems(note), [note]);
  const text = note.translations[locale];

  useEffect(() => {
    document.title = `${note.translations.en.title || 'New note'} · Green Hill Admin`;
  }, [note.translations.en.title]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const save = useCallback(
    async (overrides: Partial<NoteRecord> = {}): Promise<NoteRecord | null> => {
      if (saving.current) await saving.current.catch(() => null);
      pending.current = false;
      const draft = { ...latest.current, ...overrides };
      draft.slug = slugify(draft.slug || draft.translations.en.title).replace(/-+$/, '');
      if (!draft.translations.en.title.trim() || !SLUG_RE.test(draft.slug)) {
        setState('error');
        setMessage(!draft.translations.en.title.trim() ? 'Add an English title first.' : 'The page address can only use lowercase letters, numbers and hyphens.');
        return null;
      }
      setState('saving');
      const run = (async () => {
        try {
          const saved = await actions.save(draft, draft.id ? draft.updatedAt : null);
          // Keep anything typed while saving; take the server's identity and version.
          setNote((current) => ({ ...current, ...overrides, id: saved.id, slug: saved.slug, updatedAt: saved.updatedAt, status: saved.status, publishedOn: saved.publishedOn }));
          latest.current = { ...latest.current, id: saved.id, updatedAt: saved.updatedAt };
          setState(pending.current ? 'dirty' : 'saved');
          if (!draft.id && saved.id) navigate(admin(`/notes/${saved.id}`), { replace: true, state: { editorKey: 'new' } });
          return saved;
        } catch (error) {
          if (error instanceof ConflictError) {
            setState('conflict');
            setMessage(error.message);
          } else {
            pending.current = true;
            setState('error');
            setMessage(error instanceof Error ? error.message : 'Could not save.');
          }
          return null;
        }
      })();
      saving.current = run;
      const result = await run;
      saving.current = null;
      return result;
    },
    [actions, admin, navigate],
  );

  // Drafts autosave once they have a title. Published notes wait for "Save changes".
  useEffect(() => {
    if (state !== 'dirty' || live || !note.translations.en.title.trim()) return;
    const timer = window.setTimeout(() => void save(), AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [state, note, live, save]);

  // Moving to another admin screen saves a pending draft change instead of dropping it.
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(
    () => () => {
      const current = latest.current;
      if (pending.current && current.status !== 'published' && current.translations.en.title.trim()) void saveRef.current();
    },
    [],
  );

  useEffect(() => {
    if (state !== 'dirty' && state !== 'saving' && state !== 'error') return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [state]);

  const change = (update: (current: NoteRecord) => NoteRecord) => {
    setNote((current) => update(current));
    pending.current = true;
    setState((current) => (current === 'conflict' ? current : 'dirty'));
  };

  const setShared = <K extends keyof NoteRecord>(key: K, value: NoteRecord[K]) => change((current) => ({ ...current, [key]: value }));

  const setText = (patch: Partial<NoteText>) =>
    change((current) => {
      const base = current.translations[locale] ?? emptyText();
      const next = { ...current, translations: { ...current.translations, [locale]: { ...base, ...patch } } };
      if (locale === 'en' && patch.title !== undefined && !slugTouched && !current.id) next.slug = slugify(patch.title);
      return next;
    });

  const setSection = (index: number, patch: Partial<NoteSection>) =>
    setText({ sections: (text?.sections ?? []).map((section, i) => (i === index ? { ...section, ...patch } : section)) });

  const goTo = (next: NoteStep) => {
    setStep(next);
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 });
      document.getElementById('gha-stage-title')?.focus({ preventScroll: true });
    });
  };

  /** Opens the part a field belongs to, then the field. */
  const openField = (name: string, caret?: number) => {
    setStep(stepOf(name));
    requestAnimationFrame(() => focusField(name, caret));
  };

  const movePart = (index: number, by: -1 | 1) => {
    const sections = [...(text?.sections ?? [])];
    [sections[index], sections[index + by]] = [sections[index + by], sections[index]];
    setText({ sections });
    requestAnimationFrame(() => openField(`part.${index + by}.heading`));
  };

  const addPart = () => {
    const sections = [...(text?.sections ?? []), emptySection()];
    setText({ sections });
    requestAnimationFrame(() => openField(`part.${sections.length - 1}.heading`));
  };

  /** The preview follows the field being written. */
  const follow = (event: FocusEvent<HTMLElement>) => {
    const key = event.target.closest<HTMLElement>('[data-field]')?.dataset.field;
    if (!key) return;
    const [, part, name] = key.match(/^part\.(\d+)\.(\w+)$/) ?? [];
    let texts: string[] = [];
    if (part) {
      const value = text?.sections[Number(part)];
      const at = event.target instanceof HTMLTextAreaElement ? event.target.selectionStart : 0;
      if (name === 'content') texts = [paragraphAt(value?.content ?? '', at)];
      else if (name === 'heading' || name === 'pullQuote' || name === 'caption') texts = [value?.[name] ?? ''];
    } else if (key === 'title') texts = [text?.title ?? ''];
    else if (key === 'excerpt' || key === 'dek') texts = [text?.dek || text?.excerpt || ''];
    else if (key === 'author') texts = [note.author];
    setTarget({
      anchor: part ? `#note-${Number(part) + 1}` : key === 'cover' ? '.gh-nt-note__photo' : '.gh-nt-note',
      texts: texts.filter(Boolean),
      field: key,
      mark: texts.some(Boolean),
    });
  };

  /** Something was clicked in the live preview: open the field that holds it. */
  const pick = ({ texts, image }: Pick) => {
    if (image) {
      const part = (text?.sections ?? []).findIndex((section) => sameImage(section.image, image));
      if (part >= 0) return openField(`part.${part}.image`);
      if (sameImage(note.coverImage, image)) return openField('cover');
    }
    for (const clicked of texts) {
      const wanted = plain(clicked);
      if (!wanted || !text) continue;
      if (plain(text.title) === wanted) return openField('title');
      if (plain(text.dek) === wanted) return openField('dek');
      if (plain(text.excerpt) === wanted) return openField('excerpt');
      if (plain(note.author) === wanted) return openField('author');
      for (const [index, section] of text.sections.entries()) {
        const name = (['heading', 'pullQuote', 'caption'] as const).find((key) => plain(section[key]) === wanted);
        if (name) return openField(`part.${index}.${name}`);
        const start = paragraphs(section.content).find((one) => plain(one.text) === wanted)?.start;
        if (start !== undefined) return openField(`part.${index}.content`, start);
      }
    }
    const other = findElsewhere(contentRows.data ?? [], locale, null, texts, image);
    if (!other) return;
    toast(`This is edited in ${other.page.title} › ${other.section.title}`, {
      action: { label: 'Open', onClick: () => navigate(admin(fieldRoute(other.page, other.section, other.key, locale))) },
    });
  };

  const startTranslation = () =>
    change((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [locale]: {
          ...emptyText(),
          sections: current.translations.en.sections.map((s) => ({ ...emptySection(), image: s.image, imageAlt: s.imageAlt })),
        },
      },
    }));

  const removeTranslation = () =>
    change((current) => {
      const translations = { ...current.translations };
      delete translations[locale];
      return { ...current, translations };
    });

  const statusChange = async (status: NoteRecord['status'], success: string) => {
    setBusy(true);
    const saved = await save({ status, ...(status === 'published' ? { publishedOn: latest.current.publishedOn || today() } : {}) });
    setBusy(false);
    setConfirm(null);
    if (saved) toast.success(success);
  };

  const remove = async () => {
    if (!note.id) return;
    setBusy(true);
    try {
      await actions.remove(note.id);
      pending.current = false;
      setState('idle');
      toast.success('Draft deleted.');
      navigate(admin('/notes'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not delete.');
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const openPreview = async () => {
    const saved = latest.current.id && state !== 'dirty' ? latest.current : await save();
    if (!saved) return;
    setPreviewUrl(`${site(`/intelligence/${saved.slug}`)}?cms-preview=1`);
  };

  const saveLabel =
    state === 'saving'
      ? 'Saving…'
      : state === 'dirty'
        ? live
          ? 'Unsaved changes, not live yet'
          : 'Unsaved changes'
        : state === 'error'
          ? 'Couldn’t save'
          : state === 'conflict'
            ? 'Changed elsewhere, not saved'
            : note.id
              ? `Saved ${timeAgo(note.updatedAt, now)}`
              : 'Not saved yet';
  const saveState = state === 'saving' ? 'saving' : state === 'dirty' ? 'dirty' : state === 'error' || state === 'conflict' ? 'error' : note.id ? 'saved' : 'new';
  const status = NOTE_STATUS[note.status];

  const english = note.translations.en;
  const steps: RailStep<NoteStep>[] = [
    { id: 'opening', label: 'Opening', icon: <GhIconPen size={25} />, state: english.title.trim() && english.excerpt.trim() ? 'done' : 'todo' },
    { id: 'story', label: 'Story', icon: <GhIconPage size={25} />, state: english.sections.some((part) => part.content.trim()) ? 'done' : 'todo' },
    { id: 'details', label: 'Photograph', icon: <ImagePlus size={23} />, state: note.coverImage && note.coverAlt.trim() && note.slug ? 'done' : 'todo' },
    { id: 'sharing', label: 'Sharing', icon: <GhIconGlobe size={25} />, state: english.seoTitle.trim() || english.seoDescription.trim() || note.ogImage ? 'done' : 'optional' },
  ];
  const stage = STAGE[step];

  /** What is rarely needed waits under the three dots. */
  const more: MenuEntry[] = [];
  if (live) more.push({ kind: 'item', label: 'Unpublish (back to draft)', icon: <Undo2 size={16} />, disabled: busy, onSelect: () => setConfirm('unpublish') });
  else if (note.status === 'archived') more.push({ kind: 'item', label: 'Restore as a draft', icon: <RotateCcw size={16} />, disabled: busy, onSelect: () => void statusChange('draft', 'Restored as a draft.') });
  else if (note.id) more.push({ kind: 'item', label: 'Archive', icon: <Archive size={16} />, disabled: busy, onSelect: () => void statusChange('archived', 'Note archived.') });
  if (note.id && note.status === 'draft') more.push({ kind: 'item', label: 'Delete this draft', icon: <Trash2 size={16} />, danger: true, disabled: busy, onSelect: () => setConfirm('delete') });

  return (
    <div className="gha-studio-page gha-note-page" data-settled={(live && state !== 'dirty') || undefined}>
      <header className="gha-editor-head gha-studio-head" ref={head}>
        <div className="gha-editor-head__row">
          <Link className="gha-headback" to={admin('/notes')} aria-label="Back to Notes" title="Back to Notes">
            <ArrowLeft size={19} aria-hidden />
          </Link>
          <div className="gha-editor-head__id">
            <h1 className="gha-editor-head__title" data-empty={!note.translations.en.title}>
              {note.translations.en.title || 'New note'}
            </h1>
            <div className="gha-editor-head__meta">
              <span className={`gha-status ${status.cls}`}>{status.label}</span>
              <span className="gha-save" data-state={saveState} role="status" aria-live="polite">
                <span className="gha-save__dot" aria-hidden />
                {saveLabel}
              </span>
            </div>
          </div>
          <div className="gha-editor-head__actions">
            <button type="button" className="gha-btn gha-btn--secondary gha-opp-preview" onClick={() => void openPreview()}>
              <Eye size={16} aria-hidden />
              <span>Preview</span>
            </button>
            {live ? (
              <button
                type="button"
                className="gha-btn gha-btn--primary"
                disabled={busy || state !== 'dirty' || problems.length > 0}
                onClick={() => void save().then((saved) => saved && toast.success('Saved. The published note is updated.'))}
              >
                {state === 'dirty' ? 'Save changes' : 'Saved'}
              </button>
            ) : (
              <>
                {!note.id ? (
                  <button type="button" className="gha-btn gha-btn--secondary" disabled={busy} onClick={() => void save()}>
                    Save draft
                  </button>
                ) : null}
                <button
                  type="button"
                  className="gha-btn gha-btn--primary"
                  disabled={busy || problems.length > 0}
                  aria-describedby={problems.length && note.id ? 'gha-note-problems' : undefined}
                  onClick={() => void statusChange('published', 'Published. The note is on the website.')}
                >
                  {busy ? <Loader2 size={16} className="gha-spin" aria-hidden /> : <Send size={16} aria-hidden />}
                  Publish
                </button>
              </>
            )}
            {more.length ? (
              <ActionMenu
                label="More actions for this note"
                entries={more}
                trigger={
                  <button type="button" className="gha-btn gha-btn--ghost gha-btn--icon">
                    <GhIconMore size={22} />
                  </button>
                }
              />
            ) : null}
          </div>
        </div>
      </header>

      <div className="gha-studio" data-preview={livePreview ? 'on' : 'off'} data-device={livePreview ? sideDevice : undefined}>
      <div className="gha-studio-main gha-note-main" onFocus={follow}>
      {state === 'conflict' || state === 'error' ? (
        <div className="gha-alert" role="alert" style={{ marginBottom: 20 }}>
          <div>
            <span className="gha-alert__title">{state === 'conflict' ? 'Not saved: this note was changed somewhere else' : 'Couldn’t save'}</span>
            <span>{state === 'conflict' ? 'Reload to see the latest version. Nothing was overwritten.' : message}</span>
            {state === 'conflict' ? (
              <div style={{ marginTop: 12 }}>
                <button type="button" className="gha-btn gha-btn--secondary gha-btn--sm" onClick={() => window.location.reload()}>
                  Reload
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      {live && problems.length === 0 ? (
        <p className="gha-hint" style={{ margin: '0 0 20px' }}>
          This note is published. Changes reach the website when you press “Save changes”.
        </p>
      ) : null}
      {problems.length && note.id && step === 'sharing' ? (
        <div className="gha-alert gha-alert--gold" style={{ marginBottom: 20 }}>
          <div>
            <span className="gha-alert__title">{live ? 'Before saving' : 'Before publishing'}</span>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <EditorRail steps={steps} current={step} onPick={goTo} />
      <section className="gha-stage" aria-labelledby="gha-stage-title">
      <header className="gha-stage__head">
        <h2 className="gha-stage__title" id="gha-stage-title" tabIndex={-1}>{stage.title}</h2>
        <p className="gha-stage__lead">{stage.lead}</p>
      </header>
      {step !== 'details' ? (
      <div className="gha-tabs gha-note-lang" role="group" aria-label="Language">
        {CONTENT_LOCALES.map((code) => (
          <button key={code} type="button" className="gha-tab" aria-pressed={locale === code} onClick={() => setLocale(code)}>
            {LOCALE_LABEL[code]}
            {code !== 'en' && !note.translations[code]?.title ? <span className="gha-sr-only"> (not translated)</span> : null}
          </button>
        ))}
      </div>
      ) : null}

      <div className="gha-stage__panel">
      {!text && step !== 'details' ? (
        <div className="gha-part">
          <p style={{ margin: '0 0 12px' }}>
            <span className="gha-soon">Needs translation</span>
          </p>
          <p className="gha-hint" style={{ margin: '0 0 14px' }}>
            Visitors reading in {LOCALE_LABEL[locale]} see the English note until a translation is written here.
          </p>
          <button type="button" className="gha-btn gha-btn--secondary" onClick={startTranslation}>
            <Plus size={16} aria-hidden />
            Write the {LOCALE_LABEL[locale]} version
          </button>
        </div>
      ) : null}
      {text && step === 'opening' ? (
          <div className="gha-part">
            <div className="gha-stack">
              <Spot name="title"><Field label="Title" required={locale === 'en'} aside={<CharCount value={text.title} ideal={120} />}>
                {(control) => <input {...control} className="gha-input" value={text.title} maxLength={160} onChange={(event) => setText({ title: event.target.value })} />}
              </Field></Spot>
              <Spot name="excerpt"><Field label="Summary" required={locale === 'en'} hint="Shown in the Notes list and under the title." aside={<CharCount value={text.excerpt} ideal={240} />}>
                {(control) => <textarea {...control} className="gha-textarea" value={text.excerpt} maxLength={400} onChange={(event) => setText({ excerpt: event.target.value })} />}
              </Field></Spot>
              <Spot name="dek"><Field label="Standfirst" optional hint="A longer opening line under the title. The summary is used when empty.">
                {(control) => <textarea {...control} className="gha-textarea" value={text.dek} maxLength={500} onChange={(event) => setText({ dek: event.target.value })} />}
              </Field></Spot>
            </div>
          </div>
      ) : null}
      {text && step === 'story' ? (
        <>
          {text.sections.map((section, index) => (
            <fieldset key={index} className="gha-fieldset">
              <legend className="gha-legend">
                Part {index + 1}
                {text.sections.length > 1 ? (
                  <span className="gha-note-part">
                    <button type="button" className="gha-btn gha-btn--ghost gha-btn--sm gha-btn--icon" disabled={index === 0} aria-label={`Move part ${index + 1} up`} title="Move up" onClick={() => movePart(index, -1)}>
                      <ArrowUp size={16} aria-hidden />
                    </button>
                    <button type="button" className="gha-btn gha-btn--ghost gha-btn--sm gha-btn--icon" disabled={index === text.sections.length - 1} aria-label={`Move part ${index + 1} down`} title="Move down" onClick={() => movePart(index, 1)}>
                      <ArrowDown size={16} aria-hidden />
                    </button>
                    <button type="button" className="gha-btn gha-btn--ghost gha-btn--sm" onClick={() => setText({ sections: text.sections.filter((_, i) => i !== index) })}>
                      <X size={14} aria-hidden />
                      Remove<span className="gha-sr-only"> part {index + 1}</span>
                    </button>
                  </span>
                ) : null}
              </legend>
              <div className="gha-stack">
                <Spot name={`part.${index}.heading`}><Field label="Heading" optional>
                  {(control) => <input {...control} className="gha-input" value={section.heading} maxLength={160} onChange={(event) => setSection(index, { heading: event.target.value })} />}
                </Field></Spot>
                <Spot name={`part.${index}.content`}><Field label="Text" required={locale === 'en' && index === 0} hint="Leave an empty line between paragraphs.">
                  {(control) => (
                    <textarea {...control} className="gha-textarea" style={{ minHeight: 200 }} value={section.content} maxLength={20000} onChange={(event) => setSection(index, { content: event.target.value })} />
                  )}
                </Field></Spot>
                <Spot name={`part.${index}.pullQuote`}><Field label="Pull quote" optional hint="A short line set large before this part.">
                  {(control) => <input {...control} className="gha-input" value={section.pullQuote} maxLength={240} onChange={(event) => setSection(index, { pullQuote: event.target.value })} />}
                </Field></Spot>
                <Spot name={`part.${index}.image`}><ImageField label="Photograph" value={section.image} onChange={(value) => setSection(index, { image: value })} upload={actions.upload} /></Spot>
                {section.image ? (
                  <div className="gha-grid gha-grid--2">
                    <Field label="Photograph description" required hint="For screen readers.">
                      {(control) => <input {...control} className="gha-input" value={section.imageAlt} maxLength={200} onChange={(event) => setSection(index, { imageAlt: event.target.value })} />}
                    </Field>
                    <Spot name={`part.${index}.caption`}><Field label="Caption" optional>
                      {(control) => <input {...control} className="gha-input" value={section.caption} maxLength={200} onChange={(event) => setSection(index, { caption: event.target.value })} />}
                    </Field></Spot>
                  </div>
                ) : null}
              </div>
            </fieldset>
          ))}
          <button
            type="button"
            className="gha-addpart"
            onClick={addPart}
          >
            <Plus size={18} aria-hidden />
            Add a part
          </button>
        </>
      ) : null}
      {text && step === 'sharing' ? (
          <fieldset className="gha-fieldset">
            <legend className="gha-legend">In search results</legend>
            <div className="gha-stack">
              <Field label="Search title" optional hint="The title and summary are used when empty." aside={<CharCount value={text.seoTitle} ideal={60} />}>
                {(control) => <input {...control} className="gha-input" value={text.seoTitle} maxLength={120} onChange={(event) => setText({ seoTitle: event.target.value })} />}
              </Field>
              <Field label="Search description" optional aside={<CharCount value={text.seoDescription} ideal={160} />}>
                {(control) => (
                  <textarea {...control} className="gha-textarea" value={text.seoDescription} maxLength={300} onChange={(event) => setText({ seoDescription: event.target.value })} />
                )}
              </Field>
            </div>
          </fieldset>
      ) : null}

      {step === 'details' ? (
      <>
      <div className="gha-part gha-stack">
          <Spot name="cover"><ImageField
            label="Cover photograph"
            required
            value={note.coverImage}
            onChange={(value) => setShared('coverImage', value)}
            upload={actions.upload}
          /></Spot>
          <Field label="Cover description" required hint="For screen readers and search engines. The same in every language.">
            {(control) => <input {...control} className="gha-input" value={note.coverAlt} maxLength={200} onChange={(event) => setShared('coverAlt', event.target.value)} />}
          </Field>
      </div>
      <fieldset className="gha-fieldset">
        <legend className="gha-legend">About this note</legend>
        <div className="gha-stack">
          <div className="gha-grid gha-grid--2">
            <Field label="Topic">
              {(control) => (
                <Select {...control} value={note.topic} options={NOTE_TOPICS} onChange={(topic: NotesTopic) => setShared('topic', topic)} />
              )}
            </Field>
            <Field label="Date" hint="Shown on the note. Set to today when you publish, if empty.">
              {(control) => (
                <input {...control} type="date" className="gha-input" value={note.publishedOn} onChange={(event) => setShared('publishedOn', event.target.value)} />
              )}
            </Field>
          </div>
          <div className="gha-grid gha-grid--2">
            <Spot name="author"><Field label="Author">
              {(control) => <input {...control} className="gha-input" value={note.author} maxLength={80} onChange={(event) => setShared('author', event.target.value)} />}
            </Field></Spot>
            <div className="gha-field" style={{ alignSelf: 'end' }}>
              <label className="gha-switch">
                <input
                  type="checkbox"
                  checked={note.featured}
                  aria-describedby="gha-note-featured-hint"
                  onChange={(event) => setShared('featured', event.target.checked)}
                />
                <span className="gha-switch__track" aria-hidden />
                Lead note
              </label>
              <p className="gha-hint" id="gha-note-featured-hint">
                Shown first and larger on the Notes page.
              </p>
            </div>
          </div>
          <Field
            label="Public page address"
            required
            hint={`The note’s web address: /en/intelligence/${note.slug || '…'} (and the same in each language). Filled in from the title; lowercase words joined by hyphens.${live ? ' Changing it breaks links already shared.' : ''}`}
          >
            {(control) => (
              <input
                {...control}
                className="gha-input gha-mono"
                value={note.slug}
                maxLength={80}
                onChange={(event) => {
                  setSlugTouched(true);
                  setShared('slug', event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                }}
              />
            )}
          </Field>
        </div>
      </fieldset>
      </>
      ) : null}

      {step === 'sharing' ? (
      <fieldset className="gha-fieldset">
        <legend className="gha-legend">Sharing image</legend>
        <ImageField
          label="Image for WhatsApp and social media"
          value={note.ogImage}
          onChange={(value) => setShared('ogImage', value)}
          upload={actions.upload}
          hint="The cover photograph is used when empty. The same in every language."
        />
      </fieldset>
      ) : null}
      {text && locale !== 'en' && step !== 'details' ? (
        <button type="button" className="gha-btn gha-btn--ghost gha-note-remove" onClick={removeTranslation}>
          <Trash2 size={16} aria-hidden />
          Remove the {LOCALE_LABEL[locale]} version
        </button>
      ) : null}
      </div>
      </section>

      <StepBar
        steps={steps}
        current={step}
        onPick={goTo}
        last={
          <button type="button" className="gha-btn gha-btn--secondary" onClick={() => void openPreview()}>
            <Eye size={16} aria-hidden />
            Preview
          </button>
        }
      >
        {problems.length ? (
          <span className="gha-needed" id="gha-note-problems">
            {note.id ? `${problems[0]}${problems.length > 1 ? ` And ${problems.length - 1} more.` : ''}` : ''}
          </span>
        ) : (
          <span className="gha-needed" data-done>
            <Check size={15} aria-hidden />
            {live ? 'Nothing is missing' : 'Ready to publish'}
          </span>
        )}
      </StepBar>
      </div>
      {livePreview ? (
        <LivePreview
          key={locale}
          url={`/${locale}/intelligence/${liveAddress}?cms-preview=1&cms-edit=1`}
          content={content}
          target={target}
          device={sideDevice}
          onDevice={setSideDevice}
          onPick={pick}
          onHide={toggleLivePreview}
        />
      ) : null}
      </div>
      {!livePreview ? (
        <button type="button" className="gha-studio-show-preview" onClick={toggleLivePreview}>
          <Eye size={16} aria-hidden />
          Show live preview
        </button>
      ) : null}

      <PreviewDialog
        open={previewUrl !== null}
        onOpenChange={(open) => !open && setPreviewUrl(null)}
        url={previewUrl ?? ''}
        isPrivate={false}
        note="The saved note as visitors would see it. Nothing is published by previewing."
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Delete this draft?"
        description="The draft is removed permanently. It was never on the website."
        confirmLabel="Delete draft"
        tone="danger"
        busy={busy}
        onConfirm={() => void remove()}
      />
      <ConfirmDialog
        open={confirm === 'unpublish'}
        onOpenChange={(open) => !open && setConfirm(null)}
        title="Unpublish this note?"
        description="It leaves the website straight away and becomes a draft. You can publish it again later."
        confirmLabel="Unpublish"
        busy={busy}
        onConfirm={() => void statusChange('draft', 'Unpublished. The note is now a draft.')}
      />
    </div>
  );
}

const STAGE: Record<NoteStep, { title: string; lead: string }> = {
  opening: { title: 'Opening', lead: 'The title and the first lines. They decide whether someone reads on.' },
  story: { title: 'Story', lead: 'The note itself, in one or more parts. Each part can have a heading, a quote and a photograph.' },
  details: { title: 'Photograph & details', lead: 'The cover and the facts around the note. The same in every language.' },
  sharing: { title: 'Search & sharing', lead: 'How the note looks on Google and in WhatsApp. Everything here has a sensible default.' },
};

/** Marks a control, so the live preview can find it and be found from it. */
function Spot({ name, children }: { name: string; children: ReactNode }) {
  return <div data-field={name}>{children}</div>;
}

const paragraphs = (value: string) => [...value.matchAll(/(?:(?!\n\s*\n)[\s\S])+/g)].map((hit) => ({ text: hit[0].trim(), start: hit.index + hit[0].search(/\S|$/), end: hit.index + hit[0].length })).filter((one) => one.text);
const paragraphAt = (value: string, at: number) => (paragraphs(value).find((one) => at <= one.end) ?? paragraphs(value)[0])?.text ?? '';

function focusField(name: string, caret?: number) {
  const spot = document.querySelector<HTMLElement>(`[data-field="${CSS.escape(name)}"]`);
  const control = spot?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input:not([type="file"]), textarea') ?? spot?.querySelector<HTMLElement>('button');
  spot?.scrollIntoView({ block: 'center' });
  control?.focus({ preventScroll: true });
  if (caret !== undefined && control instanceof HTMLTextAreaElement) {
    control.setSelectionRange(caret, caret);
    // Long texts scroll inside their box: bring the paragraph into view.
    control.scrollTop = Math.max(0, (caret / Math.max(1, control.value.length)) * control.scrollHeight - control.clientHeight / 2);
  }
}

function ImageField({
  label,
  value,
  onChange,
  upload,
  required,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  upload: (file: File) => Promise<string>;
  required?: boolean;
  hint?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const pick = async (file: File) => {
    setUploading(true);
    try {
      onChange(await upload(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not upload this image.');
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="gha-image-field">
      <div className="gha-image-field__preview">{value ? <MediaImg src={value} alt="" /> : null}</div>
      <div style={{ minWidth: 0 }}>
        <span className="gha-label">
          {label}
          {required ? <span className="gha-label__tag gha-label__tag--req">Required</span> : null}
        </span>
        {hint ? <p className="gha-hint" style={{ margin: '4px 0 0' }}>{hint}</p> : null}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button type="button" className="gha-btn gha-btn--secondary gha-btn--sm" disabled={uploading} onClick={() => input.current?.click()}>
            {uploading ? <Loader2 size={14} className="gha-spin" aria-hidden /> : <ImagePlus size={14} aria-hidden />}
            {uploading ? 'Uploading…' : value ? 'Replace' : 'Upload'}
            <span className="gha-sr-only"> {label}</span>
          </button>
          {value ? (
            <button type="button" className="gha-btn gha-btn--ghost gha-btn--sm" onClick={() => onChange('')}>
              <X size={14} aria-hidden />
              Remove
              <span className="gha-sr-only"> {label}</span>
            </button>
          ) : null}
        </div>
        <input
          ref={input}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          className="gha-sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void pick(file);
          }}
        />
      </div>
    </div>
  );
}
