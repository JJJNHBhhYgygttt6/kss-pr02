export interface Page<T> { items: T[]; page: number; pageSize: number; total: number; totalPages: number }

export function paginate<T>(items: readonly T[], page = 1, pageSize = 10): Page<T> {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Номер сторінки та її розмір мають бути цілими числами не меншими за 1");
  }
  const total = items.length;
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total,
    totalPages: Math.ceil(total / pageSize) };
}

export function groupBy<T, K extends PropertyKey>(items: readonly T[], keyOf: (item: T) => K): Partial<Record<K, T[]>> {
  const groups: Partial<Record<K, T[]>> = {};
  for (const item of items) (groups[keyOf(item)] ??= []).push(item);
  return groups;
}
