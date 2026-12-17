# Bizuply UX/UI upgrade tracker

Production verified on 17 Dec 2026 (Asia/Jerusalem) before this continuation:

- Client `main`: `448bb978` (PR 1293, WhatsApp inbox contact pane)
- Server `main`: `a900cbba` (PR 978, automation version list)
- Live hosts checked by commit, not by replaying older work: www.bizuply.com, app.bizuply.com, api.bizuply.com

Do not redo a row marked done. Help Center stays last.

Status words mean different things:

- **Merged** — the pull request is on `main`. This is not completion.
- **Deployed** — the production host is serving that commit. This is not completion.
- **Verified** — a signed-in business session was checked for behavior and for the reference layout. Only this completes a row.

| Area | Requirement | Status | Notes |
| --- | --- | --- | --- |
| Shell | Shared search, quick actions, account menu | Done | Client PR 1287 |
| Dashboard | Period comparison chart and clickable metric cards | Done | Client PR 1288 |
| Dashboard | Attention items and module health cards | Done | Client PR 1288 |
| Dashboard | Lead sources, tasks, activity, connections, widget visibility | Deployed, not verified | Client PR 1294 `d7f116ee` is on app.bizuply.com. Server PR 979 `bb79e7f4` checks were green. Not yet checked inside a signed-in business. |
| CRM | Manual lead, deal value, resizable columns | Done | Client PRs 1289–1290, server PRs 976–977 |
| CRM | Lead list summary, row call and WhatsApp, side record | Merged when this pull request lands | Counts come from the real pipeline. The client record and a signed-in check are still open. |
| Tests | Homepage headline rises only after the first paint | In progress | The class is absent on the first render and added on the next frame. Reduced motion keeps it off. |
| Tests | Automation navigation map | Merged | PR 1295 keeps the map that the editor is required to show. The old test forbade the map. |
| Automations | Editor undo, redo, minimap, version history, node errors | Done | Client PR 1291, server PR 978 |
| Automations | Flatter management list | Done | Client PR 1292 |
| Automations | Success rate, quick pause, duplicate, folders, template catalog, node design, autosave, test runs | Not started | |
| WhatsApp | Inbox with CRM contact pane | Done | Client PR 1293 |
| WhatsApp | Connection wizard, managed vs own number, overview metrics, templates, assignment, tags, delivery and conversation window, inner tabs | Not started | |
| Meta campaigns | Overview redesign, compact performance, comparisons, campaign management, preview, filters, duplicate, budget vs spend, CRM link, creation wizard | Not started | Do not restore AI campaign creation. |
| Websites | My Sites, template gallery, previews, editor, autosave, versions, undo, media, global styles, publish checks | Not started | Keep AI site building. |
| Billing | Subscription center redesign | Not started | Do not change prices or plans. Keep Stripe and Lemon Squeezy. |
| Help center | Rewrite 56 guides after the product UI is done | Not started | Five categories only. Fake demo data in screenshots. |

## This slice

- Server: `GET /api/crm/workspace/activity` for the signed-in business only, and previous-period lead source counts.
- Server: automation stats include the latest eight runs, without node input or output.
- Client: dashboard widgets for sources, tasks, activity, and connections.
