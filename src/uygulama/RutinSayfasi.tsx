import { useState } from 'preact/hooks';
import {
  ertelenen,
  gecenGunMetni,
  gunSerisi,
  herGunMu,
  kalanGunMetni,
  kategoriAdi,
  ortalamaAralik,
  rutinDurumu,
  rutinErtele,
  rutinGuncelle,
  rutinKayitSil,
  rutinSil,
  rutinYaptim,
  siklikMetni,
  sonrakiTarih,
} from '../lib/rutin';
import { gunEkle } from '../lib/tarih';
import Kart from './Kart';
import { useOnay } from './Onay';
import type { EkranOzellik } from './ortak';
import RutinFormu from './RutinFormu';
import { bugunIsaretle } from './RutinSatiri';
import { don } from './useAdres';

const tarihYaz = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('tr', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
const gunYaz = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('tr', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });

const ERTELEME = [
  [1, 'Yarına'],
  [3, '3 gün sonraya'],
  [7, '1 hafta sonraya'],
] as const;
const ILK_GECMIS = 10;

/** Tek bir rutin: işaretle, ertele, geçmişi düzelt. */
export default function RutinSayfasi({
  id,
  geri,
  ...p
}: EkranOzellik & {
  id: string;
  /** Silince dönülecek ekran. */
  geri: string;
}) {
  const { durum, bugun, degistir } = p;
  const liste = durum.rutinler ?? [];
  const r = liste.find((x) => x.id === id);
  const [baskaTarih, setBaskaTarih] = useState('');
  const [duzenle, setDuzenle] = useState(false);
  const [hepsi, setHepsi] = useState(false);
  const [sor, onay] = useOnay();

  if (!r) return <Kart href={geri} ad="Rutin bulunamadı" ozet="Listeye dön" />;

  const bugunYapildi = r.kayitlar.includes(bugun);
  const tarih = rutinDurumu(r, bugun);
  const ertesi = ertelenen(r);
  const ortalama = ortalamaAralik(r);
  // Birkaç günlük oynama olağandır; ancak belirgin fark söylenir.
  const sapti =
    ortalama !== null &&
    !r.gunler?.length &&
    !r.belirli &&
    Math.abs(ortalama - r.periyotGun) > Math.max(1, r.periyotGun / 4);
  const seri = herGunMu(r) ? gunSerisi(r, bugun) : 0;
  const dun = gunEkle(bugun, -1);
  const yaptim = (t: string) =>
    degistir({ ...durum, rutinler: rutinYaptim(liste, r.id, t) }, `${tarihYaz(t)} kaydedildi.`);

  const sil = async () => {
    if (!(await sor('Rutin silinsin mi?', `“${r.ad}” ve geçmişi silinir.`, 'Sil'))) return;
    if (degistir({ ...durum, rutinler: rutinSil(liste, r.id) }, `${r.ad} silindi.`)) don(geri);
  };

  return (
    <>
      {onay}
      <section class="kutu">
        <button
          type="button"
          class={`dugme ${bugunYapildi ? 'ikincil' : ''}`}
          onClick={() => bugunIsaretle(p, r)}
        >
          {bugunYapildi ? 'Bugünün işaretini kaldır' : 'Bugün yaptım'}
        </button>
        <dl class="makrolar">
          <div>
            <dt>En son</dt>
            <dd>{gecenGunMetni(r, bugun)}</dd>
          </div>
          <div class={tarih === 'gecikti' ? 'dikkat' : ''}>
            <dt>Sıradaki</dt>
            <dd>{kalanGunMetni(r, bugun)}</dd>
          </div>
        </dl>
        <p class="soluk">
          {siklikMetni(r)} · {kategoriAdi(r.kategori)} · sıradaki tarih {gunYaz(sonrakiTarih(r))}
          {seri > 1 && ` · ${seri} gündür aralıksız`}
        </p>
        {r.sarf && <p>Gereken ürün: {r.sarf}</p>}
        {r.not && <p>{r.not}</p>}
      </section>

      {ertesi ? (
        <section class="kutu">
          <h2>{gunYaz(ertesi)} gününe ertelendi</h2>
          <button
            type="button"
            class="dugme ikincil"
            onClick={() =>
              degistir(
                { ...durum, rutinler: rutinErtele(liste, r.id, undefined) },
                'Erteleme kaldırıldı.',
              )
            }
          >
            Ertelemeyi kaldır
          </button>
        </section>
      ) : (
        !bugunYapildi &&
        (tarih === 'gecikti' || tarih === 'bugun') && (
          <section class="kutu">
            <h2>Bugün yapamayacak mısın?</h2>
            <div class="cipler" role="group" aria-label="Ertele">
              {ERTELEME.map(([gun, ad]) => (
                <button
                  key={gun}
                  type="button"
                  class="cip"
                  onClick={() => {
                    const t = gunEkle(bugun, gun);
                    degistir(
                      { ...durum, rutinler: rutinErtele(liste, r.id, t) },
                      `${gunYaz(t)} gününe ertelendi.`,
                    );
                  }}
                >
                  {ad}
                </button>
              ))}
            </div>
          </section>
        )
      )}

      <section class="kutu">
        <h2>Başka bir gün yaptım</h2>
        {!r.kayitlar.includes(dun) && (
          <div class="cipler">
            <button type="button" class="cip" onClick={() => yaptim(dun)}>
              Dün yaptım
            </button>
          </div>
        )}
        <div class="rutin-baska-gun">
          <label class="alan">
            <span class="gizli">Yapıldığı gün</span>
            <input
              type="date"
              max={bugun}
              value={baskaTarih}
              onInput={(e) => setBaskaTarih(e.currentTarget.value)}
            />
          </label>
          <button
            type="button"
            class="dugme ikincil"
            disabled={!baskaTarih || baskaTarih > bugun}
            onClick={() => {
              if (yaptim(baskaTarih)) setBaskaTarih('');
            }}
          >
            Kaydet
          </button>
        </div>
      </section>

      <section class="kutu">
        <h2>Geçmiş ({r.kayitlar.length})</h2>
        {r.kayitlar.length === 0 && <p class="soluk">Henüz kayıt yok.</p>}
        {sapti && (
          <p class="soluk">
            Ortalama {ortalama} günde bir yapıyorsun. Sıklık sana uymuyorsa Düzenle’den değiştir.
          </p>
        )}
        {r.kayitlar.length > 0 && (
          <div>
            {r.kayitlar.slice(0, hepsi ? undefined : ILK_GECMIS).map((t) => (
              <div key={t} class="rutin-gecmis-satir">
                <span>{tarihYaz(t)}</span>
                <button
                  type="button"
                  class="rutin-sil-btn"
                  aria-label={`${tarihYaz(t)} kaydını sil`}
                  onClick={() =>
                    degistir(
                      { ...durum, rutinler: rutinKayitSil(liste, r.id, t) },
                      `${tarihYaz(t)} silindi.`,
                    )
                  }
                >
                  Sil
                </button>
              </div>
            ))}
          </div>
        )}
        {!hepsi && r.kayitlar.length > ILK_GECMIS && (
          <button type="button" class="kucuk-dugme" onClick={() => setHepsi(true)}>
            Hepsini göster
          </button>
        )}
      </section>

      <div class="ikili">
        <button type="button" class="dugme ikincil" onClick={() => setDuzenle(true)}>
          Düzenle
        </button>
        <button type="button" class="rutin-sil-btn" onClick={() => void sil()}>
          Rutini sil
        </button>
      </div>

      {duzenle && (
        <RutinFormu
          bugun={bugun}
          baslangic={r}
          kaydet={(veri) => {
            const yeni = rutinGuncelle(liste, r.id, veri);
            if (degistir({ ...durum, rutinler: yeni }, `${veri.ad} güncellendi.`))
              setDuzenle(false);
          }}
          kapat={() => setDuzenle(false)}
        />
      )}
    </>
  );
}
