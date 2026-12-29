import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { ResourceRepository, type DifficultyLevel } from "./models/resource.ts";
import { ClaudeCuratorClient } from "./ai/claudeCurator.ts";
import { inferTags } from "./services/tagCategorizer.ts";

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(Buffer.from(c));
  return chunks.length ? (JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>) : {};
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

export function createLearningHubApp() {
  const repo = new ResourceRepository();
  const claude = new ClaudeCuratorClient();

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const method = req.method ?? "GET";

    try {
      if (method === "GET" && url.pathname === "/health") {
        return send(res, 200, { status: "ok", stack: "MERN+Redux", mockMode: claude.isMock });
      }
      if (method === "GET" && url.pathname === "/api/resources") {
        const tag = url.searchParams.get("tag") ?? undefined;
        const level = (url.searchParams.get("level") ?? undefined) as DifficultyLevel | undefined;
        return send(res, 200, { resources: repo.list({ tag, level }) });
      }
      if (method === "POST" && url.pathname === "/api/resources") {
        const body = await readJson(req);
        if (typeof body.title !== "string" || typeof body.url !== "string" || typeof body.summary !== "string") {
          return send(res, 400, { error: "title, url, and summary are required" });
        }
        const tags = inferTags(
          body.title,
          body.summary,
          Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string") : []
        );
        const level = (["beginner", "intermediate", "architect"].includes(String(body.level))
          ? body.level
          : "architect") as DifficultyLevel;
        const saved = repo.save({ title: body.title.trim(), url: body.url.trim(), summary: body.summary.trim(), tags, level });
        return send(res, 201, saved);
      }
      if (method === "POST" && url.pathname === "/api/learning-path") {
        const body = await readJson(req);
        if (typeof body.goal !== "string" || !body.goal.trim()) {
          return send(res, 400, { error: "goal is required" });
        }
        const targetLevel = (["beginner", "intermediate", "architect"].includes(String(body.targetLevel))
          ? body.targetLevel
          : "architect") as DifficultyLevel;
        const plan = await claude.buildLearningPath(body.goal, targetLevel, repo.list());
        return send(res, 200, plan);
      }
      return send(res, 404, { error: "not found" });
    } catch (err) {
      return send(res, 500, { error: err instanceof Error ? err.message : "server error" });
    }
  });

  return { server, repo, claude };
}
