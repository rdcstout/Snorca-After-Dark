# Install, restore, and remove

On Windows, run the installer. Existing installations can be upgraded in place. Start menu entries include Snorca After Dark and Uninstall Snorca After Dark. Windows Settings > Apps > Installed apps also provides uninstall.

The legacy Mac release supports Orca 2.3.6 and 2.4.0 only; macOS support ends with Orca 2.4.1. [Support announcement](SUPPORT-UPDATE.md). On Mac Apple silicon, open the disk image and drag Snorca After Dark into Applications. Public Mac distribution requires a signed, notarized, stapled build.

Close Orca before Apply or Restore. A verified current theme remains applied when Orca is open; close Snorca After Dark whenever no operation is in progress. On Windows with Orca 2.4.1 through 2.4.3, accept the administrator prompt to patch installed web files, then open Orca normally. After Dark does not launch those versions with elevated privileges. Older versions may offer Apply & open.

To return to stock, close Orca and choose **Restore original** before uninstalling the helper. Uninstalling the helper alone retains the theme and its backups. On Mac, quit the helper and move it to Trash.

Settings, restore backups and bounded diagnostics remain under `orca-dark-launcher` in the operating system's application-data folder across upgrades and removal. Use **Open diagnostics** to find that folder. Restore before deleting backups. Logs contain event names and codes, not printer credentials or arbitrary file paths; review any files before sharing them.

Unsupported builds are left untouched. Updating Orca may replace user resources; reapply only when that vendor build is supported. The patcher refuses changed backups, modified installed resources, or a detected running Orca process rather than overwriting them.

If installation or removal fails, report the installer version and exact message. Do not delete installation folders as a routine upgrade procedure. If Apply fails, include the Web/Build line shown in the app.

For Linux packages, see [Linux setup and removal](LINUX.md).
