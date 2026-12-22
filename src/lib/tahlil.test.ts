import { describe, expect, it } from 'vitest';
import { bosDurum, disaAktar, iceAktar, type Durum } from './depo';
import {
  bakilmamislar,
  degerlendir,
  dikkatIsteyenler,
  gunSatirlari,
  hesapla,
  katalogAraligi,
  onerilenSorular,
  soruDegistir,
  soruEkle,
  soruSil,
  TAHLILLER,
  tahlilGunuSil,
  tahlilGunuYaz,
  tahlilSerisi,
  tahlilTanimi,
  tahlilTarihleri,
} from './tahlil';

const ornek = (): Durum =>
  tahlilGunuYaz(
    tahlilGunuYaz(bosDurum(), '2026-05-13', {
      totalProtein: { deger: 8.5, alt: 6, ust: 8.3 },
      albumin: { deger: 4.6 },
      dVitamini: { deger: 24.7 },
      demir: { deger: 110 },
      uibc: { deger: 205 },
    }),
    '2026-10-12',
    { aso: { deger: 714 }, demir: { deger: 154 }, uibc: { deger: 140 }, crp: { deger: 2 } },
  );

describe('tahlil katalogu', () => {
  it('kimlikler benzersiz, her tahlilin açıklaması ve birimi tanımlı', () => {
    const idler = TAHLILLER.map((t) => t.id);
    expect(new Set(idler).size).toBe(idler.length);
    for (const t of TAHLILLER) {
      expect(t.neden.length).toBeGreaterThan(10);
      for (const a of [t.ref, t.erkek, t.kadin])
        if (a?.alt !== undefined && a.ust !== undefined) expect(a.alt).toBeLessThan(a.ust);
    }
  });

  it('cinsiyete göre aralık seçer', () => {
    const hgb = tahlilTanimi('hgb');
    expect(hgb).toBeDefined();
    if (!hgb) return;
    expect(katalogAraligi(hgb, 'kadin')?.alt).toBe(12);
    expect(katalogAraligi(hgb, 'erkek')?.alt).toBe(13.5);
  });
});

describe('degerlendir', () => {
  it('aralık dışı, sınırda ve normali ayırır', () => {
    const a = { alt: 10, ust: 20 };
    expect(degerlendir(9, a)).toBe('dusuk');
    expect(degerlendir(10.5, a)).toBe('sinir-alt');
    expect(degerlendir(15, a)).toBe('normal');
    expect(degerlendir(19.5, a)).toBe('sinir-ust');
    expect(degerlendir(21, a)).toBe('yuksek');
  });

  it('tek sınırlı aralıkta öbür tarafa bakmaz', () => {
    expect(degerlendir(0.1, { ust: 5 })).toBe('normal');
    expect(degerlendir(4.8, { ust: 5 })).toBe('sinir-ust');
    expect(degerlendir(39, { alt: 40 })).toBe('dusuk');
  });

  it('aralık yoksa yargıya varmaz', () => {
    expect(degerlendir(12, undefined)).toBe('aralik-yok');
  });
});

describe('hesaplananlar', () => {
  it('demir doygunluğu, globulin, HOMA-IR ve HDL dışı kolesterolü hesaplar', () => {
    const h = hesapla({
      demir: { deger: 154 },
      uibc: { deger: 140 },
      totalProtein: { deger: 8.5 },
      albumin: { deger: 4.6 },
      glukoz: { deger: 90 },
      insulin: { deger: 9 },
      kolesterol: { deger: 190 },
      hdl: { deger: 50 },
    });
    expect(h).toEqual({ doygunluk: 52, globulin: 3.9, homa: 2, nonhdl: 140 });
  });

  it('UIBC yoksa TDBK ile hesaplar', () => {
    expect(hesapla({ demir: { deger: 100 }, tibc: { deger: 400 } }).doygunluk).toBe(25);
  });
});

describe('günlük sonuçlar', () => {
  it('laboratuvar aralığı katalogdakinin önüne geçer', () => {
    const tp = gunSatirlari(ornek(), '2026-05-13').find((s) => s.tanim.id === 'totalProtein');
    expect(tp?.labAraligi).toBe(true);
    expect(tp?.aralik).toEqual({ alt: 6, ust: 8.3 });
    expect(tp?.durum).toBe('yuksek');
  });

  it('hesaplananları da satır olarak verir', () => {
    const ids = gunSatirlari(ornek(), '2026-10-12').map((s) => s.tanim.id);
    expect(ids).toContain('doygunluk');
  });

  it('tarihleri yeniden eskiye, seriyi eskiden yeniye sıralar', () => {
    const d = ornek();
    expect(tahlilTarihleri(d)).toEqual(['2026-10-12', '2026-05-13']);
    expect(tahlilSerisi(d, 'demir').map((s) => s.deger)).toEqual([110, 154]);
  });

  it('dikkat isteyenlerde en son sonuç esas alınır, aralık dışı önce gelir', () => {
    const dikkat = dikkatIsteyenler(ornek());
    expect(dikkat[0]?.durum).toMatch(/yuksek|dusuk/);
    const ids = dikkat.map((s) => s.tanim.id);
    expect(ids).toContain('aso');
    expect(ids).toContain('dVitamini');
    expect(ids).toContain('doygunluk');
    expect(ids).not.toContain('crp');
  });

  it('son bir yılda bakılmamış temel tahlilleri listeler', () => {
    const ids = bakilmamislar(ornek(), '2026-12-15').map((t) => t.id);
    expect(ids).toContain('hba1c');
    expect(ids).toContain('ldl');
    expect(ids).not.toContain('crp');
    expect(ids).not.toContain('doygunluk');
  });
});

describe('yazma', () => {
  it('hesaplananları saklamaz, boşalan günü siler', () => {
    let d = tahlilGunuYaz(bosDurum(), '2026-01-01', {
      demir: { deger: 100 },
      doygunluk: { deger: 30 },
    });
    expect(d.tahliller?.['2026-01-01']).toEqual({ demir: { deger: 100 } });
    d = tahlilGunuSil(d, '2026-01-01');
    expect(d.tahliller?.['2026-01-01']).toBeUndefined();
  });

  it('doktor sorusu ekler, işaretler ve siler; önerilenleri tekrar önermez', () => {
    let d = ornek();
    const oneri = onerilenSorular(d);
    expect(oneri.some((m) => m.startsWith('ASO 12.10.2026'))).toBe(true);
    d = soruEkle(d, oneri[0] ?? '', '2026-12-15');
    expect(onerilenSorular(d)).toHaveLength(oneri.length - 1);
    const id = d.doktorSorulari?.[0]?.id ?? '';
    d = soruDegistir(d, id, { tamam: true, cevap: 'Kontrol tahlili istendi.' });
    expect(d.doktorSorulari?.[0]).toMatchObject({ tamam: true, cevap: 'Kontrol tahlili istendi.' });
    d = soruSil(d, id);
    expect(d.doktorSorulari).toEqual([]);
  });

  it('yedekten geri yüklenince tahliller korunur', () => {
    const d = soruEkle(ornek(), 'Lipid profiline bakalım mı?', '2026-12-15');
    expect(iceAktar(disaAktar(d))).toEqual(d);
  });
});
