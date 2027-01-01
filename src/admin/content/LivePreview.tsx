import { useCallback, useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone } from '../ui/icons';
import type { FromPreview, PreviewTarget, ToPreview } from '@/content/previewBridge';

export type SideDevice = 'phone' | 'desktop';
const SIDE_WIDTH: Record<SideDevice, number> = { phone: 390, desktop: 1360 };
export type Pick = Extract<FromPreview, { type: 'gh-cms:pick' }>;

const LIVE_PREVIEW_KEY = 'gh-admin-live-preview';
function readLivePreviewPref(): boolean {
  try {
    return localStorage.getItem(LIVE_PREVIEW_KEY) !== 'off';
  } catch {
    return true;
  }
}
function writeLivePreviewPref(on: boolean) {
  try {
    localStorage.setItem(LIVE_PREVIEW_KEY, on ? 'on' : 'off');
  } catch {
    // Private windows may refuse storage; the choice simply is not remembered.
  }
}

/** Whether the preview is shown beside the editor; the choice is remembered. */
export function useLivePreviewPref(): [boolean, () => void] {
  const [on, setOn] = useState(readLivePreviewPref);
  const toggle = () =>
    setOn((value) => {
      writeLivePreviewPref(!value);
      return !value;
    });
  return [on, toggle];
}

/** Sticky pieces sit below the page header, whatever its height. */
export function useHeadHeight(ready: boolean) {
  const head = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = head.current;
    if (!node) return;
    const set = () => document.documentElement.style.setProperty('--gha-head-h', `${node.offsetHeight}px`);
    set();
    const observer = new ResizeObserver(set);
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);
  return head;
}

/**
 * The real public page (same components, same CSS) beside the editor. It shows
 * what is being typed as it is typed, follows the field being edited, and a
 * click on the page opens the field behind it.
 */
export function LivePreview({
  url,
  content,
  target,
  device,
  onDevice,
  onPick,
  onHide,
}: {
  url: string;
  /** What is being typed: a page's words, or a note. */
  content: ToPreview;
  target: PreviewTarget | null;
  device: SideDevice;
  onDevice: (device: SideDevice) => void;
  onPick: (message: Pick) => void;
  onHide: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const pickRef = useRef(onPick);
  pickRef.current = onPick;

  const post = useCallback((message: ToPreview) => frame.current?.contentWindow?.postMessage(message, window.location.origin), []);

  useEffect(() => {
    const receive = (event: MessageEvent<FromPreview>) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'gh-cms:ready') setReady(true);
      if (event.data?.type === 'gh-cms:pick') pickRef.current(event.data);
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => post(content), 90);
    return () => window.clearTimeout(timer);
  }, [ready, content, post]);

  // At once, while the page still holds the words the field had when it was chosen.
  const latest = useRef(target);
  latest.current = target;
  useEffect(() => {
    if (ready && target) post({ type: 'gh-cms:show', target });
  }, [ready, target, post]);
  // The page is laid out again at another width: find the place once more.
  useEffect(() => {
    const timer = window.setTimeout(() => latest.current && post({ type: 'gh-cms:show', target: latest.current }), 220);
    return () => window.clearTimeout(timer);
  }, [device, ready, post]);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setSize({ width: node.clientWidth, height: node.clientHeight }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const width = SIDE_WIDTH[device];
  const scale = size.width ? Math.min(1, size.width / width) : 1;

  return (
    <aside className="gha-live" aria-label="Live preview">
      <div className="gha-live__bar">
        <p className="gha-live__title">
          Live preview
          <span className="gha-live__note">Click any text or photograph to edit it</span>
        </p>
        <div className="gha-live__devices" role="group" aria-label="Preview size">
          <button type="button" className="gha-live__device" aria-pressed={device === 'phone'} onClick={() => onDevice('phone')} aria-label="Phone" title="Phone">
            <Smartphone size={17} aria-hidden />
          </button>
          <button type="button" className="gha-live__device" aria-pressed={device === 'desktop'} onClick={() => onDevice('desktop')} aria-label="Computer" title="Computer">
            <Monitor size={17} aria-hidden />
          </button>
          <button type="button" className="gha-live__hide" onClick={onHide}>
            Hide
          </button>
        </div>
      </div>
      <div className="gha-live__stage" ref={stage} data-loading={!ready || undefined}>
        <iframe
          ref={frame}
          src={url}
          title="Live preview of this page"
          style={{ width, height: size.height / scale, transform: `scale(${scale})`, marginLeft: Math.max(0, (size.width - width * scale) / 2) }}
        />
      </div>
    </aside>
  );
}
