# dsh-auto-paste v0.4.2

A host-side fix for dsh 0.2.3, plus compatibility coverage for the tested 0.2.3 alphas.

## The ready-log probe could abort `apply()` on dsh 0.2.3

dsh 0.2.3 selects the tool registry per agent, so at the application root scope `ctx.tools.get()` throws `ToolRegistryUnavailableError` (code `TOOL_REGISTRY_UNAVAILABLE`). The ready line called it unguarded; the exception escaped `apply()`, put the plugin fiber into an error state, and rolled back both the `pasteStore` service and the just-registered `save_paste` tool — the plugin showed as broken and the tool disappeared.

- The probe is now `probeToolListing(tools)`: a failed lookup is reported as `listed=unavailable(TOOL_REGISTRY_UNAVAILABLE)` and never breaks activation.
- A behavioral test asserts that a throwing registry is reported, not propagated, and that `apply` never calls `ctx.tools.get()` outside the guarded probe.

## 0.2.3 compatibility, verified per version

Every published `@deepseek-ai/dsh` 0.2.3 version was run on a real, isolated host:

| Version | Result |
|---|---|
| 0.2.3-alpha.1 | **not verified** — the upstream package is broken (ESM export error in `dsh-app-boot`; `dsh --version` fails) |
| 0.2.3-alpha.2 | pass — ready line `listed=true`, `pasteStore` and `save_paste` available |
| 0.2.3-alpha.3 | pass — `listed=unavailable(...)`, service/tool available, unguarded probe reproduces the rollback |
| 0.2.3-alpha.4 | pass — same, plus a real Web UI 600-character paste (file on disk, reference chip) |

The peer/compatibility range now ends with `>=0.2.3-alpha.2 <0.2.4-0`, and `dshReleases` records alpha.2 through alpha.4 only. Note that dsh validates with `includePrerelease`, so the older `^0.2.x` segments still admit 0.2.x prereleases; the new segment mainly fixes strict-semver consumers (pnpm peer resolution) and documents what was tested.

## Verification

- `npm test` 135/135; typecheck, build, lint, metrics and smoke green.
- Independent adversarial acceptance on the fix branch: PASS on R1–R6 (real 0.2.3 hosts, real 0.2.2 UI, single-degradation falsifications); report kept outside the repository.
