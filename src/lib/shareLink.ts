export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

/**
 * Shares a page through the device share sheet, or copies its link.
 * Never throws: the caller only decides what to show.
 */
export async function shareLink(payload: { url: string; title: string; text?: string }): Promise<ShareOutcome> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: payload.title, text: payload.text || payload.title, url: payload.url });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
      // Fall through to copying the link.
    }
  }
  try {
    await navigator.clipboard.writeText(payload.url);
    return 'copied';
  } catch {
    if (typeof document === 'undefined') return 'failed';
    const area = document.createElement('textarea');
    area.value = payload.url;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok ? 'copied' : 'failed';
  }
}
