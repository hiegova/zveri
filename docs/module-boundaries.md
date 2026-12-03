# Module boundaries

Zveri — modular monolith. Каждый capability module владеет своим доменным языком и публичным application contract. `src/shared` содержит только cross-cutting primitives; `src/composition` — единственное место сборки adapters.

| Layer | Can depend on | Cannot depend on |
| --- | --- | --- |
| `domain` | shared types/errors | Next, React, SQL, Supabase, transport |
| `application` | domain, shared ports | Next, React, concrete infrastructure |
| `infrastructure` | ports, external systems | client entry points |
| `app/api` | composition and module public entries | private repositories/tables |

Capability ownership: `identity-access` — identity/membership; `workspaces` — Workspace lifecycle; `characters` — Character; `catalog` — collections/localization; `abilities` — abilities/assignments; `media` — assets; `history` — audit/history; `progression` — state/energy; `backup` — export/restore orchestration; `diagnostics` — diagnostics and presentation-safe messages.

Server and CLI composition roots construct the same ports without a generic DI framework. Client code receives only public types and allowlisted configuration.
