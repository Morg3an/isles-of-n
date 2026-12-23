/** Lines as numbers, in the order they are on the screen. Line 0 is the first line of the real code. */
export type Order = readonly number[];

/** The same mix every time, so the page built ahead of time matches. It takes every so many lines, going round. */
export function startOrder(count: number): Order {
  const shared = (a: number, b: number): number => (b === 0 ? a : shared(b, a % b));
  let stride = Math.floor(count / 2) + 1;
  while (shared(stride, count) > 1) stride++;
  return Array.from({ length: count }, (_, i) => (2 + i * stride) % count);
}

/** Whether every line is there once. A saved order can come from an imported file. */
export const isOrder = (order: Order, count: number) =>
  order.length === count && new Set(order).size === count && order.every((line) => Number.isInteger(line) && line >= 0 && line < count);

export function moveLine(order: Order, from: number, to: number): Order {
  const rest = order.filter((_, i) => i !== from);
  return [...rest.slice(0, to), ...order.slice(from, from + 1), ...rest.slice(to)];
}

/** For each place, whether its line belongs there, in the accepted order that is closest. The `extra` lines belong at the bottom. */
export function mark(order: Order, lines: readonly string[], alsoCorrect: readonly Order[] = [], extra: readonly string[] = []): readonly boolean[] {
  const all = [...lines, ...extra];
  const [first, ...others] = [lines.map((_, i) => i), ...alsoCorrect].map((accepted) =>
    // Compared as text without the indent, because two closing braces can swap and the code still works.
    order.map((line, i) => (i < lines.length ? all[line]?.trim() === all[accepted[i] ?? -1]?.trim() : line >= lines.length)),
  );
  const right = (marks: readonly boolean[]) => marks.filter(Boolean).length;
  return others.reduce((best, marks) => (right(marks) > right(best) ? marks : best), first ?? []);
}
