# MERN Claude Curated Learning Hub

**MERN + Redux Toolkit** (MongoDB, Express, React 18, Redux Toolkit, Node.js) curated engineering knowledge and link intelligence hub powered by **Anthropic Claude** (`claude-3-5-sonnet`), featuring automated tag categorization, personalized learning paths, and deterministic offline mock mode.

## Architecture

```mermaid
flowchart LR
  UI[React 18 + Redux Toolkit UI] -->|REST| API[Node / Express API]
  API --> TAG[Auto Tag Categorizer]
  API --> DB[(MongoDB / Resource Store)]
  API --> CLAUDE[Anthropic Claude Curator / Mock]
```

## Quickstart

```bash
cp .env.example .env
npm test
npm start
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health, stack info, and mock mode flag |
| `GET` | `/api/resources` | List curated links (optional `?tag=` and `?level=` filters) |
| `POST` | `/api/resources` | Add a link with automatic keyword tag inference |
| `POST` | `/api/learning-path` | Generate a Claude-curated learning path for a target role/goal |

## Test Results

- **Suite:** `npm test` (`node --test tests/*.test.ts`)
- **Result:** **3/3 tests passing** (automatic tag categorization, Redux slice reducer/selectors, and end-to-end HTTP resource ingest + Claude mock learning path)

## License

MIT — see [LICENSE](./LICENSE).
