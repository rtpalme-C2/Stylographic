# Stylo management instructions

Beau designated Ari and Dario to help manage Stylo on December 29, 2026, replacing the previous Claude workflow.

## Start here

- Read [STYLO_IMAGE_STANDARD.md](STYLO_IMAGE_STANDARD.md) before any pen image correction or upload. It is the canonical image standard.
- App code: rtpalme-C2/Stylographic, primarily stylographic-inventory.html.
- Live collection data: private repository rtpalme-C2/life-stuff-data, stylographic-inventory.json.
- Managed images: Cloudinary cloud drbkhakzv, asset folder Stylo. Keep a single managed image library; use Cloudinary HTTPS URLs in inventory images arrays.
- Read the current files and applicable instructions in both repositories before edits. Read the private repository's DESIGN_SYSTEM.md when changing app design or sync behavior and stylographic-agent-prompt.md for inventory entry guidance. Verify older guides against the current app and data; preserve newer fields and never silently force data into an outdated schema.

## Working practices

- Work within Beau's requested scope. App maintenance and inventory entry are distinct tasks; update the correct source.
- Fetch the current inventory before every data edit; preserve IDs, unrelated records, fields, and schema version. Validate JSON, expected counts, and the intended diff; use the current SHA when writing.
- Read the current app before code edits and run checks appropriate to the change. Never replace live data using embedded seed data or chat memory.
- Preserve exact stored prices; whole-dollar display preferences do not authorize rounding stored purchase or retail values.
- Never commit tokens or credentials. Keep private collection details out of the public app repository.
- Report changes, validation, and unresolved issues. Do not claim another assistant has read these instructions; Ari and Dario should consult them at the start of future work.

## Accessory tracking retired — January 1, 2027

Beau stopped tracking accessories. The active collection and summary totals cover pens and inks only. Do not add accessory inventory records or restore accessory navigation or journal entry fields unless Beau requests it. Existing accessories arrays and historical journal references remain preserved for compatibility, backup and recovery; keep them unchanged during normal saves.

## UI conventions — January 1, 2027

- Use Title Case for navigation, headings, buttons, labels, badges and filter/sort controls. Preserve proper names, model names and acronyms (e.g. Graf von Faber-Castell, 14K). Apply display mappings without changing stored values.
- Phones use compact pen/ink cards at widths up to 600px; larger screens retain tables. The inventory checklist remains a dedicated table.
- Filters and Sort are separate panels. Nib Size and Nib Material are distinct filters. Sort supports both directions and keeps missing values last. Maker and location use native dropdowns for long lists.
- The shared inkNeedsMoreDetails predicate excludes calendar/sample sets and Gifted records. Keep Summary and the Needs Details filter consistent.
- Label purchase amounts Purchase Cost and retail amounts Retail Value. Preserve stored prices; whole-dollar formatting is display only.
- Collection totals remain collection-wide and are labeled accordingly; Showing X of Y describes the filtered list.

## Quality repairs — January 1, 2027

- Never embed a real collection in public HTML. New unconnected browsers start empty; both deployed HTML copies are sanitized. Existing Git history was not rewritten.
- Care events and journal references can include ink_id; journal references can include pen_id. Preserve historical ink/pen names, all existing IDs and metadata. New UI associations use stable IDs. Before renaming an ink via tools, attach its ID to any unambiguous legacy references. Never guess among same-named bottles.
- Interpret care events by date, then created_at, then legacy array order for same-day ties. New care events include created_at. Preserve unrelated En Route and Gifted states.
- A pending inline care draft blocks background inventory replacement and is saved in that tab's session storage. Users finish or discard it explicitly. Do not treat session storage as independent permanent backup.
- Pairing IDs are re-resolved and eligibility rechecked before save. The existing Anthropic integration is unchanged; model instructions are not an enforcement mechanism. No real provider requests were made in verification.
- More → Restore a backup file validates a JSON file, previews counts, requires a current backup and confirmation, then uses normal fresh-read merge/conflict/bulk-loss protections. Never bypass those safeguards for a restore.
- Independent pre-change snapshot saved in Beau's ChatGPT saved files. Keep a dated export outside GitHub monthly and before bulk changes. Automatic recurring backups are not configured.
- Run node tests/quality-repairs.cjs along with sync lifecycle/recovery and usability checks. Physical-device suspension and browser download confirmation still need on-device checks.

## Shared app standard
The approved family reference is [App family standard 2.0](https://github.com/rtpalme-C2/Stylographic/blob/main/APP_FAMILY_STANDARD.md).
For maintenance, read DESIGN_SYSTEM.md, APP_MANAGEMENT.md and applicable app-specific guidance in the private rtpalme-C2/life-stuff-data repository through the connected GitHub account.

Use Title Case, the app's muted palette, responsive controls/cards, separate Filters and Sort, clear total/result scope, and compact sync/More controls where appropriate. Preserve specialized workflows and image standards. Treat the standard as a target until this app's implementation and regression/device checks establish conformance.

This documentation update does not change app code, data, schemas or existing sync behavior. Never claim automatic merging, backup-file restore or completed device QA merely because the guide describes them.

## Ink color cues
Use muted family circles beneath status at the upper right of ink cards and details. Keep family text; use outlined Clear, muted Sample set segments and a neutral unknown cue. Table cues remain next to color-family text. Read APP_FAMILY_STANDARD.md before shared layout changes.

## Title Case Implementation
Interface labels, headings, filter panels, actions, badges and care-type display use Title Case. Keep instructions and full sentences in sentence case. Preserve proper names and saved enum values: for example, display Fill Only while saving the existing `Fill only` care type. Do not use blanket case conversion on record names, notes, suppliers, locations or historical data.

## Navigation Cards — January 1, 2027
Collection-inspired navigation cards are the shared family pattern. Keep each app's mascot and muted palette. Cards show a Title Case section label and a clearly scoped count/caption when meaningful; do not invent a count for action-oriented sections. Use a strong selected outline and restrained brass offset shadow, plus a distinct keyboard focus indicator. Counts describe the whole section and do not follow list filters.
In Stylo, Summary shows pens plus inks excluding Gifted records (sample-set records included; archived accessories excluded). Pens and Inks show all respective records, including any Gifted history, with Pen Records/Ink Records captions. Journal shows Entries. Pairings shows Plan a Rotation without a number. Counts refresh after local changes and remote inventory replacement. Keep focus on the existing button while updating counts and expose the current section with aria-current.
Use five columns for Stylo on larger screens and two on phones (600px or narrower); Pairings spans the final phone row. Cards must wrap within the viewport without horizontal navigation scrolling. Preserve compact sync controls separately. Other apps adopt this pattern through their own scoped implementation and device checks; their runtime is not changed by these instructions.
