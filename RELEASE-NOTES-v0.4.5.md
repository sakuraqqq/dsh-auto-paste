# dsh-auto-paste v0.4.5

Support DSH 0.4.0-rc.1 and fix the host-side workspace lookup that prevented large pastes from saving on the new workspace model.

## DSH 0.4.0-rc.1

- Added `^0.4.0-rc.1` to the declared DSH compatibility range and to both DSH peer dependency ranges (`@deepseek-ai/dsh-tools`, `@deepseek-ai/dsh-typert-protocol`).
- Recorded `0.4.0-rc.1` as compatible after real verification on the desktop app.

## What was wrong on 0.4.0-rc.1

DSH 0.4 removed `path` from `Workspace`. A workspace now names a `defaultEnvironmentId`, and the registry's environment store resolves its main directory. The plugin host still read `workspace.path`, so the save RPC failed with:

```text
gateway/internal: The \"path\" argument must be of type string. Received undefined
```

The client then showed the save-failure toast and restored the raw pasted text.

## What changed

- The host now normalizes both registry layouts: legacy workspaces keep using `workspace.path`; newer workspaces resolve `workspace.defaultEnvironmentId` through `workspaceRegistry.environments.mainDirectory(id)`.
- Session ownership, registered-cwd validation, refusal messages, and the `save_paste` model tool all use the same normalized directory list.
- No client paste logic changed in this release; the per-composer instance binding from 0.4.4 remains in place.

## Verification

- Automated: `npm test` 146/146 passing, including four new regressions built from the real 0.4.0-rc.1 workspace shape. The registered-cwd case reproduced the exact `path` TypeError before the fix.
- Typecheck, build, Prettier, complexity gate, and privacy scan pass; ESLint reports 0 errors.
- Real desktop DSH 0.4.0-rc.1: a 9081-character paste saved to the workspace and became an atomic reference chip; changing `minChars` to 40000 applied live and restoring the deployment default (500) also applied live.

## Upgrade

```sh
npm i dsh-auto-paste@0.4.5
```

After installing, hard-refresh the web UI or restart the desktop app so the updated host and client bundles are loaded.
