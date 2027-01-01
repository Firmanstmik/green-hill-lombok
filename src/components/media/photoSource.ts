/** Widths every bundled photograph is also made in at build time (scripts/fast-start.ts). */
export const LADDER = [480, 800, 1200, 1600];

declare global {
  interface Window {
    /** file name → natural width and height; filled in by the build, absent in development. */
    __ghPhotos?: Record<string, [number, number]>;
    __ghCss?: Promise<void>;
  }
}

const UPLOADED = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//;
/** An uploaded photograph's shape is unknown until it arrives; landscape is the usual one. */
const USUAL: [number, number] = [1600, 1067];

type Sized = { natural: [number, number]; at: (width: number) => string; widths: number[] };

/** The smaller versions a photograph has, or null when there is only the one file. */
export function sizesOf(src: string): Sized | null {
  if (typeof window === 'undefined' || !window.__ghPhotos) return null;
  if (UPLOADED.test(src)) {
    // Vercel resizes uploads on its own address only.
    if (/^(localhost|127\.|\[)/.test(window.location.hostname)) return null;
    return { natural: USUAL, widths: LADDER.slice(0, 3), at: (w) => `/_vercel/image?url=${encodeURIComponent(src)}&w=${w}&q=75` };
  }
  const natural = window.__ghPhotos[src.split('/').pop() ?? ''];
  if (!natural) return null;
  return { natural, widths: LADDER.filter((w) => w < natural[0] * 0.9), at: (w) => `${src}.w${w}.webp` };
}

type Connection = { saveData?: boolean; effectiveType?: string };

/** Screen pixels worth filling: twice is as sharp as an eye can tell; less when data is scarce. */
export function density(): number {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const scarce = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? '');
  return Math.min(window.devicePixelRatio || 1, scarce ? 1.5 : 2);
}

/** The width a photograph is drawn at, including the part `object-fit: cover` cuts away. */
export function drawnWidth(box: { width: number; height: number }, [w, h]: [number, number], cover: boolean): number {
  if (!box.width) return window.innerWidth;
  return cover ? Math.max(box.width, (box.height * w) / h) : box.width;
}

/** The smallest file that is still sharp at `width` screen pixels; the original when none is. */
export function pick(src: string, sized: Sized, width: number): string {
  // A few percent short cannot be seen.
  const fit = sized.widths.find((w) => w >= width * 0.94);
  return fit ? sized.at(fit) : src;
}
