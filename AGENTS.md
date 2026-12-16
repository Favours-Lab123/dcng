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

- Business rules and pure helpers live in `src/lib/dcng.ts`; browser data access and mutations live in `src/lib/dcng-data.ts`. Persist demo state in browser `localStorage`; do not introduce backend database, storage, or auth services.
- The app has no login or signup gate. Tenant, Landlord, and Admin are public demo routes; anyone can switch between `/`, `/landlord`, and `/admin`.
- The first visit seeds six Calabar listings. Preserve local changes across refreshes and keep route queries under the `["properties"]` key so mutations appear immediately across roles.
- Local storage is not secure or shared across devices. Treat all identity/document data as demo-only, never enter real personal data, and do not describe it as private or verified by a backend.
- Design tokens (spec colours, type scale utilities `text-rent`/`text-heading`/`text-title`/`text-meta`, `surface`, `field`) are defined in `src/styles.css`; components use tokens only. Why: the design spec is the single visual source.
