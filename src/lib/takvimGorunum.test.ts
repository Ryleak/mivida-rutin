import { describe, expect, it } from 'vitest';
import { bosDurum } from './depo';
import { rutinEkle } from './rutin';
import { ayIzgarasi, guneGoreGrupla, haftaSeridi, takvimOlaylari } from './takvimGorunum';

const BUGUN = '2026-12-13';

describe('takvimGorunum', () => {
  it('ay ızgarası Pazartesi başlar ve 7’nin katıdır', () => {
    const hucreler = ayIzgarasi(2026, 12);
    expect(hucreler.length % 7).toBe(0);
    expect(hucreler[0]?.tarih).toBe('2026-11-30');
    expect(hucreler.some((h) => h.tarih === '2026-12-31' && h.ayIci)).toBe(true);
  });

  it('hafta şeridi seçili günü içeren 7 günü verir', () => {
    const hafta = haftaSeridi(BUGUN);
    expect(hafta).toHaveLength(7);
    expect(hafta[0]).toBe('2026-12-07');
    expect(hafta[6]).toBe('2026-12-13');
  });

  it('yapılan ve sırası gelen rutini gününe koyar', () => {
    const durum = {
      ...bosDurum(),
      rutinler: rutinEkle([], {
        id: 'ev',
        ad: 'Evi süpür',
        kategori: 'ev',
        periyotGun: 7,
        bugun: '2026-12-01',
        sonTarih: '2026-12-07', // sonraki 14 Ara
      }),
    };

    const hepsi = takvimOlaylari(durum, '2026-12-01', '2026-12-31', BUGUN);
    const gruplu = guneGoreGrupla(hepsi);
    expect(gruplu['2026-12-07']?.[0]?.durum).toBe('yapildi');
    expect(gruplu['2026-12-14']?.[0]?.durum).toBe('planli');
  });

  const tekrarGunleri = (r: object, bas: string, son: string) =>
    takvimOlaylari(
      {
        ...bosDurum(),
        rutinler: [
          { id: 'r', ad: 'İş', kategori: 'ev', periyotGun: 20, kayitlar: [], eklenme: BUGUN, ...r },
        ],
      },
      bas,
      son,
      BUGUN,
    )
      .filter((o) => o.durum === 'tahmini')
      .map((o) => o.tarih);

  it('20 günde bir yapılan iş sonraki aylarda da görünür', () => {
    const r = { kayitlar: ['2026-12-08'] }; // sıradaki 28 Aralık
    expect(tekrarGunleri(r, '2026-12-01', '2026-12-31')).toEqual([]);
    expect(tekrarGunleri(r, '2027-01-01', '2027-02-28')).toEqual([
      '2027-01-17',
      '2027-02-06',
      '2027-02-26',
    ]);
  });

  it('geciken iş bugünden, haftanın günleri seçili günlerden tekrarlar', () => {
    expect(tekrarGunleri({ kayitlar: ['2026-11-01'] }, BUGUN, '2027-01-10')).toEqual([
      '2027-01-02',
    ]);
    // Pazartesi ve perşembe; ilki (14 Aralık) sıradaki iştir, tekrar değil.
    expect(tekrarGunleri({ gunler: [1, 4], periyotGun: 7 }, BUGUN, '2026-12-22')).toEqual([
      '2026-12-17',
      '2026-12-21',
    ]);
  });
});
