# Changelog

简体中文 | [English](CHANGELOG.en.md)

## 0.1.3

### Added

- Demo 静态消息展示全部 18 个 Basic Catalog 组件：新增 `Video`（本地 MP4 + 海报）、`AudioPlayer`（本地 MP3）、`Divider` 媒体与分隔卡片，以及「全部 18 个 Basic Catalog 组件」清单卡；本地媒体文件位于 `examples/demo-app/src/static/a2ui-*`。
- 新增真实大模型 A2UI 实时生成面板与 `examples/demo-app/src/demo/llm-agent.js`：调用 OpenAI 兼容 `/chat/completions`，解析并归一化模型输出为 `createSurface` 消息渲染到 `ai` surface；默认公共端点 `https://text.pollinations.ai/openai` / `openai-fast`，支持 `window.__A2UI_LLM_CONFIG__` 覆盖端点/模型/Key。
- 新增 `tests/demo-llm.test.mjs`、`scripts/verify-h5-ai.mjs`、LLM 实时截图与 `docs/evidence/llm-results.json`；README、docs 10/11/13 中英文与 VitePress 文档站更新（含媒体/全组件/真实大模型截图）。

### Changed

- `a2ui-video` 原生 `<video>` 增加 `preload="none"`，避免首屏或隐藏面板自动请求视频内容。
- 支付宝产物结构测试路径适配新包作用域 `npm-scope-keliyxyz`。

### Verification

- `node --test tests/*.test.mjs`：32/32 通过。
- H5 生产构建 + 无头 Chrome E2E 通过（`docs/assets/h5-*.png` 重新截图）。
- 真实大模型 H5 实时调用通过：`openai-fast`（实际模型 `accounts/fireworks/models/nemotron-lightning-3p5-30b-a3b`）生成 9 个组件 / 1 条 `createSurface` 消息；证据 `docs/evidence/llm-results.json`。
- `npm run type-check`、四端生产构建、VitePress 文档构建通过。

## 0.1.2

- 已以 `@keliyxyz/uni-app-a2ui@0.1.2` 发布至 npm 公共注册表（`latest`）；修正 README 中的版本号、发布状态与安装说明，Demo/文档状态同步更新；功能与 `0.1.1` 一致。

## 0.1.1

- npm 包作用域调整为 `@keliyxyz/uni-app-a2ui`（新 npm 账号 `keliyxyz`）。

### Added

- 组件内置文案 i18n：`createMessages` / `MESSAGES` / `normalizeLocale`，支持 `zh-CN`（默认）与 `en-US`；`a2ui-surface` 通过 `session.locale` 注入文案，组件内置提示、占位符、无障碍标签与兜底提示不再硬编码中文。
- 异步 Agent 函数：`action.functionCall` 未命中本地函数时自动派发 `callAgentFunction`，`dispatchAction` 返回 Promise；支持 `agentFunctionResponse` 成功/错误恢复、`getPendingAgentCalls()`、`agentTimeout`（默认 15s）、超时与 `deleteSurface`/`dispose` 取消、迟到响应诊断及 `onAgentFunctionResponse` 回调。
- 严格 envelope 基础校验：拒绝不支持的 `version`、多消息类型与未知消息类型，自动填补协议能力边界。
- 工程化与分发：GitHub Actions CI（类型检查、四端构建、测试、H5 交互 smoke、打包与文档构建）、npm Trusted Publishing + provenance 发布工作流、GitHub Pages 文档部署工作流；`publishConfig.registry` 指向官方 npm registry，repository 使用 HTTPS 地址。
- 文档与社区：`docs/` 纳入仓库并建立 VitePress 双语文档站；新增 `CONTRIBUTING.md`、`SECURITY.md`、`CODE_OF_CONDUCT.md`、Issue/PR 模板。
- Demo 主题面板新增「紧凑 / 标准 / 圆润」圆角预设及一键复制当前主题 CSS 变量。
- 新增 `lib/i18n.js` 类型声明；新增 `tests/i18n.test.mjs` 与 `tests/protocol.test.mjs`。

### Changed

- 文档与示例中的仓库文档链接改为仓库内 `docs/`；README 截图改为 GitHub raw 绝对地址，确保 npm 页面可加载。
- `tsconfig.json` 允许 Demo 中的 JS 页面参与类型检查 `vue-tsc --noEmit`；App-Vue 构建依赖与脚本补齐。

### Verification

- 引入官方 A2UI v1.0 JSON Schema（`schemas/upstream/`，固定上游 commit `f89363b1`）、Basic Catalog、官方 Basic Catalog 验证 schema 与 schema 级官方测试夹具；新增 `tests/official-schema.test.mjs`，验证入站 `agentFunctionResponse`、出站 `action` / `callAgentFunction` / `rendererFunctionResponse` / `error` envelope 符合官方 schema，以及 Demo 消息（117 个组件）通过官方 Basic Catalog 验证 schema。
- 严格模式新增 Basic Catalog 组件属性白名单、`@checks` 结构与 Tabs 非空校验；接入官方 catalog-aware 夹具（Button checks / Tabs checks），严格运行时校验结果全部匹配。
- Demo 静态消息覆盖全部 18 个组件：新增 `Video` / `AudioPlayer` / `Divider` 卡片与本地 MP4、MP3、海报媒体资源；新增「全部 18 个 Basic Catalog 组件」清单卡。
- 新增真实大模型 A2UI 生成：Demo 面板调用 OpenAI 兼容 `/chat/completions`（默认公共 `https://text.pollinations.ai/openai` / `openai-fast`，可用 `window.__A2UI_LLM_CONFIG__` 覆盖），归一化模型输出并渲染到 `ai` surface；新增 `verify-h5-ai.mjs`、LLM 单元测试与实时截图。
- `node --test tests/*.test.mjs`：32/32 通过。
- `npm run type-check`：通过。
- `npm run build:app`（App-Vue）：`DONE Build complete.`；HBuilderX / 真机运行待验证。
- `npm run docs:build`：VitePress 文档站构建通过。

### Known limitations

- 完整官方 JSON Schema 严格模式、自定义 Catalog 注册与 codegen、官方一致性用例全套仍未完成。
- npm 上遗留的 `0.0.0-stage` 占位版本需在 npm 网站删除或使用 6 位 OTP 执行 unpublish。
- 0.1.1 已重新执行 H5 与微信开发者工具模拟器 E2E 并通过（`verify-wechat.mjs` 适配新增圆角预设/ChoicePicker 编译数据键）；支付宝模拟器复验、真机与物理触摸仍待补。

## 0.1.0

### Added

- `@keliyxyz/uni-app-a2ui` 初始实现：A2UI v1.0 会话内核（`createA2uiSession`），支持 `createSurface`、`updateComponents`、`updateDataModel`、`deleteSurface`、`callRendererFunction` 与出站 `action`。
- 18 个 A2UI Basic Catalog 组件：Text、Image、Icon、Video、AudioPlayer、Row、Column、List、Card、Tabs、Modal、Divider、Button、TextField、CheckBox、ChoicePicker、Slider、DateTimeInput。
- 静态分发 + 自引用 `a2ui-node` 渲染树；编译产物自动注册递归组件，可在微信/支付宝小程序构建中解析。
- RFC 6901 JSON Pointer、模板 List 作用域、`@index`、`formatString` 解释器（无 `eval`/`new Function`）。
- 14 个 Basic Catalog 目录函数 + `@index`、`@checks` 聚合校验、Button 禁用/解锁。
- 主题 Token 系统：`createTheme`、`themeToCssVars`、`withTheme`，内置「云境蓝 / 松石青 / 曜石黑」三套预设；`theme/tokens.css`。
- 59 个 A2UI 命名图标（Lucide 线性路径，ISC 许可见 `NOTICE`）与 `svgPath` 动态图标。
- uni-app Vue 3 + Vite 演示应用（`examples/demo-app`），包含三套主题实时切换、场景体验、组件画廊与带校验的预约表单 + 离线模拟 Agent。
- 单元测试与小/小程序编译产物结构测试（`tests/`）。
- H5、微信开发者工具与支付宝模拟器验证脚本（`scripts/verify-h5.mjs`、`scripts/verify-wechat.mjs`、`scripts/verify-alipay.mjs`）。

### Changed

- 项目代码许可证由 `GPL-3.0-only` 改为 `MIT`（2026-12-23 权利人决定；`LICENSE` 已替换，第三方 `NOTICE` 归属保留）。

### Fixed

- 微信模拟器 Icon 显示为实心方块：`WebkitMaskImage` 被 uni-app 编译为无效的 `webkit-mask-image`；改为显式 CSS 字符串输出 `-webkit-mask-image` / `mask-image` 并补充产物回归断言。
- Button label 计算属性未取 `.value` 导致 H5 文案为空。
- Markdown 引用/代码块容器样式泄漏到内联片段导致双边框/裁切；统一为块样式与文本样式分离。
- 主题字号/字重缺少组件使用的 `--a2ui-font-size-*` / `--a2ui-font-weight-*` 别名；已补齐并断言覆盖生效。
- H5 原生 `uni-input` 内层白底造成双框；为字段/搜索输入补充透明背景规则。
- `formatDate` 补充 `EEE` 别名并修正替换顺序。

### Verification

- `node --test tests/*.test.mjs`：13/13 通过。
- H5 生产构建与无头 Chrome 交互验收：主题切换、Tabs、Modal、表单校验、提交 action → Agent 回写、重置表单通过。
- 微信小程序生产构建 + 微信开发者工具模拟器真实运行时验收通过：三套主题/Tabs/Modal/List/TextField/ChoicePicker/DateTimeInput/Slider/CheckBox/提交回写/重置（真实事件处理器驱动 + 模拟器截图）。
- 支付宝小程序生产构建通过；递归节点自引用、18 组件依赖图、icon mask 前缀静态检查通过。
- 支付宝小程序模拟器真实运行时验收通过（官方 `minicli simulator dom` 真实 tap/fill + 截图）：三套主题/List/Modal/Tabs/TextField/ChoicePicker/CheckBox/提交回写/重置；首次打开项目与编译较慢（约 2 分钟），需等待 `Project` 状态。

### Known limitations

- 异步 Agent 函数 pending 恢复与完整 JSON Schema 严格模式/自定义 Catalog codegen 留待后续版本。
- 远程媒体需要宿主配置合法域名与权限；Demo 未放置远程媒体源。
- iOS/Android 真机与人工物理触摸仍未执行；支付宝原生日期/时间 picker 与 Slider 拖动的自动化覆盖有限；`uni_modules` 分发包尚未生成。
- 支付宝 Demo 使用占位 AppID `2021000000000000` 仅用于本地模拟器验收，发布/真机预览前必须替换为有权限的 AppID。
