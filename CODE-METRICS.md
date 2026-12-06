# CODE-METRICS.md — dsh-auto-paste 代码度量报告（防屎山 P2）

> 生成命令：`npm run metrics`（node tools/metrics.mjs）；生成时间：2026-12-06T16:12:48.541Z
> 度量对象：`src/**/*.js`（web client 半身）+ `scripts/**/*.mjs` + `smoke.mjs`；`src/*.ts` 由 tsc 守门、`tests/` 自证、构建产物不度量。
> 阈值：圈复杂度 ≤10、认知复杂度 ≤15（超限 = 红名单，metrics exit 1）。

## 1. 总览

- 度量文件数：6；函数总数：136；**超限函数数：0**
- 圈复杂度最高：10；认知复杂度最高：9

## 2. 超限红名单（重构/拆分优先级）

**无（当前基线健康）**

## 3. 全量函数清单

| 文件 | 函数 | 行 | 圈复杂度 | 认知复杂度 |
|---|---|---|---|---|
| src/client.js | insertReferenceChip | 533 | 10 | 9 |
| src/client.js | SettingsMinCharsRow | 990 | 9 | 8 |
| src/client.js | apply | 1239 | 9 | 8 |
| src/client.js | onPaste | 1325 | 9 | 8 |
| src/client.js | saveText | 1523 | 8 | 7 |
| src/client.js | callPasteStore | 814 | 7 | 7 |
| src/client.js | insertTextAtCaret | 358 | 7 | 6 |
| src/client.js | SidebarHint | 716 | 7 | 6 |
| src/client.js | resolvePinnedSession | 1467 | 7 | 6 |
| scripts/release.mjs | sh | 72 | 6 | 6 |
| src/client.js | isComposerTarget | 300 | 6 | 5 |
| src/client.js | needsBoundarySpace | 496 | 6 | 5 |
| src/client.js | attachChip | 1489 | 6 | 5 |
| src/client.js | thresholdHint | 978 | 5 | 5 |
| src/client.js | publishSidebar | 135 | 5 | 4 |
| src/client.js | insertIntoContentEditable | 314 | 5 | 4 |
| src/client.js | composerInsertion | 459 | 5 | 4 |
| src/client.js | ownsSidebarHint | 697 | 5 | 4 |
| src/client.js | (anonymous) | 727 | 5 | 4 |
| src/client.js | gatewayFailure | 836 | 5 | 4 |
| src/client.js | describeRpcError | 912 | 5 | 4 |
| src/client.js | pasteFailureMessage | 900 | 4 | 4 |
| src/client.js | getConfig | 1444 | 4 | 4 |
| smoke.mjs | refuses | 58 | 4 | 4 |
| src/client.js | mountToastSurface | 265 | 4 | 3 |
| src/client.js | mountSidebarHint | 780 | 4 | 3 |
| src/client.js | applyRemoteConfig | 858 | 4 | 3 |
| src/client.js | (anonymous) | 938 | 4 | 3 |
| src/client.js | mountSettingsRow | 1176 | 4 | 3 |
| src/client.js | (anonymous) | 1391 | 4 | 3 |
| src/client.js | assertSaveable | 1511 | 4 | 3 |
| src/client.js | readSidebarHint | 96 | 3 | 3 |
| src/client.js | markSidebarHintSeen | 114 | 3 | 2 |
| src/client.js | sessionKey | 706 | 3 | 2 |
| src/client.js | onError | 1034 | 3 | 2 |
| src/client.js | (anonymous) | 1055 | 3 | 2 |
| src/client.js | submit | 1069 | 3 | 2 |
| src/client.js | adoptBetterSidebar | 1229 | 3 | 2 |
| src/client.js | scheduleHostProbe | 1272 | 3 | 2 |
| scripts/release.mjs | incVersion | 232 | 3 | 2 |
| src/client.js | factory | 23 | 2 | 1 |
| src/client.js | publishToasts | 184 | 2 | 1 |
| src/client.js | showToast | 196 | 2 | 1 |
| src/client.js | ToastHost | 229 | 2 | 1 |
| src/client.js | (anonymous) | 235 | 2 | 1 |
| src/client.js | insertViaExecCommand | 342 | 2 | 1 |
| src/client.js | referenceChipOf | 432 | 2 | 1 |
| src/client.js | miss | 464 | 2 | 1 |
| src/client.js | currentSessionId | 628 | 2 | 1 |
| src/client.js | shouldOfferSidebarHint | 662 | 2 | 1 |
| src/client.js | offerSidebarHint | 671 | 2 | 1 |
| src/client.js | (anonymous) | 748 | 2 | 1 |
| src/client.js | savePaste | 845 | 2 | 1 |
| src/client.js | isHostUnavailable | 895 | 2 | 1 |
| src/client.js | (anonymous) | 935 | 2 | 1 |
| src/client.js | (anonymous) | 949 | 2 | 1 |
| src/client.js | (anonymous) | 1013 | 2 | 1 |
| src/client.js | onValue | 1029 | 2 | 1 |
| src/client.js | write | 1050 | 2 | 1 |
| src/client.js | (anonymous) | 1059 | 2 | 1 |
| src/client.js | (anonymous) | 1063 | 2 | 1 |
| src/client.js | onKeyDown | 1106 | 2 | 1 |
| src/client.js | SettingsSidebarRow | 1156 | 2 | 1 |
| src/client.js | (anonymous) | 1245 | 2 | 1 |
| src/client.js | clearHostProbe | 1254 | 2 | 1 |
| src/client.js | probeHost | 1259 | 2 | 1 |
| src/client.js | (anonymous) | 1306 | 2 | 1 |
| src/client.js | (anonymous) | 1367 | 2 | 1 |
| src/client.js | markSaveFailure | 1482 | 2 | 1 |
| scripts/bundle.mjs | (anonymous) | 30 | 2 | 1 |
| scripts/release.mjs | gitOk | 88 | 2 | 1 |
| smoke.mjs | get | 46 | 2 | 1 |
| src/client.js | subscribeSidebar | 147 | 1 | 0 |
| src/client.js | (anonymous) | 149 | 1 | 0 |
| src/client.js | readSidebar | 153 | 1 | 0 |
| src/client.js | subscribeToasts | 187 | 1 | 0 |
| src/client.js | (anonymous) | 189 | 1 | 0 |
| src/client.js | readToasts | 193 | 1 | 0 |
| src/client.js | (anonymous) | 200 | 1 | 0 |
| src/client.js | (anonymous) | 202 | 1 | 0 |
| src/client.js | (anonymous) | 269 | 1 | 0 |
| src/client.js | (anonymous) | 273 | 1 | 0 |
| src/client.js | (anonymous) | 275 | 1 | 0 |
| src/client.js | (anonymous) | 276 | 1 | 0 |
| src/client.js | pasteReference | 413 | 1 | 0 |
| src/client.js | (anonymous) | 550 | 1 | 0 |
| src/client.js | (anonymous) | 551 | 1 | 0 |
| src/client.js | consumeSidebarHint | 684 | 1 | 0 |
| src/client.js | onClick | 769 | 1 | 0 |
| src/client.js | (anonymous) | 784 | 1 | 0 |
| src/client.js | (anonymous) | 788 | 1 | 0 |
| src/client.js | (anonymous) | 790 | 1 | 0 |
| src/client.js | (anonymous) | 791 | 1 | 0 |
| src/client.js | (anonymous) | 816 | 1 | 0 |
| src/client.js | onOuterAbort | 820 | 1 | 0 |
| src/client.js | fetchHostConfig | 883 | 1 | 0 |
| src/client.js | loadHostConfig | 927 | 1 | 0 |
| src/client.js | run | 932 | 1 | 0 |
| src/client.js | (anonymous) | 1006 | 1 | 0 |
| src/client.js | (anonymous) | 1018 | 1 | 0 |
| src/client.js | (anonymous) | 1044 | 1 | 0 |
| src/client.js | onChange | 1105 | 1 | 0 |
| src/client.js | onClick | 1117 | 1 | 0 |
| src/client.js | (anonymous) | 1117 | 1 | 0 |
| src/client.js | onClick | 1139 | 1 | 0 |
| src/client.js | (anonymous) | 1180 | 1 | 0 |
| src/client.js | (anonymous) | 1184 | 1 | 0 |
| src/client.js | (anonymous) | 1186 | 1 | 0 |
| src/client.js | (anonymous) | 1187 | 1 | 0 |
| src/client.js | (anonymous) | 1201 | 1 | 0 |
| src/client.js | (anonymous) | 1202 | 1 | 0 |
| src/client.js | (anonymous) | 1247 | 1 | 0 |
| src/client.js | (anonymous) | 1262 | 1 | 0 |
| src/client.js | (anonymous) | 1267 | 1 | 0 |
| src/client.js | (anonymous) | 1274 | 1 | 0 |
| src/client.js | (anonymous) | 1285 | 1 | 0 |
| src/client.js | (anonymous) | 1289 | 1 | 0 |
| src/client.js | (anonymous) | 1306 | 1 | 0 |
| src/client.js | (anonymous) | 1417 | 1 | 0 |
| src/client.js | (anonymous) | 1417 | 1 | 0 |
| src/client.js | minChars | 1432 | 1 | 0 |
| src/client.js | sessionId | 1436 | 1 | 0 |
| scripts/release.mjs | (anonymous) | 52 | 1 | 0 |
| scripts/release.mjs | log | 65 | 1 | 0 |
| scripts/release.mjs | ok | 66 | 1 | 0 |
| scripts/release.mjs | fail | 67 | 1 | 0 |
| scripts/release.mjs | (anonymous) | 297 | 1 | 0 |
| scripts/release.mjs | (anonymous) | 312 | 1 | 0 |
| smoke.mjs | fail | 10 | 1 | 0 |
| smoke.mjs | list | 49 | 1 | 0 |
| smoke.mjs | (anonymous) | 69 | 1 | 0 |
| smoke.mjs | (anonymous) | 70 | 1 | 0 |
| smoke.mjs | get | 71 | 1 | 0 |
| smoke.mjs | list | 71 | 1 | 0 |
| smoke.mjs | get | 74 | 1 | 0 |
| smoke.mjs | (anonymous) | 118 | 1 | 0 |

## 4. 口径与说明

- 圈复杂度：1 + if/for/while/do/switch-case/catch/三元 + 逻辑运算符（&& \|\| ??）；阈值 ≤10。
- 认知复杂度：**近似** Sonar 口径（控制流 1+嵌套深度、break/continue +1、逻辑运算符 +1）；阈值 ≤15——数值与官方可能差 1-2 分。
- 门禁：超限函数数 > 0 或存在解析失败文件 → `npm run metrics` exit 1（CI 硬门禁）。
- 与 eslint 的分工：eslint 报静态错误、复杂度只 warn；本脚本承担硬门禁。
