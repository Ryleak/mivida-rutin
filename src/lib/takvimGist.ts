import { z } from 'zod';
import { gistBul, gistIste } from './gist';
import { UYGULAMA } from './kimlik';

// Yedekten ayrı bir Gist'tir: adresi Google'a verilir, yedekteki tahliller oradan okunamasın (ADR-0013).
export const TAKVIM_DOSYASI = `${UYGULAMA.id}.ics`;

/** Yalnız bu cihazda durur; yedeğe girmez. */
export const TAKVIM_ANAHTARI = `${UYGULAMA.id}:takvim`;
const aboneSemasi = z.object({
  id: z.string().min(1),
  /** Dosya değişse de değişmeyen adres; Google Takvim'e bu eklenir. */
  adres: z.string().startsWith('https://gist.githubusercontent.com/'),
  /** En son gönderilen takvim; aynısı yeniden gönderilmez. */
  son: z.string(),
});
export type TakvimAboneligi = z.infer<typeof aboneSemasi>;

export function takvimAboneligiOku(depolama: Pick<Storage, 'getItem'>): TakvimAboneligi | null {
  try {
    return aboneSemasi.parse(JSON.parse(depolama.getItem(TAKVIM_ANAHTARI) ?? ''));
  } catch {
    return null;
  }
}

const yanitSemasi = z.object({
  id: z.string(),
  files: z.record(z.string(), z.object({ raw_url: z.string() })),
});

/** Ham adresteki sürüm kısmını atar; kalan adres hep son sürümü verir. */
export function sabitAdres(ham: string): string {
  const kok = /^https:\/\/gist\.githubusercontent\.com\/[^/]+\/[^/]+\/raw\//.exec(ham)?.[0];
  if (!kok) throw new Error('Takvim adresi okunamadı.');
  return kok + TAKVIM_DOSYASI;
}

/**
 * Takvimi yazar. `id` yoksa eldeki takvim dosya adından bulunur, o da yoksa oluşturulur.
 * Bağlı takvim GitHub'dan silinmişse yenisi habersiz açılmaz; adresi değişir, Google göremezdi.
 */
export async function takvimYaz(
  anahtar: string,
  icerik: string,
  id?: string,
  getir: typeof fetch = fetch,
): Promise<TakvimAboneligi> {
  const eldeki = await gistBul({ anahtar, id }, TAKVIM_DOSYASI, getir);
  if (id !== undefined && eldeki?.id !== id)
    throw new Error('Takvim GitHub’da bulunamadı. Takvimi kaldırıp yeniden hazırla.');
  const yanit = yanitSemasi.parse(
    await gistIste(
      anahtar,
      eldeki ? `/${encodeURIComponent(eldeki.id)}` : '',
      {
        method: eldeki ? 'PATCH' : 'POST',
        body: JSON.stringify({
          description: `${UYGULAMA.ad} takvimi`,
          files: { [TAKVIM_DOSYASI]: { content: icerik } },
          ...(eldeki ? {} : { public: false }),
        }),
      },
      getir,
    ),
  );
  return {
    id: yanit.id,
    adres: sabitAdres(yanit.files[TAKVIM_DOSYASI]?.raw_url ?? ''),
    son: icerik,
  };
}

/** Takvim Gist'ini siler; zaten yoksa sorun sayılmaz. Yedeğe dokunmaz. */
export async function takvimSil(anahtar: string, id: string, getir: typeof fetch = fetch) {
  await gistIste(anahtar, `/${encodeURIComponent(id)}`, { method: 'DELETE' }, getir);
}
