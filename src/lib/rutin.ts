import { z } from 'zod';
import { kacir, katla } from './takvim';
import { GUN_KISA, gunEkle, gunFarki, HAFTA, haftaninGunu } from './tarih';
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
  /** Verilirse aralık yerine haftanın bu günlerinde yapılır; 0 pazar … 6 cumartesi. */
  gunler: z.array(z.number().int().min(0).max(6)).optional(),
  /** Elle ertelenen gün; yapılınca silinir (ADR-0011). */
  ertele: z.string().optional(),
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

/** "Haftada 1" ya da "Pzt, Per". */
export function siklikMetni(r: Pick<Rutin, 'periyotGun' | 'gunler'>): string {
  const gunler = r.gunler ?? [];
  if (gunler.length === 0) return periyotMetni(r.periyotGun);
  if (HAFTA.every((g) => gunler.includes(g))) return 'Her gün';
  return HAFTA.filter((g) => gunler.includes(g))
    .map((g) => GUN_KISA[g])
    .join(', ');
}

/** Tarihin kendisi ya da ondan sonraki ilk uygun gün; gün seçilmemişse tarihin kendisi. */
function uygunGun(tarih: string, gunler: readonly number[] | undefined): string {
  if (!gunler?.length) return tarih;
  for (let i = 0; i < 7; i++) {
    const t = gunEkle(tarih, i);
    if (gunler.includes(haftaninGunu(t))) return t;
  }
  return tarih;
}

export const sonYapilan = (r: Rutin): string | null => r.kayitlar[0] ?? null;

export function sonrakiTarih(r: Rutin): string {
  const son = sonYapilan(r);
  const asil = uygunGun(
    son ? gunEkle(son, r.gunler?.length ? 1 : r.periyotGun) : r.eklenme,
    r.gunler,
  );
  return r.ertele && r.ertele > asil ? r.ertele : asil;
}

export const herGunMu = (r: Rutin): boolean =>
  r.gunler?.length ? new Set(r.gunler).size === 7 : r.periyotGun === 1;

/**
 * Sıradaki tarihten sonraki tekrarlar; hepsi vaktinde yapılırsa böyle gider.
 * Geciken iş bugün yapılacakmış gibi sayılır. Saklanmaz, her seferinde hesaplanır.
 */
export function tekrarlar(r: Rutin, bas: string, son: string, bugun: string): string[] {
  const adim = r.gunler?.length ? 1 : r.periyotGun;
  const ilk = sonrakiTarih(r);
  const sonuc: string[] = [];
  let t = ilk < bugun ? bugun : ilk;
  while ((t = uygunGun(gunEkle(t, adim), r.gunler)) <= son) if (t >= bas) sonuc.push(t);
  return sonuc;
}

/** Erteleme hâlâ sıradaki tarihi belirliyorsa o gün. */
export const ertelenen = (r: Rutin): string | null =>
  r.ertele && sonrakiTarih(r) === r.ertele ? r.ertele : null;

export const kalanGun = (r: Rutin, bugun: string): number => gunFarki(bugun, sonrakiTarih(r));

export type RutinDurumu = 'gecikti' | 'bugun' | 'yaklasan' | 'rahat';

/** Kaç gün kala "yaklaşan" sayılır; Ayarlar'dan değişir. */
export const YAKLASAN_GUN = 3;

export function rutinDurumu(r: Rutin, bugun: string, yakin = YAKLASAN_GUN): RutinDurumu {
  const k = kalanGun(r, bugun);
  if (k < 0) return 'gecikti';
  if (k === 0) return 'bugun';
  if (k <= yakin) return 'yaklasan';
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
  if (k === 0) return 'Bugün';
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

export interface GunOzeti {
  /** Gecikenler önde. */
  yapilacak: Rutin[];
  yapilan: Rutin[];
  yaklasan: Rutin[];
  /** Bunların dışında sırası en yakın olan. */
  siradaki: Rutin | null;
}

/** Bugün ekranı: bugün yapılan iş, yarın yeniden gelecek olsa da yaklaşanlarda görünmez. */
export function gunOzeti(liste: Rutin[], bugun: string, yakin = YAKLASAN_GUN): GunOzeti {
  const yapilan = liste.filter((r) => r.kayitlar.includes(bugun));
  const kalan = rutinSirala(
    liste.filter((r) => !r.kayitlar.includes(bugun)),
    bugun,
  );
  const olan = (...d: RutinDurumu[]) =>
    kalan.filter((r) => d.includes(rutinDurumu(r, bugun, yakin)));
  return {
    yapilacak: olan('gecikti', 'bugun'),
    yapilan,
    yaklasan: olan('yaklasan'),
    siradaki:
      rutinSirala(liste, bugun).find((r) => rutinDurumu(r, bugun, yakin) === 'rahat') ?? null,
  };
}

/**
 * Ekran açıkken işareti değişen iş yerinden oynamaz; oynarsa peş peşe dokunuşta parmağın
 * altına başka iş gelir. `ilk` ekran açıldığındaki özettir.
 */
export function yerindeTut(simdi: GunOzeti, ilk: GunOzeti): GunOzeti {
  type Grup = 'yapilacak' | 'yaklasan' | 'yapilan';
  const gruplar: Grup[] = ['yapilacak', 'yaklasan', 'yapilan'];
  const nerede = (o: GunOzeti, id: string) => gruplar.find((g) => o[g].some((r) => r.id === id));
  const sira = gruplar.flatMap((g) => ilk[g].map((r) => r.id));
  const yeni: Record<Grup, Rutin[]> = { yapilacak: [], yaklasan: [], yapilan: [] };
  for (const g of gruplar)
    for (const r of simdi[g]) {
      const eski = nerede(ilk, r.id);
      yeni[eski && (eski === 'yapilan') !== (g === 'yapilan') ? eski : g].push(r);
    }
  const yer = (r: Rutin) => {
    const i = sira.indexOf(r.id);
    return i < 0 ? sira.length : i;
  };
  for (const g of gruplar) yeni[g].sort((a, b) => yer(a) - yer(b));
  return { ...yeni, siradaki: simdi.siradaki };
}

/** Her gün yapılan rutinde ara vermeden süren gün sayısı; bugün henüz yapılmadıysa bozulmaz. */
export function gunSerisi(r: Rutin, bugun: string): number {
  const yapilan = new Set(r.kayitlar);
  let gun = yapilan.has(bugun) ? bugun : gunEkle(bugun, -1);
  let n = 0;
  while (yapilan.has(gun)) {
    n++;
    gun = gunEkle(gun, -1);
  }
  return n;
}

/** Gerçekte ortalama kaç günde bir yapıldığı; üç kayıttan azsa bilinmez. */
export function ortalamaAralik(r: Rutin): number | null {
  const son = r.kayitlar[0];
  const ilk = r.kayitlar.at(-1);
  if (!son || !ilk || r.kayitlar.length < 3) return null;
  return Math.round(gunFarki(ilk, son) / (r.kayitlar.length - 1));
}

export const rutinErtele = (liste: Rutin[], id: string, tarih: string | undefined): Rutin[] =>
  liste.map((r) => (r.id === id ? { ...r, ertele: tarih } : r));

export function rutinYaptim(liste: Rutin[], id: string, tarih: string): Rutin[] {
  return liste.map((r) => {
    if (r.id !== id) return r;
    const benzersiz = [...new Set([tarih, ...r.kayitlar])].sort((a, b) => b.localeCompare(a));
    // Geçmişe eklenen eski kayıt, sonradan seçilen ertelemeyi silmez.
    return benzersiz[0] === tarih
      ? { ...r, kayitlar: benzersiz, ertele: undefined }
      : { ...r, kayitlar: benzersiz };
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
    gunler?: number[] | undefined;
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
    ...(veri.gunler?.length ? { gunler: veri.gunler } : {}),
    ...(veri.sarf?.trim() ? { sarf: veri.sarf.trim() } : {}),
    ...(veri.not?.trim() ? { not: veri.not.trim() } : {}),
  };
  return [...liste, yeni];
}

export function rutinGuncelle(
  liste: Rutin[],
  id: string,
  degisiklik: Partial<Pick<Rutin, 'ad' | 'kategori' | 'periyotGun' | 'gunler' | 'sarf' | 'not'>>,
): Rutin[] {
  return liste.map((r) => {
    if (r.id !== id) return r;
    const ad = degisiklik.ad !== undefined ? degisiklik.ad.trim() || r.ad : r.ad;
    const periyotGun =
      degisiklik.periyotGun !== undefined
        ? Math.max(1, Math.min(3650, Math.round(degisiklik.periyotGun)))
        : r.periyotGun;
    // Alan verilip boş bırakıldıysa silinir; hiç verilmediyse eskisi kalır.
    const verildi = (alan: keyof typeof degisiklik) => Object.hasOwn(degisiklik, alan);
    const sarf = verildi('sarf') ? degisiklik.sarf?.trim() || undefined : r.sarf;
    const not = verildi('not') ? degisiklik.not?.trim() || undefined : r.not;
    const gunler = verildi('gunler') ? degisiklik.gunler : r.gunler;
    return {
      ...r,
      ad,
      kategori: degisiklik.kategori ?? r.kategori,
      periyotGun,
      gunler: gunler?.length ? gunler : undefined,
      sarf,
      not,
    };
  });
}

export const rutinSil = (liste: Rutin[], id: string): Rutin[] => liste.filter((r) => r.id !== id);

export function sablondanEkle(
  liste: Rutin[],
  sablonIdler: string[],
  bugun: string,
  /** Şablon kimliği → en son yapıldığı gün. */
  sonTarihler: Readonly<Record<string, string | undefined>> = {},
): Rutin[] {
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
      sonTarih: sonTarihler[id],
      sarf: s.sarf,
    });
    mevcut.add(id);
  }
  return sonuc;
}

const duz = (tarih: string) => tarih.replaceAll('-', '');

const ICS_GUN = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
export const HATIRLATMA_SAATI = '09:00';

function takvimYap(liste: Rutin[], bugun: string, saat: string, ek: string[] = []): string {
  const damga = `${duz(bugun)}T000000Z`;
  const [sa = 9, dk = 0] = saat.split(':').map(Number);
  const satirlar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${UYGULAMA.id}//TR`,
    ...ek,
    ...liste.flatMap((r) => {
      const tarih = sonrakiTarih(r);
      const hedef = uygunGun(tarih < bugun ? bugun : tarih, r.gunler);
      return [
        'BEGIN:VEVENT',
        `UID:${r.id}@${UYGULAMA.id}`,
        `DTSTAMP:${damga}`,
        `DTSTART;VALUE=DATE:${duz(hedef)}`,
        `DTEND;VALUE=DATE:${duz(gunEkle(hedef, 1))}`,
        r.gunler?.length
          ? `RRULE:FREQ=WEEKLY;BYDAY=${r.gunler.map((g) => ICS_GUN[g]).join(',')}`
          : `RRULE:FREQ=DAILY;INTERVAL=${r.periyotGun}`,
        `SUMMARY:${kacir(r.ad)}`,
        // Ev işi günü dolu göstermesin.
        'TRANSP:TRANSPARENT',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${kacir(`${r.ad} (${siklikMetni(r)})`)}`,
        `TRIGGER:PT${sa}H${dk}M`,
        'END:VALARM',
        'END:VEVENT',
      ];
    }),
    'END:VCALENDAR',
  ];
  return satirlar.map(katla).join('\r\n') + '\r\n';
}

/** Rutinlerin sıradaki tarihlerini iCalendar (.ics) dosyası olarak dışa aktarır. */
export const rutinTakvimi = (
  liste: Rutin[],
  bugun: string,
  saat = HATIRLATMA_SAATI,
): string | null => (liste.length === 0 ? null : takvimYap(liste, bugun, saat));

/** Abone olunan takvim; rutin kalmayınca boş döner ki takvimdekiler de silinsin. */
export const aboneTakvimi = (
  liste: Rutin[],
  bugun: string,
  /** "Europe/Istanbul"; yazılmazsa Google bildirim saatini UTC sayar. */
  dilim: string,
  saat = HATIRLATMA_SAATI,
): string =>
  takvimYap(liste, bugun, saat, [
    `X-WR-CALNAME:${UYGULAMA.ad}`,
    `X-WR-TIMEZONE:${dilim}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
  ]);
