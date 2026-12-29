export interface ResourceItem {
  id: string;
  title: string;
  url: string;
  tags: string[];
  level: "beginner" | "intermediate" | "architect";
}

export interface ResourcesState {
  items: ResourceItem[];
  activeTag: string | null;
  recommendedIds: string[];
}

export type ResourcesAction =
  | { type: "resources/loaded"; payload: ResourceItem[] }
  | { type: "resources/filterByTag"; payload: string | null }
  | { type: "resources/pathRecommended"; payload: string[] };

export const initialResourcesState: ResourcesState = {
  items: [],
  activeTag: null,
  recommendedIds: []
};

export function resourcesReducer(state: ResourcesState = initialResourcesState, action: ResourcesAction): ResourcesState {
  switch (action.type) {
    case "resources/loaded":
      return { ...state, items: action.payload };
    case "resources/filterByTag":
      return { ...state, activeTag: action.payload };
    case "resources/pathRecommended":
      return { ...state, recommendedIds: action.payload };
    default:
      return state;
  }
}

export function selectFilteredResources(state: ResourcesState): ResourceItem[] {
  if (!state.activeTag) return state.items;
  return state.items.filter((i) => i.tags.includes(state.activeTag!));
}
