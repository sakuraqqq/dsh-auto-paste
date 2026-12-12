# dsh-auto-paste v0.4.3

Support for the dsh 0.3.0-rc.1 line (the runtime shipped by the current desktop app), plus the compatibility range that lets the plugin load there.

## Why 0.4.2 was skipped on 0.3.0-rc.1

dsh validates each plugin's declared peer ranges before mounting it. 0.4.2 stopped at the 0.2.x / 0.2.3 lines, so 0.3.0-rc.1 was rejected and the whole bundle was skipped — the plugin page showed it as not running, with no client-side error of its own.

The host half itself was already fine on 0.3.0-rc.1: with an exact-version exemption, the ready line is

```
[dsh-auto-paste] host ready — pasteStore service + save_paste tool listed=unavailable(TOOL_REGISTRY_UNAVAILABLE) (minChars=500, maxBytes=1048576)
```

and the same guard that fixed 0.2.3 keeps `apply()` from being aborted by the root-scope tool registry.

## What changed

- The compatibility range now ends with `^0.3.0-rc.1` (declared in `dsh.compatibility.dsh` and both peer dependencies).
- `dshReleases` records `0.3.0-rc.1` as compatible.
- A guard asserts the range and the release record.

## Verification

- Host: real dsh 0.3.0-rc.1 runtime, isolated profile — ready line above, `pasteStore` and `save_paste` registered.
- Client: the desktop app on 0.3.0-rc.1 with this plugin produced a real paste card (`20261213-022228391.txt · 1768 字`) — paste interception, file on disk and the reference chip all work.
- `npm test` 135/135; typecheck, build, lint, metrics and smoke green.

## Upgrade

```sh
npm i dsh-auto-paste@0.4.3
```

On dsh 0.3.0-rc.1 this version needs no `allow-version` exemption. If you added one for 0.4.2, it becomes unnecessary.
