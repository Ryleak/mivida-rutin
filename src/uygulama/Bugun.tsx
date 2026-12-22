import { useState } from 'preact/hooks';
import {
  gunOzeti,
  kalanGunMetni,
  rutinDurumu,
  YAKLASAN_GUN,
  yerindeTut,
  type Rutin,
} from '../lib/rutin';
import type { EkranOzellik } from './ortak';
import RutinSatiri, { bugunIsaretle } from './RutinSatiri';

/** Günün ne kadarı bitti; ikondaki halkanın aynısı, sarı nokta ilerledikçe döner. */
function Halka({ biten, toplam }: { biten: number; toplam: number }) {
  const cevre = 2 * Math.PI * 24;
  return (
    <svg class="gun-halka" viewBox="-2 -2 60 60" aria-hidden="true">
      <circle cx="28" cy="28" r="24" />
      {biten > 0 && (
        <circle
          class="dolu"
          cx="28"
          cy="28"
          r="24"
          stroke-dasharray={cevre}
          stroke-dashoffset={cevre * (1 - biten / toplam)}
        />
      )}
      <circle
        class="nokta"
        cx="28"
        cy="4"
        r="5"
        style={{ transform: `rotate(${(360 * biten) / toplam}deg)` }}
      />
      <text x="28" y="34" text-anchor="middle">
        {biten}/{toplam}
      </text>
    </svg>
  );
}

/** İlk ekran: bugün ne kaldı, ne bitti, ne yaklaşıyor. Gün değişince yeniden kurulur (key). */
export default function Bugun(p: EkranOzellik) {
  const { durum, bugun } = p;
  const o = gunOzeti(durum.rutinler ?? [], bugun, durum.ayarlar?.yaklasanGun ?? YAKLASAN_GUN);
  const [ilk] = useState(o);
  const gorunen = yerindeTut(o, ilk);
  const toplam = o.yapilacak.length + o.yapilan.length;
  const geciken = o.yapilacak.filter((r) => rutinDurumu(r, bugun) === 'gecikti').length;
  const sonraki = o.yaklasan[0] ?? o.siradaki;
  const grup = (baslik: string, liste: Rutin[]) =>
    liste.length > 0 && (
      <section class="modul-grup" aria-label={baslik}>
        <h2 class="modul-grup-baslik">{baslik}</h2>
        <ul class="rutin-liste">
          {liste.map((r) => (
            <RutinSatiri key={r.id} r={r} bugun={bugun} isaretle={(x) => bugunIsaretle(p, x)} />
          ))}
        </ul>
      </section>
    );
  return (
    <div class="gun-akis">
      <section class="kutu gun-ozet" aria-label="Günün özeti">
        {toplam > 0 && <Halka biten={o.yapilan.length} toplam={toplam} />}
        <div>
          <h2>
            {o.yapilacak.length > 0
              ? `${o.yapilacak.length} iş kaldı`
              : toplam > 0
                ? 'Bugünlük bu kadar'
                : 'Bugün iş yok'}
          </h2>
          <p class="soluk">
            {geciken > 0
              ? `${geciken} tanesi gecikti`
              : o.yapilacak.length > 0
                ? 'Bitirdikçe soldaki daireye dokun'
                : sonraki
                  ? `Sırada: ${sonraki.ad}, ${kalanGunMetni(sonraki, bugun).toLocaleLowerCase('tr')}`
                  : 'Yeni işler vakti gelince burada görünür'}
          </p>
        </div>
      </section>
      {grup('Yapılacaklar', gorunen.yapilacak)}
      {grup('Yaklaşanlar', gorunen.yaklasan)}
      {grup('Bugün yapılanlar', gorunen.yapilan)}
    </div>
  );
}
