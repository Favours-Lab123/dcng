<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (DC NG)

- Business rules and pure helpers live in `src/lib/dcng.ts`; server operations live in `src/lib/dcng.functions.ts`; `src/lib/dcng-data.ts` wraps them in queries/mutations. Why: one tested place for pricing/availability rules, and UI never talks to the backend directly.
- The browser has no table or storage policies at all: every read/write goes through a narrow, zod-validated server function using the admin client. Never add `anon`/`authenticated` policies or grants for "demo" convenience. Why: open policies let anyone rewrite landlord contacts or read NINs straight from the database.
- Each server function returns the minimum columns for its audience (tenant feed: no landlord name/phone/NIN/document; landlord: name only; admin: everything). Landlord phone is returned only by `unlockProperty` after the unlock is recorded. Why: NDPA rule in the PRD.
- A tenant unlock is recorded only through the `unlock_property` database function (callable by the server only). Why: it re-checks Verified + Available atomically, so a stale screen can never pay for an unavailable house.
- Uploads use one-time signed upload slots from `createUploadTarget`, which picks the file name server-side. Why: no open upload policy and nothing can be overwritten.
- The three demo roles are routes (`/`, `/landlord`, `/admin`) with one query each under the `["properties"]` key; mutations invalidate that prefix. Why: changes in one role show in the others without a refresh.
- Design tokens (spec colours, type scale utilities `text-rent`/`text-heading`/`text-title`/`text-meta`, `surface`, `field`) are defined in `src/styles.css`; components use tokens only. Why: the design spec is the single visual source.
- Landlord and Admin server functions are intentionally unauthenticated while v1 is a no-login demo; when login is added, gate them with `requireSupabaseAuth` plus a roles table. Why: the demo role switcher is a stated v1 requirement, and this is the known remaining gap.
