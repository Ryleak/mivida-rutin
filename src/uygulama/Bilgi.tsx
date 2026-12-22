import { bilgiKonusu } from '../lib/bilgi';

export function BilgiKonu({ id }: { id: string }) {
  const konu = bilgiKonusu(id);
  if (!konu) return <p class="soluk">Bu konu bulunamadı.</p>;
  return (
    <>
      {konu.bolumler.map((b) => (
        <section key={b.baslik} class="kutu">
          <h2 class="bolum-baslik">{b.baslik}</h2>
          <ul class="bilgi-madde">
            {b.maddeler.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

export const bilgiBasligi = (id: string) => bilgiKonusu(id)?.ad ?? 'Bilgi';
