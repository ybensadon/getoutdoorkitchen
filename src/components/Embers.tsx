/** Rising ember particles for dark bands (deterministic positions; hidden under prefers-reduced-motion). */
export function Embers({ n = 14 }: { n?: number }) {
  return (
    <div className="embers" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${5 + Math.round((i * 37) % 90)}%`,
            animationDelay: `${((i * 0.53) % 7).toFixed(2)}s`,
            animationDuration: `${6 + (i % 4)}s`,
            ...(i % 3 ? {} : { width: 3, height: 3 }),
          }}
        />
      ))}
    </div>
  );
}
