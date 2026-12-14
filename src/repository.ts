import { err, ok, type Result } from "./result.js";

export interface Entity { readonly id: number }

export class InMemoryRepository<T extends Entity> {
  private readonly entities = new Map<number, T>();
  private nextId = 1;

  constructor(initial: readonly T[] = []) {
    for (const entity of initial) {
      this.entities.set(entity.id, { ...entity });
      this.nextId = Math.max(this.nextId, entity.id + 1);
    }
  }

  get count(): number { return this.entities.size; }

  create(data: Omit<T, "id">): T {
    const entity = { ...data, id: this.nextId++ } as T;
    this.entities.set(entity.id, entity);
    return { ...entity };
  }

  findById(id: number): T | undefined {
    const entity = this.entities.get(id);
    return entity ? { ...entity } : undefined;
  }

  findAll(filter: Partial<T> = {}): T[] {
    return [...this.entities.values()]
      .filter((entity) => Object.entries(filter).every(([key, value]) => entity[key as keyof T] === value))
      .map((entity) => ({ ...entity }));
  }

  update(id: number, patch: Partial<Omit<T, "id">> & { id?: number }): Result<T> {
    const current = this.entities.get(id);
    if (!current) return err(`Сутність з id=${id} не знайдено`);
    const updated = { ...current, ...patch, id } as T;
    this.entities.set(id, updated);
    return ok({ ...updated });
  }

  remove(id: number): boolean { return this.entities.delete(id); }
}
