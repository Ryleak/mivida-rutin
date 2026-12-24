import { z } from 'zod';
import { rutinSemasi } from './rutin';
import { cinsiyetSemasi, doktorSorusuSemasi, tahlillerSemasi } from './tahlil';

export const SURUM = 1;

// looseObject: eski sürüm, tanımadığı alanı silmez.
export const durumSemasi = z.looseObject({
  surum: z.literal(SURUM),
  /** Ev ve kişisel bakım rutinleri. */
  rutinler: z.array(rutinSemasi).optional(),
  /** Tarih → tahlil kimliği → sonuç; yalnız cihazda durur. */
  tahliller: tahlillerSemasi.optional(),
  /** Bazı tahlillerin yaygın aralığı buna göre değişir. */
  cinsiyet: cinsiyetSemasi.optional(),
  ayarlar: z
    .looseObject({
      /** Kaç gün kala yaklaşan sayılır. */
      yaklasanGun: z.number().int().min(0).max(30).optional(),
      /** Telefon takvimindeki hatırlatmanın saati, "09:00". */
      hatirlatmaSaati: z
        .string()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
        .optional(),
    })
    .optional(),
  /** Doktora sorulacaklar ve cevapları. */
  doktorSorulari: z.array(doktorSorusuSemasi).optional(),
});
export type Durum = z.infer<typeof durumSemasi>;

/** Kullanıcının girdiği hiçbir kayıt yok; ayar tek başına sayılmaz. */
export const bosMu = (d: Durum): boolean =>
  !d.rutinler?.length && !d.doktorSorulari?.length && !Object.keys(d.tahliller ?? {}).length;

/** Eski ortak Mivida kaydında olup öteki uygulamalara kalan alanlar. */
export const YABANCI: Record<'durum' | 'program' | 'gunluk', readonly string[]> = {
  durum: [
    'stok',
    'sayac',
    'program',
    'gunluk',
    'takviyeStok',
    'takviyeKutu',
    'takviyeBirim',
    'takviyeAlim',
    'sepet',
    'favoriler',
    'diyet',
    'besin',
    'olcumler',
    'yemek',
    'istemem',
    'favoriUrunler',
    'tarifler',
    'hatirlatici',
    'su',
    'moduller',
  ],
  program: [],
  gunluk: [],
};

/** Eski kayıtta cinsiyet diyet profilinde duruyordu. */
export function eskiden(eski: Record<string, unknown>): Partial<Durum> {
  const { diyet } = eski as { diyet?: { profil?: { cinsiyet?: unknown } | null } | null };
  const c = cinsiyetSemasi.safeParse(diyet?.profil?.cinsiyet);
  return c.success ? { cinsiyet: c.data } : {};
}
