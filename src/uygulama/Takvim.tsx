import { useState } from 'preact/hooks';
import {
  ayBasligi,
  ayIzgarasi,
  gunBasligi,
  guneGoreGrupla,
  haftaSeridi,
  takvimOlaylari,
  type TakvimOlayi,
} from '../lib/takvimGorunum';
import { GUN_KISA, gunEkle, HAFTA, haftaninGunu } from '../lib/tarih';
import Kart, { Ok } from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import { bugunIsaretle } from './RutinSatiri';

/** Noktaların anlamı. */
const ANAHTAR = [
  ['gecikti', 'Gecikti'],
  ['planli', 'Sırada'],
  ['yapildi', 'Yapıldı'],
  ['tahmini', 'Tekrar'],
] as const;

function GunNoktalari({ olaylar }: { olaylar: TakvimOlayi[] | undefined }) {
  const gorunen = (olaylar ?? []).filter((o) => !(o.herGun && o.durum === 'tahmini'));
  if (gorunen.length === 0) return <span class="takvim-noktalar" aria-hidden="true" />;
  const durumlar = [...new Set(gorunen.map((o) => o.durum))].slice(0, 3);
  return (
    <span class="takvim-noktalar" aria-hidden="true">
      {durumlar.map((d) => (
        <i key={d} class={`takvim-nokta ${d}`} />
      ))}
    </span>
  );
}

/** Aylık çekmeceli + haftalık şeritli rutin takvimi. */
export default function Takvim(p: EkranOzellik) {
  const { durum, bugun } = p;
  const [secili, setSecili] = useState(bugun);
  const [ayAcik, setAyAcik] = useState(false);

  const seciliYil = Number(secili.slice(0, 4));
  const seciliAy = Number(secili.slice(5, 7));
  const [gorunenYil, setGorunenYil] = useState(seciliYil);
  const [gorunenAy, setGorunenAy] = useState(seciliAy);

  const hafta = haftaSeridi(secili);
  const haftaBas = hafta[0] ?? secili;
  const haftaSon = hafta[6] ?? secili;
  const haftaOlaylari = guneGoreGrupla(takvimOlaylari(durum, haftaBas, haftaSon, bugun));
  const gunOlaylari = haftaOlaylari[secili] ?? [];

  const ayHucreleri = ayAcik ? ayIzgarasi(gorunenYil, gorunenAy) : [];
  const ayBas = ayHucreleri[0]?.tarih;
  const aySon = ayHucreleri[ayHucreleri.length - 1]?.tarih;
  const ayOlaylari =
    ayAcik && ayBas && aySon ? guneGoreGrupla(takvimOlaylari(durum, ayBas, aySon, bugun)) : {};

  const ayAc = () => {
    setGorunenYil(seciliYil);
    setGorunenAy(seciliAy);
    setAyAcik(true);
  };

  const ayDegistir = (fark: number) => {
    const yeniAy = gorunenAy + fark;
    if (yeniAy < 1) {
      setGorunenYil((y) => y - 1);
      setGorunenAy(12);
    } else if (yeniAy > 12) {
      setGorunenYil((y) => y + 1);
      setGorunenAy(1);
    } else {
      setGorunenAy(yeniAy);
    }
  };

  const rutinTamamla = (o: TakvimOlayi) => {
    const r = durum.rutinler?.find((x) => x.id === o.rutinId);
    if (r && !r.kayitlar.includes(bugun)) bugunIsaretle(p, r);
  };

  return (
    <>
      <div class="takvim-ust">
        <button
          type="button"
          class="takvim-ok"
          aria-label="Önceki hafta"
          onClick={() => setSecili(gunEkle(secili, -7))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <button type="button" class="takvim-ay-btn" aria-expanded={ayAcik} onClick={ayAc}>
          <span>{ayBasligi(seciliYil, seciliAy)}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          class="takvim-ok"
          aria-label="Sonraki hafta"
          onClick={() => setSecili(gunEkle(secili, 7))}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
        {secili !== bugun && (
          <button type="button" class="cip" onClick={() => setSecili(bugun)}>
            Bugün
          </button>
        )}
      </div>

      <section aria-label="Hafta seçimi">
        <div class="takvim-hafta">
          {hafta.map((tarih) => {
            const g = haftaninGunu(tarih);
            return (
              <button
                key={tarih}
                type="button"
                class={`takvim-gun ${tarih === bugun ? 'bugun' : ''}`}
                aria-pressed={tarih === secili}
                onClick={() => setSecili(tarih)}
              >
                <b>{Number(tarih.slice(8, 10))}</b>
                <small>{GUN_KISA[g]}</small>
                <GunNoktalari olaylar={haftaOlaylari[tarih]} />
              </button>
            );
          })}
        </div>
      </section>

      <p class="takvim-anahtar">
        {ANAHTAR.map(([durumu, ad]) => (
          <span key={durumu}>
            <i class={`takvim-nokta ${durumu}`} aria-hidden="true" />
            {ad}
          </span>
        ))}
      </p>

      <div class="takvim-gun-baslik">
        <h2>{gunBasligi(secili, bugun)}</h2>
        <small>{gunOlaylari.length > 0 ? `${gunOlaylari.length} kayıt` : 'Kayıt yok'}</small>
      </div>

      {gunOlaylari.length === 0 ? (
        <section class="kutu">
          <p class="soluk">Bu gün için kayıt ya da planlanmış iş görünmüyor.</p>
          <a class="dugme ikincil" href="#liste">
            Rutinlere git
          </a>
        </section>
      ) : (
        <ul class="akis-liste">
          {gunOlaylari.map((o) => (
            <li key={o.id} class={`akis-oge ${o.durum}`}>
              <a class="akis-bag" href={o.href}>
                <i class={`akis-durum-nokta ${o.durum}`} aria-hidden="true" />
                <span>
                  <b>{o.baslik}</b>
                  <small>{o.alt}</small>
                </span>
                <Ok />
              </a>
              {(o.durum === 'gecikti' || o.durum === 'planli') && (
                <button type="button" class="rutin-yaptim-kucuk" onClick={() => rutinTamamla(o)}>
                  {secili === bugun ? 'Yaptım' : 'Bugün yaptım'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {(durum.rutinler ?? []).length > 0 && (
        <Kart href="#ayarlar" ad="Telefonun hatırlatsın" ozet="Saatini seç, takvimine ekle" />
      )}

      {ayAcik && (
        <Pencere baslik="Ay seç" kapat={() => setAyAcik(false)}>
          <div class="ay-nav">
            <button
              type="button"
              class="takvim-ok"
              aria-label="Önceki ay"
              onClick={() => ayDegistir(-1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <b>{ayBasligi(gorunenYil, gorunenAy)}</b>
            <button
              type="button"
              class="takvim-ok"
              aria-label="Sonraki ay"
              onClick={() => ayDegistir(1)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
          <div class="ay-gun-adlari" aria-hidden="true">
            {HAFTA.map((g) => (
              <span key={g}>{GUN_KISA[g]}</span>
            ))}
          </div>
          <div class="ay-izgara">
            {ayHucreleri.map((h) => (
              <button
                key={h.tarih}
                type="button"
                class={`ay-hucre ${h.ayIci ? '' : 'dis'} ${h.tarih === bugun ? 'bugun' : ''}`}
                aria-pressed={h.tarih === secili}
                onClick={() => {
                  setSecili(h.tarih);
                  setAyAcik(false);
                }}
              >
                <b>{h.gun}</b>
                <GunNoktalari olaylar={ayOlaylari[h.tarih]} />
              </button>
            ))}
          </div>
        </Pencere>
      )}
    </>
  );
}
