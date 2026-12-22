# Changelog

简体中文 | [English](CHANGELOG.en.md)

## 0.1.0

### Added

- `@licat/uni-app-a2ui` 初始实现：A2UI v1.0 会话内核（`createA2uiSession`），支持 `createSurface`、`updateComponents`、`updateDataModel`、`deleteSurface`、`callRendererFunction` 与出站 `action`。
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
