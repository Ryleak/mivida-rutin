import { useState } from 'preact/hooks';
import { periyotMetni, RUTIN_KATEGORILERI, RUTIN_SABLONLARI } from '../lib/rutin';
import { gunEkle } from '../lib/tarih';
import Pencere from './Pencere';

const ONCE = [
  [0, 'Bugün'],
  [1, 'Dün'],
  [3, '3 gün önce'],
  [7, '1 hafta önce'],
  [14, '2 hafta önce'],
  [30, '1 ay önce'],
  [90, '3 ay önce'],
] as const;

/** Önce işler seçilir, sonra en son ne zaman yapıldıkları sorulur; hepsi aynı gün yığılmaz. */
export default function HazirListe({
  bugun,
  mevcut,
  ekle,
  kapat,
}: {
  bugun: string;
  mevcut: ReadonlySet<string>;
  ekle: (idler: string[], sonTarihler: Record<string, string>) => void;
  kapat: () => void;
}) {
  const [secili, setSecili] = useState<string[]>([]);
  const [son, setSon] = useState<Record<string, string>>({});
  const [adim, setAdim] = useState<'sec' | 'tarih'>('sec');
  // Her gün yapılanın geçmişi sorulmaz; bugün başlar.
  const sorulacak = RUTIN_SABLONLARI.filter((s) => secili.includes(s.id) && s.periyotGun > 1);
  const bitir = () => ekle(secili, son);

  if (adim === 'tarih')
    return (
      <Pencere
        key="tarih"
        baslik="En son ne zaman?"
        tam
        kapat={kapat}
        geri={() => setAdim('sec')}
        alt={
          <button type="button" class="dugme" onClick={bitir}>
            {secili.length} rutini ekle
          </button>
        }
      >
        <p class="soluk">
          Yaklaşık söylemen yeter, sıradaki gün buna göre belirlenir. Bilmiyorsan olduğu gibi bırak;
          bugün yapılacaklara eklenir.
        </p>
        <ul class="son-liste">
          {sorulacak.map((s) => (
            <li key={s.id}>
              <label class="alan">
                <b>{s.ad}</b>
                <select
                  value={son[s.id] ?? ''}
                  onChange={(e) => setSon({ ...son, [s.id]: e.currentTarget.value })}
                >
                  <option value="">Bilmiyorum</option>
                  {ONCE.map(([gun, ad]) => (
                    <option key={gun} value={gunEkle(bugun, -gun)}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
      </Pencere>
    );

  return (
    <Pencere
      key="sec"
      baslik="Hazır liste"
      tam
      kapat={kapat}
      alt={
        <button
          type="button"
          class="dugme"
          disabled={secili.length === 0}
          onClick={() => (sorulacak.length > 0 ? setAdim('tarih') : bitir())}
        >
          {secili.length === 0
            ? 'Rutin seç'
            : sorulacak.length > 0
              ? `Devam (${secili.length})`
              : `${secili.length} rutini ekle`}
        </button>
      }
    >
      <p class="soluk">Yaptıklarını işaretle; sıklığını sonra değiştirebilirsin.</p>
      {RUTIN_KATEGORILERI.map((kat) => (
        <section key={kat.id} class="modul-grup">
          <h3 class="modul-grup-baslik">{kat.ad}</h3>
          <ul class="secim-liste">
            {RUTIN_SABLONLARI.filter((s) => s.kategori === kat.id).map((s) => {
              const var_ = mevcut.has(s.id);
              return (
                <li key={s.id}>
                  <label class="secim-satir">
                    <input
                      type="checkbox"
                      checked={var_ || secili.includes(s.id)}
                      disabled={var_}
                      onChange={() =>
                        setSecili((e) =>
                          e.includes(s.id) ? e.filter((x) => x !== s.id) : [...e, s.id],
                        )
                      }
                    />
                    <span>
                      <b>{s.ad}</b>
                      <small>
                        {periyotMetni(s.periyotGun)}
                        {var_ ? ' · Zaten listende' : ''}
                      </small>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </Pencere>
  );
}
