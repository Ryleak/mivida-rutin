import { gunOzeti, HATIRLATMA_SAATI, type Rutin } from './rutin';

export interface HatirlatmaBildirimi {
  baslik: string;
  govde: string;
}

/** Bildirimin bir kez gösterilmesi için saklanan iz; saat değişirse o gün yeniden gösterilir. */
export const bildirimIzi = (bugun: string, saat = HATIRLATMA_SAATI): string => `${bugun} ${saat}`;

/** Saat geldi mi; bilgisayar o sırada uykudaysa uyanınca da geçerlidir. */
export const vaktiGeldi = (simdi: string, saat = HATIRLATMA_SAATI): boolean => simdi >= saat;

/** Bugün yapılacak iş yoksa null. */
export function bildirimYaz(liste: Rutin[], bugun: string): HatirlatmaBildirimi | null {
  const { yapilacak } = gunOzeti(liste, bugun);
  if (yapilacak.length === 0) return null;
  const adlar = yapilacak.slice(0, 3).map((r) => r.ad);
  const fazla = yapilacak.length - adlar.length;
  return {
    baslik: `Bugün ${yapilacak.length} iş var`,
    govde: adlar.join(', ') + (fazla > 0 ? ` ve ${fazla} iş daha` : ''),
  };
}
