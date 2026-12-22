import { useState } from 'preact/hooks';
import { RUTIN_KATEGORILERI, rutinEkle, sablondanEkle } from '../lib/rutin';
import HazirListe from './HazirListe';
import type { EkranOzellik } from './ortak';
import RutinFormu from './RutinFormu';
import RutinSatiri, { bugunIsaretle } from './RutinSatiri';

/** Rutin ekleme düğmeleri ve pencereleri; boş ilk ekranda ve listede aynı. */
export function RutinEkleme({ durum, bugun, degistir }: EkranOzellik) {
  const [acik, setAcik] = useState<'hazir' | 'yeni' | null>(null);
  const liste = durum.rutinler ?? [];
  const bos = liste.length === 0;
  const kapat = () => setAcik(null);
  return (
    <>
      <div class="ikili">
        <button
          type="button"
          class={`dugme ${bos ? 'ikincil' : ''}`}
          onClick={() => setAcik('yeni')}
        >
          Yeni rutin
        </button>
        <button
          type="button"
          class={`dugme ${bos ? '' : 'ikincil'}`}
          onClick={() => setAcik('hazir')}
        >
          Hazır liste
        </button>
      </div>
      {acik === 'hazir' && (
        <HazirListe
          bugun={bugun}
          mevcut={new Set(liste.map((r) => r.id))}
          ekle={(idler, son) => {
            const yeni = sablondanEkle(liste, idler, bugun, son);
            if (degistir({ ...durum, rutinler: yeni }, `${idler.length} rutin eklendi.`)) kapat();
          }}
          kapat={kapat}
        />
      )}
      {acik === 'yeni' && (
        <RutinFormu
          bugun={bugun}
          kaydet={(veri) => {
            const yeni = rutinEkle(liste, { ...veri, bugun });
            if (degistir({ ...durum, rutinler: yeni }, `${veri.ad} eklendi.`)) kapat();
          }}
          kapat={kapat}
        />
      )}
    </>
  );
}

/** Bütün rutinler, kategorisine göre alfabetik; ekleme ve düzenleme buradan. */
export default function Rutinler(p: EkranOzellik) {
  const { durum, bugun } = p;
  const liste = [...(durum.rutinler ?? [])].sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return (
    <div class="gun-akis">
      <RutinEkleme {...p} />
      {liste.length === 0 && (
        <p class="soluk">
          Henüz rutin yok. Hazır listeden seç ya da kendin yaz; vakti gelen Bugün ekranına düşer.
        </p>
      )}
      {RUTIN_KATEGORILERI.map((k) => {
        const olan = liste.filter((r) => r.kategori === k.id);
        return (
          olan.length > 0 && (
            <section key={k.id} class="modul-grup" aria-label={k.ad}>
              <h2 class="modul-grup-baslik">
                {k.ad} ({olan.length})
              </h2>
              <ul class="rutin-liste">
                {olan.map((r) => (
                  <RutinSatiri
                    key={r.id}
                    r={r}
                    bugun={bugun}
                    isaretle={(x) => bugunIsaretle(p, x)}
                  />
                ))}
              </ul>
            </section>
          )
        );
      })}
    </div>
  );
}
