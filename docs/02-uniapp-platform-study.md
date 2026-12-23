# uni-app 平台调研笔记：能力边界与工程约束

> 调研日期：2026-12-22  
> 主要依据：uni-app 官网“组件”“Vue 3 组件/API/组合式 API”“条件编译”“nvue 样式”“性能优化”“uni_modules”“制作和发布插件”“自动化测试”等页面。  
> 范围说明：本文的 `uni-app` 指 JS 引擎版（Vue 2/3 路线），**不是** `uni-app x`（UTS/UVUE 路线）。本项目建议只支持 Vue 3。

## 1. 平台本质：一套 Vue SFC，多个编译目标与运行时

**事实**

- uni-app 以 Vue 单文件组件（`.vue`）为开发形态，编译到 H5、App、小程序等多个平台；组件和 API 更接近小程序模型而非浏览器 DOM。
- 官方基础组件分为视图容器、基础内容、表单、路由导航、媒体、地图、画布、`web-view` 等；业务应优先使用 `view`、`text`、`image`、`button`、`input`、`textarea`、`scroll-view`、`video` 等内置组件，再通过 Vue 组件封装扩展。
- 模板建议统一使用 `view` 等内置标签；虽然部分平台会转换 `div`/`span`/`a`，但不应把它们当作跨端设计基础。
- 组件/属性/事件在模板中通常使用小写 kebab-case；Vue 3 组件在单文件组件里可使用 PascalCase，但跨端模板中统一使用 kebab-case 最稳妥。
- uni-app 包含两种非 H5 运行时形态：
  - **WebView/逻辑层分离**：H5、小程序、App-Vue 的视图层是 WebView（H5 即浏览器）；App-Vue 在 Android 上可能使用系统 WebView，CSS 兼容性取决于系统 WebView。
  - **原生渲染**：App-nvue 的视图层基于 Weex 改造的原生渲染，与 Vue 页面在布局、CSS、组件和调试方式上差异明显。

**对本项目的含义**

- 不能使用任何依赖 DOM/BOM 的实现，如 `document`、`window`、`navigator`、`localStorage`、`ResizeObserver`、直接操作 DOM。所有文本计算、状态处理和协议逻辑必须在逻辑层 JS 引擎可运行。
- App-Vue 虽然运行 Vue，但 Android 系统 WebView 版本差异仍存在；CSS 只能使用保守、稳定且经真机验证的特性。
- 组件库不能假设“有浏览器”，也不能把 H5 通过当作跨端通过。

## 2. 最关键的架构约束：动态组件在各端支持不一致

**事实**

- uni-app 官方组件页 `component` 的平台差异表：`<component :is="...">` 在 **App、H5** 标为支持，在**微信、支付宝、百度、抖音/飞书、QQ、快应用、360、快手、京东小程序**标为不支持（HarmonyOS Next 仅标注特定 HBuilderX 版本支持）。
- 官方 Vue 3 组件教程写明：uni-app 只支持 Vue SFC；动态组件、自定义 `render`、`<script type="text/x-template">` 字符串模板等在非 H5 端不支持。
- 官方 Vue 3 API 表中，`h`、`defineComponent`、`defineAsyncComponent`、`resolveComponent`、`resolveDynamicComponent`、`createRenderer` 等在 H5 外（App/微信小程序）标为不支持；`render`/`template` 选项也只在 H5 可用。
- 非 H5 运行时只包含 Vue 运行时版本，不包含模板编译器；不要依赖运行时 `template` 字符串编译。

**对本项目的决定（建议，M0 尖峰验证）**

- **不使用运行时动态组件查找**作为多端渲染方案。采用：
  1. 组件注册表在构建期确定（Basic Catalog 的 18 个组件 + 项目自定义组件）；
  2. `tools/codegen` 生成静态的 `A2uiDispatcher.vue`，对每个已注册组件写一条 `v-else-if` 分支，直接引用具体的 `A2uiText`、`A2uiImage` 等 SFC；
  3. 递归通过 `A2uiNode.vue` 自引用实现树遍历；**首选验证点**为 M0-03：在 H5、微信小程序、**支付宝小程序**、App-Vue 上分别渲染 3 层嵌套节点与嵌套列表，确认 SFC 自引用在 uni-app 编译链可用。
- 如果微信小程序或目标 App 版本对自引用/递归有限制，则启用备选方案：
  - 生成有限深度的分层节点组件（如 `A2uiNodeL0`…`A2uiNodeL12`），超过协议/产品深度上限时显示受控占位并上报 `RECURSION_LIMIT_EXCEEDED`；
  - 或基于模板展平的“子树 id 列表 + 节点”渲染器。两种备选都必须保留 A2UI 组件 ID 语义与稳定 key。
- 自定义组件必须是“配置并重新构建”，不支持运行时从 Agent 消息里加载任意组件实现或远程 JS 组件。Generator 必须保证注册表、Catalog、分发器三方一致，并在 CI 中检查漂移。

## 3. 非 H5 运行时的性能与数据更新边界

**事实**

- 官方性能文档：非 H5 的逻辑层在独立 JS 引擎运行，没有 `window`/`document`/`navigator`/`localStorage` 等浏览器 API；视图层负责渲染。逻辑层和视图层通过消息通信，App/小程序都有通信损耗，Android 低端机一次通信可达几十毫秒。
- App-Vue 和小程序支持**组件级差量更新**；H5/App-nvue 的数据更新机制不同。文档明确：在长列表中若只有单个 item 的按钮变化，应把按钮做成单独组件，才能避免整页/整列表级更新；大量 `data` 变化会触发同步到视图层。
- 长列表建议：App-nvue 用 `list` 自动回收；Vue 页面中使用页面滚动优于区域内 `scroll-view` 滚动；长列表不要一次向视图层传太多节点，应分批加载；避免深层节点嵌套。
- App-Vue 与小程序由逻辑层写回的数据，需在 `data` 中才会驱动视图更新；不可见状态挂在 Vue 实例/外部变量，避免无谓的跨层同步。
- H5 端没有同样的逻辑/视图两层通信损耗，但不能因此把只在 H5 成立的数据量假设扩展到小程序/App。

**对本项目的决定（建议）**

- `A2uiNode` 必须是独立组件，且按 `surfaceId + componentId + scopePath` 做稳定 key；数据更新只传入/重算受影响节点的已解析属性。不要在每个节点上整棵传递 surface 对象，也不要每次更新重新 `JSON.parse(JSON.stringify(surface))`。
- `List` 模板项必须按稳定 key 更新，缺省不使用会破坏焦点/重排的随机 key。长列表先按数据规模与目标平台做分级策略：
  - 普通规模（如 ≤100 项）：`view`/`scroll-view` + `v-for`；
  - 大列表：分页窗口/虚拟窗口（仅渲染可视窗口 + overscan），具体阈值由 M5 基准决定；
  - 横向列表使用 `scroll-view`；纵向长列表在页面中优先页面滚动，嵌入固定高度区域才使用 `scroll-view`。
- 所有输入控件在逻辑层更新模型，跨层展示变更必须合并节流（例如 `slider` 拖动只在 `change`/帧节流时写回视图；输入控件注意避免每次击键触发整页 diff）。
- 状态存储不能要求宿主必须安装 Pinia；核心用纯 TS store，渲染层用 Vue 3 的 `ref`/`shallowRef`/`reactive` 做桥接即可。

## 4. 样式、布局与 nvue 限制

**事实**

- nvue 的 CSS 是 WebView CSS 的子集，**仅支持 flex 布局**，不支持媒体查询、百分比布局、CSS 背景图、`/deep/`、在 style 中引用字体文件等；Unicode 文字只能在 `text` 组件中，只有 `text` 能设置字体大小/颜色；Android 只支持 `overflow:hidden`，不能依赖 `overflow:visible`。
- nvue 全局组件暂不支持；flex 成员不支持 `flex-shrink`、`flex-basis`、`align-content`，不支持 `flex: grow shrink basis` 简写；`order` 等也不支持。
- App/nvue 页面与 Vue 页面在样式默认值上有差异，例如 flex 默认方向。
- 基础组件文档也提醒：`scroll-view` 长列表性能差。官方《原生组件说明》指出：小程序和 App 的 vue 页面是混合渲染，`video`、`map`、`canvas`、部分平台的聚焦态 `input`/`textarea` 等可能是原生组件，层级最高，普通前端组件即使 z-index 更高也无法覆盖；原生组件不能嵌入 `scroll-view` 等特殊前端组件（同层渲染有条件且可能失效，微信 `video` 基础库 2.4.4+、`map` 2.8.3+ 支持同层渲染但仍需处理失败回退）。`cover-view` 只能覆盖原生组件，不能覆盖原生导航栏/tabbar/`web-view`；App-Vue 的 `cover-view` 不能嵌套、不能内部滚动、不能覆盖视频全屏。
- 组件选型指南建议：先内置组件，再 uni-ui，最后插件市场；全端兼容的 Vue 组件应无 DOM 依赖；纯 Web Vue 库（ElementUI、Vant Web 等）不能直接用于小程序/App。

**对本项目的决定（建议）**

- **v1.0 不承诺 App-nvue**：只在 App-Vue（WebView 渲染）页面使用 A2UI 组件。若宿主在 nvue 页面挂载，给出清晰警告/错误占位，不静默降级；nvue/Skyline 独立评估。
- 所有 `A2ui*` 组件样式使用 flex + 区间稳定的 CSS/SCSS 与 `rpx`/`px` 混合策略；默认色、间距、圆角、字体全部来自主题 tokens，不写死品牌色。
- 禁止对媒体/原生层叠组件（`video`、`map`、`canvas`、`camera` 等）做复杂覆盖；`Modal` 使用 surface 内普通 view 层，不调用 `uni.showModal`，以免无法承载任意 A2UI 子树；如 `video` 与 Modal 叠加在目标平台有原生层级问题，在 M0-05 评估并明确处理（可能需用 `cover-view` 或限制 Modal 叠在 video 上）。
- 优先把 `Text` 与按钮做成普通 view/text 组合或使用可控的原生 `button` 重置样式，避免依赖平台默认按钮外观。

## 5. 条件编译与平台差异治理

**事实**

- uni-app 支持用 `#ifdef` / `#ifndef` + `%PLATFORM%` 的条件注释对 `.vue/.nvue/.uvue`、`.js/.uts`、`.css`、`pages.json` 等进行条件编译；平台名包括 `APP`/`APP-PLUS`/`APP-PLUS-NVUE`/`APP-ANDROID`/`APP-IOS`/`APP-HARMONY`、`H5`/`WEB`、`MP-WEIXIN`、`MP-ALIPAY`、`MP-BAIDU`、`MP-TOUTIAO`、`MP-QQ`、`MP-KUAISHOU`、`MP-JD`、`MP-360`、`MP-HARMONY`、`MP-XHS` 等。
- JS 条件编译用 `// #ifdef`，CSS 用 `/* #ifdef */`，模板用 `<!-- #ifdef -->`；条件编译后代码仍须语法正确。
- Android 与 iOS 不能靠条件编译区分，需运行时用 `uni.getSystemInfo`（或统一系统信息适配器）判断；条件编译支持 `uniVersion` 比较。
- `platforms/` 目录只支持页面文件，不适合作为组件差异方案。

**对本项目的决定（建议）**

- 平台差异集中在 `src/platform/` 适配器与少量模板分支，禁止在组件业务逻辑里散落几十处 `#ifdef`。
- 适配器接口至少包括：`openUrl`、`setClipboard`、`getSystemInfo`、`createAudio`、`showToast`、`onBackPress`、locale/Intl 能力探测、图标资源解析。H5/MP/App 各自提供实现；不支持的能力返回结构化错误或可解释占位。
- M0 以实测结果锁定最低 HBuilderX/uni-app CLI 版本；若采用新版 `uni_modules` 平台声明格式（官方文档说明 HBuilderX 4.71 起有新版平台兼容性 schema），最低版本要求需写入 `engines` 并在 CI 验证。

## 6. 组件分发与工程化：easycom、uni_modules、npm

**事实**

- **easycom**：HBuilderX 2.5.5+ 支持；组件位于 `components/组件名/组件名.vue` 或 `uni_modules/<插件>/components/组件名/组件名.vue` 时无需手动 import/注册，模板可直接使用；不符合时可配置 `pages.json` 的 `easycom` 自定义规则；未使用的 easycom 组件会被打包剔除。
- **uni_modules**：HBuilderX 3.1.0+ 支持的统一包管理方案，可容纳组件、JS/UTS 库、页面、云函数等。非项目插件放在 `uni_modules/<plugin_id>/`，目录可含 `components/`、`utssdk/`、`hybrid/`、`pages/`、`static/`、`wxcomponents/`、`package.json`、`readme.md`、`changelog.md` 等；`components/` 支持 easycom。
- 插件目录内**不支持** `pages.json`、`App.vue/uvue`、`main.js/uts`、`manifest.json`、`uni.scss`；需要使用者改这些文件时，应在文档说明或使用 `pages.json` 合并能力（`pages_init.json`）。
- 插件内引用资源/跳页尽量使用相对路径；插件与项目存在同名 easycom 组件冲突时编译会提示，需通过目录/文件重命名解决。
- **插件发布**：插件 ID 格式为 `作者ID-插件英文名`，作者 ID 与插件名只能含英文/数字，作者 ID 不能使用 `DCloud`、`uni` 等关键字且长度至少 2；`package.json` 必填 `id`、`displayName`、`version`、`description`、`keywords`，以及 `dcloudext`、`uni_modules` 配置；提交包不应包含 `unpackage`、`node_modules`、`.git` 等；上传可附带示例工程。
- **付费前端插件**：官方文档说明前端插件加密（云编译）*目前仅支持 `uni-app x` 项目，不支持 `uni-app` 项目*，且只支持 easycom 的 `uni_modules` 组件。普通 `uni-app` 前端插件不应按“可加密售卖”设计商业模式。
- **npm**：uni-app 可调用 npm 库；官方 `uni-app` CLI 快速上手文档明确 HBuilderX 创建的项目一样可以使用 npm。官方 `uni-ui` 快速上手同时提供 HBuilderX 模板、`uni_modules` 与 npm 三种安装方式，说明“官方组件库也可以作为 npm 包分发”有成熟先例。
- **npm 组件的 easycom 接入**：官方 `uni-ui` 的 npm 文档要求在 `pages.json` 配置 `easycom.custom`，将组件名正则映射到 `@dcloudio/uni-ui/lib/uni-$1/uni-$1.vue`（即从 `node_modules` 解析 `.vue` 源文件）；文档特别说明旧 `vue-cli` 工程默认不编译 `node_modules` 下组件、导致条件编译等失效，需要在 `vue.config.js` 设置 `transpileDependencies`；文档同时注明 **Vue 3 + Vite 无需添加该配置**，推荐使用 easycom，不建议手动逐个 import/注册。
- **仍需实测的边界**：上述官方先例是 `uni-ui`，不是任意第三方包；本项目的 SFC 更复杂（自递归节点、条件编译、静态分发器、样式 tokens），`npm pack` 产物在 Vue 3 + Vite CLI 与 HBuilderX 的可编译性、按需打包、条件编译和 TypeScript/类型提示必须用 M0-06 的 tarball 安装尖峰验证，不能用 workspace symlink 代替。

**对本项目的决定（建议）**

- **双轨一等分发**：npm 与 `uni_modules` 同源码、同版本、同发布门禁；npm 不是“以后再说”的实验项，两个渠道都是 v1.0 GA 的必选产物。详细方案见 [08 npm 发布与社区分发方案](08-npm-distribution-plan.md)。
- **npm 分发形态**：组件库主包已确认为 `@keliyxyz/uni-app-a2ui`；内部拆分工作名为 `@keliyxyz/uni-app-a2ui-core`、`@keliyxyz/uni-app-a2ui-catalog-basic`、`@keliyxyz/uni-app-a2ui-cli`（M0 查重并确认公开可发布）。主包保留 uni-app 编译所需的 SFC 源码、预编译 JS、样式与类型声明，通过 `easycom.custom` 接入（目标用法，M0-06 以真实 tarball 验证后写入 README）。
- **`uni_modules` 分发形态**：`uni_modules/<authorId>-a2ui/`，内部：
  - `components/a2ui-surface/a2ui-surface.vue`、`components/a2ui-renderer/a2ui-renderer.vue` 等对外 easycom 组件；
  - `js_sdk/` 内为预构建的纯 JS 运行时（对 HBuilderX 用户不强依赖 TS 编译配置）；
  - `index.js`/类型声明（若消费者用 TS/CLI）需按 uni_modules 规范验证导出方式；
  - `package.json`、`readme.md`、`changelog.md`、`license.md`。
- **社区友好原则**：安装路径固定、README 顶层给出一行 npm 安装命令与 `pages.json` easycom 片段；npm 页面可直接浏览 API、兼容矩阵和示例；预发布版本用独立 dist-tag（如 `next`，待发布前确认），不污染稳定版 `latest`。
- 插件包不内置任何远程服务、API key 或用户数据采集；`package.json` 的 `declaration` 必须如实填写“不采集数据/无权限/无广告”（若未来增加遥测，需单独评审与披露）。
- 许可证需要与 GPL-3.0 现状和插件市场分发方式一起在 M0 决策；若选择 Apache-2.0/MIT，需权利人在开工前完成重许可，之后再引入上游 Apache-2.0 文件并保留 NOTICE/归属。

## 7. 测试、调试与发布工程

**事实**

- uni-app 提供 `uni-automator` 自动化测试（Jest 生态）：可控制 App/H5/微信小程序等运行、跳页、点击、读取元素、调用 `uni` API、截图。
- 官方自动化测试“平台差异说明”表：**App（iOS 仅支持模拟器）、H5、微信小程序**支持；支付宝、百度、抖音/飞书、QQ、快应用、快手、京东等标记为不支持。
- CLI/Jest 配置示例给出 `@dcloudio/uni-automator` 的 Jest environment，可配置 H5 URL、App 的 Android/iOS 模拟器或基座、微信开发者工具端口/CLI 路径等；需要注意分包页面等待、微信小程序元素不能跨组件直接选、不能使用父子选择器、需先获取组件节点再查内部元素等限制。
- 官方 CI 建议：源码提交后，持续集成系统拉取源码并运行自动化测试；另有“持续集成”专页与 HBuilderX CLI 用法。
- 官方 `vue3-api` 页面列出大量平台差异（如自定义指令在微信小程序不支持、`global mixin` 在 nvue 不支持、`activated/deactivated` 在微信小程序不支持等）。
- **支付宝小程序工具链事实**：支付宝官方文档提供 `minidev` CLI 与 Node.js API，覆盖 `build`、`clean-build-cache`、`dev`、`preview`（真机预览）、`remote-debug`、`pack`、`upload`、`ide`、`login` 等；官方快速开始说明 `minidev` 需要 Node.js 16+，`minidev login` 通过终端二维码完成授权，`minidev preview` 会推送到开放平台构建并生成预览二维码供支付宝客户端扫码体验。支付宝小程序开发者工具（IDE）提供模拟器、真机调试及云测试/预检测能力。
- **支付宝小程序组件差异（官方 uni-app 组件页可核对）**：`<component :is>` 不支持；`input` 提供 `controlled` 属性（支付宝小程序 1.9.0+，为 true 时 `value` 完全由 `setData` 控制），对 A2UI 受控输入是重要实现选项；`picker` 的 `date`/`time` 模式在支付宝小程序支持，但各平台 picker UI 有差异（支付宝 Android 端从中间弹出）；`cover-view` 在支付宝小程序不支持嵌套，`scroll-top` 属性在支付宝小程序不支持。这些差异必须进入组件专项适配，不能假设微信行为可直接复用。

**对本项目的决定（建议）**

- **支付宝小程序是 Tier A，不能因 `uni-automator` 不支持而降级**：H5、微信小程序、App-Vue 使用 `uni-automator` 作为主自动化 E2E；支付宝小程序使用 `npm run build:mp-alipay`/HBuilderX 构建检查、支付宝开发者工具模拟器、`minidev build/preview`（在登录/CI 授权条件允许时）、以及结构化真机验收清单（覆盖与自动化 E2E 对等的核心场景与全部 18 组件/14 函数关键路径）。M0-06 同步评估支付宝官方 CLI/IDE 能否接入自动化 UI 操作；无论结论如何，支付宝的真机/工具验证证据都是 G5/G7 发布门禁。详见 [09 支付宝小程序支持专项方案](09-alipay-mini-program-plan.md)。
- **自动化 E2E 主战平台**：H5、微信小程序、App-Vue（Android 模拟器/真机 + iOS 模拟器；iOS 真机按团队设备条件作为人工发布门槛）使用 `uni-automator`。抖音/QQ/百度等 Tier B 只做构建、真机人工冒烟和兼容性记录，不用 `uni-automator` 作为硬门槛。
- CI 分两类 runner：
  - 托管 Linux：类型检查、lint、单元测试、协议一致性、core 构建、H5 构建与 H5 E2E（无头浏览器/Playwright 或 uni-automator H5），以及 `pnpm build:mp-alipay` 构建产物检查（若 `minidev` 登录/授权不影响 build 步骤，则一并执行）。
  - 自托管 macOS/带 HBuilderX、微信开发者工具、支付宝小程序开发者工具的环境：微信小程序 E2E、App 模拟器构建/E2E、支付宝模拟器/真机预览验收；只在受保护分支/发布流水线或 nightly 运行，避免阻塞日常 PR。
- 版本矩阵至少覆盖：当前稳定版 HBuilderX（M0 锁定）与前一稳定大版本补丁版；Vue 3；微信开发者工具稳定版；支付宝小程序开发者工具与 `minidev` 稳定版、支付宝客户端测试版本；Chrome/Safari 各主流近两个大版本；Android WebView 选一个低版本模拟器。具体版本写入 CI 配置并在月度评审更新。
- 自动化测试不能替代真实设备验收：H5 视觉回归以 Chromium/WebKit 截图对比；微信/App/支付宝以人工清单 + 关键页面截图/日志记录；支付宝至少覆盖 iOS 与 Android 各一台测试设备。

## 8. 关键平台组件速查（实现映射用）

> 这里只列与本项目 Basic Catalog 相关的官方基础组件；具体 API/事件与平台差异在实现时以组件文档为准。

| 能力 | uni-app 基础/可用能力 | 对 A2UI 的注意点 |
| --- | --- | --- |
| 容器/布局 | `view` | 只做 flex；避免依赖 CSS Grid/复杂选择器跨端一致 |
| 文本 | `text`、`rich-text` | `text` 内只能嵌套 `text`；Markdown 用安全解析后的 `rich-text` nodes，不能注入原始 HTML |
| 图片 | `image`（`src`、`mode`、`lazy-load`、`@error` 等） | 映射 `fit` 时注意 `scaleDown`/`none` 与容器尺寸关系；`description` 不能只当 title |
| 图标 | `<icon>` + `image`/字体/自定义图标组件 | 内置 `<icon>` 只有少数类型，覆盖不了 A2UI 59 个命名图标和 `svgPath` |
| 视频 | `video` | 原生组件层级、横竖屏/全屏、封面与销毁；不要自动播放 |
| 音频 | `uni.createInnerAudioContext()`（不推荐依赖旧 `<audio>` 呈现控制条） | 需要自绘播放/暂停/进度/错误态，页面隐藏/卸载时销毁；同一 surface 只保持一个活跃播放器 |
| 按钮 | `button` 或带无障碍语义的自定义 `view` | 原生 `button` 有默认样式/open-type 差异；如用原生按钮必须重置样式并验证禁用/读屏 |
| 单行/多行输入 | `input`、`textarea` | `type` 映射 `number`/`password` 等；避免每次输入全页更新；注意键盘弹起与 `adjust-position`；支付宝 `input` 支持 `controlled` 属性（1.9.0+），受控输入与光标保持需专项验证 |
| 复选/单选 | `checkbox-group`/`checkbox`、`radio-group`/`radio` | A2UI `ChoicePicker` 的选中值为字符串数组（单选也返回单元素数组） |
| 滑块 | `slider`（`min`/`max`/`step`/`value`/`@changing`/`@change`） | `steps` 为离散 division，需要换算步长并处理浮点精度 |
| 日期/时间 | `picker` 的 `date`/`time` 模式 | 同时启用 date+time 时需组合两个 picker；ISO 8601 值与本地时区转换是高风险点；支付宝的 date/time 模式可用但原生 UI 不同（Android 从中间弹出） |
| 滚动/标签页 | `scroll-view`、`swiper`、`view` 自绘 | 无官方 A2UI 等价的 `tabs` 基础组件；`Tabs` 自绘头部+内容区，保持激活态在组件本地 |
| 弹层 | 页面内 `view` 覆盖层（`position: fixed`，必要时用 `cover-view`） | 不能用 `uni.showModal` 替代，因为 Modal 的 content 是任意 A2UI 子树；处理返回键、遮罩、焦点/滚动锁定；支付宝 `cover-view` 不支持嵌套且 `scroll-top` 不支持，Modal 与 `video` 叠加不可照搬微信方案 |

## 9. 平台事实 → 架构决策 → 验证任务

| 平台事实 | 架构决策 | 验证任务 |
| --- | --- | --- |
| `<component :is>` 小程序不支持，非 H5 无 `render` | 构建期静态分发器 + 递归 `A2uiNode` | M0-03（四端 3 层嵌套 + 动态列表尖峰） |
| 非 H5 无 DOM/BOM，逻辑与视图分离 | 纯 TS core、适配器隔离、零 `window`；组件级细粒度更新 | M1-* 单测/打包检查；M5-04 性能基准 |
| 小程序只做组件级差量更新，跨层通信昂贵 | 每个节点独立组件，属性最小化，稳定 key，输入事件合并 | M2-08、M5-04 |
| nvue CSS 子集且不支持全局组件 | v1.0 排除 nvue，在 Vue 页面提供；明确警告 | M0 范围冻结 + M5 性能报告 |
| 原生组件层级高；支付宝 `cover-view` 不嵌套/无 `scroll-top` | Modal 用普通 view 层；媒体叠加按端做专项验证与降级 | M0-05、M3-05、M3-10、M5-08 |
| 官方 `uni-ui` 已有 npm + easycom + `uni_modules` 多形态；Vue 3+Vite 不需额外 `transpileDependencies` | npm 与 `uni_modules` 双轨一等；npm 包保留可编译 SFC 与预构建 JS，并写清 easycom 映射 | M0-06（双形态 tarball 尖峰）、M6-01、M6-02 |
| uni-automator 仅支持 App/H5/微信，不支持支付宝 | 支付宝仍为 Tier A：`minidev`/IDE + 结构化真机清单 + 自动化可行性调研；不因缺自动化降级 | M0-06、M3-10、M5-02、M5-08 |
| 支付宝 `input.controlled`(1.9.0+)、`picker` UI 差异、`cover-view` 限制 | 平台适配集中在 `adapters/mp-alipay` 与组件受控属性；不把微信补丁散落业务层 | M3-10、M4-04、M5-08 |
| 条件编译跨大量平台且难维护 | 平台差异集中在适配器与生成配置 | M2-02、M2-03 |
| A2UI 禁止任意代码执行 | 表达式用自研 AST 解释器，不调用 `eval/new Function` | M1-06、M5-06 |

## 10. 官方来源清单

- 组件概述（基础组件、easycom、uni_modules 简介）：<https://uniapp.dcloud.net.cn/component/>
- 组件库选型指南：<https://uniapp.dcloud.net.cn/component/component-selection.html>
- uni-ui 快速开始（npm 安装、easycom 映射、旧 vue-cli 的 transpileDependencies 与 Vue 3 + Vite 说明）：<https://uniapp.dcloud.net.cn/component/uniui/quickstart.html>
- uni-app CLI 快速上手（CLI 与 HBuilderX 工程区别、HBuilderX 也可用 npm）：<https://uniapp.dcloud.net.cn/quickstart-cli.html>
- Vue 组件 `component` 平台差异：<https://uniapp.dcloud.net.cn/component/vue-component.html>
- Vue 3 组件（仅 SFC、非 H5 不支持动态组件等）：<https://uniapp.dcloud.net.cn/tutorial/vue3-components.html>
- Vue 3 API 平台支持表：<https://uniapp.dcloud.net.cn/tutorial/vue3-api.html>
- Vue 3 组合式 API 与 `<script setup>`：<https://uniapp.dcloud.net.cn/tutorial/vue3-composition-api.html>
- 条件编译：<https://uniapp.dcloud.net.cn/tutorial/platform.html>
- nvue 样式限制：<https://uniapp.dcloud.net.cn/tutorial/nvue-css.html>
- 原生组件说明（混合渲染、层级与同层渲染）：<https://uniapp.dcloud.net.cn/component/native-component.html>
- 性能优化专题：<https://uniapp.dcloud.net.cn/tutorial/performance.html>
- uni_modules 规范与插件 package.json：<https://uniapp.dcloud.net.cn/plugin/uni_modules.html>
- 制作和发布插件指南：<https://uniapp.dcloud.net.cn/plugin/publish.html>
- 自动化测试快速开始：<https://uniapp.dcloud.net.cn/worktile/auto/quick-start.html>
- 支付宝小程序 `minidev` 快速开始：<https://opendocs.alipay.com/mini/02q17j>
- 支付宝小程序开发工具调用方式（CLI/Node.js API 指令集）：<https://opendocs.alipay.com/mini/02q17l>
- 支付宝小程序开发者工具（IDE）概述：<https://opendocs.alipay.com/mini/006l2y>
- uni-app `input`（含支付宝 `controlled` 差异）：<https://uniapp.dcloud.net.cn/component/input.html>
- uni-app `picker`（含支付宝 date/time 与 UI 差异）：<https://uniapp.dcloud.net.cn/component/picker.html>
- uni-app `cover-view`（含支付宝嵌套与 scroll-top 限制）：<https://uniapp.dcloud.net.cn/component/cover-view.html>

> 备注：uni-app 文档更新频繁，部分页面标注的最近更新时间较早（如性能页 2024-07-16、组件 `component` 页 2024-07-18、组件概述 2026-06-12、发布指南 2026-01-08）。M0 应在实际锁定的 HBuilderX/CLI 版本上重新验证每一条关键约束并记录证据。
