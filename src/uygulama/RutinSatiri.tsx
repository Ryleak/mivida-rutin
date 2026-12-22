import { adresYap } from '../lib/adres';
import {
  gecenGunMetni,
  kalanGunMetni,
  rutinDurumu,
  rutinKayitSil,
  rutinYaptim,
  siklikMetni,
  type Rutin,
} from '../lib/rutin';
import { Ok } from './Kart';
import type { EkranOzellik } from './ortak';

/** Bugünün işaretini koyar; zaten varsa kaldırır. */
export function bugunIsaretle({ durum, bugun, degistir }: EkranOzellik, r: Rutin) {
  const liste = durum.rutinler ?? [];
  const vardi = r.kayitlar.includes(bugun);
  // Titreşim yalnız iş bitince; desteklemeyen telefonda sessiz geçer.
  if (!vardi) navigator.vibrate?.(12);
  degistir(
    {
      ...durum,
      rutinler: (vardi ? rutinKayitSil : rutinYaptim)(liste, r.id, bugun),
    },
    vardi ? `${r.ad}: işaret kaldırıldı.` : `${r.ad}: yapıldı.`,
  );
}

/** Soldaki daire işaretler, satırın kalanı rutinin sayfasını açar. */
export default function RutinSatiri({
  r,
  bugun,
  isaretle,
}: {
  r: Rutin;
  bugun: string;
  isaretle: (r: Rutin) => void;
}) {
  const tarih = rutinDurumu(r, bugun);
  const yapildi = r.kayitlar.includes(bugun);
  return (
    <li class={`rutin-kart ${yapildi ? 'yapildi' : ''}`}>
      <button
        type="button"
        class={`rutin-tik ${yapildi ? 'tamam' : ''}`}
        aria-label={`${r.ad}: bugün yaptım`}
        aria-pressed={yapildi}
        onClick={() => isaretle(r)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          {yapildi && <path d="M7.5 12.5l3 3 6-6" />}
        </svg>
      </button>
      <a class="rutin-bag" href={adresYap('rutin-detay', r.id)}>
        <span>
          <b>{r.ad}</b>
          <small>
            {siklikMetni(r)} · {gecenGunMetni(r, bugun)}
          </small>
        </span>
        <span class={`rutin-etiket ${tarih}`}>{kalanGunMetni(r, bugun)}</span>
        <Ok />
      </a>
    </li>
  );
}
