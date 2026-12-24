import { useState } from 'preact/hooks';

export interface Nokta {
  tarih: string;
  deger: number;
}

export const tarihYaz = (t: string) =>
  new Date(`${t}T00:00:00`).toLocaleDateString('tr', { day: 'numeric', month: 'short' });
export const sayiYaz = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 1 });

/** Tek seri; noktaya dokununca o günün değeri yazar. Boyalı alan beklenen aralıktır. */
export default function Cizgi({
  seri,
  birim,
  ad,
  aralik,
}: {
  seri: Nokta[];
  birim: string;
  ad: string;
  aralik?: { alt?: number; ust?: number } | undefined;
}) {
  const [secili, setSecili] = useState<number | null>(null);
  const i = Math.min(secili ?? seri.length - 1, seri.length - 1);
  const n = seri[i];
  if (!n) return null;
  const ilk = Date.parse(seri[0]?.tarih ?? n.tarih);
  const sure = Date.parse(seri.at(-1)?.tarih ?? n.tarih) - ilk || 1;
  const degerler = seri.map((x) => x.deger);
  const [az, cok] = [Math.min(...degerler), Math.max(...degerler)];
  // Aşılan sınır da görünsün; aşılmayan uzak sınır çizgiyi ezmesin diye ölçeğe katılmaz.
  const alt = aralik?.alt ?? -Infinity;
  const ust = aralik?.ust ?? Infinity;
  const taban = az < alt ? Math.min(az, alt) : az;
  const tavan = cok > ust ? cok : az < alt ? Math.max(cok, alt) : cok;
  const dip = cok > ust ? Math.min(taban, ust) : taban;
  const acik = tavan - dip || 1;
  const yer = (d: number) => 88 - ((d - dip) / acik) * 72;
  const bantUst = ust < tavan ? yer(ust) : 8;
  const bantAlt = alt > dip ? yer(alt) : 96;
  const nokta = seri.map((x) => ({
    x: 12 + ((Date.parse(x.tarih) - ilk) / sure) * 296,
    y: yer(x.deger),
  }));
  const s = nokta[i] ?? { x: 0, y: 0 };
  return (
    <figure class="cizgi">
      <figcaption>
        {secili === null ? (
          <span class="soluk">Değeri görmek için noktaya dokun</span>
        ) : (
          <>
            <b>
              {sayiYaz(n.deger)} {birim}
            </b>
            <span class="soluk">{tarihYaz(n.tarih)}</span>
          </>
        )}
      </figcaption>
      <svg
        viewBox="0 0 320 100"
        role="img"
        aria-label={`${ad}: ${seri.map((x) => `${tarihYaz(x.tarih)} ${sayiYaz(x.deger)} ${birim}`).join(', ')}`}
        onPointerDown={(e) => {
          const k = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - k.left) / k.width) * 320;
          let yakin = 0;
          nokta.forEach((p, j) => {
            if (Math.abs(p.x - x) < Math.abs((nokta[yakin]?.x ?? 0) - x)) yakin = j;
          });
          setSecili(yakin);
        }}
      >
        {aralik && <rect class="bant" x="12" y={bantUst} width="296" height={bantAlt - bantUst} />}
        <path class="taban" d="M12 96H308" />
        <path class="imlec" d={`M${s.x} 8V96`} />
        <polyline points={nokta.map((p) => `${p.x},${p.y}`).join(' ')} />
        {nokta.map((p, j) => (
          <circle key={j} cx={p.x} cy={p.y} r={j === i ? 6 : 4} />
        ))}
      </svg>
      <div class="cizgi-alt soluk">
        <span>{tarihYaz(seri[0]?.tarih ?? '')}</span>
        <span>
          En az {sayiYaz(az)}, en çok {sayiYaz(cok)} {birim}
        </span>
        <span>{tarihYaz(seri.at(-1)?.tarih ?? '')}</span>
      </div>
      {aralik && <small class="soluk">Boyalı alan beklenen aralık</small>}
    </figure>
  );
}
