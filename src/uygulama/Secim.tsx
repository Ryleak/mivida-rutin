/** Yan yana birkaç seçenekten biri; seçim hemen geçerli olur. */
export default function Secim<T extends string | number>({
  ad,
  secenekler,
  deger,
  sec,
}: {
  ad: string;
  secenekler: readonly (readonly [T, string])[];
  deger: T | undefined;
  sec: (yeni: T) => void;
}) {
  return (
    <div class="parcali" role="group" aria-label={ad}>
      {secenekler.map(([id, yazi]) => (
        <button key={id} type="button" aria-pressed={id === deger} onClick={() => sec(id)}>
          {yazi}
        </button>
      ))}
    </div>
  );
}
