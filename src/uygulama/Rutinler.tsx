import { useState } from 'preact/hooks';
import { adresYap } from '../lib/adres';
import {
  gecenGunMetni,
  kalanGunMetni,
  kategoriAdi,
  periyotMetni,
  RUTIN_KATEGORILERI,
  RUTIN_SABLONLARI,
  rutinDurumu,
  rutinEkle,
  rutinGuncelle,
  rutinKayitSil,
  rutinSil,
  rutinSirala,
  rutinYaptim,
  sablondanEkle,
  SIK_PERIYOTLAR,
  sonrakiTarih,
  sonYapilan,
  type Rutin,
  type RutinKategorisi,
} from '../lib/rutin';
import Kart, { Ok } from './Kart';
import type { EkranOzellik } from './ortak';
import Pencere from './Pencere';

function tarihYaz(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00`));
}

function RutinSatir({ r, bugun, yaptim }: { r: Rutin; bugun: string; yaptim: (r: Rutin) => void }) {
  const durum = rutinDurumu(r, bugun);
  const bugunYapildi = sonYapilan(r) === bugun;
  return (
    <li class={`rutin-kart ${durum}`}>
      <button
        type="button"
        class={`rutin-tik ${bugunYapildi ? 'tamam' : ''}`}
        aria-label={`${r.ad}: bugün yaptım`}
        onClick={() => yaptim(r)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          {bugunYapildi && <path d="M7.5 12.5l3 3 6-6" />}
        </svg>
      </button>
      <a class="rutin-bag" href={adresYap('rutin-detay', r.id)}>
        <span>
          <b>{r.ad}</b>
          <small>
            {gecenGunMetni(r, bugun)} · {periyotMetni(r.periyotGun)}
          </small>
        </span>
        <span class={`rutin-etiket ${durum}`}>{kalanGunMetni(r, bugun)}</span>
        <Ok />
      </a>
    </li>
  );
}

/** Ev ve kişisel bakım rutinleri ana ekranı. */
export default function Rutinler({ durum, bugun, degistir }: EkranOzellik) {
  const [kategori, setKategori] = useState<RutinKategorisi | 'hepsi'>('hepsi');
  const [sablonAcik, setSablonAcik] = useState(false);
  const [ekleAcik, setEkleAcik] = useState(false);

  const liste = durum.rutinler ?? [];
  const suzulmus = rutinSirala(
    kategori === 'hepsi' ? liste : liste.filter((r) => r.kategori === kategori),
    bugun,
  );

  const gecikenler = suzulmus.filter((r) => rutinDurumu(r, bugun) === 'gecikti');
  const yaklasanlar = suzulmus.filter((r) => {
    const d = rutinDurumu(r, bugun);
    return d === 'bugun' || d === 'yaklasan';
  });
  const rahatlar = suzulmus.filter((r) => rutinDurumu(r, bugun) === 'rahat');

  const yaptim = (r: Rutin) => {
    degistir({ ...durum, rutinler: rutinYaptim(liste, r.id, bugun) }, `${r.ad}: bugün yapıldı.`);
  };

  return (
    <>
      {liste.length === 0 ? (
        <section class="kutu">
          <h2>Ev ve bakım rutinlerin</h2>
          <p class="soluk">
            Evi ne zaman temizledin, nevresimi ya da diş fırçasını en son ne zaman değiştirdin?
            Hazır listeden seç, sıklığını ayarla; vakti gelince önüne gelsin.
          </p>
          <button type="button" class="dugme" onClick={() => setSablonAcik(true)}>
            Hazır listeden seç
          </button>
          <button type="button" class="dugme ikincil" onClick={() => setEkleAcik(true)}>
            Özel rutin ekle
          </button>
        </section>
      ) : (
        <>
          <div class="ikili">
            <button type="button" class="dugme" onClick={() => setEkleAcik(true)}>
              Yeni rutin
            </button>
            <button type="button" class="dugme ikincil" onClick={() => setSablonAcik(true)}>
              Hazır şablonlar
            </button>
          </div>

          <div class="cipler" role="group" aria-label="Kategori filtresi">
            <button
              type="button"
              class="cip"
              aria-pressed={kategori === 'hepsi'}
              onClick={() => setKategori('hepsi')}
            >
              Tümü ({liste.length})
            </button>
            {RUTIN_KATEGORILERI.map((k) => {
              const adet = liste.filter((r) => r.kategori === k.id).length;
              if (adet === 0) return null;
              return (
                <button
                  key={k.id}
                  type="button"
                  class="cip"
                  aria-pressed={kategori === k.id}
                  onClick={() => setKategori(k.id)}
                >
                  {k.ad}
                </button>
              );
            })}
          </div>

          {gecikenler.length > 0 && (
            <section class="modul-grup" aria-label="Geciken rutinler">
              <h2 class="modul-grup-baslik">Gecikenler ({gecikenler.length})</h2>
              <ul class="rutin-liste">
                {gecikenler.map((r) => (
                  <RutinSatir key={r.id} r={r} bugun={bugun} yaptim={yaptim} />
                ))}
              </ul>
            </section>
          )}

          {yaklasanlar.length > 0 && (
            <section class="modul-grup" aria-label="Bugün ve yaklaşan rutinler">
              <h2 class="modul-grup-baslik">Bugün ve yaklaşanlar ({yaklasanlar.length})</h2>
              <ul class="rutin-liste">
                {yaklasanlar.map((r) => (
                  <RutinSatir key={r.id} r={r} bugun={bugun} yaptim={yaptim} />
                ))}
              </ul>
            </section>
          )}

          {rahatlar.length > 0 && (
            <section class="modul-grup" aria-label="Vakti olan rutinler">
              <h2 class="modul-grup-baslik">Daha vakti var ({rahatlar.length})</h2>
              <ul class="rutin-liste">
                {rahatlar.map((r) => (
                  <RutinSatir key={r.id} r={r} bugun={bugun} yaptim={yaptim} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {sablonAcik && (
        <SablonPenceresi
          mevcutIdler={new Set(liste.map((r) => r.id))}
          ekle={(idler) => {
            const yeni = sablondanEkle(liste, idler, bugun);
            const fark = yeni.length - liste.length;
            if (fark > 0) degistir({ ...durum, rutinler: yeni }, `${fark} rutin eklendi.`);
            setSablonAcik(false);
          }}
          kapat={() => setSablonAcik(false)}
        />
      )}

      {ekleAcik && (
        <RutinFormPenceresi
          baslik="Yeni rutin ekle"
          bugun={bugun}
          kaydet={(veri) => {
            degistir(
              { ...durum, rutinler: rutinEkle(liste, { ...veri, bugun }) },
              `${veri.ad} eklendi.`,
            );
            setEkleAcik(false);
          }}
          kapat={() => setEkleAcik(false)}
        />
      )}
    </>
  );
}

/** Tek bir rutinin detay, geçmiş ve düzenleme sayfası. */
export function RutinSayfasi({ durum, bugun, degistir, id }: EkranOzellik & { id: string }) {
  const liste = durum.rutinler ?? [];
  const r = liste.find((x) => x.id === id);
  const [baskaTarih, setBaskaTarih] = useState(bugun);
  const [duzenleAcik, setDuzenleAcik] = useState(false);
  const [silOnay, setSilOnay] = useState(false);

  if (!r) return <Kart href="#rutin" ad="Rutin bulunamadı" ozet="Rutin listesine dön" />;

  const son = sonYapilan(r);
  const siradaki = sonrakiTarih(r);

  return (
    <>
      <section class="kutu">
        <button
          type="button"
          class="dugme"
          onClick={() =>
            degistir(
              { ...durum, rutinler: rutinYaptim(liste, r.id, bugun) },
              `${r.ad}: bugün yapıldı.`,
            )
          }
        >
          Bugün yaptım
        </button>

        <div class="modul-ozet-sayilar" aria-label="Rutin özeti">
          <div class="modul-ozet-kutu">
            <span>Sıklık</span>
            <strong>{periyotMetni(r.periyotGun)}</strong>
          </div>
          <div class="modul-ozet-kutu">
            <span>En son</span>
            <strong>{son ? gecenGunMetni(r, bugun) : 'Yok'}</strong>
          </div>
          <div class="modul-ozet-kutu">
            <span>Durum</span>
            <strong>{kalanGunMetni(r, bugun)}</strong>
          </div>
        </div>

        <p class="soluk">
          Kategori: {kategoriAdi(r.kategori)} · Sıradaki tarih: {tarihYaz(siradaki)}
        </p>
        {r.not && <p>{r.not}</p>}
      </section>

      <section class="kutu">
        <h2>Başka bir gün yaptım</h2>
        <p class="soluk">Geçmişte yaptıysan tarihini gir, sayaç ona göre güncellensin.</p>
        <div class="rutin-baska-gun">
          <input
            type="date"
            aria-label="Yapılma tarihi"
            max={bugun}
            value={baskaTarih}
            onChange={(e) => setBaskaTarih(e.currentTarget.value)}
          />
          <button
            type="button"
            class="dugme ikincil"
            disabled={!baskaTarih}
            onClick={() => {
              if (!baskaTarih) return;
              degistir(
                { ...durum, rutinler: rutinYaptim(liste, r.id, baskaTarih) },
                `${tarihYaz(baskaTarih)} kaydedildi.`,
              );
            }}
          >
            Kaydet
          </button>
        </div>
      </section>

      {r.sarf && <p class="soluk">Gereken ürün: {r.sarf}</p>}

      <section class="kutu">
        <h2>Geçmiş ({r.kayitlar.length})</h2>
        {r.kayitlar.length === 0 ? (
          <p class="soluk">Henüz kayıt girilmedi.</p>
        ) : (
          <div>
            {r.kayitlar.map((t) => (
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
      </section>

      <section class="kutu">
        {!silOnay ? (
          <div class="ikili">
            <button type="button" class="dugme ikincil" onClick={() => setDuzenleAcik(true)}>
              Düzenle
            </button>
            <button type="button" class="rutin-sil-btn" onClick={() => setSilOnay(true)}>
              Rutini sil
            </button>
          </div>
        ) : (
          <div role="alert">
            <p class="soluk">“{r.ad}” ve tüm geçmişi silinsin mi?</p>
            <div class="ikili">
              <button type="button" class="dugme ikincil" onClick={() => setSilOnay(false)}>
                Vazgeç
              </button>
              <button
                type="button"
                class="dugme"
                onClick={() => {
                  degistir({ ...durum, rutinler: rutinSil(liste, r.id) }, `${r.ad} silindi.`);
                  location.hash = '#rutin';
                }}
              >
                Evet, sil
              </button>
            </div>
          </div>
        )}
      </section>

      {duzenleAcik && (
        <RutinFormPenceresi
          baslik="Rutini düzenle"
          bugun={bugun}
          baslangic={r}
          kaydet={(veri) => {
            degistir(
              { ...durum, rutinler: rutinGuncelle(liste, r.id, veri) },
              `${veri.ad} güncellendi.`,
            );
            setDuzenleAcik(false);
          }}
          kapat={() => setDuzenleAcik(false)}
        />
      )}
    </>
  );
}

function SablonPenceresi({
  mevcutIdler,
  ekle,
  kapat,
}: {
  mevcutIdler: Set<string>;
  ekle: (idler: string[]) => void;
  kapat: () => void;
}) {
  const [secili, setSecili] = useState<string[]>([]);

  const degistirSecim = (id: string) =>
    setSecili((eski) => (eski.includes(id) ? eski.filter((x) => x !== id) : [...eski, id]));

  return (
    <Pencere
      baslik="Hazır şablonlar"
      tam
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={secili.length === 0}
          onClick={() => ekle(secili)}
        >
          Seçilenleri ekle ({secili.length})
        </button>
      }
    >
      <p class="soluk">
        Sende olanları işaretle; sıklığını sonra istediğin gibi değiştirebilirsin.
      </p>
      {RUTIN_KATEGORILERI.map((kat) => {
        const ogeler = RUTIN_SABLONLARI.filter((s) => s.kategori === kat.id);
        return (
          <section key={kat.id} class="modul-grup">
            <h3 class="modul-grup-baslik">{kat.ad}</h3>
            <ul class="secim-liste">
              {ogeler.map((s) => {
                const zatenVar = mevcutIdler.has(s.id);
                const isaretli = zatenVar || secili.includes(s.id);
                return (
                  <li key={s.id}>
                    <label class="secim-satir">
                      <input
                        type="checkbox"
                        checked={isaretli}
                        disabled={zatenVar}
                        onChange={() => degistirSecim(s.id)}
                      />
                      <span>
                        <b>{s.ad}</b>
                        <small>
                          {periyotMetni(s.periyotGun)}
                          {zatenVar ? ' · Zaten listende' : ''}
                        </small>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Pencere>
  );
}

function RutinFormPenceresi({
  baslik,
  bugun,
  baslangic,
  kaydet,
  kapat,
}: {
  baslik: string;
  bugun: string;
  baslangic?: Rutin;
  kaydet: (veri: {
    ad: string;
    kategori: RutinKategorisi;
    periyotGun: number;
    sonTarih?: string | undefined;
    sarf?: string | undefined;
    not?: string | undefined;
  }) => void;
  kapat: () => void;
}) {
  const [ad, setAd] = useState(baslangic?.ad ?? '');
  const [kategori, setKategori] = useState<RutinKategorisi>(baslangic?.kategori ?? 'ev');
  const [periyotGun, setPeriyotGun] = useState(baslangic?.periyotGun ?? 7);
  const [sonTarih, setSonTarih] = useState('');
  const [sarf, setSarf] = useState(baslangic?.sarf ?? '');
  const [not, setNot] = useState(baslangic?.not ?? '');

  const gonder = () => {
    if (!ad.trim()) return;
    kaydet({
      ad: ad.trim(),
      kategori,
      periyotGun,
      sonTarih: !baslangic && sonTarih ? sonTarih : undefined,
      sarf: sarf.trim() || undefined,
      not: not.trim() || undefined,
    });
  };

  return (
    <Pencere
      baslik={baslik}
      kapat={kapat}
      alt={
        <button type="button" class="dugme" disabled={!ad.trim()} onClick={gonder}>
          Kaydet
        </button>
      }
    >
      <div class="rutin-form">
        <label>
          Rutin adı
          <input
            type="text"
            name="rutin-ad"
            autocomplete="off"
            placeholder="Örn. Evi süpür, nevresim değiştir…"
            value={ad}
            onInput={(e) => setAd(e.currentTarget.value)}
          />
        </label>

        <label>
          Kategori
          <select
            name="rutin-kategori"
            value={kategori}
            onChange={(e) => setKategori(e.currentTarget.value as RutinKategorisi)}
          >
            {RUTIN_KATEGORILERI.map((k) => (
              <option key={k.id} value={k.id}>
                {k.ad}
              </option>
            ))}
          </select>
        </label>

        <label>
          Sıklık (gün)
          <input
            type="number"
            name="rutin-periyot"
            inputMode="numeric"
            min={1}
            max={3650}
            value={periyotGun}
            onInput={(e) => setPeriyotGun(Math.max(1, Number(e.currentTarget.value) || 1))}
          />
        </label>

        <div class="cipler" role="group" aria-label="Hızlı sıklık seçimi">
          {SIK_PERIYOTLAR.map((p) => (
            <button
              key={p.gun}
              type="button"
              class="cip"
              aria-pressed={periyotGun === p.gun}
              onClick={() => setPeriyotGun(p.gun)}
            >
              {p.ad}
            </button>
          ))}
        </div>

        {!baslangic && (
          <label>
            En son ne zaman yaptın? (isteğe bağlı)
            <input
              type="date"
              name="rutin-son-tarih"
              max={bugun}
              value={sonTarih}
              onChange={(e) => setSonTarih(e.currentTarget.value)}
            />
          </label>
        )}

        <label>
          Alışveriş ürünü (isteğe bağlı)
          <input
            type="text"
            name="rutin-sarf"
            autocomplete="off"
            placeholder="Örn. Diş fırçası, bulaşık süngeri…"
            value={sarf}
            onInput={(e) => setSarf(e.currentTarget.value)}
          />
        </label>

        <label>
          Not (isteğe bağlı)
          <input
            type="text"
            name="rutin-not"
            autocomplete="off"
            placeholder="Örn. 60 derecede yıka…"
            value={not}
            onInput={(e) => setNot(e.currentTarget.value)}
          />
        </label>
      </div>
    </Pencere>
  );
}
