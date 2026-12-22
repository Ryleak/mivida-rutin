import { useEffect, useState } from 'preact/hooks';
import { gistAyariOku } from '../lib/gist';
import { HATIRLATMA_SAATI } from '../lib/rutin';
import { takvimSil, takvimYaz } from '../lib/takvimGist';
import { useOnay } from './Onay';
import type { EkranOzellik } from './ortak';
import {
  hataAyarla,
  hataDinle,
  takvimHatasi,
  takvimKaydet,
  takvimMetni,
  takvimOku,
} from './takvimAbone';

/** Rutinleri Google Takvim'e abone olarak bağlar (ADR-0013). */
export default function GoogleTakvim({ durum, bugun }: EkranOzellik) {
  const ayar = gistAyariOku(localStorage);
  const [abone, setAbone] = useState(takvimOku);
  const [hata, setHata] = useState(takvimHatasi);
  const [calisiyor, setCalisiyor] = useState(false);
  const [kopya, setKopya] = useState<string | null>(null);
  const [sor, onay] = useOnay();
  useEffect(() => hataDinle(setHata), []);

  async function yap(is: (anahtar: string) => Promise<void>) {
    if (!ayar) return;
    setCalisiyor(true);
    try {
      await is(ayar.anahtar);
      hataAyarla(null);
    } catch (e) {
      hataAyarla(e instanceof Error ? e.message : 'Olmadı, yeniden dene.');
    }
    setAbone(takvimOku());
    setCalisiyor(false);
  }

  const hazirla = () =>
    yap(async (anahtar) => takvimKaydet(await takvimYaz(anahtar, takvimMetni(durum, bugun))));

  async function kaldir() {
    if (!abone) return;
    if (
      !(await sor(
        'Takvim kaldırılsın mı?',
        'GitHub’daki takvim dosyası silinir, rutinlerin ve yedeğin kalır. Google Takvim’deki aboneliği oradan ayrıca silersin.',
        'Kaldır',
      ))
    )
      return;
    await yap(async (anahtar) => {
      await takvimSil(anahtar, abone.id);
      takvimKaydet(null);
    });
  }

  const kopyala = (adres: string) =>
    navigator.clipboard.writeText(adres).then(
      () => setKopya('Adres kopyalandı.'),
      () => setKopya('Kopyalanamadı; adresi seçip elle kopyala.'),
    );

  return (
    <section class="kutu">
      {onay}
      <h2>Google Takvim</h2>
      {!ayar ? (
        <>
          <p class="soluk">
            Rutinlerin Google Takvim’inde görünür; ekleyince, silince ya da tarihi kayınca takvim de
            değişir. Bunun için önce buluta kaydı aç.
          </p>
          <a class="dugme" href="#bulut">
            Buluta kaydı aç
          </a>
        </>
      ) : !abone ? (
        <>
          <p class="soluk">
            Rutinlerin Google Takvim’inde görünür; ekleyince, silince ya da tarihi kayınca takvim de
            değişir. Bir kez kurman yeter.
          </p>
          <p class="soluk">
            Rutinlerinin adları ve tarihleri kendi GitHub hesabında ayrı bir gizli kayda yazılır,
            Google oradan okur. Tahlillerin bu kayda girmez.
          </p>
          <button type="button" class="dugme" disabled={calisiyor} onClick={() => void hazirla()}>
            Takvimi hazırla
          </button>
        </>
      ) : (
        <>
          <div class="ikili">
            <button type="button" class="dugme" onClick={() => void kopyala(abone.adres)}>
              Adresi kopyala
            </button>
            <a
              class="dugme ikincil"
              href="https://calendar.google.com/calendar/r/settings/addbyurl"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google’da aç
            </a>
          </div>
          {kopya && <p role="status">{kopya}</p>}
          <label class="alan">
            Takvim adresin
            <input readOnly value={abone.adres} onFocus={(e) => e.currentTarget.select()} />
          </label>
          <ol class="adimlar">
            <li>Bilgisayarda adresi kopyala, “Google’da aç” de, yapıştır ve “Takvim ekle” de.</li>
            <li>
              Aynı sayfada solda Mivida Rutin’i seç. “Tüm gün süren etkinlik bildirimleri” altında
              “Bildirim ekle” de; 0 gün önce, saat{' '}
              {durum.ayarlar?.hatirlatmaSaati ?? HATIRLATMA_SAATI} yap.
            </li>
            <li>Telefonda Google Takvim uygulamasında Mivida Rutin işaretli olsun.</li>
          </ol>
          <p class="soluk">
            Google değişiklikleri hemen almaz, bir gün kadar sürebilir. Adresi bilen rutin adlarını
            görür, paylaşma. Rutinleri daha önce telefon takvimine eklediysen onları sil, iki kez
            görünmesin.
          </p>
          <button
            type="button"
            class="kucuk-dugme"
            disabled={calisiyor}
            onClick={() => void kaldir()}
          >
            Takvimi kaldır
          </button>
        </>
      )}
      {calisiyor && <p role="status">Çalışıyor…</p>}
      {hata && (
        <p role="alert" class="kotu">
          {hata}
        </p>
      )}
    </section>
  );
}
