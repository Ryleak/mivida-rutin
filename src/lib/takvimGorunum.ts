import { adresYap } from './adres';
import type { Durum } from './depo';
import { herGunMu, kalanGun, kalanGunMetni, siklikMetni, sonrakiTarih, tekrarlar } from './rutin';
import { gunEkle, haftaninGunu, tarihYap } from './tarih';

/** 'tahmini': sıradakinden sonraki tekrar; iş erken ya da geç yapılırsa kayar. */
export type OlayDurumu = 'yapildi' | 'planli' | 'gecikti' | 'tahmini';

export interface TakvimOlayi {
  id: string;
  tarih: string;
  durum: OlayDurumu;
  baslik: string;
  alt: string;
  href: string;
  rutinId?: string;
  /** Her gün yapılan işin tekrarı; her güne nokta koymamak için ayrılır. */
  herGun?: boolean;
}

export interface AyHucresi {
  tarih: string;
  gun: number;
  ayIci: boolean;
}

/** Pazartesi = 0 … Pazar = 6. */
const pazartesiSira = (tarih: string): number => (haftaninGunu(tarih) + 6) % 7;

/** Pazartesi başlayan 5 veya 6 haftalık ay ızgarası. */
export function ayIzgarasi(yil: number, ay: number): AyHucresi[] {
  const ilk = tarihYap(yil, ay, 1);
  if (!ilk) return [];
  const ilkGun = pazartesiSira(ilk);
  const baslangic = gunEkle(ilk, -ilkGun);
  const sonrakiAyIlk = ay === 12 ? tarihYap(yil + 1, 1, 1) : tarihYap(yil, ay + 1, 1);
  const ayinSonu = sonrakiAyIlk ? gunEkle(sonrakiAyIlk, -1) : ilk;
  const sonGun = pazartesiSira(ayinSonu);
  const bitis = gunEkle(ayinSonu, 6 - sonGun);

  const hucreler: AyHucresi[] = [];
  let cur = baslangic;
  while (cur <= bitis) {
    hucreler.push({
      tarih: cur,
      gun: Number(cur.slice(8, 10)),
      ayIci: Number(cur.slice(5, 7)) === ay,
    });
    cur = gunEkle(cur, 1);
  }
  return hucreler;
}

/** Seçili tarihi içeren Pazartesi–Pazar haftasının 7 ISO tarihini döner. */
export function haftaSeridi(tarih: string): string[] {
  const pzt = gunEkle(tarih, -pazartesiSira(tarih));
  return Array.from({ length: 7 }, (_, i) => gunEkle(pzt, i));
}

export function ayBasligi(yil: number, ay: number): string {
  const d = new Date(Date.UTC(yil, ay - 1, 1));
  const metin = new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
  return metin.charAt(0).toUpperCase() + metin.slice(1);
}

export function gunBasligi(tarih: string, bugun: string): string {
  const d = new Date(`${tarih}T00:00:00`);
  const bicimli = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  }).format(d);
  return tarih === bugun ? `Bugün · ${bicimli}` : bicimli;
}

/** Verilen tarih aralığında yapılan ve sırası gelen rutinler. */
export function takvimOlaylari(
  durum: Durum,
  baslangic: string,
  bitis: string,
  bugun: string,
): TakvimOlayi[] {
  const olaylar: TakvimOlayi[] = [];
  for (const r of durum.rutinler ?? []) {
    for (const t of r.kayitlar) {
      if (t >= baslangic && t <= bitis) {
        olaylar.push({
          id: `rutin-yapildi:${r.id}:${t}`,
          tarih: t,
          durum: 'yapildi',
          baslik: r.ad,
          alt: 'Yapıldı',
          href: adresYap('rutin-detay', r.id),
          rutinId: r.id,
        });
      }
    }
    const siradaki = sonrakiTarih(r);
    const gecikmis = kalanGun(r, bugun) < 0;
    // Gecikmiş iş hem kendi vaktinde hem bugün dikkat çeksin diye hedef tarih seçilir.
    const gosterim = gecikmis ? bugun : siradaki;
    if (gosterim >= baslangic && gosterim <= bitis && !r.kayitlar.includes(gosterim)) {
      olaylar.push({
        id: `rutin-plan:${r.id}:${gosterim}`,
        tarih: gosterim,
        durum: gecikmis ? 'gecikti' : 'planli',
        baslik: r.ad,
        alt: kalanGunMetni(r, bugun),
        href: adresYap('rutin-detay', r.id),
        rutinId: r.id,
      });
    }
    for (const t of tekrarlar(r, baslangic, bitis, bugun))
      olaylar.push({
        id: `rutin-tekrar:${r.id}:${t}`,
        tarih: t,
        durum: 'tahmini',
        baslik: r.ad,
        alt: `Tekrar · ${siklikMetni(r)}`,
        href: adresYap('rutin-detay', r.id),
        rutinId: r.id,
        herGun: herGunMu(r),
      });
  }

  const oncelik: Record<OlayDurumu, number> = { gecikti: 0, planli: 1, tahmini: 2, yapildi: 3 };
  return olaylar.sort((a, b) => {
    const t = a.tarih.localeCompare(b.tarih);
    if (t !== 0) return t;
    const d = oncelik[a.durum] - oncelik[b.durum];
    return d !== 0 ? d : a.baslik.localeCompare(b.baslik, 'tr');
  });
}

export function guneGoreGrupla(olaylar: TakvimOlayi[]): Record<string, TakvimOlayi[]> {
  const harita: Record<string, TakvimOlayi[]> = {};
  for (const o of olaylar) {
    (harita[o.tarih] ??= []).push(o);
  }
  return harita;
}
