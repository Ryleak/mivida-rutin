import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/bilgi.css';
import Ayarlar from './Ayarlar';
import { BilgiKonu, bilgiBasligi } from './Bilgi';
import { BulutUyarisi } from './Bulut';
import Kabuk, { type Sekme } from './Kabuk';
import Karsilama from './Karsilama';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import Rutinler, { RutinSayfasi } from './Rutinler';
import Tahliller, { TahlilGunu, TahlilSeyri, tahlilBasligi } from './Tahliller';
import Takvim from './Takvim';
import { useAdres } from './useAdres';
import { useDurum } from './useDurum';
import YedekKarti from './YedekKarti';

const SEKMELER: readonly Sekme[] = [
  {
    id: 'rutin',
    ad: 'Rutinler',
    ikon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  },
  {
    id: 'takvim',
    ad: 'Takvim',
    ikon: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  },
  {
    id: 'tahliller',
    ad: 'Tahliller',
    ikon: 'M9 3h6M10 3v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3M7.5 14h9',
  },
];

/** `ust` olan alt sayfadır; geri bağlantısı oraya döner. */
const EKRANLAR = {
  rutin: { ad: 'Rutinler' },
  takvim: { ad: 'Takvim' },
  tahliller: { ad: 'Tahliller' },
  /** Tek rutin; detay: rutin kimliği. */
  'rutin-detay': { ad: 'Rutin', ust: 'rutin' },
  /** Bir tarihin tahlil sonuçları; detay: "2026-05-13". */
  'tahlil-gun': { ad: 'Tahlil', ust: 'tahliller' },
  /** Tek tahlilin geçmişi; detay: tahlil kimliği. */
  'tahlil-seyir': { ad: 'Tahlil', ust: 'tahliller' },
  /** Tahlil öncesi hazırlık; detay: konu kimliği. */
  'bilgi-konu': { ad: 'Bilgi', ust: 'tahliller' },
  ayarlar: { ad: 'Ayarlar', ust: 'rutin' },
} as const satisfies Record<string, { ad: string; ust?: string }>;
type Ekran = keyof typeof EKRANLAR;

const gunAdi = (tarih: string) =>
  new Date(`${tarih}T00:00:00`).toLocaleDateString('tr', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

export default function Uygulama() {
  const { ekran, detay } = useAdres(EKRANLAR, 'rutin');
  const { durum, bugun, degistir, bildirim } = useDurum();
  const ortak = { durum, bugun, degistir };
  const rutinler = durum.rutinler ?? [];
  const bos = rutinler.length === 0 && Object.keys(durum.tahliller ?? {}).length === 0;

  const bilgi: { ad: string; ust?: Ekran } = EKRANLAR[ekran];
  const baslik =
    (ekran === 'rutin-detay'
      ? rutinler.find((r) => r.id === detay)?.ad
      : ekran === 'tahlil-gun' || ekran === 'tahlil-seyir'
        ? tahlilBasligi(ekran, detay)
        : ekran === 'bilgi-konu'
          ? bilgiBasligi(detay)
          : '') || bilgi.ad;

  return (
    <Kabuk
      sekmeler={SEKMELER}
      aktif={bilgi.ust ?? ekran}
      baslik={baslik}
      ustYazi={ekran === 'rutin' ? gunAdi(bugun) : undefined}
      geri={bilgi.ust && { href: `#${bilgi.ust}`, ad: EKRANLAR[bilgi.ust].ad }}
      bildirim={bildirim}
      geriAl={degistir}
    >
      {ekran === 'rutin' && (
        <>
          <KurtarmaUyarisi bugun={bugun} />
          <BulutUyarisi {...ortak} />
          {bos && (
            <Karsilama tanitim="Ev işleri, kişisel bakım ve tahliller; vakti gelen önüne çıkar." />
          )}
          <Rutinler {...ortak} />
          <YedekKarti
            gunler={[...rutinler.flatMap((r) => r.kayitlar), ...Object.keys(durum.tahliller ?? {})]}
            bugun={bugun}
          />
        </>
      )}
      {ekran === 'rutin-detay' && <RutinSayfasi {...ortak} id={detay} />}
      {ekran === 'takvim' && <Takvim {...ortak} />}
      {ekran === 'tahliller' && <Tahliller {...ortak} />}
      {ekran === 'tahlil-gun' && <TahlilGunu key={detay} {...ortak} tarih={detay} />}
      {ekran === 'tahlil-seyir' && <TahlilSeyri key={detay} {...ortak} id={detay} />}
      {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
      {ekran === 'ayarlar' && (
        <Ayarlar {...ortak} silinecekler="Rutinlerin, tahlillerin ve doktor soruların">
          <section class="kutu">
            <h2>Tahlil aralıkları</h2>
            <p class="soluk">Demir gibi bazı tahlillerin yaygın aralığı cinsiyete göre değişir.</p>
            <div class="cipler" role="group" aria-label="Cinsiyet">
              {(['kadin', 'erkek'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  class="cip"
                  aria-pressed={durum.cinsiyet === c}
                  onClick={() => degistir({ ...durum, cinsiyet: c })}
                >
                  {c === 'kadin' ? 'Kadın' : 'Erkek'}
                </button>
              ))}
            </div>
          </section>
        </Ayarlar>
      )}
    </Kabuk>
  );
}
