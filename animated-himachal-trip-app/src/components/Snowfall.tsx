// Deterministic snowflakes (no Math.random) so server and client render match.
export default function Snowfall({ count = 55 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 37) % 100;
        const size = 8 + ((i * 7) % 16);
        const duration = 6 + ((i * 13) % 10);
        const delay = -((i * 5) % 14);
        return (
          <span
            key={i}
            className="snowflake"
            style={{
              left: `${left}%`,
              fontSize: `${size}px`,
              animationDuration: `${duration}s`,
              animationDelay: `${delay}s`,
            }}
          >
            ❄
          </span>
        );
      })}
    </div>
  );
}
