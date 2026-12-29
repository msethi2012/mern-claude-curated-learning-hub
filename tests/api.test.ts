import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createLearningHubApp } from "../server/app.ts";

test("Learning Hub API auto-tags links and builds Claude mock learning path", async () => {
  const { server } = createLearningHubApp();
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const base = `http://127.0.0.1:${port}`;

  try {
    const r1 = await fetch(`${base}/api/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Enterprise Redux Toolkit Patterns",
        url: "https://redux-toolkit.js.org",
        summary: "Scalable React and Redux state architecture for MERN apps.",
        level: "architect"
      })
    }).then((r) => r.json() as Promise<{ id: string; tags: string[] }>);
    assert.ok(r1.tags.includes("redux"));

    const plan = await fetch(`${base}/api/learning-path`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal: "Master React Redux architecture", targetLevel: "architect" })
    }).then((r) => r.json() as Promise<{ provider: string; recommendedIds: string[] }>);

    assert.equal(plan.provider, "anthropic-mock");
    assert.equal(plan.recommendedIds[0], r1.id);
  } finally {
    server.close();
  }
});
