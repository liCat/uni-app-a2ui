# 验证报告：v0.1.1（2026-12-23）

[简体中文](13-verification-report.md) | [English](en/13-verification-report.md)

> 本报告只记录**实际执行并得到结果**的验证。  
> 对应验证版本：`@keliyxyz/uni-app-a2ui@0.1.1`；npm 最新发布：`@keliyxyz/uni-app-a2ui@0.1.2`（仅修正文档与发布元数据，功能一致）
> 对应代码：`/Users/keli/Documents/a2ui/union-app-a2ui`

## 1. 结论摘要

| 验证项 | 状态 | 结果/说明 |
| --- | --- | --- |
| 单元与集成测试（Node） | ✅ 通过 | 32/32（core、functions、markdown、主题、双端产物图、i18n、异步协议、官方 schema 与 Catalog-aware、Demo LLM） |
| Demo 类型检查（vue-tsc） | ✅ 通过 | `npm run type-check`（`vue-tsc --noEmit`） |
| H5 生产构建 | ✅ 通过 | `uni build`，编译器 5.39（vue3），DONE；0.1.1 重新构建通过 |
| H5 无头 Chrome 交互验收 | ✅ 通过 | 0.1.1 重新执行通过：主题、Tabs、Modal、ChoicePicker、TextField、CheckBox、Slider、校验、action 回写、重置；无 console 错误/失败请求/横向溢出 |
| 微信小程序生产构建 | ✅ 通过 | `uni build -p mp-weixin`，DONE；0.1.1 重新构建通过 |
| **微信开发者工具模拟器运行/交互验收** | ✅ **通过（0.1.1 重新验证）** | 真实微信运行时（AppService 事件处理器驱动 + 模拟器截图）：三套主题、模板 List、Tabs、Modal、TextField、ChoicePicker、DateTimeInput、Slider、CheckBox、提交 action→mock Agent 回写、重置均通过；已适配新增圆角预设/ChoicePicker 编译 data 键变化 |
| 支付宝小程序生产构建 | ✅ 通过 | `uni build -p mp-alipay`，DONE；0.1.1 重新构建通过 |
| **支付宝小程序模拟器运行/交互验收** | ✅ **通过（0.1.0 基线）** | 官方 `minicli simulator dom` 真实 tap/fill 驱动：三套主题、模板 List、Modal、Tabs、TextField、ChoicePicker、CheckBox、提交 action→mock Agent 回写、重置通过；真实模拟器截图见 §5；0.1.1 新增 UI/协议尚未重跑该模拟器 E2E |
| App-Vue 生产构建 | ✅ 通过 | `uni build -p app`，DONE；HBuilderX / 真机运行时待验证 |
| VitePress 双语文档站构建 | ✅ 通过 | `DOCS_BASE=/uni-app-a2ui/ npm run docs:build`，构建完成 |
| 微信/支付宝产物结构检查 | ✅ 通过 | `a2ui-node` 自引用、18 组件依赖、命名插槽、CSS Token、icon `-webkit-mask-image` 回归断言 |
| npm 打包与干净项目安装构建 | ✅ 通过 | `npm pack` 54 文件（含 16 张截图）；tarball 在干净项目安装后微信/支付宝构建成功 |
| 真机 iOS/Android 与物理触摸验收 | ⏳ 未执行 | 模拟器自动化已验证运行时渲染与事件逻辑；真机/人工触摸按 §8 清单继续 |

**当前对外结论**：0.1.0 已完成 H5、微信小程序与支付宝小程序三端的生产构建，并在微信开发者工具模拟器与支付宝小程序模拟器中完成真实运行时验收（核心场景 + 主题 Token + 表单闭环）。仓库新增 i18n、异步 Agent 函数、官方 schema 对齐与 Catalog-aware 校验、App-Vue 生产构建、类型检查、VitePress 文档站、CI/发布工作流与主题编辑器；新 Demo 展示全部 18 个组件（含本地 Video/AudioPlayer/Divider）并接入真实大模型 A2UI 实时生成（H5 实时调用 9 组件证据见 `evidence/llm-results.json`）。已通过 32/32 测试、H5 E2E、真实 LLM 生成、四端构建与干净的 tarball 安装构建；支付宝模拟器复验、真机测试与完整官方 Schema / 自定义 Catalog codegen 仍是后续工作。

## 2. 环境与自动化测试

| 项 | 值 |
| --- | --- |
| 日期 | 2026-12-23（Asia/Shanghai） |
| 操作系统 | macOS（Apple Silicon） |
| Node / npm / pnpm | Node v24.11.0 / npm 11.6.1 / pnpm 11.7.0 |
| uni-app 编译器 | 5.39（vue3），`@dcloudio/*` `3.0.0-5030920261208003` |
| Vue / Vite / TS | `^3.4.21` / `5.2.8` / `^4.9.4` |
| H5 验证浏览器 | Google Chrome（headless，390×844，DPR 2，移动端触摸模拟） |
| 微信开发者工具 | 2.01.2510290，模拟器设备 `iPhone 12/13 (Pro)` 390×844，SDK `3.15.1` |
| 支付宝小程序开发者工具 | 3.11.0，模拟器页面 307×653，官方 `minicli` |
| npm 缓存 | `npm_config_cache=/tmp/a2ui-npm-cache` |

### 2.1 单元/集成测试

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs
```

```text
✔ mp-weixin builds a complete recursive component graph
✔ mp-alipay builds a complete recursive component graph
✔ theme tokens flatten to CSS custom properties and deep-merge overrides
✔ JSON Pointer resolves, upserts, and deletes with prototype-pollution protection
✔ formatString handles paths, nested function calls and escaped interpolation
✔ data bindings, relative scopes and @index work in a template list
✔ inputs write the local data model and checks aggregate validation errors
✔ surface lifecycle handles progressive creation, updates, errors and deletion
✔ validation functions return structured results
✔ boolean combinators coerce A2UI validation results and literals
✔ number, currency, date and plural formatting are deterministic
✔ every preset theme exposes valid CSS custom properties
✔ markdown blocks keep container styles out of inline text segments
ℹ tests 32
ℹ pass 32
ℹ fail 0
```

测试文件：[`tests/core.test.mjs`](../tests/core.test.mjs)、[`tests/functions.test.mjs`](../tests/functions.test.mjs)、[`tests/artifacts.test.mjs`](../tests/artifacts.test.mjs)、[`tests/i18n.test.mjs`](../tests/i18n.test.mjs)、[`tests/protocol.test.mjs`](../tests/protocol.test.mjs)、[`tests/official-schema.test.mjs`](../tests/official-schema.test.mjs)、[`tests/demo-llm.test.mjs`](../tests/demo-llm.test.mjs)。官方 schema 与夹具来源见 [`schemas/upstream/SOURCE.lock.json`](../schemas/upstream/SOURCE.lock.json)。其中官方 `conformance/test_v10_basic_validation_schema.json` 校验 Demo 的 117 个组件全部通过 Basic Catalog 验证 schema；严格运行时校验对照官方 catalog-aware 夹具 `button_checks.json`（8 项）与 `tabs_checks.json`（2 项）全部匹配；Demo LLM 测试覆盖 18 组件覆盖、模型输出归一化、真实 LLM 配置覆盖与 `/status` 回写。

## 3. H5 验证

### 3.1 构建与脚本

```bash
cd examples/demo-app
npm_config_cache=/tmp/a2ui-npm-cache npm run build:h5
cd dist/build/h5 && python3 -m http.server 8765 --bind 127.0.0.1
# 项目根目录：
SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs
```

脚本：[`scripts/verify-h5.mjs`](../scripts/verify-h5.mjs)。0.1.1 重新执行退出码 0，日志：[`evidence/h5-verify.log`](evidence/h5-verify.log)，结果摘要：

```json
{
  "ok": true,
  "layout": { "innerWidth": 390, "scrollWidth": 390 },
  "results": {
    "jadeBackground": "rgb(241, 247, 244)",
    "midnightBackground": "rgb(10, 17, 32)",
    "midnightCard": "rgb(18, 28, 48)",
    "quickStatus": "已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。",
    "wishlistNotify": "已将这份清单加入心愿单 · 当前主题：云境蓝",
    "nickname": "星野",
    "brandChip": "true",
    "submitDisabledBefore": "true",
    "submitDisabledAfter": "false",
    "bookingStatus": "预约已提交 · 已为 林知夏 保留 2026-12-28 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。",
    "afterReset": { "values": ["", ""], "resetMessage": true, "submitDisabled": "true" }
  },
  "consoleIssues": [],
  "failedRequests": []
}
```

### 3.2 H5 截图

| 默认主题首屏 | 曜石黑主题 |
| --- | --- |
| ![H5 aurora](assets/h5-aurora-home.png) | ![H5 midnight](assets/h5-midnight-home.png) |

| 画廊排版 | 画廊输入/按钮 | 预订弹层 | 提交成功 |
| --- | --- | --- | --- |
| ![H5 排版](assets/h5-gallery-typography.png) | ![H5 输入](assets/h5-gallery-inputs.png) | ![H5 弹层](assets/h5-booking-modal.png) | ![H5 提交](assets/h5-form-submitted.png) |

| 媒体与分隔（Video / AudioPlayer / Divider） | 全部 18 个组件清单 |
| --- | --- |
| ![H5 媒体与分隔](assets/h5-gallery-media.png) | ![H5 全部组件](assets/h5-catalog-matrix.png) |

| 真实大模型 A2UI 生成面板 | 真实模型生成的 A2UI 界面 |
| --- | --- |
| ![H5 真实大模型面板](assets/h5-ai-panel.png) | ![H5 真实模型生成结果](assets/h5-ai-generated.png) |

> 真实大模型截图来自本轮 H5 实时调用：公共 OpenAI 兼容端点 `https://text.pollinations.ai/openai`，模型 `openai-fast`（实际模型 `accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b`），生成 9 个组件 / 1 条 `createSurface` 消息并直接渲染；证据见 [`evidence/llm-results.json`](evidence/llm-results.json)，脚本为 [`scripts/verify-h5-ai.mjs`](../scripts/verify-h5-ai.mjs)。

## 4. 微信小程序模拟器运行验收（已通过）

### 4.1 启动与自动化方式

- 微信开发者工具 2.01.2510290 打开 `examples/demo-app/dist/build/mp-weixin`：
  - `printf 'y\n' | cli open --project ... --port 9420` 确认服务端口并启动 IDE，日志出现 `IDE server started successfully, listening on http://127.0.0.1:9420` 与 `✔ open`；
  - `cli auto --project <dist> --auto-port 9421 --trust-project` 开启自动化端口 9421（约 6–9 秒监听，偶需重试）；
  - `miniprogram-automator@0.13.0` 连接 `ws://127.0.0.1:9421`，页面未自动路由时 `reLaunch('/pages/index/index')`。
- 本机该版本 DevTools 的 `page.$` / `page.$$` / `page.data` 对 uni-app 页面会超时，因此脚本通过 `mp.evaluate` 在**真实小程序 AppService 运行时**中：
  1. 遍历 `getCurrentPages()[0].$vm` 的真实组件树；
  2. 调用编译产物中的真实事件处理器（主题、Tabs、按钮、输入、Checkbox 等）并传入小程序事件形状 payload；
  3. 读取真实组件 `$scope.data` 校验数据写回；
  4. `mp.screenshot` 采集模拟器画面。
- 这是真实运行时事件驱动 + 模拟器截图，不是物理触摸自动化，也不替代真机测试。
- 脚本：[`scripts/verify-wechat.mjs`](../scripts/verify-wechat.mjs)；结果：[`evidence/wechat-results.json`](evidence/wechat-results.json)；0.1.1 重新执行退出码 0（已适配新增圆角预设造成的页面 style 数据键变化与 ChoicePicker options 数据键变化；截图见 `../assets/wechat-*.png`）。

### 4.2 实测结果

| 验收点 | 实测结果 |
| --- | --- |
| 页面加载 | `pageStack = ["pages/index/index"]`；首屏完整渲染，无白屏 |
| 真实组件树 | 248 个节点：`a2ui-surface`×1、`A2uiNode`×123、`a2ui-column`×20、`a2ui-card`×12、`a2ui-row`×11、`a2ui-text`×44、`a2ui-tabs`×1、`a2ui-icon`×11、`a2ui-list`×1、`a2ui-modal`×1、`a2ui-button`×8、`a2ui-date-time-input`×2、`a2ui-choice-picker`×4、`a2ui-image`×1、`a2ui-text-field`×3、`a2ui-slider`×2、`a2ui-check-box`×2 |
| 递归与模板 List | `a2ui-node` 自引用链正常；Text 数据含「松间温泉」「云上书房」「港湾晚宴」；截图三条行程/Card/Icon/Button 完整 |
| Theme Token | `jade` → `--a2ui-color-primary:#0f766e`、主题名文本「松石青」；`midnight` → `#8aa7ff`；`aurora` 恢复。三套模拟器截图正常 |
| Tabs | 「组件画廊」→「表单校验」真实处理器生效；对应面板与截图正常 |
| Modal | `modal.open=true`；弹层渲染；选项改为「深度体验」并确认 → `已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。` |
| 按钮动作 | 「收藏这份清单」→ action → mock Agent 回写 `已将这份清单加入心愿单 · 当前主题：云境蓝` |
| TextField | 「你的昵称」→ `星野`；表单姓名/邮箱 → `林知夏` / `lin@a2ui.dev` |
| ChoicePicker | 「感兴趣的方向」选中「品牌视觉」：`aria-pressed` 由 false → true |
| DateTimeInput | 日期 change 事件 `2026-12-30` 后组件数据更新为 `2026-12-30` |
| Slider | 预算 change 事件 `3000` 后组件数据由 `2400` → `3000` |
| CheckBox + 校验 | 提交前 `aria-disabled=true`；填写信息并勾选同意后变 `false` |
| 提交闭环 | `预约已提交 · 已为 林知夏 保留 2026-12-30 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。` |
| 重置表单 | 姓名/邮箱为空、提交按钮恢复 `aria-disabled=true`、状态「表单已重置」 |

### 4.3 微信模拟器截图

| 默认主题 | 松石青主题 | 曜石黑主题 |
| --- | --- | --- |
| ![微信 aurora](assets/wechat-aurora-home.png) | ![微信 jade](assets/wechat-jade-home.png) | ![微信 midnight](assets/wechat-midnight-home.png) |

| 场景体验（List/Card/Icon） | 组件画廊 | Modal 弹层 |
| --- | --- | --- |
| ![微信 场景](assets/wechat-scene.png) | ![微信 画廊](assets/wechat-gallery.png) | ![微信 弹层](assets/wechat-modal.png) |

| 表单已填写 | 提交成功回写 |
| --- | --- |
| ![微信 表单填写](assets/wechat-form-filled.png) | ![微信 提交回写](assets/wechat-form-submitted.png) |

### 4.4 微信端发现并修复的问题

- **Icon 显示蓝色实心方块**：`a2ui-icon` 原用 style 对象的 `WebkitMaskImage` / `maskImage`；uni-app 编译到微信后序列化为无效的 `webkit-mask-image`（缺前导 `-`），mask 不生效只剩背景色。
- **修复**：`iconStyle` 改为显式 CSS 字符串输出 `-webkit-mask-image` / `mask-image` 及 repeat/position/size；微信编译产物保留 `-webkit-mask-image`。
- **验证**：重启模拟器后首屏/列表/图标画廊/表单图标全部正确显示；`tests/artifacts.test.mjs` 增加双端产物前缀回归断言。

## 5. 支付宝小程序模拟器运行验收（已通过）

### 5.1 启动过程与注意点

- 支付宝小程序开发者工具 3.11.0 启动 → `minicli ping` 返回 `ok`。
- `minicli -p <dist> project open --recreate --verbose` 执行后，项目窗口经历：
  - 约 15s：`opened: yes / state: Created`
  - 约 30–45s：`state: OpeningProject`
  - 约 60s：`state: Project`
  - 随后 `simulator start`，`devServerState` 从 `INIT → COMPILING → DONE` 约 50s，`simulator restart` 后 `snapshot` 出现 `appWorker: true`、`regions: ["page","toolbar"]`、`navigation: /pages/index/index`。
- **必须耐心等待**：早期在 24 秒时看到 `state: Guide` 就判断失败并杀掉 IDE，实际是启动/登录初始化尚未完成；IDE WebView 随后自动刷新登录态（`checkLogin` 返回账号信息）并进入 `Project`。不要提前终止进程。
- 本机早期 `auth status` 曾返回 `logged: no`，但 IDE 的 WebView 会话自动恢复了登录（日志 `checkLogin` 成功）；若长期登录失效，仍建议在 IDE 中人工扫码登录一次。
- 构建产物 AppID：`touristappid` 是微信测试 AppID。本轮在 `examples/demo-app/src/manifest.json` 的 `mp-alipay.appid` 配置了合法格式的本地占位 `2021000000000000`，重建后 `mini.project.json` 使用该值。**真实发布/真机预览前请替换为有权限的支付宝小程序 AppID**。占位 AppID 仅用于本地模拟器验收。
- `minicli` 路径：`/Applications/小程序开发者工具.app/Contents/Resources/app/global-kits/minicli`；自动化通过 `simulator dom tree/tap/fill/scroll/screenshot` 的官方命令执行，交互会派发真实输入事件。

### 5.2 脚本与结果

脚本：[`scripts/verify-alipay.mjs`](../scripts/verify-alipay.mjs)。它调用 `minicli simulator restart` 重置页面，再通过官方 DOM 自动化完成真实点击/填充/滚动/截图并断言结果。最新执行退出码 0，结果 JSON：[`evidence/alipay-results.json`](evidence/alipay-results.json)。

| 验收点 | 实测结果（来自 ali-results.json + 截图） |
| --- | --- |
| 页面加载 | `snapshot` `appWorker=true`，页面 `/pages/index/index`，真实 AXML 渲染（669 个带 uid 的 DOM 节点） |
| Theme Token | 点击「松石青」→ 页面 `--a2ui-color-primary: #0f766e`，激活态正确；「曜石黑」→ `#8aa7ff`；「云境蓝」→ `#2563eb`；三套主题模拟器截图正常 |
| 场景与 List | 页面文本包含「松间温泉」「云上书房」「港湾晚宴」；截图显示指标 Card、行程 Card/Icon、按钮 |
| Modal | 点击「预订体验名额」→ `a2ui-modal-sheet` 出现，内容含「预订体验名额」「标准体验/深度体验」「确认预订」；选择「深度体验」后点击「确认预订」→ `已为你保留 2026-12-29 15:00 的深度体验名额，稍后将收到确认信息。` |
| Tabs | 点击「组件画廊」→ `a2ui-tab.is-active` 为「组件画廊」，面板显示「输入与选择」；点击「表单校验」→ active 为该 tab |
| TextField | 画廊「你的昵称」通过 `fill` 填入 `星野`（截图可见）；表单「姓名」「邮箱」分别填入 `林知夏` / `lin@a2ui.dev` |
| ChoicePicker | 画廊「感兴趣的方向」点击「品牌视觉」后 `aria-pressed=true`（其余为 false），截图可见选中态 |
| CheckBox | 表单同意项点击前 `aria-checked=false`，点击后 `true`（轮询确认） |
| 校验与提交 | 初始提交按钮 `aria-disabled=true`；填姓名/邮箱并勾选同意后 `aria-disabled=false`；点击提交 → 状态文本：`预约已提交 · 已为 林知夏 保留 2026-12-28 14:30 的标准体验名额，确认邮件将发送至 lin@a2ui.dev。`（截图可见完整文本） |
| 重置表单 | 点击「重置表单」→ 状态文本「表单已重置，请重新填写。」，提交按钮恢复 `aria-disabled=true` |
| 图标/媒体 | 截图中命名图标通过 mask 正常显示；上传封面 PNG 正常加载；卡片/输入/Tabs/弹层无横向溢出或双框 |

未在支付宝自动化中驱动的交互：`DateTimeInput` 原生日期/时间 picker 的确认（仅验证了初始显示 `2026-12-29` / `15:00` 与布局）、`Slider` 拖动（仅验证渲染；`minicli fill` 对 slider 的结果不可靠，未作为通过项）。这两项已在 H5 与微信运行时验证；支付宝真机/人工触摸仍建议按 §8 走查。

### 5.3 支付宝模拟器截图

| 默认主题 | 松石青主题 | 曜石黑主题 |
| --- | --- | --- |
| ![支付宝 aurora](assets/alipay-aurora-home.png) | ![支付宝 jade](assets/alipay-jade-home.png) | ![支付宝 midnight](assets/alipay-midnight-home.png) |

| 场景体验 | Modal 弹层 | Modal 确认回写 |
| --- | --- | --- |
| ![支付宝 场景](assets/alipay-scene.png) | ![支付宝 弹层](assets/alipay-modal.png) | ![支付宝 确认](assets/alipay-modal-confirmed.png) |

| 组件画廊 | 画廊输入/选择 | 表单已填写 | 提交成功回写 |
| --- | --- | --- | --- |
| ![支付宝 画廊](assets/alipay-gallery.png) | ![支付宝 画廊填写](assets/alipay-gallery-filled.png) | ![支付宝 表单填写](assets/alipay-form-filled.png) | ![支付宝 提交成功](assets/alipay-form-submitted.png) |

### 5.4 支付宝端注意点

- 支付宝开发者工具的 `project open` + 编译总耗时可达 2 分钟，验收脚本/人工均需等待；`project open` 命令本身常在窗口真正打开前超时退出，但窗口会继续启动，随后用 `project status` 轮询到 `state: Project` 即可。
- 不要使用微信的 `touristappid` 作为支付宝 AppID；使用本地占位 `2021000000000000` 或真实支付宝 AppID。
- `minicli simulator dom` 是官方真实输入事件驱动；但原生 `picker`/`slider` 的自动化能力有限，相关控件建议真机人工走查。
- `minicli auth status` 可能显示 `logged: no` 而 IDE 已有可刷新的 WebView 会话；以 `project status = Project` 和模拟器是否运行作为实际判断。

## 6. 双端构建产物结构检查

命令：

```bash
cd examples/demo-app
npm_config_cache=/tmp/a2ui-npm-cache npm run build:mp-weixin
npm_config_cache=/tmp/a2ui-npm-cache npm run build:mp-alipay
cd ../.. && node --test tests/artifacts.test.mjs
```

两端均通过：

- 页面 `usingComponents["a2ui-surface"]` 指向的 `.json/.js/.wxml|.axml/.wxss|.acss` 全部存在。
- 组件树 JSON 可递归解析，无缺失组件文件。
- `a2ui-node` 的 `usingComponents` 包含全部 18 个子组件与自引用：
  - 微信：`"a2ui-node": "./a2ui-node"`（`node-modules/@keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node.json`）
  - 支付宝：`"a2ui-node": "./a2ui-node"`（`node-modules/npm-scope-keliyxyz/uni-app-a2ui/components/a2ui-node/a2ui-node.json`）
- WXML/AXML 中存在 `<a2ui-node>` 递归标签；`a2ui-modal` 的 `trigger`/`content` 在两端均生成 `<view slot="trigger">` / `<view slot="content">`。
- Card 产物包含 `a2ui-card-highlight` 真实元素样式（不依赖 `::before`）；组件样式包含 `--a2ui-color-*` Token。
- `a2ui-icon` 编译产物保留 `-webkit-mask-image:url(`，无会丢前缀的 `WebkitMaskImage` 对象键。
- 18 个组件产物均存在（Text、Image、Icon、Video、AudioPlayer、Row、Column、List、Card、Tabs、Modal、Divider、Button、TextField、CheckBox、ChoicePicker、Slider、DateTimeInput）。

## 7. npm 打包与干净项目构建

### 7.1 打包内容

```bash
npm pack --dry-run --json
```

- 包名：`@keliyxyz/uni-app-a2ui@0.1.3`
- 文件数：54（包含中文/英文 README 与 CHANGELOG、README 中使用的 16 张截图、`lib/i18n.js`）
- tar 大小：2,409,773 bytes（约 2.41 MB）；解包大小：2,648,767 bytes（约 2.65 MB）
- 包含：`README.md`、`README.en.md`、`LICENSE`、`NOTICE`、`CHANGELOG.md`、`CHANGELOG.en.md`、`assets/screenshots/`（16 张截图，含媒体/全组件/真实大模型截图）、`lib/index.js`、`lib/index.d.ts`、`lib/i18n.js`、`theme/tokens.css`、全部 `components/a2ui-*`（含 `a2ui-surface`、`a2ui-renderer`）
- 不包含：`examples/`、`tests/`、`scripts/`、`node_modules/`
- 根包 `devDependencies`（`puppeteer-core`、`miniprogram-automator`）仅用于 H5/微信验证脚本，不会进入 tarball。

### 7.2 干净项目安装与构建

步骤（临时目录，仅用于验证）：

1. `npm pack --pack-destination /tmp/a2ui-pack-011` 生成 `licat-uni-app-a2ui-0.1.1.tgz`。
2. 复制 Demo 源码（不含 `node_modules`/`dist`）到 `/tmp/a2ui-consumer-011`，依赖改为 `file:/tmp/a2ui-pack-011/licat-uni-app-a2ui-0.1.1.tgz`。
3. `npm install`：650 个包安装成功；`node_modules/@keliyxyz/uni-app-a2ui` 为真实目录（非 symlink）。
4. `npm run build:mp-weixin`：`DONE Build complete.`；产物 `a2ui-node.json` 含 `"a2ui-node": "./a2ui-node"`。
5. `npm run build:mp-alipay`：`DONE Build complete.`；产物 `a2ui-node.json` 含 `"a2ui-node": "./a2ui-node"`。

结论：tarball 自包含所需源码/类型/主题文件，消费者无需额外内部路径配置即可通过 easycom 构建双端产物。

## 8. 真机 / 人工触摸补充清单（后续建议）

模拟器自动化已覆盖核心渲染与交互；仍建议在真机/人工触摸环境按以下清单复核：

1. 微信与支付宝真机（iOS/Android）：安全区、键盘弹起、滚动惯性、触摸反馈、Modal 遮罩/关闭按钮点击。
2. 原生控件人工操作：DateTimeInput 原生 picker 选择与回填、Slider 拖动、ChoicePicker filterable 搜索输入法组合、CheckBox 点击热区。
3. 长列表与性能：`/destinations` 扩到 50+ 项时的滚动帧率、首屏包体积、内存占用。
4. 媒体：Demo 已使用本地静态 MP4 / MP3 展示 `Video`/`AudioPlayer` 与 `Divider`；生产接入真实 HTTPS 媒体时仍需完成各平台域名白名单与权限配置。
5. 主题：真实宿主自定义 Token（品牌色/字体/圆角）在两端与系统深浅色切换下的对比度和可读性。
6. 页面返回/重进、`onUnload` 时 `session.dispose()` 与音频上下文释放。

## 9. 已知风险与后续重点

1. **0.1.x 仍为预览实现**：异步 `callAgentFunction` / `agentFunctionResponse`（pending、超时、取消）已提供基础实现；已引入官方 A2UI v1.0 schema、Basic Catalog 验证 schema 与 selected 官方夹具；入站/出站基础 envelope、Demo 117 个组件通过官方验证 schema、严格运行时校验通过 Button/Tabs catalog-aware 夹具。完整官方 JSON Schema 严格模式（其余 Catalog 约束与全部 conformance 用例）、自定义 Catalog 注册与 codegen 尚未完成；见 [`10-implementation-status.md`](10-implementation-status.md)。
2. **真机未测**：模拟器已通过两端核心 E2E，但真机 WebView/基础库版本差异仍需验证，特别是 CSS 变量继承、mask 图标与安全区。
3. **媒体组件**：Demo 使用本地静态媒体展示 Video / AudioPlayer / Divider；远程媒体与真实播放需在宿主配置合法域名/权限后补测。
4. **包体积/性能**：本轮未记录小程序包体积与首屏耗时。
5. **`uni_modules` 分发**：尚未生成 HBuilderX/插件市场包，待确认作者 ID/插件 ID。
6. **AppID**：Demo 的支付宝 AppID 是本地占位 `2021000000000000`；发布前必须替换真实 AppID。
7. **验证脚本的演示耦合**：`verify-wechat.mjs` 通过真实事件处理器调用，依赖 Demo 编译后事件处理器结构；`verify-alipay.mjs` 依赖 Demo 标签文本与 minicli DOM 输出；改动 Demo 后需同步调整脚本。
8. **npm 页面与占位版本**：npm 上存在 `0.0.0-stage` 占位版本，需在 npm 网站删除或使用 6 位 OTP 执行 unpublish；0.1.1 的元数据与 README 展示修复需要发布后生效。
9. **CI 与 Pages 尚未在 GitHub 实跑**：工作流已提交到仓库，但需要在 GitHub 仓库中启用 Actions / Pages，并在 npmjs.com 配置 Trusted Publisher（repository `liCat/uni-app-a2ui`，workflow `release.yml`）后才会实际执行。

## 10. 复现命令速查

```bash
cd /Users/keli/Documents/a2ui/union-app-a2ui
node --test tests/*.test.mjs
npm ci                                  # 根依赖（含验证脚本与 VitePress）
npm run type-check
npm run docs:build

cd examples/demo-app
export npm_config_cache=/tmp/a2ui-npm-cache
npm run build:h5
npm run build:mp-weixin
npm run build:mp-alipay
npm run build:app

# H5
cd dist/build/h5 && python3 -m http.server 8765 --bind 127.0.0.1 &
cd /Users/keli/Documents/a2ui/union-app-a2ui
SHOT_DIR=/tmp/a2ui-shots/h5 node scripts/verify-h5.mjs

# 微信（先打开已登录开发者工具并启用自动化端口 9421，详见 §4.1）
WECHAT_AUTO_PORT=9421 SHOT_DIR=/tmp/a2ui-shots/wechat node scripts/verify-wechat.mjs

# 支付宝（先等待 IDE 打开项目并启动模拟器，详见 §5.1）
SHOT_DIR=/tmp/a2ui-shots/alipay node scripts/verify-alipay.mjs

# 打包
npm pack --dry-run --json
```
