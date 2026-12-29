import React from "react";
import type { ResourceItem } from "../store/resourcesSlice.ts";

export const LearningHubView: React.FC<{
  resources: ResourceItem[];
  recommendedIds: string[];
  onSelectTag: (tag: string | null) => void;
}> = ({ resources, recommendedIds, onSelectTag }) => {
  const recommended = new Set(recommendedIds);
  return (
    <section className="learning-hub">
      <header>
        <h2>Curated Engineering &amp; AI Learning Hub</h2>
        <button type="button" onClick={() => onSelectTag(null)}>All Tags</button>
      </header>
      <ul>
        {resources.map((r) => (
          <li key={r.id} className={recommended.has(r.id) ? "recommended" : ""}>
            <a href={r.url} target="_blank" rel="noreferrer">{r.title}</a>
            <span> [{r.level}]</span>
            <div>
              {r.tags.map((t) => (
                <button key={t} type="button" onClick={() => onSelectTag(t)}>#{t}</button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
