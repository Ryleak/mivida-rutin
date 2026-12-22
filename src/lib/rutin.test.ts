import { describe, expect, it } from 'vitest';
import {
  gecenGunMetni,
  kalanGun,
  kalanGunMetni,
  periyotMetni,
  rutinDurumu,
  rutinEkle,
  rutinKayitSil,
  rutinSirala,
  rutinTakvimi,
  rutinYaptim,
  sablondanEkle,
  sonrakiTarih,
} from './rutin';

const BUGUN = '2026-12-13';

describe('rutin', () => {
  it('yeni eklenen ve hiç yapılmamış rutin bugün vakti gelmiş sayılır', () => {
    const liste = rutinEkle([], {
      id: 'ev',
      ad: 'Evi süpür',
      kategori: 'ev',
      periyotGun: 7,
      bugun: BUGUN,
    });
    const r = liste[0];
    expect(r).toBeDefined();
    if (!r) return;
    expect(sonrakiTarih(r)).toBe(BUGUN);
    expect(kalanGun(r, BUGUN)).toBe(0);
    expect(rutinDurumu(r, BUGUN)).toBe('bugun');
    expect(gecenGunMetni(r, BUGUN)).toBe('Henüz yapılmadı');
    expect(kalanGunMetni(r, BUGUN)).toBe('Bugün vakti geldi');
  });

  it('yaptım deyince kaydı yeniden eskiye sıralar ve sonraki tarihi hesaplar', () => {
    let liste = rutinEkle([], {
      id: 'nevresim',
      ad: 'Nevresim değiştir',
      kategori: 'tekstil',
      periyotGun: 14,
      bugun: '2026-12-01',
    });
    liste = rutinYaptim(liste, 'nevresim', '2026-11-25');
    liste = rutinYaptim(liste, 'nevresim', '2026-12-10');
    liste = rutinYaptim(liste, 'nevresim', '2026-12-10'); // yineleme eklenmez
    const r = liste[0];
    expect(r).toBeDefined();
    if (!r) return;
    expect(r.kayitlar).toEqual(['2026-12-10', '2026-11-25']);
    expect(sonrakiTarih(r)).toBe('2026-12-24');
    expect(gecenGunMetni(r, BUGUN)).toBe('3 gün önce');
    expect(kalanGunMetni(r, BUGUN)).toBe('11 gün kaldı');
  });

  it('gecikenleri en üste sıralar ve kayıt silme çalışır', () => {
    let liste = rutinEkle([], {
      id: 'a',
      ad: 'A işi',
      kategori: 'ev',
      periyotGun: 7,
      bugun: '2026-12-01',
      sonTarih: '2026-12-12', // sonraki 19 Ara
    });
    liste = rutinEkle(liste, {
      id: 'b',
      ad: 'B işi',
      kategori: 'bakim',
      periyotGun: 7,
      bugun: '2026-12-01',
      sonTarih: '2026-12-01', // sonraki 8 Ara -> 5 gün gecikti
    });
    const sirali = rutinSirala(liste, BUGUN);
    expect(sirali.map((x) => x.id)).toEqual(['b', 'a']);
    const ilk = sirali[0];
    expect(ilk).toBeDefined();
    if (!ilk) return;
    expect(kalanGunMetni(ilk, BUGUN)).toBe('5 gün gecikti');

    const silinmis = rutinKayitSil(liste, 'a', '2026-12-12');
    expect(silinmis.find((x) => x.id === 'a')?.kayitlar).toEqual([]);
  });

  it('şablondan ekleme var olanı tekrarlamaz ve ics üretir', () => {
    let liste = sablondanEkle([], ['sablon-ev-temizlik', 'sablon-dis-fircasi'], BUGUN);
    liste = sablondanEkle(liste, ['sablon-ev-temizlik'], BUGUN);
    expect(liste).toHaveLength(2);
    expect(periyotMetni(90)).toBe('3 ayda 1');
    const ics = rutinTakvimi(liste, BUGUN);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('RRULE:FREQ=DAILY;INTERVAL=90');
  });
});
