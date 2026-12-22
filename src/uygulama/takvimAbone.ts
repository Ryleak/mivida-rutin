import { useEffect, useRef } from 'preact/hooks';
import type { Durum } from '../lib/depo';
import { gistAyariOku } from '../lib/gist';
import { aboneTakvimi } from '../lib/rutin';
import { TAKVIM_ANAHTARI, takvimAboneligiOku, takvimYaz } from '../lib/takvimGist';
import type { TakvimAboneligi } from '../lib/takvimGist';
import { bulut } from './otoKayit';

export const takvimOku = () => takvimAboneligiOku(localStorage);

export function takvimKaydet(t: TakvimAboneligi | null) {
  if (t) localStorage.setItem(TAKVIM_ANAHTARI, JSON.stringify(t));
  else localStorage.removeItem(TAKVIM_ANAHTARI);
}

export const takvimMetni = (durum: Durum, bugun: string): string =>
  aboneTakvimi(
    durum.rutinler ?? [],
    bugun,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    durum.ayarlar?.hatirlatmaSaati,
  );

let hata: string | null = null;
const dinleyiciler = new Set<(h: string | null) => void>();
export const takvimHatasi = () => hata;
export function hataDinle(f: (h: string | null) => void) {
  dinleyiciler.add(f);
  return () => void dinleyiciler.delete(f);
}
export function hataAyarla(h: string | null) {
  hata = h;
  for (const f of dinleyiciler) f(h);
}

/**
 * Bağlıysa değişen takvimi gönderir. Önce yedeğin kaydı beklenir: çakışma varken bu cihazdaki
 * eski rutinler takvime yazılmaz.
 */
export function useTakvimAbone(durum: Durum, bugun: string) {
  const son = useRef({ durum, bugun });
  son.current = { durum, bugun };
  const planla = useRef<(ms: number) => void>(() => undefined);

  useEffect(() => {
    let zaman: ReturnType<typeof setTimeout> | undefined;
    let calisiyor = false;
    const gonder = async () => {
      const abone = takvimOku();
      const ayar = gistAyariOku(localStorage);
      if (calisiyor || !abone || !ayar || bulut.hal().tur !== 'tamam') return;
      const metin = takvimMetni(son.current.durum, son.current.bugun);
      if (metin === abone.son) return;
      calisiyor = true;
      let oldu = false;
      try {
        const yeni = await takvimYaz(ayar.anahtar, metin, abone.id);
        // Gönderirken takvim kaldırıldıysa geri gelmesin.
        if (takvimOku()?.id === abone.id) takvimKaydet(yeni);
        hataAyarla(null);
        oldu = true;
      } catch (e) {
        hataAyarla(e instanceof Error ? e.message : 'Takvim gönderilemedi.');
      }
      calisiyor = false;
      if (oldu) planla.current(300);
    };
    planla.current = (ms) => {
      clearTimeout(zaman);
      zaman = setTimeout(() => void gonder(), ms);
    };
    const birak = bulut.abone((h) => {
      if (h.tur === 'tamam') planla.current(300);
    });
    const yeniden = () => planla.current(1000);
    window.addEventListener('online', yeniden);
    return () => {
      clearTimeout(zaman);
      birak();
      window.removeEventListener('online', yeniden);
    };
  }, []);

  // Açılışta bulut denetimi bitsin diye beklenir; gün değişince geciken işin tarihi de değişir.
  useEffect(() => planla.current(5000), [durum, bugun]);
}
