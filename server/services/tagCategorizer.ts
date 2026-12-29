const KEYWORD_TAGS: Record<string, string[]> = {
  redux: ["redux", "state-management", "react"],
  react: ["react", "frontend"],
  mongodb: ["mongodb", "mern", "database"],
  graphql: ["graphql", "api"],
  rag: ["rag", "genai", "ai"],
  claude: ["anthropic", "llm", "ai"]
};

export function inferTags(title: string, summary: string, existing: string[] = []): string[] {
  const set = new Set(existing.map((t) => t.toLowerCase().trim()).filter(Boolean));
  const text = `${title} ${summary}`.toLowerCase();
  for (const [kw, tags] of Object.entries(KEYWORD_TAGS)) {
    if (text.includes(kw)) {
      for (const t of tags) set.add(t);
    }
  }
  return Array.from(set).sort();
}
