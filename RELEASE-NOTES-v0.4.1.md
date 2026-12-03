# dsh-auto-paste v0.4.1

Three fixes to the public `autoPaste` service introduced in 0.4.0. All are about the same failure shape: an async caller acts on state that changed while it was waiting.

## The service now pins the session it writes into

`saveText` used to resolve the current session at call time. A rewrite started in session A and finished after the user switched to B would save A's text into B's `pastes/` and insert the chip into B's draft.

- `autoPaste.sessionId` (read-only, `null` when no session) lets a caller capture the session **before** the async work.
- `saveText(text, { sessionId })` rejects when the pinned session is no longer current (`session changed`); it never guesses the target.
- `'sessionId' in options` decides whether the caller pinned one — an explicit `null`/`undefined` is rejected as invalid instead of falling back to the current session.

## A refusal is not an outage

`isHostUnavailable` matched message text, including `not registered`. The host's legitimate refusal — `this session is not registered to any workspace` — therefore marked the shared `hostOk` as down, and the **next large paste bypassed the plugin** until the probe recovered (~10 s).

- Only an `AbortError` (timeout) proves the host is gone.
- Gateway errors now carry `error.code` (e.g. `gateway/internal`) for logs; an application refusal no longer touches the paste path.

## The chip is bound to the draft it was asked to edit

The save and the reference serialization are async. If the draft changed meanwhile, the chip could land at a moved caret; and if the boundary space was inserted before the chip's CAS rejected, the space stayed behind.

- `saveText` captures `captureInsertion().draftRev` **before** saving and passes it down.
- The chip path compares that revision after serialization, **before inserting the boundary space**; a changed draft means "save only" and returns `{ inserted: false, via: 'none', reason: 'draft-changed' }`.

## Tests

- New `tests/autopaste-api-behavior.test.js`: a minimal harness loading the real client bundle through a fake `__ModuleLoader__` and driving the service with a fake context.
  - a pinned session that is no longer current rejects without reaching the host;
  - an application rejection does not stop the next large paste from being intercepted (red on 0.4.0);
  - explicit empty `sessionId` values are rejected;
  - the structure guards for the pin, the draft baseline and the error classification.
- `npm test` 130/130; typecheck, build, lint, metrics and smoke green.

## Upgrade

```sh
npm i dsh-auto-paste@0.4.1
```

Callers that run async work should capture `autoPaste.sessionId` first:

```js
const sessionId = autoPaste.sessionId
const result = await autoPaste.saveText(text, { sessionId })
```
