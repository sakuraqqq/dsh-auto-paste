# CODE-METRICS.md — dsh-auto-paste 代码度量报告（防屎山 P2）

> 生成命令：`npm run metrics`（node tools/metrics.mjs）；生成时间：2026-12-16T16:17:34.136Z
> 度量对象：`src/**/*.js`（web client 半身）+ `scripts/**/*.mjs` + `smoke.mjs`；`src/*.ts` 由 tsc 守门、`tests/` 自证、构建产物不度量。
> 阈值：圈复杂度 ≤10、认知复杂度 ≤15（超限 = 红名单，metrics exit 1）。

## 1. 总览

- 度量文件数：6；函数总数：156；**超限函数数：0**
- 圈复杂度最高：10；认知复杂度最高：10

## 2. 超限红名单（重构/拆分优先级）

**无（当前基线健康）**

## 3. 全量函数清单

| 文件 | 函数 | 行 | 圈复杂度 | 认知复杂度 |
|---|---|---|---|---|
| src/client.js | insertReferenceChip | 671 | 10 | 9 |
| src/client.js | SettingsMinCharsRow | 1182 | 9 | 8 |
| src/client.js | apply | 1431 | 9 | 8 |
| src/client.js | onPaste | 1517 | 9 | 8 |
| src/client.js | saveText | 1716 | 9 | 8 |
| src/client.js | needsBoundarySpace | 630 | 8 | 7 |
| src/client.js | SidebarHint | 892 | 8 | 7 |
| src/client.js | composerForSession | 574 | 7 | 10 |
| src/client.js | bindComposerRecord | 495 | 7 | 7 |
| src/client.js | mainViewSessionId | 777 | 7 | 7 |
| src/client.js | callPasteStore | 1006 | 7 | 7 |
| src/client.js | insertTextAtCaret | 358 | 7 | 6 |
| src/client.js | updateComposerRecord | 529 | 7 | 6 |
| src/client.js | composerInsertion | 593 | 7 | 6 |
| src/client.js | resolvePinnedSession | 1660 | 7 | 6 |
| src/client.js | composerRootOfAnchor | 486 | 6 | 6 |
| scripts/release.mjs | sh | 72 | 6 | 6 |
| src/client.js | isComposerTarget | 300 | 6 | 5 |
| src/client.js | captureComposer | 541 | 6 | 5 |
| src/client.js | liveComposer | 547 | 6 | 5 |
| src/client.js | attachChip | 1682 | 6 | 5 |
| src/client.js | composerForTarget | 561 | 5 | 5 |
| src/client.js | thresholdHint | 1170 | 5 | 5 |
| src/client.js | publishSidebar | 135 | 5 | 4 |
| src/client.js | insertIntoContentEditable | 314 | 5 | 4 |
| src/client.js | ownsSidebarHint | 873 | 5 | 4 |
| src/client.js | gatewayFailure | 1028 | 5 | 4 |
| src/client.js | describeRpcError | 1104 | 5 | 4 |
| src/client.js | pasteFailureMessage | 1092 | 4 | 4 |
| src/client.js | getConfig | 1637 | 4 | 4 |
| smoke.mjs | refuses | 58 | 4 | 4 |
| src/client.js | mountToastSurface | 265 | 4 | 3 |
| src/client.js | releaseComposerRecord | 517 | 4 | 3 |
| src/client.js | nonEmptySessionId | 754 | 4 | 3 |
| src/client.js | hasMainViewRetention | 773 | 4 | 3 |
| src/client.js | mountSidebarHint | 972 | 4 | 3 |
| src/client.js | applyRemoteConfig | 1050 | 4 | 3 |
| src/client.js | (anonymous) | 1130 | 4 | 3 |
| src/client.js | mountSettingsRow | 1368 | 4 | 3 |
| src/client.js | (anonymous) | 1584 | 4 | 3 |
| src/client.js | assertSaveable | 1704 | 4 | 3 |
| src/client.js | readSidebarHint | 96 | 3 | 3 |
| src/client.js | markSidebarHintSeen | 114 | 3 | 2 |
| src/client.js | containsEditableComposer | 468 | 3 | 2 |
| src/client.js | readSessionListSnapshot | 746 | 3 | 2 |
| src/client.js | pasteOwnerFor | 804 | 3 | 2 |
| src/client.js | sessionKey | 882 | 3 | 2 |
| src/client.js | onError | 1226 | 3 | 2 |
| src/client.js | (anonymous) | 1247 | 3 | 2 |
| src/client.js | submit | 1261 | 3 | 2 |
| src/client.js | adoptBetterSidebar | 1421 | 3 | 2 |
| src/client.js | scheduleHostProbe | 1464 | 3 | 2 |
| scripts/release.mjs | incVersion | 232 | 3 | 2 |
| src/client.js | factory | 23 | 2 | 1 |
| src/client.js | publishToasts | 184 | 2 | 1 |
| src/client.js | showToast | 196 | 2 | 1 |
| src/client.js | ToastHost | 229 | 2 | 1 |
| src/client.js | (anonymous) | 235 | 2 | 1 |
| src/client.js | insertViaExecCommand | 342 | 2 | 1 |
| src/client.js | referenceChipOf | 432 | 2 | 1 |
| src/client.js | isComposerCard | 464 | 2 | 1 |
| src/client.js | miss | 594 | 2 | 1 |
| src/client.js | currentSessionId | 793 | 2 | 1 |
| src/client.js | shouldOfferSidebarHint | 838 | 2 | 1 |
| src/client.js | offerSidebarHint | 847 | 2 | 1 |
| src/client.js | (anonymous) | 927 | 2 | 1 |
| src/client.js | savePaste | 1037 | 2 | 1 |
| src/client.js | isHostUnavailable | 1087 | 2 | 1 |
| src/client.js | (anonymous) | 1127 | 2 | 1 |
| src/client.js | (anonymous) | 1141 | 2 | 1 |
| src/client.js | (anonymous) | 1205 | 2 | 1 |
| src/client.js | onValue | 1221 | 2 | 1 |
| src/client.js | write | 1242 | 2 | 1 |
| src/client.js | (anonymous) | 1251 | 2 | 1 |
| src/client.js | (anonymous) | 1255 | 2 | 1 |
| src/client.js | onKeyDown | 1298 | 2 | 1 |
| src/client.js | SettingsSidebarRow | 1348 | 2 | 1 |
| src/client.js | (anonymous) | 1437 | 2 | 1 |
| src/client.js | clearHostProbe | 1446 | 2 | 1 |
| src/client.js | probeHost | 1451 | 2 | 1 |
| src/client.js | (anonymous) | 1498 | 2 | 1 |
| src/client.js | (anonymous) | 1560 | 2 | 1 |
| src/client.js | markSaveFailure | 1675 | 2 | 1 |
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
| src/client.js | createComposerRecord | 460 | 1 | 0 |
| src/client.js | (anonymous) | 688 | 1 | 0 |
| src/client.js | (anonymous) | 689 | 1 | 0 |
| src/client.js | legacySelectionOf | 759 | 1 | 0 |
| src/client.js | legacyCurrentSessionId | 769 | 1 | 0 |
| src/client.js | consumeSidebarHint | 860 | 1 | 0 |
| src/client.js | (anonymous) | 907 | 1 | 0 |
| src/client.js | (anonymous) | 910 | 1 | 0 |
| src/client.js | (anonymous) | 913 | 1 | 0 |
| src/client.js | onClick | 960 | 1 | 0 |
| src/client.js | (anonymous) | 976 | 1 | 0 |
| src/client.js | (anonymous) | 980 | 1 | 0 |
| src/client.js | (anonymous) | 982 | 1 | 0 |
| src/client.js | (anonymous) | 983 | 1 | 0 |
| src/client.js | (anonymous) | 1008 | 1 | 0 |
| src/client.js | onOuterAbort | 1012 | 1 | 0 |
| src/client.js | fetchHostConfig | 1075 | 1 | 0 |
| src/client.js | loadHostConfig | 1119 | 1 | 0 |
| src/client.js | run | 1124 | 1 | 0 |
| src/client.js | (anonymous) | 1198 | 1 | 0 |
| src/client.js | (anonymous) | 1210 | 1 | 0 |
| src/client.js | (anonymous) | 1236 | 1 | 0 |
| src/client.js | onChange | 1297 | 1 | 0 |
| src/client.js | onClick | 1309 | 1 | 0 |
| src/client.js | (anonymous) | 1309 | 1 | 0 |
| src/client.js | onClick | 1331 | 1 | 0 |
| src/client.js | (anonymous) | 1372 | 1 | 0 |
| src/client.js | (anonymous) | 1376 | 1 | 0 |
| src/client.js | (anonymous) | 1378 | 1 | 0 |
| src/client.js | (anonymous) | 1379 | 1 | 0 |
| src/client.js | (anonymous) | 1393 | 1 | 0 |
| src/client.js | (anonymous) | 1394 | 1 | 0 |
| src/client.js | (anonymous) | 1439 | 1 | 0 |
| src/client.js | (anonymous) | 1454 | 1 | 0 |
| src/client.js | (anonymous) | 1459 | 1 | 0 |
| src/client.js | (anonymous) | 1466 | 1 | 0 |
| src/client.js | (anonymous) | 1477 | 1 | 0 |
| src/client.js | (anonymous) | 1481 | 1 | 0 |
| src/client.js | (anonymous) | 1498 | 1 | 0 |
| src/client.js | (anonymous) | 1610 | 1 | 0 |
| src/client.js | (anonymous) | 1610 | 1 | 0 |
| src/client.js | minChars | 1625 | 1 | 0 |
| src/client.js | sessionId | 1629 | 1 | 0 |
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
