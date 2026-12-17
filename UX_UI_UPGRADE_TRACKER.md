# Bizuply UX/UI upgrade tracker

Production verified on 17 Dec 2026 (Asia/Jerusalem) before this continuation:

- Client `main`: `4da5c2a87` (PR 1309, WhatsApp overview message totals)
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
| Dashboard | Lead sources, tasks, activity, connections, widget visibility | Verified in Hebrew | Signed-in demo `סטודיו אור הדגמה` on 17 Dec 2026 (Asia/Jerusalem). Sources, tasks, activity, and connections rendered with fictional data. English, Arabic, Spanish, and Portuguese are not checked yet. |
| CRM | Manual lead, deal value, resizable columns | Done | Client PRs 1289–1290, server PRs 976–977 |
| CRM | Lead list summary, row call and WhatsApp, side record | Verified in Hebrew | Demo session on 17 Dec 2026 (Asia/Jerusalem). Opening שרה כהן kept the lead list visible behind the side record. Call and WhatsApp actions were on the row. Other languages are not checked yet. |
| CRM | Client record opens beside the list | Verified in Hebrew | Demo session on 17 Dec 2026 (Asia/Jerusalem). Yael Dahan opened in `.crm-client-drawer` while the clients route stayed in place. Other languages are not checked yet. |
| CRM | Status, source, and owner filters stay visible | Verified in Hebrew | The three selects stayed on the lead list without opening an extra filter panel. Other languages are not checked yet. |
| CRM | Company on the lead | Verified in Hebrew | Saving `סטודיו שרה` on the lead returned "נשמר", the column showed it, and search by that company returned one row. Other languages are not checked yet. |
| CRM | Lead totals compare with the previous 30 days | Verified in Hebrew | Lead list showed 43 total, 23 new, +2200%, 14 in progress, 2 closed. Reports showed the same counts and a 4.7% conversion rate. Other languages are not checked yet. |
| CRM | Reports count calendar appointments | Verified in Hebrew | Production reports for 18 Nov–17 Dec 2026 return 36 meetings and 0 in the previous window (19 Oct–17 Nov). A separate rolling timestamp window returned 2 previous meetings because it ended during 18 Nov and moved those two appointments into the previous bucket. The same date strings match the screen. |
| Tests | Homepage headline rises only after the first paint | Merged | Client PR 1297. First paint has no rise class. The next frame adds it. Reduced motion never adds it. Not watched on www.bizuply.com. |
| Deploy | Production builds from `main` only | Merged, not confirmed in the Vercel account | `vercel.json` disables deployments for branches other than `main`, and `scripts/vercel-ignore-non-main.mjs` skips a build unless the branch is `main` or the target is production. PR 1298 merged while the only GitHub check still running was Bridge safety, and required checks were zero, so a missing preview did not block that merge. Parallel builds were not verified in the Vercel account. |
| Demo | Internal business with every module and fictional data | Created | Admin session created `ux-review-studio@bizuply.test` (`סטודיו אור הדגמה`), business `6b24307e60fb241b5d48db0b`, with the demo module list and fictional CRM data. No real send, campaign, or charge was made. |
| Tests | Automation navigation map | Merged | PR 1295 keeps the map that the editor is required to show. The old test forbade the map. |
| Automations | Editor undo, redo, minimap, version history, node errors | Done | Client PR 1291, server PR 978 |
| Automations | Flatter management list | Done | Client PR 1292 |
| Automations | Success rate, quick pause, duplicate, folders, template catalog, node design, autosave, test runs | In progress | Nodes follow the reference: blue trigger, purple condition, white actions, green yes and red no branches. List metrics, folders, templates, autosave, and test runs are already in the product. |
| WhatsApp | Inbox with CRM contact pane | Merged, live check open | PR 1308. Inbox uses a compact connection and phone bar. The eight account cards stay on the other tabs, including overview. The list and the thread scroll separately, the composer stays at the bottom, and the contact card shows unread, status, a lead or customer tag, and call or open-lead actions. Not rechecked on the demo after deploy. |
| WhatsApp | Overview message metrics | Merged, live check open | PR 1309. The overview body shows sent, delivered, read, and failed for the last 7 days. A percent appears only when the previous window has messages. Not rechecked on the demo after deploy. |
| WhatsApp | Templates, assignment, 24-hour window, quick replies, tags, and notes | Merged, live check open | Template cards show the message preview, highlighted variables, buttons, Meta status, and a rejection reason. A conversation can be assigned to a business user, tagged, and given an internal note. A free-form reply stays available only while the 24-hour customer-care window is open. Quick replies are saved for the business. Not rechecked on the demo after deploy. |
| Meta campaigns | Overview redesign, compact performance, comparisons, campaign management, preview, filters, duplicate, budget vs spend, CRM link, creation wizard | Not started | Do not restore AI campaign creation. |
| Websites | My Sites, template gallery, previews, editor, autosave, versions, undo, media, global styles, publish checks | Not started | Keep AI site building. |
| Billing | Subscription center redesign | Not started | Do not change prices or plans. Keep Stripe and Lemon Squeezy. |
| Help center | Rewrite 56 guides after the product UI is done | Not started | Five categories only. Fake demo data in screenshots. |

Reference layouts live in `docs/ux-reference/`:

- `dashboard-leads-automations.jpg`
- `whatsapp-campaigns-sites-billing.jpg`
- `help-center.jpg`

## This slice

- WhatsApp inbox (PR 1308, merged): compact connection bar, full-height split pane, pinned composer, unread counts from inbound messages that are not marked read (server PR 989).
- WhatsApp templates and inbox desk: preview cards, Meta rejection text, assignment, tags, internal notes, quick replies, and a 24-hour window that blocks free-form replies when it is closed.
