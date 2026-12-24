import '../stil/mutfak.css';
import '../stil/program.css';
import '../stil/modul.css';
import '../stil/bilgi.css';
import { useRef } from 'preact/hooks';
import { HATIRLATMA_SAATI, rutinTakvimi, YAKLASAN_GUN } from '../lib/rutin';
import { UYGULAMA } from '../lib/kimlik';
import Ayarlar from './Ayarlar';
import { BilgiKonu, bilgiBasligi } from './Bilgi';
import BildirimAyari from './BildirimAyari';
import Bugun from './Bugun';
import Bulut, { BulutUyarisi } from './Bulut';
import GoogleTakvim from './GoogleTakvim';
import { indir } from './indir';
import Kabuk, { type Sekme } from './Kabuk';
import Karsilama from './Karsilama';
import { Ok } from './Kart';
import KurtarmaUyarisi from './KurtarmaUyarisi';
import Rutinler, { RutinEkleme } from './Rutinler';
import RutinSayfasi from './RutinSayfasi';
import Secim from './Secim';
import Tahliller, { TahlilGunu, TahlilSeyri, tahlilBasligi } from './Tahliller';
import Takvim from './Takvim';
import { takvimKaydet, takvimOku, useTakvimAbone } from './takvimAbone';
import { useAdres } from './useAdres';
import { useBildirim } from './useBildirim';
import { useDurum } from './useDurum';
import YedekKarti from './YedekKarti';

const SEKMELER: readonly Sekme[] = [
  {
    id: 'rutin',
    ad: 'Bugün',
    ikon: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  },
  {
    id: 'liste',
    ad: 'Rutinler',
    ikon: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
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

/**
 * `ust` olan alt sayfadır. Geri bağlantısı gelinen sayfaya döner; sayfa doğrudan açıldıysa
 * `ust`e, 'sekme' ise en son bakılan sekmeye.
 */
const EKRANLAR = {
  rutin: { ad: 'Bugün' },
  liste: { ad: 'Rutinler' },
  takvim: { ad: 'Takvim' },
  tahliller: { ad: 'Tahliller' },
  /** Tek rutin; detay: rutin kimliği. */
  'rutin-detay': { ad: 'Rutin', ust: 'sekme' },
  /** Bir tarihin tahlil sonuçları; detay: "2026-05-13". */
  'tahlil-gun': { ad: 'Tahlil', ust: 'tahliller' },
  /** Tek tahlilin geçmişi; detay: tahlil kimliği. */
  'tahlil-seyir': { ad: 'Tahlil', ust: 'tahliller' },
  /** Tahlil öncesi hazırlık; detay: konu kimliği. */
  'bilgi-konu': { ad: 'Bilgi', ust: 'tahliller' },
  ayarlar: { ad: 'Ayarlar', ust: 'sekme' },
  bulut: { ad: 'Buluta kayıt', ust: 'ayarlar' },
  google: { ad: 'Takvim aboneliği', ust: 'ayarlar' },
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
  useBildirim(durum);
  useTakvimAbone(durum, bugun);
  const ortak = { durum, bugun, degistir };
  const rutinler = durum.rutinler ?? [];
  const ayarlar = durum.ayarlar ?? {};
  const bos = rutinler.length === 0 && Object.keys(durum.tahliller ?? {}).length === 0;

  const bilgi: { ad: string; ust?: Ekran | 'sekme' } = EKRANLAR[ekran];
  const sekme = useRef<Ekran>('rutin');
  if (!bilgi.ust) sekme.current = ekran;
  const ust = bilgi.ust === 'sekme' ? sekme.current : bilgi.ust;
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
      aktif={ust && !SEKMELER.some((s) => s.id === ust) ? sekme.current : (ust ?? ekran)}
      baslik={baslik}
      ustYazi={ekran === 'rutin' ? gunAdi(bugun) : undefined}
      geri={ust && `#${ust}`}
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
          {rutinler.length > 0 ? (
            <Bugun key={bugun} {...ortak} />
          ) : (
            <section class="kutu">
              <h2>Rutinlerini ekle</h2>
              <p class="soluk">
                Nevresimi, diş fırçasını en son ne zaman değiştirdin? Hazır listeden seç, vakti
                gelince burada görünsün.
              </p>
              <RutinEkleme {...ortak} />
            </section>
          )}
          <YedekKarti
            gunler={[...rutinler.flatMap((r) => r.kayitlar), ...Object.keys(durum.tahliller ?? {})]}
            bugun={bugun}
          />
        </>
      )}
      {ekran === 'liste' && <Rutinler {...ortak} />}
      {ekran === 'rutin-detay' && (
        <RutinSayfasi key={detay} {...ortak} id={detay} geri={`#${sekme.current}`} />
      )}
      {ekran === 'bulut' && <Bulut {...ortak} />}
      {ekran === 'google' && <GoogleTakvim {...ortak} />}
      {ekran === 'takvim' && <Takvim {...ortak} />}
      {ekran === 'tahliller' && <Tahliller {...ortak} />}
      {ekran === 'tahlil-gun' && <TahlilGunu key={detay} {...ortak} tarih={detay} />}
      {ekran === 'tahlil-seyir' && <TahlilSeyri key={detay} {...ortak} id={detay} />}
      {ekran === 'bilgi-konu' && <BilgiKonu id={detay} />}
      {ekran === 'ayarlar' && (
        <Ayarlar
          {...ortak}
          silinecekler="Rutinlerin, tahlillerin ve doktor soruların"
          silince={() => takvimKaydet(null)}
        >
          <section class="modul-grup">
            <h2 class="modul-grup-baslik">Rutinler</h2>
            <div class="modul-kartlar">
              <div class="ayar">
                <b>Yaklaşanlar ne zaman görünsün?</b>
                <Secim
                  ad="Yaklaşan gün sayısı"
                  secenekler={[
                    [1, '1 gün kala'],
                    [3, '3 gün kala'],
                    [7, '7 gün kala'],
                  ]}
                  deger={ayarlar.yaklasanGun ?? YAKLASAN_GUN}
                  sec={(yaklasanGun) =>
                    degistir({ ...durum, ayarlar: { ...ayarlar, yaklasanGun } })
                  }
                />
              </div>
              <label class="ayar yan">
                <span>
                  <b>Hatırlatma saati</b>
                  <small>Bildirim ve telefon takvimi bu saatte haber verir</small>
                </span>
                <input
                  type="time"
                  value={ayarlar.hatirlatmaSaati ?? HATIRLATMA_SAATI}
                  onChange={(e) => {
                    const hatirlatmaSaati = e.currentTarget.value.slice(0, 5);
                    if (hatirlatmaSaati)
                      degistir({ ...durum, ayarlar: { ...ayarlar, hatirlatmaSaati } });
                  }}
                />
              </label>
              <BildirimAyari />
              <a class="modul-satir" href="#google">
                <span>
                  <b>iPhone ve Google Takvim</b>
                  <small>
                    {takvimOku()
                      ? 'Hazır, değişiklikler gönderiliyor'
                      : 'Değişiklikler kendiliğinden yansır'}
                  </small>
                </span>
                <Ok />
              </a>
              <button
                type="button"
                class="modul-satir"
                disabled={rutinler.length === 0}
                onClick={() => {
                  const ics = rutinTakvimi(rutinler, bugun, ayarlar.hatirlatmaSaati);
                  if (ics) indir(ics, `${UYGULAMA.id}.ics`, 'text/calendar');
                }}
              >
                <span>
                  <b>Telefon takvimine dosya olarak ekle</b>
                  <small>Tek seferlik kopya; rutin değişince yeniden ekle</small>
                </span>
              </button>
            </div>
          </section>
          <section class="modul-grup">
            <h2 class="modul-grup-baslik">Tahliller</h2>
            <div class="modul-kartlar">
              <div class="ayar">
                <b>Tahlil aralıkları kime göre?</b>
                <small>Demir gibi bazı tahlillerin yaygın aralığı cinsiyete göre değişir.</small>
                <Secim
                  ad="Cinsiyet"
                  secenekler={[
                    ['kadin', 'Kadın'],
                    ['erkek', 'Erkek'],
                  ]}
                  deger={durum.cinsiyet}
                  sec={(cinsiyet) => degistir({ ...durum, cinsiyet })}
                />
              </div>
            </div>
          </section>
        </Ayarlar>
      )}
    </Kabuk>
  );
}
