import { expect, it } from 'vitest';
import { BILGI_KONULARI, bilgiKonusu } from './bilgi';

it('tahlil hazırlığı bulunur ve bölümleri doludur', () => {
  expect(bilgiKonusu('tahlil-hazirlik')).toBeDefined();
  for (const k of BILGI_KONULARI)
    for (const b of k.bolumler) expect(b.maddeler.length).toBeGreaterThan(0);
});
