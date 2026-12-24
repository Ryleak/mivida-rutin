import { useMemo, useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import { gistAyariOku } from '../lib/gist';
import {
  aralikYaz,
  bakilmamislar,
  cinsiyetOku,
  DURUM_ETIKETI,
  dikkatIsteyenler,
  gunSatirlari,
  katalogAraligi,
  onerilenSorular,
  sayiYaz,
  soruDegistir,
  soruEkle,
  soruSil,
  TAHLIL_GRUPLARI,
  TAHLILLER,
  tahlilGunuSil,
  tahlilGunuYaz,
  tahlilSerisi,
  tahlilTanimi,
  tahlilTarihleri,
  type DoktorSorusu,
  type TahlilDurumu,
  type TahlilGrubu,
  type TahlilSatiri,
  type TahlilSonucu,
} from '../lib/tahlil';
import Cizgi from './Cizgi';
import Kart, { Ok } from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';
import { don } from './useAdres';

const tarihYaz = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString('tr', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const SINIF: Record<TahlilDurumu, string> = {
  dusuk: 'kotu',
  yuksek: 'kotu',
  'sinir-alt': 'sinir',
  'sinir-ust': 'sinir',
  normal: 'iyi',
  'aralik-yok': 'soluk',
};

function Etiket({ durum }: { durum: TahlilDurumu }) {
  return <span class={`tahlil-etiket ${SINIF[durum]}`}>{DURUM_ETIKETI[durum]}</span>;
}

/** Bir sonuç satırı; dokununca o tahlilin geçmişi açılır. */
function SonucSatiri({ s, tarihli = false }: { s: TahlilSatiri; tarihli?: boolean }) {
  return (
    <a class="tahlil-satir" href={adresYap('tahlil-seyir', s.tanim.id)}>
      <span>
        <b>{s.tanim.ad}</b>
        <small>
          {tarihli ? `${tarihYaz(s.tarih)} · ` : ''}aralık {aralikYaz(s.aralik, s.tanim.birim)}
          {s.tanim.hesap ? ' · hesaplandı' : ''}
        </small>
      </span>
      <span class="tahlil-deger">
        <b>
          {sayiYaz(s.deger)} <small>{s.tanim.birim}</small>
        </b>
        <Etiket durum={s.durum} />
      </span>
      <Ok />
    </a>
  );
}

/** Tahliller ana sayfası. */
export default function Tahliller({ durum, bugun, degistir }: EkranOzellik) {
  const [giris, setGiris] = useState(false);
  const tarihler = tahlilTarihleri(durum);
  const dikkat = dikkatIsteyenler(durum);
  const eksik = bakilmamislar(durum, bugun);
  return (
    <>
      <button type="button" class="dugme" onClick={() => setGiris(true)}>
        Tahlil gir
      </button>
      <p class="soluk">
        {gistAyariOku(localStorage)
          ? 'Sonuçların bu cihazda ve kendi GitHub hesabındaki yedekte durur.'
          : 'Sonuçların yalnız bu cihazda durur.'}{' '}
        Değerlendirme yol gösterir; tanı koymaz, sonucu hekiminle konuş.
      </p>

      {dikkat.length > 0 && (
        <section class="kutu">
          <h2 class="bolum-baslik">Dikkat isteyenler</h2>
          <p class="soluk">Her tahlilin en son sonucu; önce aralık dışında olanlar.</p>
          <div class="tahlil-liste">
            {dikkat.map((s) => (
              <SonucSatiri key={s.tanim.id} s={s} tarihli />
            ))}
          </div>
        </section>
      )}

      <section class="kutu">
        <h2 class="bolum-baslik">Tahlil tarihleri</h2>
        {tarihler.length === 0 ? (
          <p class="soluk">Henüz tahlil yok. "Tahlil gir" ile ilk sonuçlarını ekle.</p>
        ) : (
          <div class="kart-liste">
            {tarihler.map((t) => {
              const satirlar = gunSatirlari(durum, t);
              const disari = satirlar.filter(
                (s) => s.durum === 'yuksek' || s.durum === 'dusuk',
              ).length;
              return (
                <Kart
                  key={t}
                  href={adresYap('tahlil-gun', t)}
                  ad={tarihYaz(t)}
                  ozet={`${satirlar.length} sonuç${disari > 0 ? ` · ${disari} aralık dışı` : ''}`}
                />
              );
            })}
          </div>
        )}
      </section>

      <Sorular durum={durum} bugun={bugun} degistir={degistir} />

      {eksik.length > 0 && (
        <section class="kutu">
          <h2 class="bolum-baslik">Son bir yılda bakılmamış</h2>
          <p class="soluk">
            Yılda bir önerilen temel tahliller ve spor yapanlar için öne çıkanlar. Hekimine
            sorabilirsin.
          </p>
          <ul class="cipler" aria-label="Bakılmamış tahliller">
            {eksik.map((t) => (
              <li key={t.id}>
                <a class="cip" href={adresYap('tahlil-seyir', t.id)}>
                  {t.ad}
                  {t.spor && !t.temel ? ' · spor' : ''}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <a class="kart" href={adresYap('bilgi-konu', 'tahlil-hazirlik')}>
        <span>
          <b>Tahlil öncesi ve spor</b>
          <small>Açlık, idman, su ve yanıltıcı sonuçlar</small>
        </span>
        <Ok />
      </a>

      {giris && (
        <TahlilGirisi
          durum={durum}
          bugun={bugun}
          degistir={degistir}
          kapat={() => setGiris(false)}
        />
      )}
    </>
  );
}

/** Doktora sorulacaklar listesi. */
function Sorular({ durum, bugun, degistir }: EkranOzellik) {
  const [acik, setAcik] = useState<DoktorSorusu | 'yeni' | null>(null);
  const sorular = durum.doktorSorulari ?? [];
  const oneriler = onerilenSorular(durum);
  const acikSorular = sorular.filter((s) => !s.tamam);
  const sorulanlar = sorular.filter((s) => s.tamam);
  const satir = (s: DoktorSorusu) => (
    <li key={s.id} class="soru">
      <label class="soru-tik">
        <input
          type="checkbox"
          checked={s.tamam ?? false}
          aria-label="Soruldu"
          onChange={(e) => degistir(soruDegistir(durum, s.id, { tamam: e.currentTarget.checked }))}
        />
      </label>
      <button type="button" class="soru-metin" onClick={() => setAcik(s)}>
        <span>{s.metin}</span>
        {s.cevap && <small>Cevap: {s.cevap}</small>}
      </button>
    </li>
  );
  return (
    <section class="kutu">
      <h2 class="bolum-baslik">Doktora sorulacaklar</h2>
      <button type="button" class="dugme ikincil" onClick={() => setAcik('yeni')}>
        Soru ekle
      </button>
      {acikSorular.length > 0 && <ul class="liste">{acikSorular.map(satir)}</ul>}
      {oneriler.length > 0 && (
        <div class="soru-oneri">
          <p class="soluk">Aralık dışı sonuçlarından önerilen sorular:</p>
          <ul class="liste">
            {oneriler.map((m) => (
              <li key={m} class="soru">
                <span class="soru-metin">{m}</span>
                <button
                  type="button"
                  class="kucuk-dugme"
                  onClick={() => degistir(soruEkle(durum, m, bugun), 'Soru eklendi.')}
                >
                  Ekle
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {sorulanlar.length > 0 && (
        <details>
          <summary>Sorulanlar ({sorulanlar.length})</summary>
          <ul class="liste">{sorulanlar.map(satir)}</ul>
        </details>
      )}
      {acik && (
        <SoruPenceresi
          soru={acik === 'yeni' ? null : acik}
          durum={durum}
          bugun={bugun}
          degistir={degistir}
          kapat={() => setAcik(null)}
        />
      )}
    </section>
  );
}

function SoruPenceresi({
  soru,
  durum,
  bugun,
  degistir,
  kapat,
}: EkranOzellik & { soru: DoktorSorusu | null; kapat: () => void }) {
  const [metin, setMetin] = useState(soru?.metin ?? '');
  const [cevap, setCevap] = useState(soru?.cevap ?? '');
  const tamam = metin.trim() !== '';
  return (
    <Pencere
      baslik={soru ? 'Soru' : 'Soru ekle'}
      kapat={kapat}
      alt={
        <div class="ikili">
          {soru ? (
            <button
              type="button"
              class="dugme ikincil"
              onClick={() => {
                if (degistir(soruSil(durum, soru.id), 'Soru silindi.')) kapat();
              }}
            >
              Sil
            </button>
          ) : (
            <button type="button" class="dugme ikincil" onClick={kapat}>
              Vazgeç
            </button>
          )}
          <button
            type="button"
            class="dugme"
            disabled={!tamam}
            onClick={() => {
              const yeni = soru
                ? soruDegistir(durum, soru.id, {
                    metin: metin.trim(),
                    ...(cevap.trim() ? { cevap: cevap.trim() } : { cevap: undefined }),
                  })
                : soruEkle(durum, metin, bugun);
              if (degistir(yeni, soru ? 'Soru kaydedildi.' : 'Soru eklendi.')) kapat();
            }}
          >
            Kaydet
          </button>
        </div>
      }
    >
      <label class="alan">
        Soru
        <textarea rows={3} value={metin} onInput={(e) => setMetin(e.currentTarget.value)} />
      </label>
      {soru && (
        <label class="alan">
          Hekimin cevabı
          <textarea rows={3} value={cevap} onInput={(e) => setCevap(e.currentTarget.value)} />
        </label>
      )}
    </Pencere>
  );
}

type Filtre = 'hepsi' | 'spor' | 'temel' | TahlilGrubu;

const sayiOku = (s: string | undefined): number | undefined => {
  const t = s?.trim().replace(',', '.');
  if (!t) return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : Number.NaN;
};

type Yazi = { deger: string; alt: string; ust: string };

/** Bir tarihin sonuçlarını girme ya da düzeltme penceresi. */
function TahlilGirisi({
  durum,
  bugun,
  degistir,
  kapat,
  ilkTarih,
}: EkranOzellik & { kapat: () => void; ilkTarih?: string }) {
  const [tarih, setTarih] = useState(ilkTarih ?? bugun);
  const [filtre, setFiltre] = useState<Filtre>('hepsi');
  const [ara, setAra] = useState('');
  const cins = cinsiyetOku(durum);
  const ilk = useMemo(() => {
    const gun = ilkTarih ? (durum.tahliller?.[ilkTarih] ?? {}) : {};
    return Object.fromEntries(
      Object.entries(gun).map(([id, s]) => [
        id,
        {
          deger: sayiYaz(s.deger),
          alt: s.alt === undefined ? '' : sayiYaz(s.alt),
          ust: s.ust === undefined ? '' : sayiYaz(s.ust),
        },
      ]),
    ) as Record<string, Yazi>;
  }, []);
  const [yazi, setYazi] = useState<Record<string, Yazi>>(ilk);
  // Kapalıyken aralık kaydedilmez; düzeltirken eldeki laboratuvar aralığı kaybolmasın diye açık başlar.
  const [labAralik, setLabAralik] = useState(() =>
    Object.values(ilk).some((y) => y.alt !== '' || y.ust !== ''),
  );

  const girilen = Object.entries(yazi).filter(([, y]) => y.deger.trim() !== '');
  const okunan = girilen.map(([id, y]) => {
    const deger = sayiOku(y.deger);
    const alt = labAralik ? sayiOku(y.alt) : undefined;
    const ust = labAralik ? sayiOku(y.ust) : undefined;
    return { id, deger, alt, ust };
  });
  const hatali = okunan.filter(
    (o) =>
      o.deger === undefined ||
      Number.isNaN(o.deger) ||
      o.deger < 0 ||
      Number.isNaN(o.alt) ||
      Number.isNaN(o.ust) ||
      (o.alt !== undefined && o.ust !== undefined && o.alt >= o.ust),
  );
  const tamam = tarih !== '' && tarih <= bugun && hatali.length === 0;
  const degisti = JSON.stringify(yazi) !== JSON.stringify(ilk);

  const kucuk = ara.trim().toLocaleLowerCase('tr');
  const gorunen = TAHLILLER.filter(
    (t) =>
      !t.hesap &&
      (kucuk
        ? t.ad.toLocaleLowerCase('tr').includes(kucuk)
        : filtre === 'hepsi' ||
          (filtre === 'spor' && t.spor) ||
          (filtre === 'temel' && t.temel) ||
          t.grup === filtre),
  );
  const yaz = (id: string, alan: keyof Yazi, v: string) =>
    setYazi((y) => ({ ...y, [id]: { deger: '', alt: '', ust: '', ...y[id], [alan]: v } }));

  const filtreler: [Filtre, string][] = [
    ['hepsi', 'Hepsi'],
    ['temel', 'Yıllık temel'],
    ['spor', 'Spor'],
    ...(Object.entries(TAHLIL_GRUPLARI) as [TahlilGrubu, string][]),
  ];

  return (
    <Pencere
      baslik={ilkTarih ? 'Tahlili düzelt' : 'Tahlil gir'}
      kapat={kapat}
      tam
      birakma={degisti ? 'Girdiğin sonuçlar kaydedilmedi. Çıkılsın mı?' : undefined}
      ust={
        <div class="tahlil-giris-ust">
          <label class="alan">
            Tahlil tarihi
            <input
              type="date"
              max={bugun}
              value={tarih}
              onInput={(e) => setTarih(e.currentTarget.value)}
            />
          </label>
          <label class="alan">
            Grup
            <select value={filtre} onChange={(e) => setFiltre(e.currentTarget.value as Filtre)}>
              {filtreler.map(([id, ad]) => (
                <option key={id} value={id}>
                  {ad}
                </option>
              ))}
            </select>
          </label>
          <label class="alan tahlil-ara">
            Ara
            <input
              type="search"
              placeholder="ör. ferritin"
              value={ara}
              onInput={(e) => setAra(e.currentTarget.value)}
            />
          </label>
        </div>
      }
      alt={
        <button
          type="button"
          class="dugme"
          disabled={!tamam}
          onClick={() => {
            const gun: Record<string, TahlilSonucu> = {};
            for (const o of okunan) {
              if (o.deger === undefined) continue;
              gun[o.id] = {
                deger: o.deger,
                ...(o.alt !== undefined && { alt: o.alt }),
                ...(o.ust !== undefined && { ust: o.ust }),
              };
            }
            let yeni = durum;
            if (ilkTarih && ilkTarih !== tarih) yeni = tahlilGunuSil(yeni, ilkTarih);
            // Aynı tarihe daha önce girilmiş ve burada görünmeyen sonuçlar korunur.
            const onceki = ilkTarih === tarih ? {} : (yeni.tahliller?.[tarih] ?? {});
            yeni = tahlilGunuYaz(yeni, tarih, { ...onceki, ...gun });
            if (degistir(yeni, 'Tahlil kaydedildi.')) kapat();
          }}
        >
          Kaydet ({girilen.length})
        </button>
      }
    >
      <label class="tahlil-lab">
        <input
          type="checkbox"
          checked={labAralik}
          onChange={(e) => setLabAralik(e.currentTarget.checked)}
        />
        Laboratuvarın referans aralığını da gireceğim
      </label>
      {hatali.length > 0 && (
        <p class="kotu">
          Kontrol et: {hatali.map((o) => tahlilTanimi(o.id)?.ad ?? o.id).join(', ')}. Sayı olmalı;
          alt sınır üst sınırdan küçük olmalı.
        </p>
      )}
      <ul class="tahlil-giris">
        {gorunen.map((t) => {
          const y = yazi[t.id];
          return (
            <li key={t.id}>
              <label class="alan">
                <span>
                  {t.ad}
                  <small class="soluk"> {aralikYaz(katalogAraligi(t, cins), t.birim)}</small>
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  autocomplete="off"
                  placeholder={t.birim || 'değer'}
                  value={y?.deger ?? ''}
                  onInput={(e) => yaz(t.id, 'deger', e.currentTarget.value)}
                />
              </label>
              {labAralik && y?.deger && (
                <div class="ikili">
                  <label class="alan">
                    Alt sınır
                    <input
                      type="text"
                      inputMode="decimal"
                      value={y.alt}
                      onInput={(e) => yaz(t.id, 'alt', e.currentTarget.value)}
                    />
                  </label>
                  <label class="alan">
                    Üst sınır
                    <input
                      type="text"
                      inputMode="decimal"
                      value={y.ust}
                      onInput={(e) => yaz(t.id, 'ust', e.currentTarget.value)}
                    />
                  </label>
                </div>
              )}
            </li>
          );
        })}
        {gorunen.length === 0 && <li class="soluk">Bu adla bir tahlil yok.</li>}
      </ul>
    </Pencere>
  );
}

/** Bir tarihin bütün sonuçları. */
export function TahlilGunu({ durum, bugun, degistir, tarih }: EkranOzellik & { tarih: string }) {
  const [duzelt, setDuzelt] = useState(false);
  const satirlar = gunSatirlari(durum, tarih);
  if (satirlar.length === 0)
    return (
      <p class="soluk">
        Bu tarihte tahlil yok. <a href="#tahliller">Tahlillere dön</a>
      </p>
    );
  const gruplar = (Object.keys(TAHLIL_GRUPLARI) as TahlilGrubu[]).flatMap((g) => {
    const l = satirlar.filter((s) => s.tanim.grup === g);
    return l.length > 0 ? [[g, l] as const] : [];
  });
  return (
    <>
      <button type="button" class="dugme" onClick={() => setDuzelt(true)}>
        Sonuç ekle ya da düzelt
      </button>
      {gruplar.map(([g, l]) => (
        <section key={g} class="kutu">
          <h2 class="bolum-baslik">{TAHLIL_GRUPLARI[g]}</h2>
          <div class="tahlil-liste">
            {l.map((s) => (
              <SonucSatiri key={s.tanim.id} s={s} />
            ))}
          </div>
        </section>
      ))}
      <button
        type="button"
        class="dugme ikincil"
        onClick={() => {
          if (degistir(tahlilGunuSil(durum, tarih), 'Tahlil silindi.')) don('#tahliller');
        }}
      >
        Bu tarihi sil
      </button>
      {duzelt && (
        <TahlilGirisi
          durum={durum}
          bugun={bugun}
          degistir={degistir}
          ilkTarih={tarih}
          kapat={() => setDuzelt(false)}
        />
      )}
    </>
  );
}

/** Tek tahlilin açıklaması ve geçmişi. */
export function TahlilSeyri({ durum, id }: EkranOzellik & { id: string }) {
  const t = tahlilTanimi(id);
  if (!t) return <p class="soluk">Bu tahlil bulunamadı.</p>;
  const seri = tahlilSerisi(durum, id);
  const son = seri.at(-1);
  return (
    <>
      {son && (
        <section class="kutu">
          <div class="tahlil-son">
            <b>
              {sayiYaz(son.deger)} <small>{t.birim}</small>
            </b>
            <Etiket durum={son.durum} />
          </div>
          <p class="soluk">
            {tarihYaz(son.tarih)} · aralık {aralikYaz(son.aralik, t.birim)}
            {son.labAraligi ? ' (laboratuvarın)' : ''}
          </p>
          {seri.length > 1 && (
            <Cizgi
              seri={seri.map((s) => ({ tarih: s.tarih, deger: s.deger }))}
              birim={t.birim}
              ad={t.ad}
              aralik={son.aralik}
            />
          )}
        </section>
      )}
      <section class="kutu">
        <h2 class="bolum-baslik">Neden bakılır</h2>
        <p>{t.neden}</p>
        {t.sporNotu && (
          <p>
            <b>Spor yapanlar için:</b> {t.sporNotu}
          </p>
        )}
        <p class="soluk">
          Grup: {TAHLIL_GRUPLARI[t.grup]} · Yaygın aralık:{' '}
          {aralikYaz(katalogAraligi(t, cinsiyetOku(durum)), t.birim)}
          {t.hesap ? ' · Diğer sonuçlardan hesaplanır.' : ''}
        </p>
      </section>
      {seri.length > 0 ? (
        <section class="kutu">
          <h2 class="bolum-baslik">Geçmiş</h2>
          <div class="tahlil-liste">
            {[...seri].reverse().map((s) => (
              <a key={s.tarih} class="tahlil-satir" href={adresYap('tahlil-gun', s.tarih)}>
                <span>
                  <b>{tarihYaz(s.tarih)}</b>
                </span>
                <span class="tahlil-deger">
                  <b>
                    {sayiYaz(s.deger)} <small>{t.birim}</small>
                  </b>
                  <Etiket durum={s.durum} />
                </span>
                <Ok />
              </a>
            ))}
          </div>
        </section>
      ) : (
        <p class="soluk">Bu tahlil için henüz sonuç girmedin.</p>
      )}
    </>
  );
}

export const tahlilBasligi = (ekran: string, detay: string) =>
  ekran === 'tahlil-gun' ? tarihYaz(detay) : (tahlilTanimi(detay)?.ad ?? 'Tahlil');
