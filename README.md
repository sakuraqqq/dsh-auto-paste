# dsh-auto-paste

[![npm version](https://img.shields.io/npm/v/dsh-auto-paste?color=3b6cf6)](https://www.npmjs.com/package/dsh-auto-paste)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.4.0--rc.1%20%7C%200.3.0--rc.4-6b6cf6)](https://github.com/sakuraqqq/dsh-auto-paste)
[![GitHub stars](https://img.shields.io/github/stars/sakuraqqq/dsh-auto-paste?style=social)](https://github.com/sakuraqqq/dsh-auto-paste/stargazers)

**往输入框里粘 8000 字日志，最后只剩一张卡片。**

DeepSeek Harness（DSH）插件：粘贴超过 500 字（默认阈值，可配置）时，原文自动保存到当前工作区的 `pastes/<时间戳>.txt`，输入框里只插入一张卡片；发送后消息里也是同一张卡片，模型收到的是一行文件引用，按需再读。聊天框和上下文都不会被长文占满。

![demo](docs/demo.gif)

## 安装

```sh
npm i dsh-auto-paste
dsh plugin --profile web add dsh-auto-paste
```

装完刷新页面即可，不需要改配置。桌面版（DeepSeek Harness 桌面应用）需在它自己的 profile 上单独装一次，见下文 [安装与激活](#install--安装与激活)。

## 适用

日志与堆栈、代码与 diff、论文、会议记录、聊天导出——凡是「很长、但不想让它占满聊天框」的文本。

## 兼容性

| DSH 版本      | 状态                                                                  |
| ------------- | --------------------------------------------------------------------- |
| 0.2.1-alpha.5 | ✅ 实测可用                                                           |
| 0.2.1-rc.1    | ✅ 实测可用                                                           |
| 0.2.1-rc.2    | ✅ 实测可用                                                           |
| 0.2.1-rc.3    | ✅ 实测可用                                                           |
| 0.2.1-rc.4    | ✅ 同线判断可用（官方仅修 ACP 模式下诊断输出混入 stdout；未单独实测） |
| 0.2.1-rc.5    | ✅ 实测可用                                                           |
| 0.2.2-rc.1    | ✅ 实测可用（桌面版）                                                 |
| 0.2.2-rc.3    | ✅ 实测可用（桌面版）                                                 |
| 0.2.2-rc.5    | ✅ 实测可用（桌面版）                                                 |
| 0.3.0-rc.1    | ✅ 实测可用（宿主）                                                   |
| 0.3.0-rc.2    | ✅ 实测可用                                                           |
| 0.3.0-rc.4    | ✅ 实测可用（长文保存 + 引用卡片）                                    |
| 0.4.0-rc.1    | ✅ 实测可用（桌面版：长文保存 + 引用卡片 + 阈值热更新）               |

## 如果它帮你省了时间

点一个 **Star** ⭐ —— 这是对作者最直接的鼓励，也能让更多人看到它。遇到问题欢迎开 issue。

## Release / 发布状态

- **npm**：[npm 页面](https://www.npmjs.com/package/dsh-auto-paste) —— 官方源 `registry.npmjs.org`。发版策略：新版本先发到 `dist-tag: next` 观察，再人工转为 `latest`。**当前 `next` 为 `0.4.5`**，`latest` 为 `0.4.4`（待观察后转正）。
- **源仓库**：`https://github.com/sakuraqqq/dsh-auto-paste`（tag 与版本号一一对应）。
- **许可**：MIT（见下）。
- **同步提示**：npm 发布后国内镜像（npmmirror）同步有几秒到几分钟延迟，以官方 registry 为准。

## License / 许可

MIT License — Copyright (c) 2026 misakamaster。
本插件以 MIT 许可开源：可自由使用、修改、再分发（含商用），需保留版权声明与许可文本。详见 [LICENSE](LICENSE)。
**反馈**（bug/建议）欢迎提交：QQ 群测试反馈或直接联系作者。

## What it does / 功能

1. **Web 客户端粘贴钩子（主路径）** — `dsh.client.platform: web`。在输入框粘贴超过阈值（默认 500 字符）的文本时：
   - 客户端拦截粘贴事件，通过现有 connection RPC（`/api` → Typert gateway）调用宿主 `pasteStore/savePaste`；
   - 宿主把文本写入当前会话工作区的 `pastes/<时间戳>.txt`；
   - 输入框里插入 **dsh 原生原子引用卡片**（与 dsh 自己的附件同一套节点）：
     - 只显示**文件名 + 字符数**（`📄 20260815-103000.txt · 1234 字符`），不显示路径；
     - **一键删除**：Backspace / Delete 一次把整张删掉——它是 Lexical 装饰节点（`contenteditable="false"`），不存在被逐字删的中间态；
     - **点击即在右侧栏打开全文**（官方侧栏对 `.txt` 走纯文本预览，**只读**；要能编辑需装 dsh-better-sidebar，见下）；
     - 发送后消息里是**同一张可点卡片**。模型侧**不塞正文**：卡片序列化出来就是 `@"pastes/20260815-103000.txt"` 这个引用，`dsh-file-reference` 明确该语法**不增加请求 token**，模型据此自己去读那个文件。
   - **降级（自动，无提示）**：拿不到上面那套输入框接口时——老 dsh 线、输入框正忙（提交中）、或光标在你打字期间被改动——退回**文本引用** ` @"pastes/20260815-103000.txt" (1234 字符)`：发送后同样渲染成可点卡片，只是输入框里是纯文本、要手工删。两条路径给模型的文本完全一致。
   - 其中 **N 是 UTF-16 code units**（即 JS 的字符串长度：emoji/代理对算 2，CJK 算 1），与 UTF-8 字节数不是一回事——这个口径是**冻结**的，已发消息里的引用数字不会被改写。卡片上的数字走**卡片自己的显示字段**，**不进引用本身**（引用必须是裸的 `@"路径"`，否则点击时会把数字当成路径的一部分而打不开）。
   - 保存失败时会尝试把原始文本插回输入框，并**如实说明是否插回成功**：插回去了就说已按原样粘贴；没插回去会明说「没能自动插回、内容仍在剪贴板，请手动 Ctrl+V 重试」，不做未经验证的承诺。
   - 超过 **1 MiB** 的文本会被服务端拒绝（大小上限，防资源耗尽）：报错并回退为普通粘贴，不落盘。
2. **save_paste 工具（纪律兜底）** — 宿主同时注册 `save_paste` 工具，模型在用户贴大段文字时可主动调用，把文本持久化为 `pastes/<时间戳>.txt` 并在回复中引用路径。工具输出只含 `path` / `bytes` / `chars`（**不含本机绝对路径**，RPC 结果同样收窄：绝对路径含用户名与目录结构，仅宿主内部使用）。建议在项目 `AGENTS.md` 加一行纪律：

   ```markdown
   ## dsh-auto-paste 纪律

   用户粘贴大段文字（约 500 字符以上）时：若输入框钩子未拦截，主动调用 save_paste 工具
   把文本存入 pastes/<时间戳>.txt，并在回复中引用该工作区相对路径，不要复述原文。
   ```

### 从 Git 状态中隐藏粘贴文件

当前版本把正文保存在会话工作区的 `pastes/` 下。卡片和模型都通过 `pastes/<时间戳>.txt` 这样的工作区相对路径查找文件。

如果工作区就是 Git 仓库根目录，在 `.git/info/exclude` 中另起一行添加 `/pastes`。末尾省略斜杠，目录和同名符号链接都能匹配。这个规则仅作用于本地仓库的未跟踪文件。用 `git rev-parse --git-path info/exclude` 可找到实际的排除文件，用 `git check-ignore -v -- pastes` 可检查规则是否生效。

如果工作区是仓库的子目录，规则应从仓库根目录写起，例如 `/frontend/pastes`。

#### 用符号链接将文件存到工作区外（macOS / Linux）

如果 DSH 宿主和会话都能访问外部目录，可以用 `pastes` 目录符号链接指向它。正文会写入链接目标，聊天里仍使用 `pastes/...`。在会话工作区根目录运行下面的命令，为这个工作区创建独立的临时目录。

```sh
if [ -e pastes ] || [ -L pastes ]
then
  printf '%s\n' 'pastes 已存在，请先备份并保留已有文件。' >&2
else
  paste_dir=$(mktemp -d "${TMPDIR:-/tmp}/dsh-pastes.XXXXXXXX") &&
    ln -s "$paste_dir" pastes
fi
```

Git 仓库可沿用上面的本地排除规则。用一段测试文本确认当前 DSH 环境能打开卡片、读取文件。如果要迁移已有的 `pastes/`，保留原来的文件名和内容，以便历史卡片还能打开。临时目录可能被系统清理，删除文件后对应卡片便无法打开。

### 可选集成：dsh-better-sidebar（在侧栏编辑粘贴文件）

本插件**不调用** better-sidebar 的 API，只探测它在不在（`ctx.inject(['betterSidebar'])`，仅用于下面那行提示与设置页状态）。**点粘贴卡片的动作由 dsh 内核路由**：内核把卡片地址交给右侧栏，装了 better-sidebar 时它认领该地址、用它的编辑器打开 `pastes/*.txt`（可编辑）；没装则落到 dsh 自带的**只读**纯文本预览。

因此：

- **没装时**：第一次粘贴出卡片后会**就地说明一次**（一行提示，可关闭，关掉后不再出现）；万一错过了，设置页 General 分区的「侧栏集成」一行会一直写着，装上后自动消失。
- ⚠️ **版本要求：`dsh-better-sidebar` ≥ 0.28.0**。更早的版本里，侧栏编辑器保存时会用**工作区相对路径**，而它的写接口只接受绝对路径 ⇒ 保存报 400（`is not an absolute path`，host 侧校验在 `lib/index.js` 的 `if (!isAbsolute(path)) throw …`）。那是上游 [omdsh-dev/DSH-better-sidebar#646](https://github.com/omdsh-dev/DSH-better-sidebar/issues/646)（**本插件无关**，已于 2026-10-04 修复）。
  - **0.28.0 实测可正常保存**（2026-10-17，桌面版）。
  - 若暂时无法升级，两条替代路径：从 **better-sidebar 自己的文件树 / 路径输入框**打开同一文件再保存（那条路会传绝对路径）；或继续用 `pastes/` 下的文件本身（内容已在磁盘上，编辑只是便利）。

> **与 dsh 自带文件面板的区别**：自带面板能**浏览**工作区文件（包括 `pastes/`），但只读、改不了；装了 better-sidebar 才有编辑入口。两者的差别只在"能不能改"，不在"能不能看"。

## Public client API（给其他插件用）

其他客户端插件如果**通过代码把文本写回输入框**（不产生 `paste` 事件），可以注入本插件暴露的 `autoPaste` 服务，走同一条落盘 + 引用卡路径：

```js
ctx.inject(['autoPaste'], async (apiCtx) => {
  const autoPaste = apiCtx.get('autoPaste')

  // 异步改写前先捕获会话：改写结束时界面可能已经切到别的会话
  const sessionId = autoPaste.sessionId

  const threshold = autoPaste.minChars // 只读：当前生效阈值（字符，UTF-16）
  const config = await autoPaste.getConfig() // 权威配置；host 不在时 reject
  const result = await autoPaste.saveText(text, { sessionId }) // 落盘 + 在该会话插引用卡
  // → { apiVersion: 1, path: 'pastes/20261203-....txt', chars: 1234,
  //     inserted: true, via: 'chip' }
})
```

| 字段 / 方法                | 说明                                                       |
| -------------------------- | ---------------------------------------------------------- |
| `apiVersion`               | 当前为 `1`。新增字段不升版本；语义变化才升                 |
| `minChars`                 | 只读，当前生效阈值（启动、保存设置、探活成功时同步）       |
| `sessionId`                | 只读，当前会话 id（无会话时 `null`）；异步调用前捕获一次   |
| `getConfig()`              | 异步向 host 取权威配置；host 不可用时 reject               |
| `saveText(text, options?)` | 落盘并尝试插入引用卡；`options.sessionId` 用于固定期望会话 |

`saveText()` 的行为约定：

- **不检查 `minChars`**：调用方是显式要求保存；`maxBytes` 仍由 host 兜底，超限直接 reject；
- **会尝试保存文件**：超限或保存失败时 reject。文件保存成功但没插上卡（没有 composer / composer 正忙）时，返回 `{ inserted: false, via: 'none' }`，文件仍在磁盘上；
- 没有活动会话、或宿主不可用时 **reject**，不会静默丢弃；
- **固定期望会话（推荐异步调用方使用）**：`saveText(text, { sessionId })` 的 `sessionId` 应在异步改写**开始前**从 `autoPaste.sessionId` 捕获。与当前会话不一致时直接 reject（`session changed`），不会猜目标；显式传 `null`/`undefined` 视为无效参数并 reject，不会回退成当前会话。
- **草稿被改动时只落盘**：保存与引用卡序列化都是异步的；如果这期间草稿被编辑过，就不动输入框，返回 `{ inserted: false, via: 'none', reason: 'draft-changed' }`，文件仍在磁盘上。
- **不会清空输入框里已有的文本** —— `saveText()` 只负责落盘与插卡；调用方若要替换原提示词，需在调用前自行清空。
- **替换草稿时先保留原文**：如果要用引用卡替换草稿，请先保留原文；调用失败或没插上卡时，恢复原文或走原有写回流程。

## Install / 安装与激活

**方式一：从 npm 安装（推荐）**

```sh
npm i dsh-auto-paste                          # 最新版（dist-tag: latest）；--save-exact 可锁版
npm i dsh-auto-paste@0.4.5                    # 或指定版本（换成你要的版本号）
# 在插件父目录执行，以包名注册到目标 profile：
dsh plugin --profile web add dsh-auto-paste
dsh --profile web            # 重启 web profile，观察: [dsh-auto-paste] host ready ...
# 刷新浏览器页面后，控制台可见: [dsh-auto-paste] client paste listener attached — threshold 500 chars until the host's config arrives
#                              随后: [dsh-auto-paste] config from host: minChars=500 (deployment), maxBytes=1048576
```

**方式二：本地目录安装（开发/调试）**

```sh
# 在插件父目录（本仓库根）执行；相对路径锚定调用目录：
dsh plugin --profile web add ./dsh-auto-paste
dsh --profile web
```

改动插件后：`pnpm install && pnpm run build`（tsc → dist/），然后重启 `dsh --profile web` 并刷新页面。

**官方桌面版（DeepSeek Harness 桌面应用）**：同样支持，但要在**桌面版自己的 profile 上单独装一次**（它不复用 web profile 的装配）——桌面版自带 CLI，在应用安装目录下执行：

```sh
set "DSH_HOME=%USERPROFILE%\.dsh"          # 换成桌面版实际使用的 home（隔离启动器会改它）
resources\runtime\cli\bin\dsh.cmd plugin --profile desktop add dsh-auto-paste
```

桌面版是独立 dsh 线（如 `0.2.0-rc.2`）。若它的运行时版本超出本插件声明的 peer 范围，dsh 会**拒绝加载该 bundle**（表现为插件完全无输出、设置里也没有本插件的阈值项），需要**精确版本豁免**——用 `dsh plugin --profile desktop allow-version dsh-auto-paste@<版本> --dsh-version <运行时版本> --accept-risk`，它会在 profile 目录写一个 `compatibility.json`；`--dsh-version` 必须填它报错时给出的那个值。豁免是**精确配对**的，插件升级或 dsh 升级都不会继承。

`minChars` 有两个入口：**Settings → General 的「大段粘贴阈值」**（保存即生效、不用重启；旁边的「恢复默认」清掉这次覆盖），以及 `cordis.patch.yml` 的 row config（**部署默认值**，改完只需重启 dsh、不用重新构建）。用户设置优先，没设置时用部署默认值。

覆盖值存在哪里随 dsh 线而变，保存后都立即生效：**dsh 0.1.5 线**存进 dsh 自己的设置文档；**dsh 0.1.7 起** dsh 改成"从插件自己的 Config 投影"，覆盖值写回 profile patch（同一个 `cordis.patch.yml`）—— 所以本插件把 `minChars` 声明为 schemastery 的 volatile 字段：没有它，dsh 不会为该插件生成表单，写入也会被拒。当前 dsh 无法在界面保存时（没有 settings 服务、或该线不支持 volatile），设置行会说明原因并禁用保存。

host 始终是唯一权威：客户端半身拿不到 row config（dsh 的 `dsh.client` 只认 platform/inject/external/immediately，启动图里不带 config），它在启动时、以及每次保存设置后，都用 `pasteStore/getConfig` RPC 取生效值；取不到时用 500 兜底并在控制台标出来源。`maxBytes` 只有 row config 一个入口（属部署口径）。

## Verification without an API key / 无 key 验证

```sh
dsh --profile web --dump-config | grep dsh-auto-paste   # 配置层含本行
dsh plugin --profile headless add ./dsh-auto-paste
dsh --profile headless "run a probe"                    # host 半身加载；模型调用会 MISSING_CREDENTIAL
```

## Manifest checklist / 清单自查

- [x] `dsh.bundle.patch` → `./cordis.patch.yml`（dsh 加载插件的硬性要求，缺失只会被当作普通依赖安装）
- [x] `dsh.client.platform: web` + `exports["./client"]` → `dist/client.js`
- [x] `exports["./typert"]` → `dist/typert.host.js`（typert-loader 自动注册 remote 调用）
- [x] 代码无外发数据：插件不发起任何网络请求，只写工作区 `pastes/` 下的本地文件
- [x] DSH peer 范围**多段并列**（`^0.1.5-rc.1 || ^0.2.0-rc.2 || ^0.2.1-rc.2 || ^0.2.2-rc.1 || >=0.2.3-alpha.2 <0.2.4-0 || ^0.3.0-rc.1 || ^0.4.0-rc.1`）——**别改回单段**：dsh 在挂载前用 semver 逐个校验 `@deepseek-ai/dsh`/`@deepseek-ai/dsh-*` peer（带 `includePrerelease`），任一不满足就**整包拒绝加载**。单段 `^0.1.x` 会拒掉 0.2 线（官方桌面版在跑 0.2.0-rc.2）；写成区间（`>=0.1.5-rc.1 <0.3.0`）又会把**没测过的** 0.2.1+ 一并放行。多段并列 = 只放行实测过的线（0.2.3 线按 alpha.2–alpha.4 实测放行；alpha.1 上游包自身启动即崩，未验；0.3.0-rc.1 / rc.2 / rc.4、0.4.0-rc.1 已实测可用）

## Dependencies pinned / 依赖锁定

- `@deepseek-ai/dsh-tools`: `^0.1.5-rc.1 || ^0.2.0-rc.2 || ^0.2.1-rc.2 || ^0.2.2-rc.1 || >=0.2.3-alpha.2 <0.2.4-0 || ^0.3.0-rc.1 || ^0.4.0-rc.1`（peerDependency — 多段并列，见上）
- `@deepseek-ai/dsh-typert-protocol`: `^0.1.5-rc.1 || ^0.2.0-rc.2 || ^0.2.1-rc.2 || ^0.2.2-rc.1 || >=0.2.3-alpha.2 <0.2.4-0 || ^0.3.0-rc.1 || ^0.4.0-rc.1`（peerDependency — 同上；RPC schema 那一层）
- `@deepseek-ai/cordis`: `^4.0.1` (peerDependency — host provides it; runtime import of `Service` resolves through the profile's node_modules).
- `zod`: `^4.4.3` (Typert host schema instances, same line as in-box host remotes).

## Pitfalls / 坑（从真实 spike 提炼，防呆）

1. Node version: DSH requires Node ^22.19.0 || >=24.0.0. Older Node (e.g. v22.17) only warns EBADENGINE but may hit runtime issues — upgrade if you can.
   - Node 版本：DSH 要求 ^22.19.0 || >=24.0.0。旧版本（如 v22.17）只告警 EBADENGINE，不阻断，但建议升级。
2. npm dist-tag trap (the big one): `@deepseek-ai/dsh-tools` `latest` is a STALE 0.0.1-rc.1; the real line is under the `next` tag (0.1.0-rc.x). This scaffold pins the next-tag version for you — never `npm i @deepseek-ai/dsh-tools` over it.
   - npm dist-tag 坑（最大）：`@deepseek-ai/dsh-tools` 的 latest 是过期的 0.0.1-rc.1，正确版本在 next tag。本脚手架已锁 next 版本，勿再手动 npm i 覆盖。
3. Version-line alignment: keep every `@deepseek-ai/dsh-*` package on the same `0.1.0-rc.x` line so pnpm does not install two module copies.
   - 版本线对齐：所有 @deepseek-ai/dsh-* 包统一用同一 0.1.0-rc.x 线，避免 pnpm 装两份模块。
4. `@deepseek-ai/cordis` is a peerDependency: import only `type { Context }` where possible (erased at compile). At runtime the host hands you `ctx` — the `Service` base class import resolves through the profile's node_modules.
   - @deepseek-ai/cordis 是 peerDep：尽量只 import type（编译期擦除），运行时 ctx 由宿主传入。
5. Pure ESM: package.json must set `"type": "module"`; build with `module: esnext` + `moduleResolution: bundler` to keep bare specifiers.
   - 纯 ESM：package.json 必须 "type": "module"；tsc 用 module:esnext + moduleResolution:bundler 保留 bare specifier。
6. `dsh plugin add <dir>` anchors relative paths to the INVOKING directory — run it from the parent directory, not from inside the plugin.
   - dsh plugin add <dir> 的相对路径锚定调用目录——要在插件的父目录执行。
7. A DSH peer mismatch is a SILENT total failure on the desktop build: dsh evaluates every `@deepseek-ai/dsh*` peer before mounting a bundle, and a rejected bundle is skipped without a word — no host log, no client bundle request, no settings row. If the plugin "does nothing at all" on a newer dsh line (the desktop app runs its own line, e.g. `0.2.0-rc.2`), read `package.json` peer ranges FIRST, then grant the exact-version exemption (see Install).
   - DSH peer 不匹配在桌面版上是**完全静默**的失败：dsh 在挂载 bundle 前逐个校验 peer，被拒的 bundle 被直接跳过——host 无日志、client bundle 不被请求、设置里也没有本插件的行。若插件在某条更新的 dsh 线（桌面版自带一条，如 `0.2.0-rc.2`）上"毫无反应"，**先看 `package.json` 的 peer 范围**，再考虑精确版本豁免（见安装节）。
8. In the bundle `cordis.patch.yml`, `name` is a package name (resolved via node_modules / `$DSH_HOME/profiles/node_modules`), not a relative path.
   - bundle 的 cordis.patch.yml 里 name 用包名（走 node_modules 解析），不要用相对路径。
9. Registrations are effects: `ctx.tools.register()` / `ctx.on()` auto-dispose on unload. Wrap your OWN resources (timers/connections) in `ctx.effect(() => { acquire; return cleanup })`.
   - 注册是 effect：ctx.tools.register()/ctx.on() 卸载自动清理；自己的资源（timer/连接）要包 ctx.effect(() => {…; return cleanup})。
10. Load order = service dependencies, never file order: `export const inject = ['tools']` makes the plugin wait until `ctx.tools` is ready.

- 加载顺序靠服务依赖（inject），不靠文件顺序。

11. Full end-to-end (model actually calls your tool) needs `DEEPSEEK_API_KEY`; without it `--verify` proves load/list/event, and the model call fails with MISSING_CREDENTIAL.
    - 端到端（模型真正调工具）需 DEEPSEEK_API_KEY；无 key 时 --verify 只能证明加载/列出/事件，模型调用会 MISSING_CREDENTIAL。
