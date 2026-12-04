export function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span className="bar" role="img" aria-label={label}>
      <span style={{ transform: `scaleX(${max ? Math.min(1, value / max) : 0})` }} />
    </span>
  );
}
