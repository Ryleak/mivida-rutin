import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { adresCoz } from '../lib/adres';
import { baslat, gec, uzaklik, yerineKoy, type Yigin } from '../lib/yigin';

let yigin: Yigin = baslat('');

/** Geçmişteki kayda yazdığımız sıra; yeni açılan kayıtta yoktur. */
const siraOku = (): number | undefined => {
  const { sira } = (history.state ?? {}) as { sira?: unknown };
  return typeof sira === 'number' ? sira : undefined;
};
const siraYaz = (href = '') => history.replaceState({ sira: yigin.sira }, '', href || undefined);

/** Ekrandaki sayfanın yerine geçer; telefonun geri hareketi ona dönmez. */
export function yerineGec(href: string) {
  const oldURL = location.href;
  yigin = yerineKoy(yigin, href);
  siraYaz(href);
  window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }));
}

/** Nereden gelindiyse oraya döner; sayfa doğrudan açıldıysa `yedek` açılır. */
export function geriDon(yedek: string) {
  if (yigin.sira > 0) history.back();
  else yerineGec(yedek);
}

/** Daha önce bakılan `href` sayfasına, aradakileri atlayarak döner. İş bitince ya da silince. */
export function don(href: string) {
  const n = uzaklik(yigin, href);
  if (n === null) yerineGec(href);
  else history.go(-n);
}

interface Adres<E> {
  ekran: E;
  detay: string;
  /** Ekranı olmayan adres; sayfanın üstünde pencere açar, arkadaki sayfa yerinde kalır. */
  pencere: string;
}

/**
 * Adresteki ekran; boş adres `ilk` ekrandır. Yeni sayfa baştan başlar,
 * geri dönülen sayfa bırakıldığı yerden sürer.
 */
export function useAdres<E extends string>(
  ekranlar: Readonly<Record<E, unknown>>,
  ilk: NoInfer<E>,
): Adres<E> {
  const oku = (arka: Adres<E>): Adres<E> => {
    const { ekran, detay } = adresCoz(location.hash);
    if (Object.hasOwn(ekranlar, ekran)) return { ekran: ekran as E, detay, pencere: '' };
    return ekran ? { ...arka, pencere: location.hash } : { ekran: ilk, detay: '', pencere: '' };
  };
  const [adres, setAdres] = useState(() => oku({ ekran: ilk, detay: '', pencere: '' }));
  const hedef = useRef<number | null>(null);
  useEffect(() => {
    // Tarayıcı, yeni ekran çizilmeden kaydırırsa eski sayfanın yeri yanlış saklanır.
    history.scrollRestoration = 'manual';
    const ilkAdres = location.hash || `#${ilk}`;
    yigin = baslat(ilkAdres, siraOku());
    siraYaz(ilkAdres);
    let simdi = adres;
    const degisti = () => {
      const yeni = oku(simdi);
      const sira = siraOku();
      if (sira === yigin.sira) {
        // Yerine geçildi; aynı ekranda gün değiştirmek sayfayı oynatmaz.
        if (yeni.ekran !== simdi.ekran) hedef.current = 0;
      } else {
        const s = gec(yigin, location.hash, window.scrollY, sira);
        yigin = s.yigin;
        if (!yeni.pencere) hedef.current = s.y;
        if (sira === undefined) siraYaz();
      }
      simdi = yeni;
      setAdres(yeni);
    };
    // Açık sekmeye yeniden dokunmak kaydın sırasını siler, adres değişmediği için de haber vermez.
    const ayniAdres = () => {
      if (siraOku() === undefined && location.hash === yigin.adimlar[yigin.sira]?.adres) siraYaz();
    };
    window.addEventListener('hashchange', degisti);
    window.addEventListener('popstate', ayniAdres);
    return () => {
      window.removeEventListener('hashchange', degisti);
      window.removeEventListener('popstate', ayniAdres);
    };
  }, []);
  useLayoutEffect(() => {
    if (hedef.current === null) return;
    window.scrollTo(0, hedef.current);
    hedef.current = null;
  }, [adres]);
  return adres;
}
