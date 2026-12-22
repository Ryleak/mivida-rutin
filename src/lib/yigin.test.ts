import { describe, expect, it } from 'vitest';
import { baslat, gec, uzaklik, yerineKoy, type Yigin } from './yigin';

const adresler = (g: Yigin) => g.adimlar.map((a) => a.adres);
/** Sırayla yeni sayfalara gider. */
const gez = (...l: string[]) => l.slice(1).reduce((g, a) => gec(g, a, 0).yigin, baslat(l[0] ?? ''));

describe('gec', () => {
  it('ileri gidince başa, geri dönünce kaldığı yere açılır', () => {
    let s = gec(baslat('#liste'), '#detay', 640);
    expect(s.y).toBe(0);
    s = gec(s.yigin, '#liste', 90, 0);
    expect(s.y).toBe(640);
    expect(s.yigin.sira).toBe(0);
    // Telefonun ileri hareketi de bırakılan yere gider.
    expect(gec(s.yigin, '#detay', 640, 1).y).toBe(90);
  });

  it('az önceki adrese giden bağlantı geri dönüş sayılmaz', () => {
    const g = gez('#liste', '#gun', '#seyir', '#gun');
    expect(adresler(g)).toEqual(['#liste', '#gun', '#seyir', '#gun']);
    expect(g.sira).toBe(3);
  });

  it('geri dönüp başka yere gidince ilerideki adımlar silinir', () => {
    const g = gec(gez('#a', '#b', '#c'), '#a', 0, 0).yigin;
    expect(adresler(gec(g, '#d', 0).yigin)).toEqual(['#a', '#d']);
  });

  it('yenilenen sayfada sıra korunur, bilinmeyen adım baştan açılır', () => {
    const g = baslat('#detay', 2);
    expect(g.sira).toBe(2);
    const s = gec(g, '#liste', 300, 1);
    expect(s).toMatchObject({ y: 0, yigin: { sira: 1 } });
    expect(gec(s.yigin, '#uzak', 0, 5).yigin.adimlar[5]).toEqual({ adres: '#uzak', y: 0 });
  });
});

it('yerineKoy geçmişi uzatmaz', () => {
  const g = yerineKoy(gez('#a', '#b'), '#c');
  expect(adresler(g)).toEqual(['#a', '#c']);
  expect(g.sira).toBe(1);
});

it('uzaklik ekrandakini ve ileridekileri saymaz', () => {
  const g = gez('#liste', '#is', '#sec', '#yemek');
  expect(uzaklik(g, '#is')).toBe(2);
  expect(uzaklik(g, '#yemek')).toBeNull();
  expect(uzaklik(gec(g, '#liste', 0, 0).yigin, '#is')).toBeNull();
});
