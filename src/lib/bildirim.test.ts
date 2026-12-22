import { describe, expect, it } from 'vitest';
import { bildirimIzi, bildirimYaz, vaktiGeldi } from './bildirim';
import type { Rutin } from './rutin';

const BUGUN = '2026-12-22';
const r = (ad: string, kayitlar: string[]): Rutin => ({
  id: ad,
  ad,
  kategori: 'ev',
  periyotGun: 7,
  kayitlar,
  eklenme: '2026-12-01',
});

describe('bildirim', () => {
  it('yapılacak iş yoksa bildirim yok', () => {
    expect(bildirimYaz([], BUGUN)).toBeNull();
    expect(bildirimYaz([r('Süpür', [BUGUN]), r('Cam', ['2026-12-20'])], BUGUN)).toBeNull();
  });

  it('geciken ve bugünkü işleri sayar, yapılanı saymaz', () => {
    const liste = [r('Süpür', ['2026-12-15']), r('Cam', ['2026-12-10']), r('Çöp', [BUGUN])];
    expect(bildirimYaz(liste, BUGUN)).toEqual({ baslik: 'Bugün 2 iş var', govde: 'Cam, Süpür' });
  });

  it('üçten fazlasını kısaltır', () => {
    const liste = ['A', 'B', 'C', 'D', 'E'].map((ad) => r(ad, ['2026-12-15']));
    expect(bildirimYaz(liste, BUGUN)?.govde).toBe('A, B, C ve 2 iş daha');
  });

  it('saat gelince ve sonrasında geçerlidir; iz saate bağlıdır', () => {
    expect(vaktiGeldi('08:59', '09:00')).toBe(false);
    expect(vaktiGeldi('09:00', '09:00')).toBe(true);
    expect(vaktiGeldi('14:20')).toBe(true);
    expect(bildirimIzi(BUGUN, '09:00')).not.toBe(bildirimIzi(BUGUN, '10:00'));
  });
});
