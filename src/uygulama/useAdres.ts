import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { adresCoz } from '../lib/adres';

/** Bu açılışta gezilen adresler; sonuncusu ekrandaki. */
const yigin: string[] = [];

/**
 * Listeye döner. Liste zaten bir önceki sayfaysa telefonun geri hareketi gibi davranır;
 * değilse yerine geçer, böylece geri gidince silinen kaydın sayfası çıkmaz.
 */
export function geriDon(href: string) {
  if (yigin.at(-2) === href) history.back();
  else location.replace(href);
}

/**
 * Adresteki ekran; tanınmayan ekran `ilk` sayılır. Yeni sayfa baştan başlar,
 * geri dönülen sayfa bırakıldığı yerden sürer.
 */
export function useAdres<E extends string>(
  ekranlar: Readonly<Record<E, unknown>>,
  ilk: NoInfer<E>,
): { ekran: E; detay: string } {
  const oku = () => {
    const { ekran, detay } = adresCoz(location.hash);
    return Object.hasOwn(ekranlar, ekran)
      ? { ekran: ekran as E, detay }
      : { ekran: ilk, detay: '' };
  };
  const [adres, setAdres] = useState(oku);
  const hedef = useRef<number | null>(null);
  useEffect(() => {
    const yerler = new Map<string, number>();
    const ad = ({ ekran, detay }: { ekran: E; detay: string }) =>
      detay ? `#${ekran}/${encodeURIComponent(detay)}` : `#${ekran}`;
    // Tarayıcı, yeni ekran çizilmeden kaydırırsa eski sayfanın yeri yanlış saklanır.
    history.scrollRestoration = 'manual';
    yigin.splice(0, yigin.length, ad(oku()));
    const degisti = () => {
      const yeni = oku();
      const yeniAd = ad(yeni);
      const eskiAd = yigin.at(-1) ?? '';
      if (yeniAd === eskiAd) return;
      yerler.set(eskiAd, window.scrollY);
      const geri = yigin.at(-2) === yeniAd;
      if (geri) yigin.pop();
      else yigin.push(yeniAd);
      hedef.current = geri ? (yerler.get(yeniAd) ?? 0) : 0;
      setAdres(yeni);
    };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);
  useLayoutEffect(() => {
    if (hedef.current === null) return;
    window.scrollTo(0, hedef.current);
    hedef.current = null;
  }, [adres]);
  return adres;
}
