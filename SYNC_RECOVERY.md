# Stylo sync and recovery

The maintenance header shows a short status, Sync now (or Connect GitHub), and More. More opens Sync & backup. Full sync details remain in that menu; failures also show a visible Review notice.

## Recovery

1. Open More → Back up & reload from GitHub.
2. Download a backup and confirm that the file is saved.
3. Select Replace local copy. This replaces this device's inventory with the verified GitHub inventory. Unsynced edits remain in the downloaded backup; they are not merged automatically.

Recovery performs a fresh authenticated read. It refuses failed, malformed, newer-schema, or empty inventories and keeps the local inventory if the read or local storage fails. It never writes to GitHub and preserves connection keys and other apps' data. Changes made after downloading require a new backup. Normal conflict-aware syncing remains separate.

On phones the menu and recovery dialog use a bottom sheet, with controls at least 44 CSS pixels high. Device appearance still needs confirmation on the owner's iPhone.

## Checks

Run `node tests/sync-recovery.cjs` from a checkout. The 16 mocked-DOM functional scenarios cover recovery, read and storage failures, downloaded backups without credentials, cancellation, missing connection, changed-after-backup detection, and normal edit saving. These tests do not replace visual browser or iPhone testing.
