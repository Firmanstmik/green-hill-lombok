// @vitest-environment node
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const BASE = 'https://ref.supabase.co';
const PHOTO = `${BASE}/storage/v1/object/public/site-media/content/a.webp`;
const photo = readFileSync('src/assets/greenhill/notes/note-beach.webp');

type Answer = { statusCode: number; headers: Record<string, string>; body?: Buffer };
async function ask(query: string, tables: Record<string, unknown[]>) {
  const fetched: string[] = [];
  vi.stubGlobal('fetch', async (input: string) => {
    fetched.push(input);
    if (input.includes('/rest/v1/')) return new Response(JSON.stringify(tables[new URL(input).pathname.split('/').pop() ?? ''] ?? []));
    return new Response(new Uint8Array(photo));
  });
  const path = '../../api/og.js';
  const { default: handler } = await import(/* @vite-ignore */ path);
  const answer: Answer = { statusCode: 0, headers: {} };
  await handler({ url: `/api/og?${query}` }, {
    set statusCode(code: number) { answer.statusCode = code; },
    setHeader: (key: string, value: string) => { answer.headers[key] = value; },
    end: (body?: Buffer) => { answer.body = body; },
  });
  return { ...answer, fetched };
}

describe('the picture of a shared link', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_SUPABASE_URL', BASE);
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'anon');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('is a 1200×630 JPEG light enough for WhatsApp, from the published note', async () => {
    const answer = await ask('note=questions-before-the-view', { notes: [{ cover_image: PHOTO, og_image: null }] });
    expect(answer.statusCode).toBe(200);
    expect(answer.headers['content-type']).toBe('image/jpeg');
    expect(answer.fetched[0]).toContain('status=eq.published');
    expect(answer.body!.length).toBeLessThan(300 * 1024);
    expect(await sharp(answer.body).metadata()).toMatchObject({ format: 'jpeg', width: 1200, height: 630 });
  });

  it('asks for public, live opportunities only', async () => {
    const answer = await ask('property=ridge-plot', { properties: [{ images: [{ url: PHOTO }] }] });
    expect(answer.statusCode).toBe(200);
    expect(answer.fetched[0]).toContain('visibility=eq.public');
  });

  it('never fetches an address outside our own storage, and shows the ready-made picture instead', async () => {
    for (const cover of ['https://evil.example/a.webp', 'http://169.254.169.254/', 'private-media:content/a.webp', `${BASE}.evil.example/storage/v1/object/public/a.webp`, '']) {
      const answer = await ask('note=a', { notes: [{ cover_image: cover }] });
      expect(answer.statusCode).toBe(302);
      expect(answer.headers.location).toBe('/share/intelligence.jpg');
      expect(answer.fetched.filter((u) => !u.startsWith(`${BASE}/rest/`))).toEqual([]);
    }
    expect((await ask('page=whyLombok),x&slot=a', {})).headers.location).toBe('/share/home.jpg');
  });
});
