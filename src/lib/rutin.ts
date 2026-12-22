import { z } from 'zod';
import { kacir, katla } from './takvim';
import { gunEkle, gunFarki } from './tarih';
import { UYGULAMA } from './kimlik';

export const RUTIN_KATEGORILERI = [
  { id: 'ev', ad: 'Ev ve temizlik' },
  { id: 'tekstil', ad: 'Yatak ve tekstil' },
  { id: 'bakim', ad: 'Kişisel bakım' },
  { id: 'cihaz', ad: 'Mutfak ve cihaz' },
  { id: 'diger', ad: 'İdari ve diğer' },
] as const;

export type RutinKategorisi = (typeof RUTIN_KATEGORILERI)[number]['id'];

const kategoriSemasi = z.enum(['ev', 'tekstil', 'bakim', 'cihaz', 'diger']);

export const rutinSemasi = z.looseObject({
  id: z.string().min(1),
  ad: z.string().min(1),
  kategori: kategoriSemasi,
  periyotGun: z.number().int().min(1).max(3650),
  /** YYYY-AA-GG biçiminde, yeniden eskiye sıralı yapılma tarihleri. */
  kayitlar: z.array(z.string()),
  eklenme: z.string(),
  /** Rutin için gereken sarf ürünü; sayfasında yazar. */
  sarf: z.string().optional(),
  not: z.string().optional(),
});

export type Rutin = z.infer<typeof rutinSemasi>;

export interface RutinSablonu {
  id: string;
  ad: string;
  kategori: RutinKategorisi;
  periyotGun: number;
  sarf?: string;
}

export const RUTIN_SABLONLARI: RutinSablonu[] = [
  // Ev ve temizlik
  { id: 'sablon-ev-temizlik', ad: 'Evi süpür ve sil', kategori: 'ev', periyotGun: 7 },
  { id: 'sablon-banyo', ad: 'Banyo ve tuvalet temizliği', kategori: 'ev', periyotGun: 7 },
  { id: 'sablon-mutfak-detay', ad: 'Mutfak detaylı temizlik', kategori: 'ev', periyotGun: 7 },
  { id: 'sablon-camasir', ad: 'Çamaşır yıkama', kategori: 'ev', periyotGun: 4 },
  { id: 'sablon-buzdolabi', ad: 'Buzdolabı içi temizlik', kategori: 'ev', periyotGun: 30 },
  // Yatak ve tekstil
  { id: 'sablon-nevresim', ad: 'Nevresim ve çarşaf değiştir', kategori: 'tekstil', periyotGun: 14 },
  { id: 'sablon-yastik', ad: 'Yastık kılıfı değiştir', kategori: 'tekstil', periyotGun: 5 },
  { id: 'sablon-havlu', ad: 'Banyo ve el havlusu değiştir', kategori: 'tekstil', periyotGun: 4 },
  { id: 'sablon-paspas', ad: 'Mutfak bezi ve paspas yıka', kategori: 'tekstil', periyotGun: 7 },
  // Kişisel bakım
  {
    id: 'sablon-dis-fircasi',
    ad: 'Diş fırçası / başlığı değiştir',
    kategori: 'bakim',
    periyotGun: 90,
    sarf: 'Diş fırçası',
  },
  {
    id: 'sablon-tiras',
    ad: 'Tıraş bıçağı / başlığı değiştir',
    kategori: 'bakim',
    periyotGun: 21,
    sarf: 'Tıraş bıçağı',
  },
  {
    id: 'sablon-lif',
    ad: 'Banyo lifi değiştir',
    kategori: 'bakim',
    periyotGun: 30,
    sarf: 'Banyo lifi',
  },
  { id: 'sablon-kisisel', ad: 'Tırnak ve saç-sakal bakımı', kategori: 'bakim', periyotGun: 7 },
  { id: 'sablon-dis-ipi', ad: 'Diş ipi ve dil temizliği', kategori: 'bakim', periyotGun: 1 },
  { id: 'sablon-yuz', ad: 'Yüzü yıka, nemlendirici sür', kategori: 'bakim', periyotGun: 1 },
  {
    id: 'sablon-gunes',
    ad: 'Güneş kremi sür',
    kategori: 'bakim',
    periyotGun: 1,
    sarf: 'Güneş kremi',
  },
  { id: 'sablon-sac', ad: 'Saç kestir', kategori: 'bakim', periyotGun: 30 },
  // Mutfak ve cihaz
  {
    id: 'sablon-sunger',
    ad: 'Bulaşık süngeri değiştir',
    kategori: 'cihaz',
    periyotGun: 14,
    sarf: 'Bulaşık süngeri',
  },
  {
    id: 'sablon-supurge-filtre',
    ad: 'Süpürge haznesi ve filtresi temizle',
    kategori: 'cihaz',
    periyotGun: 14,
  },
  {
    id: 'sablon-makine-temizlik',
    ad: 'Çamaşır ve bulaşık makinesi temizliği',
    kategori: 'cihaz',
    periyotGun: 30,
  },
  { id: 'sablon-kettle', ad: 'Kettle kireç çözme', kategori: 'cihaz', periyotGun: 30 },
  {
    id: 'sablon-su-filtre',
    ad: 'Su filtresi değişimi',
    kategori: 'cihaz',
    periyotGun: 60,
    sarf: 'Su filtresi',
  },
  { id: 'sablon-klima', ad: 'Klima filtresi temizliği', kategori: 'cihaz', periyotGun: 90 },
  // İdari ve diğer
  { id: 'sablon-bitki', ad: 'Bitki sulama', kategori: 'diger', periyotGun: 5 },
  { id: 'sablon-fatura', ad: 'Fatura, kira ve aidat kontrolü', kategori: 'diger', periyotGun: 30 },
  { id: 'sablon-evcil', ad: 'Evcil hayvan bakımı', kategori: 'diger', periyotGun: 7 },
  { id: 'sablon-saglik', ad: 'Diş hekimi ve kan tahlili', kategori: 'diger', periyotGun: 180 },
  { id: 'sablon-arac', ad: 'Araç bakımı ve sigorta kontrolü', kategori: 'diger', periyotGun: 180 },
];

export const SIK_PERIYOTLAR = [
  { gun: 1, ad: 'Her gün' },
  { gun: 3, ad: '3 günde 1' },
  { gun: 4, ad: '4 günde 1' },
  { gun: 7, ad: 'Haftada 1' },
  { gun: 14, ad: '2 haftada 1' },
  { gun: 30, ad: 'Ayda 1' },
  { gun: 60, ad: '2 ayda 1' },
  { gun: 90, ad: '3 ayda 1' },
  { gun: 180, ad: '6 ayda 1' },
  { gun: 365, ad: 'Yılda 1' },
] as const;

export const kategoriAdi = (id: RutinKategorisi): string =>
  RUTIN_KATEGORILERI.find((k) => k.id === id)?.ad ?? 'Diğer';

export function periyotMetni(gun: number): string {
  const hazir = SIK_PERIYOTLAR.find((p) => p.gun === gun);
  if (hazir) return hazir.ad;
  if (gun % 30 === 0 && gun >= 30) return `${gun / 30} ayda 1`;
  if (gun % 7 === 0 && gun >= 7) return `${gun / 7} haftada 1`;
  return `${gun} günde 1`;
}

export const sonYapilan = (r: Rutin): string | null => r.kayitlar[0] ?? null;

export function sonrakiTarih(r: Rutin): string {
  const son = sonYapilan(r);
  return son ? gunEkle(son, r.periyotGun) : r.eklenme;
}

export const kalanGun = (r: Rutin, bugun: string): number => gunFarki(bugun, sonrakiTarih(r));

export type RutinDurumu = 'gecikti' | 'bugun' | 'yaklasan' | 'rahat';

export function rutinDurumu(r: Rutin, bugun: string): RutinDurumu {
  const k = kalanGun(r, bugun);
  if (k < 0) return 'gecikti';
  if (k === 0) return 'bugun';
  if (k <= 3) return 'yaklasan';
  return 'rahat';
}

export function gecenGunMetni(r: Rutin, bugun: string): string {
  const son = sonYapilan(r);
  if (!son) return 'Henüz yapılmadı';
  const fark = gunFarki(son, bugun);
  if (fark <= 0) return 'Bugün yapıldı';
  if (fark === 1) return 'Dün yapıldı';
  return `${fark} gün önce`;
}

export function kalanGunMetni(r: Rutin, bugun: string): string {
  const k = kalanGun(r, bugun);
  if (k < 0) return `${Math.abs(k)} gün gecikti`;
  if (k === 0) return 'Bugün vakti geldi';
  if (k === 1) return 'Yarın';
  return `${k} gün kaldı`;
}

/** Önce en çok gecikenler, sonra bugün gelenler, sonra en yakın olanlar. */
export function rutinSirala(liste: Rutin[], bugun: string): Rutin[] {
  return [...liste].sort((a, b) => {
    const fark = kalanGun(a, bugun) - kalanGun(b, bugun);
    return fark !== 0 ? fark : a.ad.localeCompare(b.ad, 'tr');
  });
}

export function rutinYaptim(liste: Rutin[], id: string, tarih: string): Rutin[] {
  return liste.map((r) => {
    if (r.id !== id) return r;
    const benzersiz = [...new Set([tarih, ...r.kayitlar])].sort((a, b) => b.localeCompare(a));
    return { ...r, kayitlar: benzersiz };
  });
}

export function rutinKayitSil(liste: Rutin[], id: string, tarih: string): Rutin[] {
  return liste.map((r) =>
    r.id === id ? { ...r, kayitlar: r.kayitlar.filter((t) => t !== tarih) } : r,
  );
}

export function rutinEkle(
  liste: Rutin[],
  veri: {
    id?: string;
    ad: string;
    kategori: RutinKategorisi;
    periyotGun: number;
    bugun: string;
    sonTarih?: string | undefined;
    sarf?: string | undefined;
    not?: string | undefined;
  },
): Rutin[] {
  const temizAd = veri.ad.trim();
  if (!temizAd) return liste;
  const id = veri.id ?? `rutin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const yeni: Rutin = {
    id,
    ad: temizAd,
    kategori: veri.kategori,
    periyotGun: Math.max(1, Math.min(3650, Math.round(veri.periyotGun))),
    kayitlar: veri.sonTarih ? [veri.sonTarih] : [],
    eklenme: veri.bugun,
    ...(veri.sarf?.trim() ? { sarf: veri.sarf.trim() } : {}),
    ...(veri.not?.trim() ? { not: veri.not.trim() } : {}),
  };
  return [...liste, yeni];
}

export function rutinGuncelle(
  liste: Rutin[],
  id: string,
  degisiklik: Partial<Pick<Rutin, 'ad' | 'kategori' | 'periyotGun' | 'sarf' | 'not'>>,
): Rutin[] {
  return liste.map((r) => {
    if (r.id !== id) return r;
    const ad = degisiklik.ad !== undefined ? degisiklik.ad.trim() || r.ad : r.ad;
    const periyotGun =
      degisiklik.periyotGun !== undefined
        ? Math.max(1, Math.min(3650, Math.round(degisiklik.periyotGun)))
        : r.periyotGun;
    const sarf = degisiklik.sarf !== undefined ? degisiklik.sarf.trim() || undefined : r.sarf;
    const not = degisiklik.not !== undefined ? degisiklik.not.trim() || undefined : r.not;
    return {
      ...r,
      ad,
      kategori: degisiklik.kategori ?? r.kategori,
      periyotGun,
      ...(sarf ? { sarf } : { sarf: undefined }),
      ...(not ? { not } : { not: undefined }),
    };
  });
}

export const rutinSil = (liste: Rutin[], id: string): Rutin[] => liste.filter((r) => r.id !== id);

export function sablondanEkle(liste: Rutin[], sablonIdler: string[], bugun: string): Rutin[] {
  const mevcut = new Set(liste.map((r) => r.id));
  let sonuc = [...liste];
  for (const id of sablonIdler) {
    if (mevcut.has(id)) continue;
    const s = RUTIN_SABLONLARI.find((x) => x.id === id);
    if (!s) continue;
    sonuc = rutinEkle(sonuc, {
      id: s.id,
      ad: s.ad,
      kategori: s.kategori,
      periyotGun: s.periyotGun,
      bugun,
      sarf: s.sarf,
    });
    mevcut.add(id);
  }
  return sonuc;
}

const duz = (tarih: string) => tarih.replaceAll('-', '');

/** Rutinlerin sıradaki tarihlerini iCalendar (.ics) olarak dışa aktarır. */
export function rutinTakvimi(liste: Rutin[], bugun: string): string | null {
  if (liste.length === 0) return null;
  const damga = `${duz(bugun)}T000000Z`;
  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${UYGULAMA.id}//TR`,
    ...liste.flatMap((r) => {
      const tarih = sonrakiTarih(r);
      const hedef = tarih < bugun ? bugun : tarih;
      return [
        'BEGIN:VEVENT',
        `UID:${r.id}@${UYGULAMA.id}`,
        `DTSTAMP:${damga}`,
        `DTSTART;VALUE=DATE:${duz(hedef)}`,
        `DTEND;VALUE=DATE:${duz(gunEkle(hedef, 1))}`,
        `RRULE:FREQ=DAILY;INTERVAL=${r.periyotGun}`,
        `SUMMARY:${kacir(r.ad)}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${kacir(`${r.ad} (${periyotMetni(r.periyotGun)})`)}`,
        'TRIGGER:PT9H',
        'END:VALARM',
        'END:VEVENT',
      ];
    }),
    'END:VCALENDAR',
  ];
  return satirlar.map(katla).join('\r\n') + '\r\n';
}
