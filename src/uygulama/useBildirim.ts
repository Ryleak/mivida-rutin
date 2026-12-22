import { useEffect } from 'preact/hooks';
import { bildirimIzi, bildirimYaz, vaktiGeldi, type HatirlatmaBildirimi } from '../lib/bildirim';
import type { Durum } from '../lib/depo';
import { UYGULAMA } from '../lib/kimlik';
import { bugunIso } from '../lib/tarih';
import { yol } from '../lib/yol';

// İzin cihaza ait olduğu için ayar da yedeğe girmez, bu cihazda durur.
const ACIK = `${UYGULAMA.id}:bildirim`;
const IZ = `${UYGULAMA.id}:bildirim-izi`;

/** Telefon arka plandaki sayfayı uyuttuğu için yalnız bilgisayarda sunulur. */
export const bildirimOlur = (): boolean =>
  'Notification' in window && matchMedia('(pointer: fine)').matches;

export const bildirimAcik = (): boolean =>
  bildirimOlur() && Notification.permission === 'granted' && localStorage.getItem(ACIK) === '1';

export function bildirimAyarla(acik: boolean) {
  if (acik) localStorage.setItem(ACIK, '1');
  else localStorage.removeItem(ACIK);
}

export async function bildirimGoster({ baslik, govde }: HatirlatmaBildirimi) {
  const ayar = { body: govde, icon: yol('ikon-192.png'), tag: UYGULAMA.id };
  const kayit = await navigator.serviceWorker?.getRegistration();
  if (kayit?.active) return kayit.showNotification(baslik, ayar);
  const b = new Notification(baslik, ayar);
  b.onclick = () => {
    window.focus();
    b.close();
  };
}

/** Uygulama açık durdukça, seçilen saatte günde bir kez haber verir. */
export function useBildirim(durum: Durum) {
  useEffect(() => {
    const bak = () => {
      if (!bildirimAcik()) return;
      const saat = durum.ayarlar?.hatirlatmaSaati;
      const an = new Date();
      const simdi = [an.getHours(), an.getMinutes()]
        .map((n) => String(n).padStart(2, '0'))
        .join(':');
      const bugun = bugunIso(an);
      const iz = bildirimIzi(bugun, saat);
      if (!vaktiGeldi(simdi, saat) || localStorage.getItem(IZ) === iz) return;
      // Önce iz bırakılır: açık ikinci sekme aynı bildirimi yinelemesin.
      localStorage.setItem(IZ, iz);
      const b = bildirimYaz(durum.rutinler ?? [], bugun);
      if (b) void bildirimGoster(b).catch(() => undefined);
    };
    bak();
    const z = setInterval(bak, 20_000);
    return () => clearInterval(z);
  }, [durum]);
}
