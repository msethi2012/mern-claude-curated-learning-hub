import type { CuratedResource, DifficultyLevel } from "../models/resource.ts";

export interface LearningPathPlan {
  goal: string;
  targetLevel: DifficultyLevel;
  recommendedIds: string[];
  rationale: string;
  provider: "anthropic" | "anthropic-mock";
  model: string;
}

export class ClaudeCuratorClient {
  private readonly model: string;
  private readonly mockMode: boolean;

  constructor(opts?: { model?: string; mockMode?: boolean }) {
    const key = process.env.ANTHROPIC_API_KEY;
    const isPlaceholder = !key || key.startsWith("your-");
    this.model = opts?.model ?? process.env.ANTHROPIC_MODEL ?? "claude-3-5-sonnet-20241022";
    this.mockMode = opts?.mockMode ?? (process.env.AI_MOCK_MODE !== "false" || isPlaceholder);
  }

  get isMock(): boolean {
    return this.mockMode;
  }

  async buildLearningPath(goal: string, targetLevel: DifficultyLevel, catalog: CuratedResource[]): Promise<LearningPathPlan> {
    if (this.mockMode) {
      const terms = goal.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
      const ranked = catalog
        .map((r) => {
          const hay = `${r.title} ${r.summary} ${r.tags.join(" ")}`.toLowerCase();
          const hits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
          const levelBonus = r.level === targetLevel ? 1 : 0;
          return { r, score: hits + levelBonus };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      return {
        goal,
        targetLevel,
        recommendedIds: ranked.map((x) => x.r.id),
        rationale: ranked.length
          ? `Selected ${ranked.length} resource(s) aligned with "${goal}" at ${targetLevel} level.`
          : `No catalog links matched "${goal}" yet.`,
        provider: "anthropic-mock",
        model: this.model
      };
    }
    throw new Error("Live Anthropic call requires valid ANTHROPIC_API_KEY and AI_MOCK_MODE=false");
  }
}
