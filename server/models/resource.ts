import crypto from "node:crypto";

export type DifficultyLevel = "beginner" | "intermediate" | "architect";

export interface CuratedResource {
  id: string;
  title: string;
  url: string;
  summary: string;
  tags: string[];
  level: DifficultyLevel;
  createdAt: string;
}

export class ResourceRepository {
  private items = new Map<string, CuratedResource>();

  save(input: Omit<CuratedResource, "id" | "createdAt"> & { id?: string }): CuratedResource {
    const rec: CuratedResource = {
      ...input,
      id: input.id ?? crypto.randomUUID(),
      tags: input.tags.map((t) => t.toLowerCase().trim()).filter(Boolean),
      createdAt: new Date().toISOString()
    };
    this.items.set(rec.id, rec);
    return rec;
  }

  list(filter?: { tag?: string; level?: DifficultyLevel }): CuratedResource[] {
    return Array.from(this.items.values()).filter((r) => {
      if (filter?.tag && !r.tags.includes(filter.tag.toLowerCase())) return false;
      if (filter?.level && r.level !== filter.level) return false;
      return true;
    });
  }

  get(id: string): CuratedResource | undefined {
    return this.items.get(id);
  }
}
