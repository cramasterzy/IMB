# Local test releases

1. Keep each build under its own `release-vX.Y.Z-*` directory. Preserve the installer, unpacked program, portable ZIP, and single-file HTML.
2. Build with `npm run build:web`, `npm run dist`, then `npm run package:deliverables`. Test the three editions separately with isolated test profiles.
3. Upgrade the existing all-users Windows installation in `C:\Program Files\IMB` with the matching installer. Keep its installation path and version registration. Wait for the user to save and exit IMB from the tray before upgrading. Never force-close the running editor.
4. Run `tools/update-start-menu-shortcut.ps1 -Version X.Y.Z` after installation. Verify the Desktop, Start Menu and .imb associations point to the installed IMB.exe. The script verifies the installed version, refreshes personal shortcuts, and copies the matching files from deliverables.
5. Keep three IMB items directly on the Desktop — IMB.lnk, IMB Portable.zip and IMB Web.html. Keep the installer and historical versions in the project archive. Preserve user-created boards and unrelated files.
6. Each new local test version must initially show one empty board, no selection, and no undo or redo actions. Use isolated profiles for QA. Keep saved .imb files and old browser data intact. Reopening the same version should preserve its regular save behavior.
7. Do not publish a local test build to GitHub until requested.
