# Third-party notices

This project uses third-party software. The licenses below apply to that
software, not to the Cindy Desk Pet code, which is licensed under the Apache
License, Version 2.0 (see LICENSE).

## Runtime

The Cindy Desk Pet application does not add any runtime npm dependencies.
It runs on Electron, which is bundled into the desktop build.

| Component | Version | License | Source |
|---|---|---|---|
| Electron | 45.3.2 | MIT | https://github.com/electron/electron |

Electron bundles Chromium and Node.js, each with its own license. Their
notices ship inside the Electron distribution (LICENSES.chromium.html).

## Build tools (not shipped in the app)

| Component | Version | License | Source |
|---|---|---|---|
| electron-builder | 26.18.0 | MIT | https://github.com/electron-userland/electron-builder |

electron-builder brings in its own dependencies during the build. The full list
of those packages, with versions and licenses, is in `package-lock.json`.
Those packages are used only to create installers and are not part of the
app's runtime. The licenses found in the lockfile are predominantly MIT, ISC,
BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0, and Apache-2.0.

## Plugin packaging

The Cindy plugin package (`plugin/`) has no third-party dependencies. It
uses only the Node.js standard library and the Cindy host API.
