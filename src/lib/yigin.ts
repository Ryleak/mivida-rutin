/** Uygulama içinde gezilen bir adres. */
export interface Adim {
  adres: string;
  /** Ayrılırken sayfanın kaydırıldığı yer. */
  y: number;
}

/** Tarayıcı geçmişinin bu uygulamadaki karşılığı; `sira` ekrandaki adımdır. */
export interface Yigin {
  adimlar: readonly Adim[];
  sira: number;
}

/** Yenilenen sayfa geçmişteki sırasını korur; öncekilerin adresi bilinmez. */
export const baslat = (adres: string, sira = 0): Yigin => ({
  adimlar: Array.from({ length: sira + 1 }, (_, i) => ({ adres: i === sira ? adres : '', y: 0 })),
  sira,
});

/**
 * Ekrana gelen adrese geçer. `sira` tarayıcının o kayıtta sakladığı sıradır; yeni kayıtta yoktur.
 * Adrese bakılmaz: sayfadaki bir bağlantı da az önceki adrese gidebilir, o geri dönüş değildir.
 * Yeni sayfa baştan, dönülen sayfa bırakıldığı yerden açılır.
 */
export function gec(
  { adimlar, sira: eski }: Yigin,
  adres: string,
  y: number,
  sira?: number,
): { yigin: Yigin; y: number } {
  const kalan = adimlar.map((a, i) => (i === eski ? { ...a, y } : a));
  if (sira === undefined)
    return {
      yigin: { adimlar: [...kalan.slice(0, eski + 1), { adres, y: 0 }], sira: eski + 1 },
      y: 0,
    };
  while (kalan.length <= sira) kalan.push({ adres: '', y: 0 });
  const yer = kalan[sira]?.adres === adres ? kalan[sira].y : 0;
  kalan[sira] = { adres, y: yer };
  return { yigin: { adimlar: kalan, sira }, y: yer };
}

/** Ekrandaki adımın yerine geçer; geçmişe kayıt eklenmez. */
export const yerineKoy = ({ adimlar, sira }: Yigin, adres: string): Yigin => ({
  adimlar: adimlar.map((a, i) => (i === sira ? { adres, y: 0 } : a)),
  sira,
});

/** Bu adrese en son kaç adım önce bakıldı; hiç bakılmadıysa null. */
export function uzaklik({ adimlar, sira }: Yigin, adres: string): number | null {
  const i = adimlar.slice(0, sira).findLastIndex((a) => a.adres === adres);
  return i < 0 ? null : sira - i;
}
