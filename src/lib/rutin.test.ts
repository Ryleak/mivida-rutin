import { describe, expect, it } from 'vitest';
import {
  aboneTakvimi,
  ertelenen,
  gecenGunMetni,
  gunOzeti,
  gunSerisi,
  kalanGun,
  kalanGunMetni,
  ortalamaAralik,
  periyotMetni,
  rutinDurumu,
  rutinEkle,
  rutinErtele,
  rutinGuncelle,
  rutinKayitSil,
  rutinSirala,
  rutinTakvimi,
  rutinYaptim,
  sablondanEkle,
  siklikMetni,
  sonrakiTarih,
  yerindeTut,
  type Rutin,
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
    expect(kalanGunMetni(r, BUGUN)).toBe('Bugün');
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

const rutin = (x: Partial<Rutin> = {}): Rutin => ({
  id: 'r',
  ad: 'İş',
  kategori: 'ev',
  periyotGun: 7,
  kayitlar: [],
  eklenme: '2026-12-01',
  ...x,
});

describe('haftanın günleri', () => {
  // 2026-12-13 pazar.
  const cop = rutin({ gunler: [4, 1], kayitlar: ['2026-12-10'] });

  it('son yapılandan sonraki ilk seçili güne gelir', () => {
    expect(sonrakiTarih(cop)).toBe('2026-12-14');
    expect(sonrakiTarih({ ...cop, kayitlar: ['2026-12-14'] })).toBe('2026-12-17');
    // Pazartesi kaçırılıp salı yapılırsa sıradaki perşembedir.
    expect(sonrakiTarih({ ...cop, kayitlar: ['2026-12-15'] })).toBe('2026-12-17');
  });

  it('hiç yapılmamışsa eklendiği günden sonraki ilk seçili gündür', () => {
    expect(sonrakiTarih({ ...cop, kayitlar: [], eklenme: BUGUN })).toBe('2026-12-14');
  });

  it('pazartesiden başlayarak yazar ve takvime haftalık gider', () => {
    expect(siklikMetni(cop)).toBe('Pzt, Per');
    expect(siklikMetni({ periyotGun: 7, gunler: [0, 1, 2, 3, 4, 5, 6] })).toBe('Her gün');
    expect(siklikMetni({ periyotGun: 14 })).toBe('2 haftada 1');
    // Geciken iş takvimde seçili bir güne düşer: salı bakılınca perşembe.
    const ics = rutinTakvimi([cop], '2026-12-15', '21:30');
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=TH,MO');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261217');
    expect(ics).toContain('TRIGGER:PT21H30M');
  });
});

describe('abone takvimi', () => {
  it('adı ve saat dilimi yazar, not ve geçmiş günler girmez', () => {
    const r = rutin({ ad: 'Filtre', kayitlar: ['2026-12-10', '2026-11-30'], not: 'gizli not' });
    const ics = aboneTakvimi([r], BUGUN, 'Europe/Istanbul');
    expect(ics).toContain('X-WR-TIMEZONE:Europe/Istanbul');
    expect(ics).toContain('SUMMARY:Filtre');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261217');
    expect(ics).not.toContain('gizli');
    expect(ics).not.toContain('20261130');
  });

  it('rutin kalmayınca boş takvim döner', () => {
    const ics = aboneTakvimi([], BUGUN, 'Europe/Istanbul');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics).not.toContain('VEVENT');
  });
});

describe('erteleme', () => {
  const geciken = rutin({ kayitlar: ['2026-12-01'] });

  it('sıradaki tarihi ileri alır, yapılınca silinir', () => {
    const [e] = rutinErtele([geciken], 'r', '2026-12-14');
    if (!e) throw new Error('rutin yok');
    expect(rutinDurumu(e, BUGUN)).toBe('yaklasan');
    expect(ertelenen(e)).toBe('2026-12-14');
    const [y] = rutinYaptim([e], 'r', BUGUN);
    if (!y) throw new Error('rutin yok');
    expect(y.ertele).toBeUndefined();
    expect(sonrakiTarih(y)).toBe('2026-12-20');
  });

  it('geçmişe eklenen eski kayıt ertelemeyi silmez', () => {
    const ertelenmis = { ...geciken, ertele: '2026-12-14' };
    const [e] = rutinYaptim([ertelenmis], 'r', '2026-11-20');
    expect(e?.kayitlar).toEqual(['2026-12-01', '2026-11-20']);
    expect(e?.ertele).toBe('2026-12-14');
  });

  it('asıl tarihten önceki erteleme sayılmaz; kaldırılınca eskiye döner', () => {
    const erken = { ...geciken, kayitlar: ['2026-12-12'], ertele: '2026-12-14' };
    expect(sonrakiTarih(erken)).toBe('2026-12-19');
    expect(ertelenen(erken)).toBeNull();
    const [k] = rutinErtele([{ ...geciken, ertele: '2026-12-20' }], 'r', undefined);
    if (!k) throw new Error('rutin yok');
    expect(sonrakiTarih(k)).toBe('2026-12-08');
  });
});

describe('düzenleme', () => {
  const dolu = rutin({ sarf: 'Sünger', not: '60 derece', gunler: [1] });

  it('boşaltılan alan silinir, verilmeyen alan kalır', () => {
    const [bos] = rutinGuncelle([dolu], 'r', { sarf: undefined, not: '', gunler: undefined });
    expect(bos?.sarf).toBeUndefined();
    expect(bos?.not).toBeUndefined();
    expect(bos?.gunler).toBeUndefined();
    const [ayni] = rutinGuncelle([dolu], 'r', { ad: 'Yeni' });
    expect(ayni).toMatchObject({ ad: 'Yeni', sarf: 'Sünger', not: '60 derece', gunler: [1] });
  });
});

describe('bugün özeti', () => {
  it('geciken, bugünkü, yapılan ve yaklaşanı ayırır', () => {
    const liste = [
      rutin({ id: 'gunluk', periyotGun: 1, kayitlar: [BUGUN] }),
      rutin({ id: 'bugun', kayitlar: ['2026-12-06'] }),
      rutin({ id: 'geciken', kayitlar: ['2026-12-01'] }),
      rutin({ id: 'yakin', kayitlar: ['2026-12-08'] }),
      rutin({ id: 'uzak', periyotGun: 30, kayitlar: ['2026-12-10'] }),
    ];
    const o = gunOzeti(liste, BUGUN);
    expect(o.yapilacak.map((r) => r.id)).toEqual(['geciken', 'bugun']);
    expect(o.yapilan.map((r) => r.id)).toEqual(['gunluk']);
    expect(o.yaklasan.map((r) => r.id)).toEqual(['yakin']);
    expect(o.siradaki?.id).toBe('uzak');
    expect(gunOzeti(liste, BUGUN, 1).yaklasan).toEqual([]);
  });

  it('ekran açıkken işaretlenen iş yerinde kalır, ertelenen taşınır', () => {
    const liste = [
      rutin({ id: 'a', kayitlar: ['2026-12-01'] }),
      rutin({ id: 'b', kayitlar: ['2026-12-02'] }),
      rutin({ id: 'c', kayitlar: ['2026-12-03'] }),
      rutin({ id: 'd', kayitlar: [BUGUN, '2026-12-05'] }),
    ];
    const ilk = gunOzeti(liste, BUGUN);
    const idler = (l: Rutin[]) => {
      const o = yerindeTut(gunOzeti(l, BUGUN), ilk);
      return [o.yapilacak, o.yaklasan, o.yapilan].map((g) => g.map((r) => r.id).join(''));
    };
    expect(idler(rutinYaptim(liste, 'a', BUGUN))).toEqual(['abc', '', 'd']);
    // Yapılmış işin işareti kalkınca da satır oynamaz.
    expect(idler(rutinKayitSil(liste, 'd', BUGUN))).toEqual(['abc', '', 'd']);
    expect(idler(rutinErtele(liste, 'b', '2026-12-14'))).toEqual(['ac', 'b', 'd']);
    expect(idler([...liste, rutin({ id: 'e', eklenme: BUGUN })])).toEqual(['abce', '', 'd']);
  });

  it('seri bugün yapılmadıysa bozulmaz, boş günde biter', () => {
    const r = rutin({ kayitlar: ['2026-12-12', '2026-12-11', '2026-12-09'] });
    expect(gunSerisi(r, BUGUN)).toBe(2);
    expect(gunSerisi({ ...r, kayitlar: [BUGUN, ...r.kayitlar] }, BUGUN)).toBe(3);
    expect(gunSerisi(r, '2026-12-14')).toBe(0);
  });

  it('ortalama aralık üç kayıttan sonra bilinir', () => {
    expect(ortalamaAralik(rutin({ kayitlar: ['2026-12-10', '2026-12-01'] }))).toBeNull();
    expect(ortalamaAralik(rutin({ kayitlar: ['2026-12-10', '2026-12-05', '2026-11-26'] }))).toBe(7);
  });

  it('hazır rutin son yapıldığı günle eklenir', () => {
    const [r] = sablondanEkle([], ['sablon-nevresim'], BUGUN, { 'sablon-nevresim': '2026-12-06' });
    expect(r && sonrakiTarih(r)).toBe('2026-12-20');
  });
});
