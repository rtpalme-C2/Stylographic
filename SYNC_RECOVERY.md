# Stylo sync lifecycle

Updated January 1, 2027. GitHub remains the shared inventory; Cloudinary remains the image library. This redesign changes the sync lifecycle, not the collection schema or data.

## Normal use

- Stylo reads current GitHub data on opening, returning to a visible tab, regaining focus, reconnecting, and every 60 seconds while visible.
- Refresh is deferred while an inventory edit form or maintenance dialog is open. Closing an inventory form schedules a refresh.
- Saves are automatic after edits. Saved means GitHub acknowledged the version and the local baseline was stored.
- Temporary connection failures keep edits in browser storage and retry with increasing delays up to 60 seconds. Authentication, invalid data, and genuine conflicts require attention.
- Browser-only storage is not an independent permanent backup: keep important exports, and do not clear browser data with pending edits.

## Merge and concurrency

Every write first reads the current inventory and uses its current file SHA. A three-way comparison uses the device's stored baseline, its pending edits, and the fresh GitHub file.

Different fields of the same record merge automatically. Collections and care logs merge by record/event ID; primitive arrays such as image URLs require a choice if both versions change them differently. Delete-versus-edit and colliding new IDs also require a choice.

A genuine conflict exposes the specific record and field in More → Review conflicting changes, with no default choice. Independent changes are retained. Applying choices starts another fresh read/merge so changes made during review are not silently overwritten.

A SHA race triggers up to three fresh read/merge attempts. Unacknowledged writes remain pending; a subsequent read recognizes already committed IDs. Edits made while a write is awaiting acknowledgement are merged back instead of discarded.

Web Locks serialize exchange operations across same-origin tabs when supported; current-SHA writes and bounded retries remain the cross-device protection. Each document gets its own pending-copy slot, with session recovery. Pending copies left by closed tabs are adopted and consolidated using their own baselines; a source slot is removed only if it still equals the copy consumed. Genuine conflicts across these copies still need review.

Older caches can recover a missing baseline from their saved historical GitHub blob SHA. Without a verifiable common baseline, the app retains the local data and asks for review rather than guessing.

## Safety and recovery

Failed, malformed, empty, or newer-schema reads never lead to a write. A reduction below 60% of any remote list containing at least three records is blocked for review. Unknown record and root metadata is preserved.

More → Back up & reload from GitHub remains an explicit fallback. Download and confirm a backup before replacing this device's inventory. This read-only recovery makes no GitHub write and retains connection keys and unrelated apps' storage.

## Verification

Run:

- `node tests/sync-lifecycle.cjs`
- `node tests/sync-recovery.cjs`

33 lifecycle scenarios simulate independent devices and assistant edits, concurrent care entries, explicit field choices, lost responses, offline reload, pending-copy consolidation, legacy baselines, SHA races, in-flight edits, edit forms, metadata preservation, failed reads, storage failures, and the bulk-loss guard. Another 16 recovery scenarios cover backup-first reload and connection preservation.

These are deterministic functional tests with mocked browser DOM/storage and GitHub responses, not tests against the live inventory. Actual iPhone/iPad appearance, background suspension, and download behavior still require on-device confirmation. Existing inventory and Cloudinary assets are not changed by deploying this code.

## Backup file restoration and care drafts

More → Restore a backup file accepts a Stylo JSON export up to 10 MB. The app rejects empty/newer/malformed files, duplicate IDs, invalid prices and credential-bearing data. Connect and sync pending work first. Review the current/backup record counts, download the current inventory, confirm it is saved, and select Save. The restored inventory becomes pending local work and uses the normal fresh-read merge. Same-field conflicts and suspicious record reductions remain blocked for review. Connection keys are never imported.

The pre-repair inventory is also saved outside GitHub in Beau's ChatGPT saved files. Keep monthly dated exports and an export before bulk changes; automatic scheduled backups are not configured. An image URL in JSON is a reference, not a copy of the Cloudinary original.

Unsaved inline care fields are retained in tab session storage and block background replacement. Finish the entry or select Discard draft. Pairing selections are identified by record IDs and validated against fresh records at confirmation.

New first-use browsers show an empty collection until connected. Previously cached data remains on its device; current public HTML no longer contains historical starter records. Old Git commit history was not erased.

16 additional regression scenarios cover these repairs. All 33 sync lifecycle and 16 recovery scenarios continue to pass.
