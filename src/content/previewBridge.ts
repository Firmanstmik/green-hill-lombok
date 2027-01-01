import { LIVE_OPPORTUNITY } from '@/lib/opportunityPreview';
import type { MediaValue } from './types';

/**
 * The conversation between the content editor and the real page in its live
 * preview (an iframe on the same address). The editor sends what is being
 * typed; the page answers with what was clicked. Both sides accept messages
 * only from each other, and the page listens only in the admin's preview.
 */
export type LiveDraft = { page: string; values: Record<string, Record<string, string>>; media: Record<string, MediaValue> };
export type PreviewTarget = {
  /** The section's place on the page. */
  anchor?: string;
  /** Texts to look for, best first. */
  texts?: string[];
  /** Field being edited, for the parts that are folded away. */
  field?: string;
  /** Section being edited. */
  part?: string;
  mark?: boolean;
};
/** `note` and `opportunity` are the record's row as it would be saved. */
export type ToPreview = { type: 'gh-cms:opportunity'; row: Record<string, unknown> } | { type: 'gh-cms:note'; note: Record<string, unknown> } | { type: 'gh-cms:draft'; draft: LiveDraft } | { type: 'gh-cms:show'; target: PreviewTarget };
export type FromPreview = { type: 'gh-cms:ready' } | { type: 'gh-cms:pick'; texts: string[]; image?: string; anchors: string[]; control: boolean };

/** Same words, whatever the line breaks or the quotation marks the page adds: "a|b" on the form is "a b" on the page. */
export const plain = (value: string) => value.replace(/[\s|“”"\u200b\u2060]+/g, '').toLowerCase();

const STYLE = `
html[data-cms-embed] { scrollbar-width: none; }
[data-cms-embed] :is(main, footer, .gh-nav, .gh-contact-dock) :is(h1, h2, h3, h4, p, b, blockquote, figcaption, img, a, button):hover { outline: 1.5px dashed rgba(185, 140, 70, 0.75); outline-offset: 4px; cursor: pointer; }
[data-cms-embed] :is(h1, h2, h3, h4, p, b, blockquote, figcaption, a):has(:is(p, b, img, a, blockquote):hover) { outline: none; }
[data-cms-mark] { outline: 2px solid #b98c46 !important; outline-offset: 6px; border-radius: 4px; }
[data-cms-embed] .gh-hero__word { animation: none !important; opacity: 1 !important; }
[data-cms-embed] .gh-hero__voice { display: none; }
[data-cms-field="founder.invite"] .gh-welcome__invite { grid-template-rows: 1fr !important; }
[data-cms-field="founder.invite"] .gh-welcome__invite i { opacity: 1 !important; translate: none !important; }
[data-cms-embed]:not([data-cms-part="panel"]) .gh-contact-dock { display: none; }
[data-cms-embed] .gh-nav { translate: none !important; transform: none !important; }
[data-cms-field^="about.page.approach.items"] .gh-ab-card { --rows: 1fr !important; --say: 1 !important; }
`;

/** Starts the page's side. Returns how to stop it. */
export function startPreview(onDraft: (draft: LiveDraft) => void, onNote: (note: Record<string, unknown>) => void): () => void {
  const root = document.documentElement;
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);
  root.dataset.cmsEmbed = '';
  let marked: HTMLElement | null = null;

  const find = (scope: Element, texts: string[]) => {
    for (const text of texts) {
      const wanted = plain(text);
      if (!wanted) continue;
      const hits = [...scope.querySelectorAll<HTMLElement>('*')].filter((el) => (el.textContent?.length ?? 0) < text.length * 3 + 40 && plain(el.textContent ?? '') === wanted);
      // The innermost match; words kept for screen readers stand for the element around them.
      for (let el: HTMLElement | null = hits[hits.length - 1] ?? null; el && el !== scope; el = el.parentElement) {
        if (el.offsetWidth > 2 && el.offsetHeight > 2) return el;
      }
    }
    return null;
  };

  const show = ({ anchor, texts = [], field, part, mark }: PreviewTarget) => {
    root.dataset.cmsField = field ?? '';
    root.dataset.cmsPart = part ?? '';
    if (part === 'panel') {
      // On the homepage the panel waits until the opening photograph has gone by.
      window.scrollTo({ top: Math.max(window.scrollY, window.innerHeight * 1.5) });
      window.setTimeout(() => document.querySelector<HTMLElement>('.gh-contact-dock.is-closed .gh-contact-dock__toggle')?.click(), 350);
    }
    // The price stands in two places, one for each width: take the one that shows.
    const places = anchor ? [...document.querySelectorAll<HTMLElement>(anchor)] : [];
    const section = places.find((el) => el.offsetHeight > 0) ?? places[0] ?? null;
    if (field === 'founder.story2' || field === 'founder.story3') {
      section?.querySelector<HTMLElement>('.gh-story:not([data-open]) > button')?.click();
    }
    const slide = field?.match(/hero\.slide(\d)/)?.[1];
    if (slide) section?.querySelectorAll<HTMLElement>('.gh-hero__chapters button')[Number(slide) - 1]?.click();
    const el = find(section ?? document.body, texts);
    marked?.removeAttribute('data-cms-mark');
    marked = mark ? el : null;
    marked?.setAttribute('data-cms-mark', '');
    const goal = mark || !section ? el ?? section : section;
    if (!goal || goal.closest('.gh-nav, .gh-contact-dock')) return;
    const box = goal.getBoundingClientRect();
    if (mark && el && box.top > 90 && box.bottom < window.innerHeight - 40) return;
    window.scrollTo({ top: window.scrollY + box.top - (goal === section ? 0 : window.innerHeight * 0.3), behavior: 'smooth' });
  };

  const send = (message: FromPreview) => window.parent.postMessage(message, window.location.origin);

  const receive = (event: MessageEvent<ToPreview>) => {
    if (event.origin !== window.location.origin || event.source !== window.parent) return;
    if (event.data?.type === 'gh-cms:draft') onDraft(event.data.draft);
    if (event.data?.type === 'gh-cms:opportunity') window.dispatchEvent(new CustomEvent(LIVE_OPPORTUNITY, { detail: event.data.row }));
    if (event.data?.type === 'gh-cms:note') onNote(event.data.note);
    if (event.data?.type === 'gh-cms:show') show(event.data.target);
  };

  /** A click chooses what to edit; it never leaves the page or sends anything. */
  const click = (event: MouseEvent) => {
    if (!event.isTrusted) return;
    const target = event.target as HTMLElement;
    if (target.closest('a, [type="submit"], .gh-pr-top')) {
      event.preventDefault();
      event.stopPropagation();
    }
    const texts: string[] = [];
    for (let el: HTMLElement | null = target; el && el !== document.body && texts.length < 6; el = el.parentElement) {
      const own = el.textContent?.trim() ?? '';
      if (own.length > 900) break;
      if (own) texts.push(own);
    }
    const anchors: string[] = [];
    for (let el: HTMLElement | null = target; el; el = el.parentElement) {
      if (el.id) anchors.push(`#${el.id}`);
      el.classList.forEach((name) => name.startsWith('gh-') && anchors.push(`.${name}`));
    }
    // A shade or a frame often lies over a photograph: look through it, unless words were clicked.
    const worded = [...target.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
    const under = worded ? undefined : document.elementsFromPoint(event.clientX, event.clientY).find((el) => el instanceof HTMLImageElement) as HTMLImageElement | undefined;
    send({ type: 'gh-cms:pick', texts, image: under?.src, anchors, control: Boolean(target.closest('button, [role="dialog"]')) });
  };

  window.addEventListener('message', receive);
  document.addEventListener('click', click, true);
  send({ type: 'gh-cms:ready' });
  return () => {
    window.removeEventListener('message', receive);
    document.removeEventListener('click', click, true);
    style.remove();
    delete root.dataset.cmsEmbed;
    delete root.dataset.cmsField;
    delete root.dataset.cmsPart;
    marked?.removeAttribute('data-cms-mark');
  };
}
