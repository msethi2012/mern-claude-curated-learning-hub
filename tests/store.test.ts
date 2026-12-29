import test from "node:test";
import assert from "node:assert/strict";
import { inferTags } from "../server/services/tagCategorizer.ts";
import {
  initialResourcesState,
  resourcesReducer,
  selectFilteredResources
} from "../client/src/store/resourcesSlice.ts";

test("inferTags derives React, Redux, and GenAI tags automatically", () => {
  const tags = inferTags("Redux Toolkit + Claude RAG Patterns", "Using MongoDB and React for AI state");
  assert.ok(tags.includes("redux"));
  assert.ok(tags.includes("react"));
  assert.ok(tags.includes("mongodb"));
  assert.ok(tags.includes("anthropic"));
});

test("resourcesReducer loads items and filters by active tag", () => {
  let state = resourcesReducer(initialResourcesState, {
    type: "resources/loaded",
    payload: [
      { id: "1", title: "Redux Architecture", url: "https://example.com/1", tags: ["redux", "react"], level: "architect" },
      { id: "2", title: "RAG Eval Guide", url: "https://example.com/2", tags: ["rag", "ai"], level: "architect" }
    ]
  });
  state = resourcesReducer(state, { type: "resources/filterByTag", payload: "redux" });
  const visible = selectFilteredResources(state);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].id, "1");
});
