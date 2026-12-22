import { useState } from 'preact/hooks';
import { RUTIN_KATEGORILERI, SIK_PERIYOTLAR, type Rutin, type RutinKategorisi } from '../lib/rutin';
import { GUN_KISA, HAFTA } from '../lib/tarih';
import Pencere from './Pencere';
import Secim from './Secim';

const GUN_ADI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const HIZLI = SIK_PERIYOTLAR.filter((p) => [1, 3, 7, 14, 30, 90].includes(p.gun));

export interface RutinVerisi {
  ad: string;
  kategori: RutinKategorisi;
  periyotGun: number;
  gunler?: number[] | undefined;
  sonTarih?: string | undefined;
  sarf?: string | undefined;
  not?: string | undefined;
}

export default function RutinFormu({
  bugun,
  baslangic,
  kaydet,
  kapat,
}: {
  bugun: string;
  /** Verilirse düzenleme. */
  baslangic?: Rutin;
  kaydet: (veri: RutinVerisi) => void;
  kapat: () => void;
}) {
  const [ilk] = useState(() => ({
    ad: baslangic?.ad ?? '',
    kategori: baslangic?.kategori ?? ('ev' as RutinKategorisi),
    tur: baslangic?.gunler?.length ? ('gunler' as const) : ('aralik' as 'aralik' | 'gunler'),
    // Yazarken boş kalabilsin diye metin tutulur.
    periyot: String(baslangic?.periyotGun ?? 7),
    gunler: baslangic?.gunler ?? [],
    sonTarih: '',
    sarf: baslangic?.sarf ?? '',
    not: baslangic?.not ?? '',
  }));
  const [v, setV] = useState(ilk);
  const yaz = (d: Partial<typeof ilk>) => setV((eski) => ({ ...eski, ...d }));

  const periyot = Number(v.periyot);
  const siklikTamam =
    v.tur === 'gunler'
      ? v.gunler.length > 0
      : Number.isInteger(periyot) && periyot >= 1 && periyot <= 3650;
  const tamam = v.ad.trim() !== '' && siklikTamam && v.sonTarih <= bugun;
  const degisti = JSON.stringify(v) !== JSON.stringify(ilk);

  const gonder = () => {
    if (!tamam) return;
    kaydet({
      ad: v.ad.trim(),
      kategori: v.kategori,
      periyotGun: v.tur === 'gunler' ? 7 : periyot,
      gunler: v.tur === 'gunler' ? v.gunler : undefined,
      sonTarih: v.sonTarih || undefined,
      sarf: v.sarf.trim() || undefined,
      not: v.not.trim() || undefined,
    });
  };

  return (
    <Pencere
      baslik={baslangic ? 'Rutini düzenle' : 'Yeni rutin'}
      kapat={kapat}
      birakma={degisti ? 'Değişikliklerin kaydedilmedi. Çıkılsın mı?' : undefined}
      alt={
        <button type="button" class="dugme" disabled={!tamam} onClick={gonder}>
          Kaydet
        </button>
      }
    >
      <label class="alan">
        Ne yapılacak?
        <input
          type="text"
          name="rutin-ad"
          autocomplete="off"
          placeholder="Örn. Çöpü çıkar"
          value={v.ad}
          onInput={(e) => yaz({ ad: e.currentTarget.value })}
        />
      </label>

      <div class="form-bolum">
        <h3>Ne sıklıkta?</h3>
        <Secim
          ad="Sıklık türü"
          secenekler={[
            ['aralik', 'Birkaç günde bir'],
            ['gunler', 'Haftanın günleri'],
          ]}
          deger={v.tur}
          sec={(tur) => yaz({ tur })}
        />
        {v.tur === 'aralik' ? (
          <>
            <div class="cipler" role="group" aria-label="Hazır sıklıklar">
              {HIZLI.map((p) => (
                <button
                  key={p.gun}
                  type="button"
                  class="cip"
                  aria-pressed={v.periyot === String(p.gun)}
                  onClick={() => yaz({ periyot: String(p.gun) })}
                >
                  {p.ad}
                </button>
              ))}
            </div>
            <label class="gun-araligi">
              <input
                type="text"
                name="rutin-periyot"
                inputMode="numeric"
                autocomplete="off"
                maxLength={4}
                aria-label="Kaç günde bir"
                value={v.periyot}
                onInput={(e) => yaz({ periyot: e.currentTarget.value.trim() })}
              />
              günde bir
            </label>
          </>
        ) : (
          <div class="hafta-gunleri" role="group" aria-label="Haftanın günleri">
            {HAFTA.map((g) => (
              <button
                key={g}
                type="button"
                aria-label={GUN_ADI[g]}
                aria-pressed={v.gunler.includes(g)}
                onClick={() =>
                  yaz({
                    gunler: v.gunler.includes(g)
                      ? v.gunler.filter((x) => x !== g)
                      : [...v.gunler, g].sort(),
                  })
                }
              >
                {GUN_KISA[g]}
              </button>
            ))}
          </div>
        )}
        {!siklikTamam && (
          <p class="kotu" role="status">
            {v.tur === 'gunler' ? 'En az bir gün seç.' : '1 ile 3650 arasında bir sayı yaz.'}
          </p>
        )}
      </div>

      {!baslangic && (
        <label class="alan">
          En son ne zaman yaptın? (bilmiyorsan boş bırak)
          <input
            type="date"
            name="rutin-son-tarih"
            max={bugun}
            value={v.sonTarih}
            onInput={(e) => yaz({ sonTarih: e.currentTarget.value })}
          />
        </label>
      )}

      <label class="alan">
        Kategori
        <select
          name="rutin-kategori"
          value={v.kategori}
          onChange={(e) => yaz({ kategori: e.currentTarget.value as RutinKategorisi })}
        >
          {RUTIN_KATEGORILERI.map((k) => (
            <option key={k.id} value={k.id}>
              {k.ad}
            </option>
          ))}
        </select>
      </label>

      <label class="alan">
        Gereken ürün (isteğe bağlı)
        <input
          type="text"
          name="rutin-sarf"
          autocomplete="off"
          placeholder="Örn. Bulaşık süngeri"
          value={v.sarf}
          onInput={(e) => yaz({ sarf: e.currentTarget.value })}
        />
      </label>

      <label class="alan">
        Not (isteğe bağlı)
        <input
          type="text"
          name="rutin-not"
          autocomplete="off"
          placeholder="Örn. 60 derecede yıka"
          value={v.not}
          onInput={(e) => yaz({ not: e.currentTarget.value })}
        />
      </label>
    </Pencere>
  );
}
