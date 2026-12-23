# npm 发布与社区分发方案

> 适用对象：`uni-app-a2ui` v1.0 规划  
> 关联文档：[README](README.md) · [02 uni-app 平台调研](02-uniapp-platform-study.md) · [03 架构设计](03-architecture-design.md) · [05 路线图](05-development-roadmap.md) · [06 质量与发布](06-quality-release-operations.md) · [09 支付宝小程序支持专项方案](09-alipay-mini-program-plan.md)  
> 结论日期：2026-12-22。本方案将 **npm 与 `uni_modules` 均提升为 v1.0 一等发布渠道**；此前文档中“npm 作为后续实验/辅助”的表述均已作废。

## 1. 结论

**可以，而且建议作为社区分发的主渠道之一。**

- npm 是 JavaScript/Vue 社区最自然的安装方式，也直接服务使用 `uni-app` CLI/Vue 3 + Vite 的开发者；`uni_modules` 则服务 HBuilderX 可视化用户与 DCloud 插件市场。二者并不冲突，可**同一份源码、同一个版本、同一套发布门禁**产出两种制品。
- 官方 `uni-ui` 已提供 npm 安装方式：在 Vue CLI 或 HBuilderX 项目中 `npm install` 后，通过 `pages.json` 的 `easycom.custom` 将组件名映射到 npm 包内的 `.vue` 文件；官方文档还注明 **Vue 3 + Vite 无需旧的 `transpileDependencies` 配置**。这说明“uni-app 组件库以 npm 分发”有成熟的官方先例与可复用路径。
- 但 **npm 可发布 ≠ 无需验证**。本项目的渲染器比普通组件库更复杂（自递归 `A2uiNode`、静态分发器、条件编译、跨端样式、codegen），必须用**真实 `npm pack` tarball + 全新工程安装**验证，而不是用 workspace symlink 或只跑 H5 就宣称支持。已纳入 M0-06 尖峰与 M6-01/M6-02 发布门禁。
- **许可证不因换 npm 而消失**：当前仓库为 GPL-3.0，上游 A2UI 为 Apache-2.0。npm 公共包允许 GPL 代码，但若希望更广泛的社区采用或探索商业插件，仍应先完成 D-01 许可证决策。

## 2. 官方依据与边界
### 2.1 已核对事实

来自 uni-app 官方文档（2026-12-22 核对）：

1. **uni-app 支持 npm**：官方 CLI 快速上手明确“HBuilderX 创建的项目，一样可以使用 npm，参考 NPM 支持”。
2. **官方组件库支持 npm**：`uni-ui` 快速上手列出 HBuilderX 模板、`uni_modules` 和 npm 三种安装方式；npm 示例：
   - 安装：`npm i @dcloudio/uni-ui`；
   - 在 `pages.json` 配置：
     ```json
     {
       "easycom": {
         "autoscan": true,
         "custom": {
           "^uni-(.*)": "@dcloudio/uni-ui/lib/uni-$1/uni-$1.vue"
         }
       }
     }
     ```
   - 模板中直接写 `<uni-badge ...></uni-badge>`。
3. **easycom 可从 npm 包路径解析组件**：官方示例把正则映射到包内 `.vue` 路径；easycom 自动剔除未使用组件。官方特别说明 `uni-ui` 目前只推荐 easycom，自行逐个 import/注册可能出现组件找不到的问题（该结论针对 `uni-ui`，本项目应把 easycom 作为首选接入并实测直接导入作为备选）。
4. **编译配置存在版本差异**：官方 `uni-ui` npm 文档提示，旧 `vue-cli` 工程默认不编译 `node_modules` 下组件，可能导致条件编译失效，需要 `vue.config.js` 的 `transpileDependencies: ['@dcloudio/uni-ui']`；“如果是 vue3 + vite，无需添加配置”。
5. **`uni_modules` 仍是 HBuilderX/插件市场原生路径**：插件目录不能包含 `pages.json`、`App.vue`、`main.js`、`manifest.json`、`uni.scss`；`components/` 支持 easycom；插件发布需要 `作者ID-插件英文名`、`package.json` 元信息、隐私/权限声明，且提交包不得含 `node_modules`、`.git`、`unpackage` 等。
6. **付费前端插件限制**：官方插件文档说明前端插件加密目前仅支持 `uni-app x` 项目，不支持 `uni-app` 项目。若 `uni-app-a2ui` 面向 uni-app，不应把“npm/uni_modules 前端包加密售卖”当作 v1.0 商业模式。

### 2.2 不能直接外推的部分

- 官方先例是 `uni-ui`，不等于我们的 SFC 布局、递归、生成文件在 `node_modules` 中一定无需额外配置。必须在 **Vue 3 + Vite CLI** 与 **HBuilderX** 两类工程里分别验证：
  - easycom 映射能否解析到 `@keliyxyz/uni-app-a2ui/.../*.vue`；
  - uni-app 条件编译是否仍生效；
  - 自递归组件与静态分发器在编译后的产物是否正常；
  - 未使用组件/样式是否按需剔除；
  - H5、微信小程序、支付宝小程序、App-Vue 是否都能构建和运行；
  - `vue-tsc`/编辑器是否拿到 `.d.ts` 类型提示。
- 旧 Vue CLI/Webpack 的 `transpileDependencies` 规避方式只作为兼容说明；v1.0 主目标仍是 Vue 3 + Vite，不把 Vue 2 纳入承诺。

## 3. npm 包拆分

包名均为工作名，M0 在 npm registry 查重并确认 scope 所有者、公开可发布后再冻结。

| npm 包（暂定） | 内容 | 运行时依赖 | 目标使用者 |
| --- | --- | --- | --- |
| `@keliyxyz/uni-app-a2ui-core`（内部工作名，M0 查重） | 纯 TS 协议内核、消息处理、JSON Pointer/Scope、表达式、函数框架、RPC 状态机、错误与限制 | 零框架/零平台 API 依赖 | 渲染器、Node 工具链、高级集成方 |
| `@keliyxyz/uni-app-a2ui-catalog-basic`（内部工作名，M0 查重） | 固定版本的 A2UI v1.0 Basic Catalog schema、14 函数 + `@index` 元数据实现、locale 资源 | `@keliyxyz/uni-app-a2ui-core` | 渲染器、Agent/测试工具复用 schema |
| **`@keliyxyz/uni-app-a2ui`（组件库主包，已确认）** | Vue 3 SFC 渲染器（`a2ui-surface`、`a2ui-renderer` 等）、生成的分发器/递归节点、主题、平台适配器、编译后 JS/CSS、类型声明、README/LICENSE | `@keliyxyz/uni-app-a2ui-core`、`@keliyxyz/uni-app-a2ui-catalog-basic`；Vue 3 作为 peer | uni-app Vue 3 应用开发者（主入口） |
| `@keliyxyz/uni-app-a2ui-cli`（内部工作名，M0 查重） | `a2ui codegen`、组件注册、schema 同步/校验等开发工具 | Node（当前 LTS，M0 锁定） | 需要自定义组件/Catalog 的开发者，devDependency |

**可选但不在 v1 GA 必需范围**：独立 transport 包、独立 lint 规则包。组件库对外主包只使用已确认的 `@keliyxyz/uni-app-a2ui`，不再另设无 scope 元包或第二个主包名；内部拆分包必须在 M0 查重并在 ADR 中冻结最终名称，避免后期破坏安装路径。

## 4. npm 包内布局与消费方式

### 4.1 `@keliyxyz/uni-app-a2ui` 包结构（目标）

```text
@keliyxyz/uni-app-a2ui/
├── dist/
│   ├── components/                    # 可由 uni-app 编译器读取的 SFC 源文件 + 配套编译后 JS
│   │   ├── a2ui-surface/a2ui-surface.vue
│   │   ├── a2ui-renderer/a2ui-renderer.vue
│   │   └── internal/...               # 内部组件的 .vue
│   ├── js/                            # 预构建 JS：index.js、分发器逻辑等
│   ├── style/                         # 主题 CSS/SCSS 变量（按需引入）
│   └── types/                         # 类型声明 + package.json types
├── README.md
├── CHANGELOG.md
├── LICENSE
└── package.json
```

> 最终是 `components/` 还是 `dist/components/`、JS 与 SFC 的引用方式，由 M0-06 在 HBuilderX 与 Vue 3 + Vite 上验证后冻结；README 与 `easycom.custom` 必须同步更新，不能留两套冲突路径。

**关键 package.json 字段（不写死版本范围）**：

- `files`：白名单发布 `dist/`（或已验证的等价目录）、README、CHANGELOG、LICENSE；不把 `src`、测试、示例、source map、构建缓存、密钥发出去。
- `exports`：为运行时 JS 入口（`.`）、类型声明、样式和 `./components/*` 提供明确子路径；`./package.json` 可导出；easycom 映射使用的实际 `.vue` 路径必须在打包后存在并可解析。
- `sideEffects`：不要粗暴写 `false` 而误删样式/tokens；CSS/SCSS 等副作用样式显式列出。
- `peerDependencies`：Vue 3 作为 peer；实际版本范围由 M0 兼容矩阵确定。`@dcloudio/uni-app` 是否列为 peer、是否可选，需以安装测试与官方先例为准，不盲目扩依赖。
- `engines`：若包内含 Node CLI 或构建脚本，写清 Node 范围；客户端 SFC 包本身不强加无关 Node 限制。
- `publishConfig`：`{"access":"public"}`（scoped 包默认受限，必须显式公开）；`license`、`repository`、`homepage`、`bugs`、`keywords`、`description`、`types` 完整。
- 不通过 `postinstall` 做隐式代码生成/联网下载；`a2ui codegen` 必须是用户显式运行的命令。

### 4.2 用户安装（目标体验，M0 验证后定稿）

**Vue 3 + Vite CLI 工程 / 在 HBuilderX 中使用 npm：**

```bash
npm install @keliyxyz/uni-app-a2ui
```

在 `pages.json` 配置 easycom（**2026-12-23 已按实际 v0.1.0 包结构验证**；组件直接位于 `components/a2ui-*`，不再使用 `internal/` 或 `dist/components/`）：

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^a2ui-(.*)": "@keliyxyz/uni-app-a2ui/components/a2ui-$1/a2ui-$1.vue"
    }
  }
}
```

页面中直接使用：

```html
<a2ui-surface :session="session" surface-id="main" />
```

运行时 API 从包入口导入（示意，最终签名由后续 API 文档冻结；文档规划见 [文档导航](README.md)）：

```ts
import { createA2uiSession } from '@keliyxyz/uni-app-a2ui'
```

**旧 `vue-cli`/Webpack 工程（若保留兼容）**：按官方 `uni-ui` 经验在 `vue.config.js` 的 `transpileDependencies` 加入本包名；Vue 3 + Vite 目标无需此配置。若 M0 验证 HBuilderX 某些版本仍需额外配置，必须写入 README 的“安装/排障”章节，而不是只在开发者本机有效。

### 4.3 `uni_modules` 与 npm 的关系

- `uni_modules/<authorId>-a2ui/` 仍是 HBuilderX 插件市场用户的首选，也能让不想碰 npm 的开发者一键导入/更新。
- `@keliyxyz/uni-app-a2ui` 与 `uni_modules` 包由同一 commit/版本构建：**SFC 与协议内核一致、版本号一致、CHANGELOG 一致**；差别仅在目录/元数据/平台声明包装。
- 不强制用户同时安装两套，否则会产生重复 Vue 组件注册/样式与版本漂移；README 给出“二选一”的清晰决策表。

## 5. 发布流水线与 npm 操作

### 5.1 本地/CI 构建与打包

1. 在干净环境按 lockfile 安装；运行 lint、typecheck、unit/contract、conformance、codegen check、H5/E2E 门禁。
2. `pnpm -r build` 生成 `dist/npm` 各包与 `uni_modules` 制品；发布物只能从**干净 CI 工作区**构建，禁止手改 `dist`。
3. 使用 `pnpm publish`/`changeset publish` 或等价工具处理 workspace 协议版本改写，确保 tarball 里不存在 `workspace:*` / `file:` 等不可解析依赖。
4. 对每个包执行 `npm pack --dry-run` 并保存 tarball 文件列表与 SHA-256；检查无源码泄露、无 source map/测试/密钥、无意外大文件。
5. **不是只检查包内容**：把 tarball 安装进全新临时项目，跑 easycom 解析、Vue 3 + Vite 编译、HBuilderX 编译（两种安装方式）、Tier A 四端（含支付宝小程序）冒烟。

### 5.2 发布顺序

按依赖拓扑发布，避免用户安装时引用尚未出现的版本：

```text
@keliyxyz/uni-app-a2ui-core
   → @keliyxyz/uni-app-a2ui-catalog-basic
      → @keliyxyz/uni-app-a2ui
         → @keliyxyz/uni-app-a2ui-cli（若依赖前序版本）
   → @keliyxyz/uni-app-a2ui-cli（若仅依赖 core）
→ 同步发布 uni_modules 制品 / 插件市场提交
```

发布工具需支持“先发布所有包的一个预发布版本到非 latest tag → 等待 registry 可读 → 安装验证 → 再将稳定版提升到 `latest`”。任何一步失败时，不应留下部分包版本错位而无记录。

### 5.3 认证与安全

- npm 账号开启 2FA；发布权限仅限必要维护者，使用 npm Organization team 管理 scope。
- CI 优先使用 npm trusted publishing/OIDC（若 npm 账号、仓库托管与 runner 条件支持且已配置）；否则使用最小权限 granular automation token 存入 CI secret，禁止写入仓库、日志或示例。
- 可选的 npm provenance/SBOM/构建证明在公开仓库与 CI 条件允许时开启；不得用不实声明冒充。
- 发布前 `npm publish --dry-run`；实际发布加 `--access public`（scoped 包）；发布后立即验证 `npm view <pkg>@<version> dist.tarball`、`npm view <pkg> dist-tags` 和 `npm view <pkg>@<version> dependencies`。

### 5.4 版本与 dist-tag

| 生命周期 | 版本示例 | npm dist-tag 建议 | 何时发布 |
| --- | --- | --- | --- |
| 预览 alpha（M2） | `0.1.0-alpha.1` | `alpha` | 内部/早期反馈；README 明确只支持预览 Catalog 与部分组件 |
| 功能完整 beta（M4） | `0.5.0-beta.1` | `next`（或 `beta`，M0 固定） | G4 通过后开放社区试用，不承诺稳定 API |
| RC（M6） | `0.9.0-rc.1` | `next`（或 `rc`） | 受限试用 + ≥5 工作日观察 |
| GA（M7） | `1.0.0` | `latest` | G7 全部通过后；所有包与 `uni_modules` 同步 |

- 预发布版本**永不推进 `latest`**；用户必须显式 `npm i @keliyxyz/uni-app-a2ui@next` 才拿到预发布。
- 每个包使用同一库版本号；内部依赖精确到兼容范围（例如 exact 或 `^`，由发布工具决定并测试），避免 `latest` 指向的包依赖到未发布的未来版本。
- `npm deprecate` 用于标记问题版本并引导修复版本；`npm unpublish` 仅在 npm 规则允许且无更好替代时使用（通常有时间/依赖限制），不要通过反复撤包破坏 lockfile 用户。

## 6. 社区分发策略

### 6.1 npm 页面本身是“落地页”

在 `@keliyxyz/uni-app-a2ui` 的 README 顶部依次放：

1. 项目一句话定位 + 支持的 A2UI 协议版本（`1.0`）/Catalog ID/当前库版本；
2. 平台兼容徽标/矩阵（只标已验证的 Tier A；其他标“未验证”）；
3. 一条安装命令 + easycom 配置 + 最小可运行示例（带“需提供 session/transport”的完整上下文，避免伪代码不能跑）；
4. 链接到 GitHub 仓库、Demo、文档、版本变更/迁移、已知限制、许可证；
5. 关键词：`a2ui`、`uni-app`、`uniapp`、`vue3`、`generative-ui`、`agent-ui`、`component-library` 等，避免堆砌无关热词。

### 6.2 发布与推广节奏

- **先有可复现 Demo，再谈推广**：M6 完成 H5/微信/支付宝/App-Vue 四端 Demo 与离线 Mock，README 提供截图/录屏链接（不虚构效果）。
- **GitHub Releases**：每个预发布/GA 写清楚新增、修复、破坏性变更、平台验证结果与升级步骤；为版本创建 tag 与 Release notes。
- **社区提交**：GA 且维护活跃后，可按 A2UI 官方社区目录的收录要求提交（公开仓库、明确协议版本、安装与最小示例、核心组件支持、活跃维护记录）；向 DCloud 插件市场提交 `uni_modules`，两边互相链接。
- **开发者沟通**：Issue/Discussion 模板（Bug 必含平台/系统/基础库/HBuilderX/npm 版本、最小脱敏消息、复现步骤）；不为本项目引入未经同意的遥测或刷量手段。
- **可发现性**：npm 包描述/关键词、README 安装段、GitHub Topics（`a2ui`, `uni-app`, `uniapp`, `vue3`, `generative-ui`）、示例工程、文档站（可选）保持一致；SEO 文案不夸大支持平台或功能。

## 7. 质量与发布门禁（针对 npm 增补）

| 阶段 | npm 相关门禁 |
| --- | --- |
| M0-06 | 真实 `npm pack` tarball 在两个全新工程（Vue 3 + Vite CLI、HBuilderX 可视化）中安装；确认 easycom.custom 路径、条件编译、按需打包、SFC/递归节点、四端（含支付宝小程序）构建可用；确认 package 名/scope 所有权与公开可发布 |
| M2 alpha | `v0.1.0-alpha.1` 只发非 latest dist-tag；`npm view`/fresh install 可获取；README 明确“预览 Catalog、非完整 Basic Catalog” |
| M4 beta | `v0.5.0-beta.1` 发布候选演练；所有包版本一致；依赖里无 `workspace:` 泄漏；`npm pack --dry-run` 通过 |
| M6 RC | 真实预发布到 `next`/`rc` tag（不推进 latest），从 registry 安装到干净项目跑 Tier A 冒烟；`uni_modules` 与 npm 内容/版本核对；素材/文档/自动发布脚本就绪 |
| M7 GA | 全部门禁通过；按依赖顺序发布 `v1.0.0` 并更新 `latest`；发布后从公共 registry 安装验证；回滚/弃用/修复流程演练；记录发布证据 |
| 发布后 | 监控下载/issue/安全渠道；hotfix 走补丁版本并同步 npm 与 `uni_modules`；每季度复核 scope/维护者权限与依赖告警 |

> 上述 M0-06、M6-01、M6-02、M6-05、M7-04 的估算和验收已在 [07 实施待办](07-implementation-backlog.md) 中更新。总估算最初为 220 pd：npm 双轨发布使规划变为 223 pd（+3 pd：M0 npm 冒烟 +1、M6 双轨打包与安装验证 +2）；随后支付宝小程序纳入 Tier A 又增加 13 pd（M0 +3、M2 +2、M3 +3、M4 +1、M5 +3、M6 +1），当前总估算为 **236 pd**。支付宝专线见 [09 支付宝小程序支持专项方案](09-alipay-mini-program-plan.md)。

## 8. 风险与应对

| 风险 | 说明 | 应对 |
| --- | --- | --- |
| `node_modules` 中复杂 SFC 不能编译或条件编译失效 | 官方 `uni-ui` 能工作不代表本项目一定；H5 跑通不代表微信/App 可编译 | M0-06 用 tarball 在 CLI/Vite + HBuilderX 实测；锁定 easycom 路径与最低 HBuilderX/uni-app 版本；CI 每次发布跑 `test:package:npm`；保留 `uni_modules` 作为可靠主路径，不静默降级但问题可被定位 |
| 包名/scope 被占用或无发布权限 | 无法按计划安装路径发布 | M0 查重并确认 npm org/team、2FA/OIDC/token；包名冻结前不写死到公开文档；备选 scope 在 ADR 记录 |
| 双轨制品漂移 | npm 与 `uni_modules` 版本/组件不一致 | 同源生成、同版本、同 CHANGELOG、同一 commit 构建；CI 对比两份文件哈希与关键行为；不允许手改发布目录 |
| 许可证不适合社区/商业预期 | 当前 GPL-3.0 可能限制部分团队的采用；上游 Apache-2.0 需归属 | M0 完成 D-01；README/LICENSE 清晰；发布前核对第三方素材与 NOTICE；不把 npm 公共可发布误当成已解决许可问题 |
| 误发预发布为 `latest` / 半发布 | 用户拿到不稳定版本或依赖缺失 | 自动发布脚本顺序固定、预发布用独立 dist-tag、发布前 dry-run、发布后 registry 安装验证；记录回滚 |
| 维护者凭据泄露/供应链攻击 | 公共 npm 包具传播风险 | 最小权限、2FA/trusted publishing、lockfile、依赖审计、CI secret 隔离、外部 PR 不接触发布凭据 |
| 发布包过大/夹带源码或密钥 | 影响安装体验与安全 | `files` 白名单、`npm pack --dry-run`、tarball 自动扫描、禁止 source map/测试/密钥进入发布物 |
| 社区支持负担超出人力 | 安装问题/平台差异淹没维护者 | 文档/FAQ/Issue 模板先行；明确 Tier A 与未验证平台；先发布 alpha 收集高频问题，GA 后再扩大平台承诺 |

## 9. M0 与发布前检查清单（可直接执行）

### M0（Day 1–5，与 05 路线图同步）

- [ ] `npm whoami`/组织权限确认；确认 `@licat` scope 发布权限；检查内部候选包名 `@keliyxyz/uni-app-a2ui-core`、`@keliyxyz/uni-app-a2ui-catalog-basic`、`@keliyxyz/uni-app-a2ui-cli` 是否可用并记录在 ADR（主包名 `@keliyxyz/uni-app-a2ui` 已确认，不再变更）；确认 npm 2FA/automation token/trusted publishing 方案。
- [ ] 造最小 easycom 插件：一份放到 `uni_modules` 进 HBuilderX 工程，一份 `npm pack` 后安装进全新 Vue 3 + Vite CLI 工程；两工程都运行 H5、微信小程序、支付宝小程序、App-Vue 编译，记录日志、产物与限制。
- [ ] 在 CLI 工程验证 `pages.json` 的 `easycom.custom` 从 `node_modules` 指向实际 `.vue` 路径；同时验证按需打包与条件编译。
- [ ] 确认 `files`/`exports`/`types`/`sideEffects` 的包结构原型并通过 `npm pack --dry-run`；形成 ADR-06 与包名清单。
- [ ] D-01 许可证方向有结论，避免公开 alpha 后重许可成本变高。

### M6 RC 前（配合 06 发布清单）

- [ ] `npm pack --dry-run` 逐包检查；安装 tarball 至全新 CLI/Vite 与 HBuilderX 工程通过四端（含支付宝小程序）构建/冒烟。
- [ ] 发布到非 `latest` dist-tag（例如 `next`），用公共 registry 安装指定版本复跑相同冒烟；`npm view` 核对版本/依赖/tarball。
- [ ] npm 包、`uni_modules`、Git tag、CHANGELOG 的版本与内容一致；自动发布按 `core → catalog-basic → uni-app → cli` 顺序完成并有失败恢复记录。
- [ ] README/快速开始已同时包含 npm 与 `uni_modules` 路径；安装命令、easycom 映射、最低 Vue 3 + Vite/HBuilderX 版本准确。

### M7 GA 前

- [ ] 所有 G7 汇总门禁通过；预发布期间无未解决 P0/P1；许可证/NOTICE/安全/隐私声明审核完成。
- [ ] 发布 `v1.0.0` 到 `latest` 并按顺序验证每个包的公共安装；更新 `uni_modules`/插件市场与 GitHub Release。
- [ ] 回滚/弃用步骤（npm deprecate/dist-tag、插件市场撤回/修复版、README 提示）与负责人确认；发布后 7 天值班安排就绪。

## 10. 参考来源

- uni-app `uni-ui` 快速开始（npm 安装、easycom 自定义规则、旧 Vue CLI `transpileDependencies`、Vue 3 + Vite 说明）：<https://uniapp.dcloud.net.cn/component/uniui/quickstart.html>
- uni-app CLI 快速上手（CLI 与 HBuilderX 工程区别、HBuilderX 也可用 npm）：<https://uniapp.dcloud.net.cn/quickstart-cli.html>
- uni_modules 规范与插件 `package.json`：<https://uniapp.dcloud.net.cn/plugin/uni_modules.html>
- 制作和发布插件指南（插件 ID、隐私/权限声明、前端付费插件限制）：<https://uniapp.dcloud.net.cn/plugin/publish.html>
- 组件概述与 easycom：<https://uniapp.dcloud.net.cn/component/>
- npm 官方文档（`npm publish`、dist-tag、deprecate、scoped public packages）：<https://docs.npmjs.com/>

> 说明：npm 的具体发布/撤包规则与命令行行为会随 npm CLI/registry 政策变化；执行时以发布当日 `npm help publish`/`npm help dist-tag` 及组织设置页面为准。
