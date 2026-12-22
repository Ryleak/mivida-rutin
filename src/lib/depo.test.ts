import { describe, expect, it } from 'vitest';
import {
  ANAHTAR,
  BOZUK_ANAHTAR,
  bosDurum,
  disaAktar,
  ESKI_ANAHTAR,
  iceAktar,
  kaydet,
  oku,
  yukle,
} from './depo';

function sahteDepolama(baslangic: Record<string, string> = {}) {
  const veri = new Map(Object.entries(baslangic));
  return {
    veri,
    getItem: (k: string) => veri.get(k) ?? null,
    setItem: (k: string, v: string) => void veri.set(k, v),
  };
}

describe('depo', () => {
  it('ilk açılışta boş durum verir', () => {
    expect(yukle(sahteDepolama())).toEqual(bosDurum());
  });

  it('kaydedileni tanımadığı alanlarla birlikte geri okur', () => {
    const d = sahteDepolama();
    const durum = { ...bosDurum(), gelecektekiAlan: [1, 2] };
    kaydet(durum, d);
    expect(yukle(d)).toEqual(durum);
  });

  it.each(['{bozuk', '{"surum":99}', 'null'])('okunamayan kaydı silmez: %s', (ham) => {
    const d = sahteDepolama({ [ANAHTAR]: ham });
    expect(yukle(d)).toEqual(bosDurum());
    expect(d.veri.get(BOZUK_ANAHTAR)).toBe(ham);
  });

  it('bozuk parçayı çıkarır, gerisini kurtarır, ham hali saklar', () => {
    const ham = JSON.stringify({
      surum: 1,
      tahliller: { '2026-12-01': { hgb: { deger: 15 }, wbc: { deger: 'on' } } },
      doktorSorulari: 'bozuk',
      gelecektekiAlan: 1,
    });
    const d = sahteDepolama({ [ANAHTAR]: ham });
    const { durum, sorun } = oku(d);
    expect(sorun).toBe('kismi');
    expect(durum).toEqual({
      surum: 1,
      tahliller: { '2026-12-01': { hgb: { deger: 15 } } },
      gelecektekiAlan: 1,
    });
    expect(d.veri.get(BOZUK_ANAHTAR)).toBe(ham);
    expect(oku(d)).toEqual({ durum, sorun: null });
  });

  it('ham hali saklanamazsa asıl kaydın üzerine yazmaz', () => {
    const ham = '{"surum":1,"tahliller":5}';
    const d = sahteDepolama({ [ANAHTAR]: ham });
    d.setItem = () => {
      throw new Error('yer yok');
    };
    expect(oku(d).sorun).toBe('kismi');
    expect(d.veri.get(ANAHTAR)).toBe(ham);
  });

  it('kayıt yokluğunu ve bozukluğu ayırt eder', () => {
    expect(oku(sahteDepolama()).sorun).toBe('yok');
    expect(oku(sahteDepolama({ [ANAHTAR]: '{bozuk' })).sorun).toBe('bozuk');
  });

  it('yedek gidiş dönüşte aynı kalır', () => {
    const durum = { ...bosDurum(), not: 'ğüşıöç' };
    expect(iceAktar(disaAktar(durum))).toEqual(durum);
  });

  it('yedek olmayan dosyayı reddeder', () => {
    expect(() => iceAktar('{"baska":1}')).toThrow('yedeği değil');
  });
});

describe('eski Mivida kaydı', () => {
  const benim = {
    rutinler: [
      {
        id: 'ev',
        ad: 'Evi süpür',
        kategori: 'ev',
        periyotGun: 7,
        kayitlar: [],
        eklenme: '2026-11-01',
      },
    ],
    tahliller: { '2026-12-01': { hgb: { deger: 15 } } },
  };
  const eski = {
    ...benim,
    surum: 1,
    stok: [{ id: 'p' }],
    program: { spor: { 1: 'Squat 3x10' } },
    gunluk: { '2026-12-01': { su: 500 } },
    olcumler: { '2026-12-01': { kilo: 80 } },
    diyet: { profil: { cinsiyet: 'erkek', kilo: 80 } },
  };
  const beklenen = { ...benim, surum: 1, cinsiyet: 'erkek' };

  it('ilk açılışta yalnız rutin ve tahlilleri kopyalar, eskisine dokunmaz', () => {
    const ham = JSON.stringify(eski);
    const d = sahteDepolama({ [ESKI_ANAHTAR]: ham });
    expect(oku(d)).toEqual({ durum: beklenen, sorun: 'tasindi' });
    expect(d.veri.get(ESKI_ANAHTAR)).toBe(ham);
    // Bir kez kopyalanır; sonra kendi kaydı okunur.
    expect(oku(d)).toEqual({ durum: beklenen, sorun: null });
  });

  it('kendi kaydı varsa, boş da olsa, eskisi kopyalanmaz', () => {
    const d = sahteDepolama({ [ESKI_ANAHTAR]: JSON.stringify(eski) });
    kaydet(bosDurum(), d);
    expect(yukle(d)).toEqual(bosDurum());
  });

  it('örnek veri, bozuk kayıt ve ilgisiz kayıt kopyalanmaz', () => {
    for (const ham of [JSON.stringify({ ...eski, ornek: true }), '{bozuk', '{"surum":1,"stok":[]}'])
      expect(oku(sahteDepolama({ [ESKI_ANAHTAR]: ham })).sorun).toBe('yok');
  });

  it('eski yedek dosyasının yalnız rutin kısmını alır', () => {
    expect(iceAktar(JSON.stringify(eski))).toEqual(beklenen);
    expect(() => iceAktar('{"surum":1,"stok":[]}')).toThrow('kaydı yok');
  });

  it('öteki uygulamanın yedeğini reddeder', () => {
    expect(() => iceAktar('{"uygulama":"mivida-baska","surum":1}')).toThrow('başka bir Mivida');
  });
});
