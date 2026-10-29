# AquaQuote — plumbing quotation workspace

[Русская документация](README.md)

Turn plumbing estimates into commercial proposals without substituting incompatible
equipment. The matcher distinguishes outside diameters, DN, inch threads, material,
pressure, elbow angle and female/male thread arrangements. Ambiguous items remain
unpriced until a person explicitly chooses a compatible candidate.

The 102-product catalogue contains illustrative prices, not supplier offers.

## Run locally

Node.js 24+ is required.

~~~sh
npm ci
npm run setup
npm run dev
~~~

Open http://127.0.0.1:3000/app. Development mode starts the web app and a background
worker. SQLite persists workspaces under .data/. No cloud account is required.
Use the EN control to switch workspace controls; supplier names and stored reasons
retain their original language.

## Engineering

- TypeScript, Next.js and React, with separate domain and infrastructure modules.
- Exact specification matching before pricing; integer kopecks and scaled quantities.
- TXT/CSV/TSV, multi-sheet Excel and Word table import; DOCX and safe CSV export.
- Immutable quote prices, catalogue versions, user confirmation and audit entries.
- Isolated guest workspaces and optional password accounts.
- SQLite transactions locally; PostgreSQL row locks for shared deployments.
- Idempotent persistent jobs processed in atomic batches by a separate worker.
- LangGraph tools with optional LLM routing; answers are rendered from tool results.
- Optional pgvector hybrid retrieval, scoped by workspace and catalogue version.
- Authenticated MCP tools, short-lived exports, n8n event delivery and monitoring.
- Secret-free tests, specification evaluation and production builds in CI.

## Validate

~~~sh
npm run typecheck
npm test
npm run eval
npm run build
npm run smoke
~~~

The smoke script requires a running local app and worker and creates its own data.
Set TEST_BASE_URL to use another localhost port.

## Optional integrations

Copy the relevant settings from .env.example to .env.local.
Use DATABASE_URL for application traffic and a direct MIGRATION_DATABASE_URL for
npm run db:migrate. Vector indexing is explicit:

~~~sh
npm run rag:index -- WORKSPACE_ID
~~~

This command enables pgvector and makes paid embedding API calls. It requires a
1024-dimensional embedding model. Reindex after changing catalogue versions.
Without vector configuration, search uses lexical retrieval.

LLM_API_KEY enables model-based tool selection. The model cannot change prices.
MCP_API_KEY and MCP_WORKSPACE_ID enable POST /api/mcp with bearer authentication.
Run npm run worker continuously outside development mode. OAuth is not implemented.

npm run notify delivers events to a configured n8n webhook. The receiver must
deduplicate eventId. The included n8n workflow is an inactive receiver scaffold,
not a configured notification channel. No notifications are sent by default.

Production needs HTTPS, a persistent SESSION_SECRET and PostgreSQL, or an explicitly
configured single-host SQLite installation. Email verification, password recovery,
team roles and OAuth are outside this version. Add reverse-proxy rate limiting for
public deployments. SQLite APIs in Node 24 may emit an experimental warning.

See [architecture](docs/ARCHITECTURE.md), [API](docs/API.md), and [Gitflow](docs/GITFLOW.md).
