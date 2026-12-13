# risk-analyst-workbench

A productivity tool for trade risk analysts. The app surfaces the daily
backlog of high-risk import declarations, lets the analyst drill into any one
of them, and records the disposition (release, inspect, request more
documents, escalate) as an immutable case event.

The stack is intentionally small: a FastAPI backend with an in-memory store
for demo data, and a React 18 + Vite single-page app driven by TanStack
Query. There is no database by design — the repository is meant to be cloned,
spun up, and explored in under a minute.

## Architecture

```
+-------------------+            +-------------------------+
|  React + Vite SPA | <-- HTTP --+  FastAPI (workbench_api) |
|  TanStack Query   |            |  Pydantic models         |
|  Tailwind styling |            |  In-memory Store + seed  |
+-------------------+            +-------------------------+
```

Layers inside the backend:

- `models.py` — Pydantic schemas for `Declaration`, `CaseEvent`, requests,
  responses. These double as the API contract.
- `store.py` — thread-safe in-memory store, seeded on first access.
- `seed.py` — generates 55+ realistic declarations with risk scores, flags,
  line items, and importer relationships so related-case lookups work.
- `actions.py` — `CaseAction` enum plus a pure `apply_action` function that
  returns the updated declaration and a new `CaseEvent`. Illegal transitions
  (e.g. acting on a released declaration) raise a 409.
- `routes.py` — wires the three endpoints under `/declarations`.
- `main.py` — app factory with CORS configured for the Vite dev server.

The frontend mirrors this shape:

- `api/client.ts` — a small typed fetch wrapper with query-string helpers.
- `api/declarations.ts` — TanStack Query hooks. The mutation hook invalidates
  the detail and list caches on success, so the table, badges, and timeline
  stay in sync after any action.
- `pages/DeclarationsPage.tsx` — the workbench: filter bar, paginated table,
  side panel.
- `pages/DeclarationDetailsPanel.tsx` — investigation view: line items, risk
  flags, note field, action buttons, case timeline, related-case links.
- `components/` — the primitives: `DeclarationTable`, `FilterBar`,
  `RiskBadge`, `ActionButtons`, `CaseTimeline`.

## Key screens

1. **Backlog view.** Default filter is `status=pending_review` plus
   `risk_score_gte=70` — i.e. the queue an analyst actually starts their day
   on. Rows are sorted by risk score descending, then by submission time.
2. **Investigation side panel.** Opens on row click. Shows importer, origin,
   flagged risk signals, HS-coded line items, a note field, four action
   buttons, a case timeline, and quick links to related cases from the same
   importer.
3. **Pagination and filters.** The filter bar exposes status, minimum risk
   score, and a live importer search; pagination controls sit under the
   table.

## Running

### Backend

```
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e '.[dev]'
uvicorn workbench_api.main:app --reload
pytest
```

The API serves on `http://localhost:8000`. Docs live at `/docs`.

### Frontend

```
cd frontend
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api/*` to the
backend, so nothing else needs to be configured.

### Docker (optional)

`docker compose up` starts both services with live reload.

## Design decisions

- **In-memory store over a real database.** The workbench is a UX-driven
  demo; a database would add setup friction without changing the interesting
  parts of the code. The `Store` class hides the storage detail behind a
  narrow interface, so swapping in SQLAlchemy or a repository pattern later
  is straightforward.
- **Immutable `CaseEvent` log.** Every action creates an event rather than
  mutating history. This matches how real audit-sensitive compliance systems
  work and makes the timeline component trivial.
- **Pure `apply_action`.** State transitions live in a free function that
  takes a declaration and returns a new one. It is easy to unit test and
  keeps the route handler a thin adapter.
- **TanStack Query over hand-rolled state.** Cache invalidation, request
  deduplication, and loading/error states come for free, which matters for a
  view that mixes list + detail + mutation.
- **Tailwind, no component library.** Keeps the dependency footprint small
  while letting the UI stay consistent via utility classes and a tiny
  `RiskBadge` primitive.

## Tests

- `backend/tests/test_routes.py` covers health, listing, filters,
  pagination, detail, and 404s.
- `backend/tests/test_actions.py` covers each action, the terminal-state
  guard, and unknown-action rejection.

Run them with `pytest` from the `backend/` directory.
