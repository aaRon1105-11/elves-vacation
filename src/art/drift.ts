/** Snow lying on a roof or a bank: smooth on top, uneven underneath. */
export function drift(x0: number, x1: number, y: number, depth: number, seed = 1): string {
  let s = seed * 7919;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const n = Math.max(3, Math.round((x1 - x0) / (depth * 2.6)));
  const w = (x1 - x0) / n;
  let d = `M${x0} ${y} Q${x0 + 2} ${y - depth} ${x0 + depth * 1.6} ${y - depth}`;
  for (let i = 1; i < n; i++) d += ` Q${(x0 + (i - 0.5) * w).toFixed(1)} ${(y - depth - r() * depth * 0.5).toFixed(1)} ${(x0 + i * w).toFixed(1)} ${(y - depth).toFixed(1)}`;
  d += ` Q${x1 - 2} ${y - depth} ${x1} ${y}`;
  for (let i = n; i > 0; i--) d += ` Q${(x0 + (i - 0.5) * w).toFixed(1)} ${(y + depth * (0.35 + r() * 0.9)).toFixed(1)} ${(x0 + (i - 1) * w).toFixed(1)} ${(y + (i > 1 ? r() * depth * 0.2 : 0)).toFixed(1)}`;
  return d + 'Z';
}
