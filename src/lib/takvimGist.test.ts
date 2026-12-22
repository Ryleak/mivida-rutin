import { describe, expect, it } from 'vitest';
import { UYGULAMA } from './kimlik';
import {
  sabitAdres,
  TAKVIM_ANAHTARI,
  TAKVIM_DOSYASI,
  takvimAboneligiOku,
  takvimSil,
  takvimYaz,
} from './takvimGist';

const YEDEK = `${UYGULAMA.id}.json`;

/** Hesapta yalnız yedek Gist'i olan sahte GitHub. */
function sahteGithub() {
  const gistler = new Map<string, Record<string, unknown>>([['yedek', { [YEDEK]: {} }]]);
  const istekler: string[] = [];
  let n = 0;
  const yanit = (id: string) => ({
    id,
    updated_at: 't',
    files: Object.fromEntries(
      Object.keys(gistler.get(id) ?? {}).map((ad) => [
        ad,
        { raw_url: `https://gist.githubusercontent.com/biri/${id}/raw/surum${n}/${ad}` },
      ]),
    ),
  });
  const getir = ((adres: string, s: RequestInit = {}) => {
    const method = s.method ?? 'GET';
    let id = /gists\/([^?/]+)/.exec(adres)?.[1];
    if (method !== 'GET') istekler.push(`${method} ${id ?? ''}`.trim());
    if (method === 'GET' && !id)
      return Promise.resolve(Response.json([...gistler.keys()].map(yanit)));
    if (id && !gistler.has(id)) return Promise.resolve(new Response('', { status: 404 }));
    if (method === 'DELETE' && id) {
      gistler.delete(id);
      return Promise.resolve(new Response(null, { status: 204 }));
    }
    if (method !== 'GET') {
      n++;
      id ??= `g${n}`;
      const { files } = JSON.parse(s.body as string) as { files: Record<string, unknown> };
      gistler.set(id, { ...gistler.get(id), ...files });
    }
    return Promise.resolve(Response.json(yanit(id ?? '')));
  }) as typeof fetch;
  return { getir, gistler, istekler };
}

describe('takvim aboneliği', () => {
  it('takvim yedekten ayrı Gist’e yazılır, adresi güncellemede değişmez', async () => {
    const { getir, gistler, istekler } = sahteGithub();
    const bir = await takvimYaz('a', 'x1', undefined, getir);
    expect(bir.id).not.toBe('yedek');
    expect(bir.adres).toBe(
      `https://gist.githubusercontent.com/biri/${bir.id}/raw/${TAKVIM_DOSYASI}`,
    );
    const iki = await takvimYaz('a', 'x2', bir.id, getir);
    expect(iki.adres).toBe(bir.adres);
    expect(gistler.get('yedek')).toEqual({ [YEDEK]: {} });
    expect(istekler).toEqual(['POST', `PATCH ${bir.id}`]);
  });

  it('ikinci cihaz eldeki takvimi bulur', async () => {
    const { getir } = sahteGithub();
    const bir = await takvimYaz('a', 'x1', undefined, getir);
    expect((await takvimYaz('a', 'x2', undefined, getir)).id).toBe(bir.id);
  });

  it('silinmiş takvimin yerine habersiz yenisi açılmaz', async () => {
    const { getir, gistler } = sahteGithub();
    const bir = await takvimYaz('a', 'x1', undefined, getir);
    await takvimSil('a', bir.id, getir);
    expect([...gistler.keys()]).toEqual(['yedek']);
    await expect(takvimYaz('a', 'x2', bir.id, getir)).rejects.toThrow('bulunamadı');
    expect([...gistler.keys()]).toEqual(['yedek']);
    await expect(takvimSil('a', bir.id, getir)).resolves.toBeUndefined();
  });

  it('yabancı adres ve bozuk ayar kabul edilmez', () => {
    expect(() => sabitAdres('https://ornek.com/raw/x')).toThrow();
    const oku = (v: string | null) =>
      takvimAboneligiOku({ getItem: (k) => (k === TAKVIM_ANAHTARI ? v : null) });
    expect(oku(null)).toBeNull();
    expect(oku('{bozuk')).toBeNull();
    expect(oku('{"id":"g","adres":"https://ornek.com","son":""}')).toBeNull();
  });
});
