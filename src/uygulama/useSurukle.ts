import type { RefObject } from 'preact';
import { useRef } from 'preact/hooks';

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EGRI = 'cubic-bezier(0.32, 0.72, 0, 1)';
/** Bu kadar oynamadan sürükleme sayılmaz, px. */
const ESIK = 8;
/** Hız, bırakmadan önceki bu süreden ölçülür; bekleyen parmak savurmuş sayılmaz, ms. */
const HIZ_SURESI = 100;

/** Hızla bırakılan pencerenin kendi başına gideceği yol, px. */
const savrulma = (hiz: number) => (hiz / 1000) * (0.998 / (1 - 0.998));
/** Yukarı çekince pencere giderek direnir. */
const lastik = (fazla: number, boy: number) => (fazla * boy * 0.55) / (boy + 0.55 * fazla);

/**
 * Alttan açılan pencereyi parmakla indirip kapatma. Pencere parmağı birebir izler; bırakınca
 * hızına göre ya kapanır ya yerine döner. Hareket sürerken yeniden tutulabilir.
 */
export function useSurukle(
  ref: RefObject<HTMLDialogElement | null>,
  /** Yolu bitince kapatır; kapanamıyorsa (kaydedilmemiş iş) false döner. */
  birakildi: () => boolean,
) {
  const tut = useRef<{ bas: number; ilk: number; iz: [number, number][]; oldu: boolean } | null>(
    null,
  );

  const yer = (d: HTMLElement) => new DOMMatrix(getComputedStyle(d).transform).m42;
  const koy = (d: HTMLElement, y: number) => {
    d.style.transform = y === 0 ? '' : `translateY(${y}px)`;
  };
  /** Açılış animasyonu dahil; sürerse parmağın verdiği yeri ezer. */
  const durdur = (d: HTMLElement) => d.getAnimations().forEach((a) => a.cancel());
  const git = (d: HTMLElement, y: number, bitince?: () => void) => {
    const simdi = yer(d);
    durdur(d);
    koy(d, y);
    if (azHareket()) {
      bitince?.();
      return;
    }
    const a = d.animate(
      [{ transform: `translateY(${simdi}px)` }, { transform: `translateY(${y}px)` }],
      { duration: 320, easing: EGRI },
    );
    a.onfinish = () => bitince?.();
  };

  /** Geldiği yoldan aşağı inip kapanır. */
  const indir = () => {
    const d = ref.current;
    if (d?.open) git(d, d.offsetHeight, () => d.close());
  };

  const olaylar = {
    onPointerDown: (e: PointerEvent) => {
      const d = ref.current;
      if (!d || (e.target as Element).closest('button, input, a')) return;
      const simdi = yer(d);
      durdur(d);
      koy(d, simdi);
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
      tut.current = { bas: e.clientY, ilk: simdi, iz: [[e.timeStamp, e.clientY]], oldu: simdi > 0 };
    },
    onPointerMove: (e: PointerEvent) => {
      const d = ref.current;
      const t = tut.current;
      if (!d || !t) return;
      const fark = e.clientY - t.bas;
      if (!t.oldu && Math.abs(fark) < ESIK) return;
      t.oldu = true;
      t.iz.push([e.timeStamp, e.clientY]);
      const y = t.ilk + fark;
      koy(d, y >= 0 ? y : -lastik(-y, d.offsetHeight));
    },
    onPointerUp: (e: PointerEvent) => {
      const d = ref.current;
      const t = tut.current;
      tut.current = null;
      if (!d || !t?.oldu) return;
      const [z, y] = t.iz.find(([an]) => e.timeStamp - an <= HIZ_SURESI) ?? [
        e.timeStamp,
        e.clientY,
      ];
      const hiz = ((e.clientY - y) / Math.max(1, e.timeStamp - z)) * 1000;
      if (yer(d) + savrulma(hiz) > d.offsetHeight / 2 && birakildi()) indir();
      else git(d, 0);
    },
    onPointerCancel: () => {
      const d = ref.current;
      if (d && tut.current) git(d, 0);
      tut.current = null;
    },
  };
  return { olaylar, indir };
}
