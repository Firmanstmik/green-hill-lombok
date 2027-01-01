import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, ChevronDown, Eye, ImagePlus, Loader2, RotateCcw, Send, Undo2 } from '../ui/icons';
import {
  CONTENT_LOCALES,
  LOCALE_LABEL,
  pageDef,
  type ContentLocale,
  type FieldDef,
  type MediaDef,
  type PageDef,
  type SectionDef,
} from '@/content/schema';
import { ORIGINAL_MEDIA, originalValue } from '@/content/originals';
import { plain, type PreviewTarget, type ToPreview } from '@/content/previewBridge';
import { useContentRows, useNotesList, useOpportunities } from '../data/queries';
import { IMAGE_TYPES } from '../data/repository';
import { isLive } from '../domain/opportunity';
import { PreviewDialog } from '../editor/PreviewDialog';
import { useAdminPath } from '../paths';
import { timeAgo } from '../ui/format';
import { MediaImg } from '../ui/media';
import { ConfirmDialog } from '../ui/overlays';
import { EmptyState, ErrorState, Field } from '../ui/primitives';
import { fieldRoute, findElsewhere, sameImage } from './fieldIndex';
import { LivePreview, useHeadHeight, useLivePreviewPref, type Pick, type SideDevice } from './LivePreview';
import { Select } from '../ui/Select';
import { Reveal, glideTo } from '../ui/Reveal';
import { useContentEditor } from './useContentEditor';

/**
 * Structured editor for one Green Hill page. The sections and fields come from
 * src/content/schema.ts; Reece edits words and images, never layout.
 */
type ViewProps = {
  pageKey?: string;
  /** Show only these sections (the rest of the page is kept and validated as is). */
  sections?: string[];
  title?: string;
  intro?: string;
  footer?: ReactNode;
};

export default function ContentEditorPage({ pageKey, sections, title, intro, footer }: ViewProps) {
  const params = useParams();
  const { admin } = useAdminPath();
  const page = pageDef(pageKey ?? params.page ?? '');
  if (!page) {
    return (
      <div className="gha-panel">
        <EmptyState
          title="This page is not part of the site content"
          action={
            <Link className="gha-btn gha-btn--secondary" to={admin('/content')}>
              Back to content
            </Link>
          }
        />
      </div>
    );
  }
  return <Editor key={`${page.key}:${sections?.join(',') ?? ''}`} page={page} sections={sections} title={title} intro={intro} footer={footer} />;
}

const FOCUS_OPTIONS = [
  { value: '', label: 'Centre (as designed)' },
  { value: '50% 25%', label: 'Keep the top in view' },
  { value: '50% 75%', label: 'Keep the bottom in view' },
  { value: '30% 50%', label: 'Keep the left in view' },
  { value: '70% 50%', label: 'Keep the right in view' },
];

function Editor({ page, sections, title, intro, footer }: { page: PageDef } & Omit<ViewProps, 'pageKey'>) {
  const { admin } = useAdminPath();
  const navigate = useNavigate();
  const editor = useContentEditor(page);
  const rows = useContentRows();
  /** From a search result or a link: the section, the field and the language to open. */
  const [asked] = useSearchParams();
  const [locale, setLocale] = useState<ContentLocale>(() => CONTENT_LOCALES.find((code) => code === asked.get('lang')) ?? 'en');
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice | null>(null);
  const [sideDevice, setSideDevice] = useState<SideDevice>('phone');
  const [livePreview, toggleLivePreview] = useLivePreviewPref();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [busy, setBusy] = useState<'publish' | 'discard' | 'save' | null>(null);
  const [now, setNow] = useState(Date.now());
  const headRef = useHeadHeight(!editor.loading);
  /** Menu & footer belongs to Content; contact details and search defaults to Settings. */
  const isSettings = page.group === 'settings' && !sections?.includes('menu');
  const heading = title ?? page.title;
  const visible = sections ? page.sections.filter((section) => sections.includes(section.id)) : page.sections;
  const hasPreview = page.path !== null;
  /** Long pages open one section at a time; a page of one or two shows them all. */
  const single = visible.length > 2;
  const [openSection, setOpenSection] = useState<string>(() => asked.get('section') ?? window.location.hash.replace('#section-', ''));
  const [target, setTarget] = useState<PreviewTarget | null>(null);
  // The preview follows the language being edited, and shows a real opportunity or note where the words belong to one.
  const elsewhere = visible.find((section) => section.id === openSection)?.preview;
  const examplePath = useExamplePath(elsewhere);
  const previewUrl = hasPreview ? `/${locale}${examplePath ?? page.path ?? ''}?cms-preview=1` : '';

  useEffect(() => {
    document.title = `${heading} · Green Hill Admin`;
  }, [heading]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Jump to a section when opened from a link such as "#section-seo".
  useEffect(() => {
    if (editor.loading) return;
    const section = asked.get('section') ?? window.location.hash.replace('#section-', '');
    const found = visible.find((item) => item.id === section);
    if (!found) return;
    goToSection(found.id, asked.get('field') ?? undefined);
    const field = found.fields.find((item) => item.key === asked.get('field'));
    if (field) setTarget({ anchor: found.anchor, part: found.id, texts: [editor.valueOf(field, locale)], field: field.key, mark: true });
    else showSection(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor.loading, asked]);

  const live = useMemo<ToPreview>(() => ({ type: 'gh-cms:draft', draft: { page: page.key, values: editor.values, media: editor.media } }), [page.key, editor.values, editor.media]);

  const showSection = (section: SectionDef) => setTarget({ anchor: section.anchor, part: section.id, texts: section.fields.map((field) => editor.valueOf(field, locale)) });

  const goToSection = (id: string, focusKey?: string) => {
    setOpenSection(id);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const field = focusKey ? document.querySelector<HTMLElement>(`[data-field="${CSS.escape(focusKey)}"]`) : null;
        const place = field ?? document.getElementById(`section-${id}`);
        if (place) glideTo(place, field ? 'center' : 'start');
        (field?.querySelector<HTMLElement>('input:not([type="file"]), textarea') ?? field?.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
      }),
    );
  };

  /** Something was clicked in the live preview: open the field that holds it. */
  const pick = ({ texts, image, anchors, control }: Pick) => {
    const home = visible.find((section) => section.anchor && anchors.includes(section.anchor));
    const order = home ? [home, ...visible.filter((section) => section !== home)] : visible;
    if (image) {
      for (const section of order) {
        const slot = section.media?.find(({ slot }) => [editor.media[slot]?.url, ORIGINAL_MEDIA[slot]].some((src) => sameImage(src, image)));
        if (slot) return goToSection(section.id, slot.slot);
      }
    }
    for (const text of texts) {
      const wanted = plain(text);
      for (const section of order) {
        const field = section.fields.find((f) => plain(editor.valueOf(f, locale)) === wanted);
        if (field) return goToSection(section.id, field.key);
      }
    }
    // The menu, the footer and a few shared words are edited on a page of their own.
    const other = findElsewhere(rows.data ?? [], locale, page.key, texts, image);
    if (other) {
      toast(`This is edited in ${other.page.title} › ${other.section.title}`, {
        action: { label: 'Open', onClick: () => navigate(admin(fieldRoute(other.page, other.section, other.key, locale))) },
      });
      return;
    }
    if (home && !control) goToSection(home.id);
  };

  if (editor.loadError) return <ErrorState message={editor.loadError.message} />;
  if (editor.loading) {
    return (
      <div role="status" style={{ padding: '24px 0' }}>
        <span className="gha-skel" style={{ width: 320, height: 30 }} />
        <span className="gha-sr-only">Loading {heading}…</span>
      </div>
    );
  }

  const saveLabel =
    editor.state === 'saving'
      ? 'Saving…'
      : editor.state === 'dirty'
        ? 'Unsaved changes'
        : editor.state === 'error'
          ? 'Couldn’t save'
          : editor.state === 'conflict'
            ? 'Changed elsewhere, not saved'
            : editor.status === 'changes'
              ? `Draft saved ${timeAgo(editor.lastSaved, now)}`
              : editor.status === 'published'
                ? 'Up to date'
                : 'No changes yet';
  const saveState =
    editor.state === 'saving' ? 'saving' : editor.state === 'dirty' ? 'dirty' : editor.state === 'error' || editor.state === 'conflict' ? 'error' : 'saved';

  const statusChip =
    editor.status === 'changes'
      ? { cls: 'gha-status--draft', text: 'Not yet published' }
      : editor.status === 'published'
        ? { cls: 'gha-status--available', text: 'Published' }
        : { cls: 'gha-status--archived', text: 'Original copy' };

  const openPreview = async (device: PreviewDevice) => {
    await editor.saveNow();
    setPreviewDevice(device);
  };

  const saveDraft = async () => {
    setBusy('save');
    try {
      await editor.saveNow();
    } finally {
      setBusy(null);
    }
  };

  const publish = async () => {
    setBusy('publish');
    try {
      await editor.publish();
      toast.success(isSettings ? 'Published. The whole site now uses these settings.' : 'Published. The website is up to date.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not publish. Nothing changed on the website.');
    } finally {
      setBusy(null);
    }
  };

  const discard = async () => {
    setBusy('discard');
    try {
      await editor.discard();
      toast.success('Changes discarded. The website was not affected.');
      setConfirmDiscard(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not discard.');
    } finally {
      setBusy(null);
    }
  };

  const canPublish = editor.problems.length === 0 && (editor.status === 'changes' || editor.state === 'dirty');
  const canSave = editor.state === 'dirty' || editor.state === 'error';

  const sectionInfo = visible.map((section, index) => {
    const keys = new Set([...section.fields.map((f) => f.key), ...(section.media ?? []).map((m) => m.altKey).filter(Boolean)]);
    const problems = editor.problems.filter((p) => keys.has(p.key)).length;
    const edited =
      section.fields.filter((f) => editor.isCustom(f, locale)).length + (section.media ?? []).filter((m) => editor.media[m.slot]).length;
    const untranslated = section.fields.filter((f) => editor.needsTranslation(f, locale)).length;
    return { section, next: visible[index + 1], problems, edited, untranslated };
  });

  const actions = (
    <>
      {hasPreview ? (
        <button type="button" className="gha-btn gha-btn--secondary" onClick={() => void openPreview('desktop')}>
          <Eye size={16} aria-hidden />
          Preview
        </button>
      ) : null}
      <button type="button" className="gha-btn gha-btn--secondary" disabled={!canSave || busy !== null} onClick={() => void saveDraft()}>
        {busy === 'save' || editor.state === 'saving' ? <Loader2 size={16} className="gha-spin" aria-hidden /> : null}
        Save draft
      </button>
      <button
        type="button"
        className="gha-btn gha-btn--primary"
        disabled={!canPublish || busy !== null}
        aria-describedby={editor.problems.length ? 'gha-content-problems' : undefined}
        onClick={() => void publish()}
      >
        {busy === 'publish' ? <Loader2 size={16} className="gha-spin" aria-hidden /> : <Send size={16} aria-hidden />}
        Publish
      </button>
    </>
  );

  return (
    <div className="gha-studio-page">
      <header className="gha-editor-head gha-studio-head" ref={headRef}>
        <div className="gha-editor-head__row">
          <Link className="gha-headback" to={admin(isSettings ? '/settings' : '/content')} aria-label={isSettings ? 'Back to Settings' : 'Back to Website pages'} title={isSettings ? 'Back to Settings' : 'Back to Website pages'}>
            <ArrowLeft size={19} aria-hidden />
          </Link>
          <div className="gha-editor-head__id">
            <h1 className="gha-editor-head__title">{heading}</h1>
            <div className="gha-editor-head__meta">
              <span className={`gha-status ${statusChip.cls}`}>{statusChip.text}</span>
              <span className="gha-save" data-state={saveState} role="status" aria-live="polite">
                <span className="gha-save__dot" aria-hidden />
                {saveLabel}
              </span>
            </div>
          </div>
          <div className="gha-editor-head__actions gha-studio-head__actions">
            {editor.status === 'changes' ? (
              <button type="button" className="gha-btn gha-btn--ghost" onClick={() => setConfirmDiscard(true)}>
                <Undo2 size={16} aria-hidden />
                Discard changes
              </button>
            ) : null}
            {actions}
          </div>
        </div>
      </header>

      <p className="gha-studio-intro">
        {intro ?? page.summary} Changes are kept as a draft until you publish; visitors keep seeing the current page.
      </p>

      {editor.state === 'conflict' ? (
        <div className="gha-alert gha-studio-alert" role="alert">
          <div>
            <span className="gha-alert__title">Not saved: this page was changed somewhere else</span>
            <span>Reload to see the latest version. Nothing was overwritten.</span>
            <div style={{ marginTop: 12 }}>
              <button type="button" className="gha-btn gha-btn--secondary gha-btn--sm" onClick={() => window.location.reload()}>
                Reload
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {editor.state === 'error' ? (
        <div className="gha-alert gha-studio-alert" role="alert">
          <div>
            <span className="gha-alert__title">Couldn’t save</span>
            <span>{editor.message}</span>
            <div style={{ marginTop: 12 }}>
              <button type="button" className="gha-btn gha-btn--secondary gha-btn--sm" onClick={() => void editor.saveNow()}>
                Try again
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {editor.problems.length ? (
        <div className="gha-alert gha-alert--gold gha-studio-alert" id="gha-content-problems">
          <div>
            <span className="gha-alert__title">Before publishing</span>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              {editor.problems.map((p) => (
                <li key={`${p.key}-${p.locale}-${p.message}`}>
                  <button type="button" className="gha-textlink" onClick={() => {
                      setLocale(p.locale);
                      goToSection(visible.find((section) => section.fields.some((f) => f.key === p.key))?.id ?? openSection, p.key);
                    }}>
                    {p.label} {p.message}.
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="gha-studio" data-preview={hasPreview && livePreview ? 'on' : 'off'} data-device={sideDevice}>
        <div className="gha-studio-main">
          <div className="gha-studio-lang">
            <div className="gha-tabs" role="group" aria-label="Language">
              {CONTENT_LOCALES.map((code) => {
                const count = editor.translationCounts[code];
                return (
                  <button key={code} type="button" className="gha-tab" aria-pressed={locale === code} onClick={() => setLocale(code)}>
                    {LOCALE_LABEL[code]}
                    {count ? (
                      <span className="gha-nav__count gha-nav__count--alert" aria-label={`${count} need translation`}>
                        {count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            <p className="gha-hint">
              {locale === 'en'
                ? 'English is the main version. Other languages keep their approved translation until you change them.'
                : `Editing the ${LOCALE_LABEL[locale]} version. Fields marked “Needs translation” changed in English and still show the older ${LOCALE_LABEL[locale]} text.`}
            </p>
          </div>

          <div className="gha-sections">
            {sectionInfo.map(({ section, next, problems, edited, untranslated }) => {
              const open = !single || openSection === section.id;
              const bodyId = `section-body-${section.id}`;
              const state = problems ? `${problems} to correct` : untranslated ? `${untranslated} to translate` : edited ? `${edited} edited` : '';
              return (
                <section key={section.id} id={`section-${section.id}`} className="gha-scard" data-open={open || undefined} aria-labelledby={`section-title-${section.id}`}>
                  <h2 className="gha-scard__title" id={`section-title-${section.id}`}>
                    <button
                      type="button"
                      className="gha-scard__toggle"
                      disabled={!single}
                      aria-expanded={open}
                      aria-controls={bodyId}
                      onClick={() => {
                        if (open) {
                          setOpenSection('');
                          return;
                        }
                        goToSection(section.id);
                        showSection(section);
                      }}
                    >
                      <span className="gha-scard__name">{section.title}</span>
                      <span className="gha-scard__state" data-state={problems || untranslated ? 'attention' : edited ? 'edited' : undefined}>
                        {state}
                      </span>
                      {single ? <ChevronDown size={18} aria-hidden /> : null}
                    </button>
                  </h2>
                  <Reveal open={open} id={bodyId}>
                    <div className="gha-scard__body">
                        {section.lead || section.link ? (
                          <p className="gha-scard__lead">
                            {section.lead}{' '}
                            {section.link ? (
                              <Link className="gha-textlink" to={admin(section.link.to)}>
                                {section.link.label}
                              </Link>
                            ) : null}
                          </p>
                        ) : null}
                        {fieldGroups(section).map(({ group, fields }) => (
                          <fieldset key={group || section.id} className="gha-fgroup">
                            {group ? <legend className="gha-fgroup__label">{group}</legend> : null}
                            <div className="gha-fgroup__fields">
                              {fields.map((field) => (
                                <div
                                  key={field.key}
                                  data-field={field.key}
                                  data-wide={field.kind === 'text' || undefined}
                                  onFocus={() => setTarget({ anchor: section.anchor, part: section.id, texts: [editor.valueOf(field, locale)], field: field.key, mark: true })}
                                >
                                  <ContentField field={field} locale={locale} editor={editor} />
                                </div>
                              ))}
                            </div>
                          </fieldset>
                        ))}
                        {section.media?.length ? (
                          <fieldset className="gha-fgroup">
                            {section.fields.length ? <legend className="gha-fgroup__label">{section.media.length > 1 ? 'Photographs' : 'Photograph'}</legend> : null}
                            <div className="gha-media-grid">
                              {section.media.map((media) => (
                                <div key={media.slot} data-field={media.slot} onFocus={() => setTarget({ anchor: section.anchor, part: section.id, field: media.slot })}>
                                  <MediaSlot def={media} locale={locale} editor={editor} />
                                </div>
                              ))}
                            </div>
                          </fieldset>
                        ) : null}
                        {single && next ? (
                          <button
                            type="button"
                            className="gha-scard__next"
                            onClick={() => {
                              goToSection(next.id);
                              showSection(next);
                            }}
                          >
                            Next: {next.title}
                            <ArrowRight size={16} aria-hidden />
                          </button>
                        ) : null}
                    </div>
                  </Reveal>
                </section>
              );
            })}
          </div>

          {footer}
        </div>

        {hasPreview && livePreview ? (
          <LivePreview
            key={`${locale}${examplePath ?? ''}`}
            url={`${previewUrl}&cms-edit=1`}
            content={live}
            target={target}
            device={sideDevice}
            onDevice={setSideDevice}
            onPick={pick}
            onHide={toggleLivePreview}
          />
        ) : null}
      </div>

      {hasPreview && !livePreview ? (
        <button type="button" className="gha-studio-show-preview" onClick={toggleLivePreview}>
          <Eye size={16} aria-hidden />
          Show live preview
        </button>
      ) : null}

      {/* Phones: the actions stay within reach of the thumb. */}
      <div className="gha-studio-bar" role="group" aria-label="Page actions">
        <span className="gha-save gha-studio-bar__state" data-state={saveState} aria-hidden>
          <span className="gha-save__dot" />
          {saveLabel}
        </span>
        <div className="gha-studio-bar__buttons">{actions}</div>
      </div>

      <PreviewDialog
        open={previewDevice !== null}
        onOpenChange={(open) => !open && setPreviewDevice(null)}
        url={previewUrl}
        isPrivate={false}
        initialDevice={previewDevice ?? 'desktop'}
        note="Your saved draft, exactly as visitors would see it once published. Nothing is published by previewing."
      />
      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Discard the unpublished changes?"
        description="The draft is removed and the editor goes back to what visitors see now. The website itself is not affected."
        confirmLabel="Discard changes"
        tone="danger"
        busy={busy === 'discard'}
        onConfirm={() => void discard()}
      />
    </div>
  );
}

/** A published opportunity or note to show shared wording on; the page itself when there is none yet. */
function useExamplePath(kind: SectionDef['preview']): string | undefined {
  const opportunities = useOpportunities();
  const notes = useNotesList();
  if (kind === 'missing') return '/page-not-found';
  if (kind === 'opportunity') {
    const one = opportunities.data?.find((item) => item.visibility === 'public' && isLive(item.status) && item.id);
    return one ? `/property/${one.id}` : undefined;
  }
  if (kind === 'note') {
    const one = notes.data?.find((item) => item.status === 'published' && item.slug);
    return one ? `/intelligence/${one.slug}` : undefined;
  }
  return undefined;
}

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';


/** Fields in the runs their schema headings describe. */
function fieldGroups(section: SectionDef): { group: string; fields: FieldDef[] }[] {
  const groups: { group: string; fields: FieldDef[] }[] = [];
  for (const field of section.fields) {
    if (field.group || !groups.length) groups.push({ group: field.group ?? '', fields: [] });
    groups[groups.length - 1].fields.push(field);
  }
  return groups;
}

type EditorApi = ReturnType<typeof useContentEditor>;

function ContentField({ field, locale, editor }: { field: FieldDef; locale: ContentLocale; editor: EditorApi }) {
  const value = editor.valueOf(field, locale);
  const custom = editor.isCustom(field, locale);
  const needs = editor.needsTranslation(field, locale);
  const english = needs ? editor.valueOf(field, 'en') : '';
  const original = originalValue(field.key, field.shared ? '*' : locale);
  const hints = [
    field.help,
    field.lines ? 'Press Enter for a new line, as on the page.' : '',
    field.shared ? 'The same in every language.' : '',
    !original && !field.shared ? 'Only shown on the site once filled in.' : '',
  ].filter(Boolean);
  const problem = editor.problems.find((p) => p.key === field.key && (field.shared || p.locale === locale));
  /** Line breaks are kept as "|" with the site's own copy; here they are simply lines. */
  const [emptied, setEmptied] = useState(false);
  const shown = emptied ? '' : field.lines ? value.split('|').join('\n') : value;
  const store = (text: string) => {
    // An empty field means "the original"; while someone is still typing it stays empty.
    setEmptied(text.trim() === '');
    editor.setField(field, locale, field.lines ? text.split(/\r?\n/).join('|') : text);
  };
  const tidy = () => {
    setEmptied(false);
    if (!field.lines) return;
    const clean = value.split('|').map((part) => part.trim()).filter(Boolean).join('|');
    if (clean !== value) editor.setField(field, locale, clean);
  };
  const aside = (
    <span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
      {needs ? <span className="gha-soon">Needs translation</span> : null}
      {!needs && locale !== 'en' && !field.shared && custom ? <span className="gha-meta">Translated</span> : null}
      {custom && original ? (
        <button
          type="button"
          className="gha-restore"
          onClick={() => {
            setEmptied(false);
            editor.restoreField(field, locale);
          }}
        >
          <RotateCcw size={13} aria-hidden />
          Restore original
          <span className="gha-sr-only"> for {field.label}</span>
        </button>
      ) : null}
    </span>
  );

  return (
    <Field
      label={field.label}
      required={field.required}
      optional={!field.required && !original}
      hint={hints.join(' ') || undefined}
      error={problem && (value.trim() || field.required) ? `${field.label} ${problem.message}.` : undefined}
      aside={aside}
    >
      {(control) => (
        <>
          {field.kind === 'text' ? (
            <textarea
              {...control}
              className="gha-textarea"
              rows={field.lines ? Math.max(2, shown.split('\n').length) : Math.min(8, Math.max(2, Math.ceil(value.length / 62)))}
              maxLength={field.max ? field.max + 200 : 4000}
              value={shown}
              placeholder={original.split('|').join(field.lines ? '\n' : '|') || undefined}
              onChange={(event) => store(event.target.value)}
              onBlur={tidy}
            />
          ) : (
            <input
              {...control}
              className="gha-input"
              type={field.kind === 'email' ? 'email' : field.kind === 'url' ? 'url' : field.kind === 'number' ? 'number' : 'text'}
              inputMode={field.kind === 'phone' ? 'tel' : field.kind === 'number' ? 'numeric' : undefined}
              min={field.min}
              max={field.kind === 'number' ? field.max : undefined}
              value={shown}
              placeholder={original || undefined}
              onChange={(event) => store(event.target.value)}
              onBlur={tidy}
            />
          )}
          {needs ? (
            <p className="gha-hint" style={{ marginTop: 6 }}>
              English now reads: “{field.lines ? english.split('|').join(' ') : english}”
            </p>
          ) : null}
        </>
      )}
    </Field>
  );
}

/** The whole photograph: a click marks what must stay in view when screens crop it. */
function FocusPicker({ src, value, onChange }: { src: string; value?: string; onChange: (focus: string) => void }) {
  const [x, y] = (value ?? '50% 50%').split(' ').map((part) => parseFloat(part));
  return (
    <div className="gha-focus">
      <p className="gha-focus__label">Click what should stay in view</p>
      <div
        className="gha-focus__photo"
        onClick={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const at = (part: number) => `${Math.round(Math.min(1, Math.max(0, part)) * 100)}%`;
          onChange(`${at((event.clientX - box.left) / box.width)} ${at((event.clientY - box.top) / box.height)}`);
        }}
      >
        <MediaImg src={src} alt="" />
        <span className="gha-focus__mark" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden />
      </div>
    </div>
  );
}

function MediaSlot({ def, locale, editor }: { def: MediaDef; locale: ContentLocale; editor: EditorApi }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const current = editor.media[def.slot];
  const original = ORIGINAL_MEDIA[def.slot] ?? '';
  const shown = current?.url || original;

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const url = await editor.upload(file);
      editor.setImage(def.slot, { url, focus: current?.focus });
      toast.success(`${def.label} ${current ? 'replaced' : 'uploaded'}. Publish to show it on the website.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not upload this image.');
    } finally {
      setUploading(false);
    }
  };

  const altField: FieldDef | null = def.altKey
    ? { key: def.altKey, label: 'Image description', kind: 'line', max: 200, help: 'For screen readers and search engines. Say what the photograph shows.' }
    : null;

  return (
    <figure className="gha-mcard">
      <div className="gha-mcard__frame">
        {shown ? (
          <MediaImg src={shown} alt="" className="gha-mcard__img" style={{ objectPosition: current?.focus || 'center' }} />
        ) : (
          <span className="gha-mcard__empty">No image yet</span>
        )}
        <span className="gha-mcard__badge">{current ? 'Your photograph' : 'Original'}</span>
      </div>
      <figcaption className="gha-mcard__body">
        <span className="gha-mcard__label">{def.label}</span>
        {def.help ? <p className="gha-mcard__help">{def.help}</p> : null}
        <div className="gha-mcard__actions">
          <button type="button" className="gha-btn gha-btn--secondary gha-btn--sm" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 size={14} className="gha-spin" aria-hidden /> : <ImagePlus size={14} aria-hidden />}
            {uploading ? 'Uploading…' : 'Replace'}
            <span className="gha-sr-only"> for {def.label}</span>
          </button>
          {current ? (
            <button type="button" className="gha-btn gha-btn--ghost gha-btn--sm" onClick={() => editor.setImage(def.slot, null)}>
              <RotateCcw size={14} aria-hidden />
              Original
              <span className="gha-sr-only"> photograph for {def.label}</span>
            </button>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept={IMAGE_TYPES.join(',')}
          className="gha-sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void upload(file);
          }}
        />
        {def.focal !== false && current ? (
          <FocusPicker src={current.url} value={current.focus} onChange={(focus) => editor.setImage(def.slot, { ...current, focus })} />
        ) : null}
        {def.focal !== false && current ? (
          <Field label="Or choose a side">
            {(control) => (
              <Select
                {...control}
                value={current.focus ?? ''}
                options={[
                  ...(current.focus && !FOCUS_OPTIONS.some((option) => option.value === current.focus) ? [{ value: current.focus, label: 'The point chosen above' }] : []),
                  ...FOCUS_OPTIONS,
                ]}
                onChange={(focus) => editor.setImage(def.slot, { ...current, focus: focus || undefined })}
              />
            )}
          </Field>
        ) : null}
        {altField ? <ContentField field={altField} locale={locale} editor={editor} /> : null}
      </figcaption>
    </figure>
  );
}
