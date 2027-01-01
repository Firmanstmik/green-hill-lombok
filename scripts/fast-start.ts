import path from 'node:path';
import type { Plugin } from 'vite';

/** Widths a photograph is also made in. The phone or laptop takes the smallest that is still sharp. */
const LADDER = [480, 800, 1200, 1600];
/** index.html opens with this logo; it travels inside the page itself, so there is nothing to wait for. */
const BOOT_LOGO = 'src/assets/greenhill/hero/green-hill-logo-solid-168.webp';
/** Small pictures (logos, icons) stay as they are. */
const WORTH_BYTES = 30_000;

/** Which page code belongs to which address (after the language). */
const PAGES: [pattern: string, page: string][] = [
  ['^$', 'Index'],
  ['^properties$', 'Properties'],
  ['^property/', 'PropertyDetail'],
  ['^private$', 'Private'],
  ['^private/', 'PropertyDetail'],
  ['^enquire$', 'Enquire'],
  ['^about$', 'About'],
  ['^intelligence$', 'Blog'],
  ['^intelligence/', 'BlogPost'],
  ['^buying-in-lombok$', 'BuyingInLombok'],
  ['^why-lombok$', 'WhyLombok'],
];

type Chunk = { type: 'chunk'; fileName: string; facadeModuleId: string | null; imports: string[]; isEntry: boolean; name: string };
type Asset = { type: 'asset'; fileName: string; names?: string[]; name?: string; source: string | Uint8Array };

/**
 * Makes the first visit quick on a slow phone (build only):
 *  - every photograph is also written in smaller widths, listed for `Photo`;
 *  - the page's own code, fonts and first photograph are asked for at once,
 *    instead of one after the other;
 *  - the stylesheet no longer holds back the logo that index.html shows first.
 */
export function fastStart(supabaseUrl: string): Plugin {
  const photos: Record<string, [number, number]> = {};
  return {
    name: 'green-hill-fast-start',
    apply: 'build',
    enforce: 'pre',
    async generateBundle(_options, bundle) {
      const { default: sharp } = await import('sharp');
      const assets = Object.values(bundle).filter(
        (file) => file.type === 'asset' && /\.(webp|jpe?g|png)$/.test(file.fileName) && file.source.length > WORTH_BYTES,
      ) as unknown as Asset[];
      const queue = [...assets];
      const worker = async () => {
        for (let file = queue.pop(); file; file = queue.pop()) {
          const source = Buffer.from(file.source as Uint8Array);
          const { width = 0, height = 0 } = await sharp(source).metadata();
          const widths = LADDER.filter((w) => w < width * 0.9);
          if (!widths.length) continue;
          const made = await Promise.all(
            widths.map((w) => sharp(source).resize({ width: w }).webp({ quality: 78, effort: 4, smartSubsample: true }).toBuffer()),
          );
          made.forEach((data, i) => {
            this.emitFile({ type: 'asset', fileName: `${file!.fileName}.w${widths[i]}.webp`, source: data });
          });
          photos[path.posix.basename(file.fileName)] = [width, height];
        }
      };
      await Promise.all(Array.from({ length: 4 }, worker));
    },
    transformIndexHtml: {
      order: 'post',
      async handler(html, ctx) {
        if (!ctx.bundle) return html;
        const files = Object.values(ctx.bundle) as unknown as (Chunk | Asset)[];
        const chunks = new Map(files.filter((f): f is Chunk => f.type === 'chunk').map((c) => [c.fileName, c]));
        const entry = [...chunks.values()].find((c) => c.isEntry);
        const follow = (name: string, seen: Set<string>) => {
          if (seen.has(name) || !chunks.has(name)) return seen;
          seen.add(name);
          chunks.get(name)!.imports.forEach((next) => follow(next, seen));
          return seen;
        };
        const atStart = entry ? follow(entry.fileName, new Set()) : new Set<string>();
        const pages = PAGES.map(([pattern, page]) => {
          const chunk = [...chunks.values()].find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(`/src/pages/${page}.tsx`));
          return [pattern, chunk ? [...follow(chunk.fileName, new Set())].filter((f) => !atStart.has(f)) : []];
        });
        const asset = (start: string) =>
          files.find((f) => f.type === 'asset' && path.posix.basename(f.fileName).startsWith(start) && !path.posix.basename(f.fileName).startsWith(`${start}phone-`) && !/\.w\d+\.webp$/.test(f.fileName))?.fileName;
        const data = {
          pages,
          languages: Object.fromEntries(['id', 'nl', 'es'].map((l) => {
            const words = [...chunks.values()].find((c) => c.facadeModuleId?.replace(/\\/g, '/').endsWith(`/translations/${l}.ts`));
            return [l, words ? [...follow(words.fileName, new Set())].filter((f) => !atStart.has(f)) : []];
          })),
          // What a phone shows first on these pages, in the width `Photo` picks there.
          first: { properties: `${asset('green-hill-hero-ridge-')}.w800.webp`, private: `${asset('private-hero-')}.w1600.webp` },
          hero: [asset('green-hill-hero-garden-phone-'), asset('green-hill-hero-garden-')],
        };
        const fonts = ['figtree-latin-', 'playfair-latin-'].map((start) =>
          files.find((f) => f.type === 'asset' && path.posix.basename(f.fileName).startsWith(start) && !path.posix.basename(f.fileName).startsWith(`${start}ext`))?.fileName,
        );
        const head = [
          supabaseUrl ? `<link rel="preconnect" href="${new URL(supabaseUrl).origin}" crossorigin />` : '',
          ...fonts.filter(Boolean).map((f) => `<link rel="preload" as="font" type="font/woff2" href="/${f}" crossorigin />`),
          `<script>(function(d){window.__ghPhotos=${JSON.stringify(photos)};window.__ghCss=new Promise(function(r){window.__ghCssReady=r});`
            + `var s=location.pathname.split('/').filter(Boolean),l=/^(en|id|nl|es)$/.test(s[0])?s.shift():'',p=s.join('/');`
            + `function add(rel,href,as){if(!href)return;var e=document.createElement('link');e.rel=rel;e.href='/'+href;if(as){e.as=as;e.fetchPriority='high'}else e.crossOrigin='';document.head.appendChild(e)}`
            + `(d.languages[l]||[]).forEach(function(f){add('modulepreload',f)});`
            + `for(var i=0;i<d.pages.length;i++)if(new RegExp(d.pages[i][0]).test(p)){d.pages[i][1].forEach(function(f){add('modulepreload',f)});break}`
            + `var m=matchMedia('(max-width: 639px)').matches;if(!p)add('preload',d.hero[m?0:1],'image');else if(m)add('preload',d.first[p],'image');`
            + `})(${JSON.stringify(data)})</script>`,
        ].filter(Boolean).join('\n    ');
        const { default: sharp } = await import('sharp');
        const logo = (await sharp(BOOT_LOGO).resize({ width: 300 }).webp({ quality: 60, alphaQuality: 70, effort: 6 }).toBuffer()).toString('base64');
        return html
          .replace(/(<div class="gh-boot"><img src=")[^"]+/, `$1data:image/webp;base64,${logo}`)
          .replace(/<link rel="stylesheet"([^>]*?)href="([^"]+)"([^>]*)>/, (_all, a, href, b) =>
            `<link rel="preload" as="style"${a}href="${href}"${b}>\n    <link rel="stylesheet"${a}href="${href}"${b} media="print" onload="this.media='all';__ghCssReady()" onerror="__ghCssReady()">`)
          .replace(/<meta name="viewport"[^>]*>/, (viewport) => `${viewport}\n    ${head}`);
      },
    },
  };
}
