# App family standard
Version 2.0 — January 1, 2027

Stylographic is the approved reference for shared interaction patterns. Beau verified its desktop, iPhone and iPad layout. Adoption in another app requires implementation and testing; this document does not claim that every app has already been upgraded.

The detailed management standard and app registry live in the private life-stuff-data repository: DESIGN_SYSTEM.md and APP_MANAGEMENT.md. Read those through the connected GitHub account before app or data changes. Preserve app-specific instructions and workflows.

## Look and feel
- Plus Jakarta Sans, restrained typography, warm neutral surfaces, soft borders/shadows, brass accents and the app's own muted palette.
- Title Case for tabs, headings, buttons, labels, badges and filter/sort options. Capitalize the first and last words and all major words. Keep short articles, conjunctions and prepositions lowercase in the middle, as in **Purchase Cost by Category**. Use sentence case for instructions and full sentences. Preserve proper names, model names, acronyms and stored enum values. Use a display map; never migrate data merely to change capitalization.
- Header: mascot/wordmark. Maintenance row: concise sync status, Sync now when connected, and More. Backup, recovery and disconnect belong under More.
- Use readable labels, adequate contrast, visible keyboard focus and touch targets of at least 44 CSS px. Mobile form controls use at least 16 CSS px text to avoid focus zoom.
- Do not duplicate Stylo's teal palette in other apps. Shared layout and behavior do not require identical colors.

## Organization
- For record lists: clearly scoped collection totals, search, Filters, Sort, optional app-specific action, Add, labeled active-filter chips, Showing X of Y, then records.
- Mobile controls wrap without hidden horizontal action rows or runtime equal-width measurements. Search takes a full row; controls use a two-column grid when space is narrow.
- Phones use compact record cards where wide tables would hide essentials. Larger screens may use tables or existing cards. Audit/checklist tables may scroll inside their own labeled panel.
- Detail views group item facts, purchase/transaction details and history. Keep routine actions visible; put removal under More.
- Charts and health/routine screens keep their purpose-specific layout; do not force an inventory model onto them.

## Filters and sorting
- Filters and Sort open separate panels. Preserve choices per view while the app is open.
- Long option lists use native dropdowns. Short lists may use wrapping choices, with a simple selected state.
- Keep panel header/footer available while its body scrolls. Support Close, Escape, keyboard focus and return focus.
- Filters compose; chips include field and value and remove only their own condition. Clear all clears filters/search for the current view, not sort choices.
- Sort offers field and direction. Missing values stay last in both directions; numbers/dates use appropriate comparisons. Sort changes never change filter counts.
- Share a single predicate for the same business rule across summary, filters and actions.

## Cards and color cues
Keep title/maker or equivalent identity on the left and status at upper right. Optional category/color cues sit beneath status at upper right; keep text labels in the body so color is not the sole information.
Stylo uses muted color-family circles on ink cards/details, outlined Clear, a multi-tone Sample set and a neutral unknown cue; table cues remain beside color-family text. These represent families, not exact ink swatches. Other apps adopt cues only when meaningful. Image standards remain app-specific.

## Data and storage
- Private GitHub JSON is the shared saved state. Browser storage holds cached data and durable pending edits; it is not an independent permanent backup.
- Read current data and revision together. Writes use that revision and reconcile against a verifiable baseline; a fresh SHA alone does not make a stale full-file overwrite safe.
- Automatically refresh on open, focus/visibility, reconnect and a modest visible-page interval. Defer replacement while edits or drafts are active. Preserve drafts across rerender/reload where supported and make their state visible.
- Merge independent changes only when baseline and record identities are reliable. Review same-field, delete/edit and ambiguous conflicts. Preserve in-flight edits and other tabs' pending work.
- Failed, unauthorized, malformed, unexpected-empty or newer-schema reads never trigger a write. Explicitly designed empty collections differ from an unexpected empty response; no automatic seed upload.
- Preserve IDs, metadata, historical labels, prices, image references and retired history. Associations use stable IDs with historical display names retained. Never guess among duplicate-name matches.
- Money is a number or null; preserve precision in storage. Label purchase cost, retail value, asking price and proceeds accurately. Display rounding does not authorize changing stored amounts.
- Preserve each app's current schema, date formats and enum spellings unless an authorized, backed-up migration explicitly changes them.
- Use each app's own storage namespace and data file. Never embed real inventory, health/client information, orders, notes or credentials in public HTML or previews.

## Recovery and safe operation
Export includes the full data envelope, never credentials. Keep a dated copy outside GitHub monthly and before bulk changes; verify backup location and age rather than assuming one exists.
Recovery is an explicit backup-first workflow. File restore validates schema/IDs/types/prices, previews changes/counts, requires current-copy backup and confirmation, then uses normal fresh-read conflict and bulk-loss protections. It never imports credentials.
Do not reset browser data as a routine fix. Do not promise a restore control or automatic merging in an app until implemented and tested.
Escape all user/remote text in HTML and handlers, validate typed amounts, associate form labels, and enforce business rules locally. AI suggestions are revalidated against current records before display and save; management assistant choice does not silently change providers.

## Release verification
Use synthetic data for destructive/restore tests. Check CRUD, exact prices, unknown values, filters/chips/counts, sort directions/missing values, long names, empty states, forms, cards, keyboard and touch layout.
Test offline/reconnect, concurrent device edits, conflicts, failed reads/writes, in-flight edits, open dialogs, inline drafts, pairing/wizard sessions and backup restore.
Separate source inspection, mocked tests, live browser checks and physical-device verification. Record evidence and remaining limits.
Stage under a distinct preview path with no real starter data, verify saved bytes, promote deliberately, and verify the served release. No data or app upgrade follows merely from updating documentation.

## Navigation Cards — January 1, 2027
Collection-inspired navigation cards are the shared family pattern. Keep each app's mascot and muted palette. Cards show a Title Case section label and a clearly scoped count/caption when meaningful; do not invent a count for action-oriented sections. Use a strong selected outline and restrained brass offset shadow, plus a distinct keyboard focus indicator. Counts describe the whole section and do not follow list filters.
In Stylo, Summary shows pens plus inks excluding Gifted records (sample-set records included; archived accessories excluded). Pens and Inks show all respective records, including any Gifted history, with Pen Records/Ink Records captions. Journal shows Entries. Pairings shows Plan a Rotation without a number. Counts refresh after local changes and remote inventory replacement. Keep focus on the existing button while updating counts and expose the current section with aria-current.
Use five columns for Stylo on larger screens and two on phones (600px or narrower); Pairings spans the final phone row. Cards must wrap within the viewport without horizontal navigation scrolling. Preserve compact sync controls separately. Other apps adopt this pattern through their own scoped implementation and device checks; their runtime is not changed by these instructions.
