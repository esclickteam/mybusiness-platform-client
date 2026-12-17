# Bizuply UX/UI upgrade tracker

Production verified on 17 Dec 2026 (Asia/Jerusalem) before this continuation:

- Client `main`: `448bb978` (PR 1293, WhatsApp inbox contact pane)
- Server `main`: `a900cbba` (PR 978, automation version list)
- Live hosts checked by commit, not by replaying older work: www.bizuply.com, app.bizuply.com, api.bizuply.com

Do not redo a row marked done. Help Center stays last.

| Area | Requirement | Status | Notes |
| --- | --- | --- | --- |
| Shell | Shared search, quick actions, account menu | Done | Client PR 1287 |
| Dashboard | Period comparison chart and clickable metric cards | Done | Client PR 1288 |
| Dashboard | Attention items and module health cards | Done | Client PR 1288 |
| Dashboard | Lead sources with previous-period counts | In progress | This change. Uses CRM report metrics, including `previousBySource`. |
| Dashboard | Tasks and reminders | In progress | Open CRM tasks and meetings, linked to the lead. |
| Dashboard | Recent activity across CRM, WhatsApp, and automations | In progress | CRM activity feed, stored WhatsApp logs, latest automation runs. |
| Dashboard | Connection status | In progress | WhatsApp, Meta, and website domain, from live connection reads. |
| Dashboard | Widget show/hide | In progress | Saved per business in the browser. |
| CRM | Manual lead, deal value, resizable columns | Done | Client PRs 1289–1290, server PRs 976–977 |
| CRM | Full lead and client card, side panel, timeline, messages, tasks, tags, notes, call and WhatsApp actions, assignment, duplicates, bulk actions, kanban, reports, every tab | Not started | Existing card and workspace stay. Next module after this dashboard slice. |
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
