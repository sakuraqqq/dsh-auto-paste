# dsh-auto-paste v0.4.4

Fix a multi-composer bug where a large paste into the main conversation could be attributed to a different session. The reported failure happened on dsh 0.3.0-rc.2: the save RPC carried a subagent UUID while the user was typing in the main agent's composer, so the host refused the workspace lookup and the plugin fell back to pasting raw text.

## What was wrong

The browser client stored the supposed current session in module-level `slotSessionId` / `slotInput` variables. Every mounted `SidebarHint` overwrote them. dsh 0.3.0 can mount more than one live composer at once (for example, the main conversation plus embedded subagent chats in the right sidebar), and its session-list snapshot no longer publishes the legacy `current` field. The last slot instance to render therefore decided which session id the next paste used.

## What changed

- Removed the shared `slotSessionId` / `slotInput` latches.
- Each `SidebarHint` instance now registers its own record, keyed by the composer card that contains its hidden DOM anchor. The record carries its own session id and input actions and is removed on unmount.
- A paste resolves its owner from the actual `event.target` composer instance. An unbound editable is left to the browser instead of borrowing another composer's session.
- Async edits use a captured instance lease. Unmounting, switching the instance's session, or replacing the composer card invalidates the lease, so a late save cannot insert a chip into the wrong conversation.
- Reference-chip insertion and whitespace-boundary detection use the same captured composer card and its input actions.
- The programmatic `autoPaste.sessionId` / `saveText` path resolves the main-view session from `retainedBy.mainView` on newer lines (legacy `snapshot.current` remains supported).
- dsh 0.1.5 keeps a narrow legacy fallback only when its snapshot really publishes `snapshot.current`.

## Verification

- Automated: `npm test` 142/142 passing, including new runtime regressions for main + subagent composers mounted together, chip routing, unbound targets, session-switch invalidation, unmount cleanup, and the public API.
- Typecheck, build, client sync, smoke, privacy scan, and complexity gate pass; ESLint reports 0 errors; changed JS files pass Prettier.
- Real GUI on dsh 0.3.0-rc.2: pasting into the main conversation with the AgentTeams panel and subagent activity present saved `pastes/20261217-001517051.txt` (2578 chars) and inserted the reference chip instead of the raw text.

## Upgrade

```sh
npm i dsh-auto-paste@0.4.4
```

After upgrading, reload the web UI (hard refresh) or restart dsh so the new client bundle is loaded.
