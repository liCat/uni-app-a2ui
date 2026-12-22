# Basic Catalog v1.0 组件与函数实施矩阵

> 依据：官方 Basic Catalog v1.0（`catalogId: https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json`，`protocolVersion: "1.0"`）在 2026-12-22 的原始 schema 核对，以及 [01 协议调研](01-a2ui-protocol-study.md)、[02 uni-app 调研](02-uniapp-platform-study.md)。  
> 说明：下表“默认值/枚举”来自官方 schema；标记“需核对”的细节应由 M0/M1 的官方一致性用例或参考渲染器行为确认，禁止凭印象写死。所有实现以 Tier A（H5、微信小程序、支付宝小程序、App-Vue）通过验收为 GA 门槛。

## 1. 总览

| 统计 | 内容 |
| --- | --- |
| 标准组件 | 18 个：7 个布局/结构（Row、Column、List、Card、Tabs、Modal、Divider）、5 个展示/媒体（Text、Image、Icon、Video、AudioPlayer）、6 个输入/动作（Button、TextField、CheckBox、ChoicePicker、Slider、DateTimeInput） |
| 目录函数 | 14 个：5 个校验（required、regex、length、numeric、email）、5 个格式化/文本（formatString、formatNumber、formatCurrency、formatDate、pluralize）、1 个副作用（openUrl）、3 个布尔组合（and、or、not） |
| 协议系统函数 | `@index`（不在 14 个目录函数内，模板循环作用域专用） |
| 公共信封能力 | 每个组件可能携带 `@catalogId`、`@accessibility`（label/description/live/hidden）、`@metadata`；Checkable 组件可携带 `@checks`；`id`/`component` 不加 `@`；Row/Column 直接子组件可带 `weight` |

**优先实施顺序（建议）**：

- **P0（v0.1 alpha 预览 Catalog）**：Text（纯文本部分）、Row、Column、Card、Image、List（静态与基础模板）、Button、TextField。只用于提前验证链路，**不宣称 Basic Catalog 兼容**。
- **P1（v0.5 beta 前）**：Divider、CheckBox、ChoicePicker、Slider、DateTimeInput、Icon、Tabs、Modal、Video、AudioPlayer、Markdown 完整子集、全部 14 函数 + `@index`。
- **P2（v0.9 RC 前）**：极端边界、跨端体验打磨、自定义组件 codegen 可用性、所有视觉/无障碍/安全回归。

## 2. 18 个组件逐项矩阵

### 2.1 布局与结构

| 组件 | 官方核心属性与必需项 | uni-app 实现建议 | 平台注意/风险 | 验收要点 |
| --- | --- | --- | --- | --- |
| **Row** | `children: ChildList`（必填）；`justify`: center/end/spaceAround/spaceBetween/spaceEvenly/start/stretch；`align`: start/center/end/stretch；`weight?` | `<view class="a2ui-row">` + flex-direction: row；映射 justify-content / align-items；子节点通过 `A2uiNode` 渲染 | 微信/支付宝/App-Vue 可正常 flex；`space-evenly` 兼容性需在低版本 Android WebView 与支付宝 WebView 实测；`weight` 只作用于直接子组件 | 静态/模板 children；justify/align 全枚举四端视觉快照；动态增删子项不破坏顺序；模板相对路径 |
| **Column** | 同 Row，主轴为纵向；`justify` 同枚举；`align`: center/end/start/stretch；`weight?` | `<view class="a2ui-column">` + flex-direction: column | 同上；默认容器宽度/对齐与桌面 H5 响应式策略 | 同上；嵌套 Row/Column 权重与高度自适应 |
| **List** | `children: ChildList`（必填）；`direction`: vertical/horizontal；`align`: start/center/end/stretch；`weight?` | 普通列表：`view` + flex；横向或有界区域：`scroll-view`；长列表：窗口化渲染（不改变协议语义） | 官方 `scroll-view` 不适合超长列表；`v-for` key 稳定；大量模板项需分批；动态数组更新保持局部更新 | 静态/模板列表；纵向/横向滚动；100+/1000+ 项性能基准；更新单项不重载全列表；空列表/缺路径安全 |
| **Card** | `child: Child`（单个组件 ID，必填）；`weight?` | `<view class="a2ui-card">` + 主题 padding/radius/border/shadow token；内部 `<a2ui-node>` | 阴影/圆角在小程序/App-Vue 表现一致；不要嵌套交互冲突；卡片本身不提供额外按钮 | 单子节点渲染；无子/缺引用占位；主题变量生效且 Agent 不能改色；嵌套卡片视觉 |
| **Tabs** | `tabs: Array<{ title: DynamicString, child: Child }>`（≥1，必填）；`weight?` | 自绘：横向 `scroll-view` 标签头 + 激活内容区；本地保存 activeIndex；仅挂载激活内容（或按性能评估缓存） | 小程序/App 无 A2UI 直接等价原生组件；切换 tab 不丢各自输入（值在 dataModel）；tabs 数量变化时索引修正；滚动头可访问 | 1/多标签切换；动态标题；标签增删后索引合法；键盘/读屏；不触发非激活子树的副作用（如视频自动播放） |
| **Modal** | `trigger: Child`、`content: Child`（均必填）；`weight?` | trigger 正常渲染并拦截其触发打开动作；content 在 `v-if` 遮罩层内渲染，关闭按钮/点击遮罩关闭；状态保存在节点本地 | **禁止用 `uni.showModal`**（无法承载任意 A2UI 子树）；需处理遮罩 z-index、页面滚动锁定、Android 返回键（页面级监听需避免多 Modal 冲突）、H5 Escape/焦点；与 `video` 等原生组件叠加需 M0-05 验证；**支付宝 `cover-view` 不支持嵌套/`scroll-top`**，不能照搬微信覆盖方案，需在 M3-10 给出支付宝可用降级 | trigger 点击打开、关闭后状态复位；content 内按钮 action/输入/校验正常；连续打开/关闭；surface 删除时清理返回键监听；读屏语义；四端含支付宝真机叠加验证 |
| **Divider** | `axis`: horizontal（默认）/vertical；`weight?` | 简单 `<view>`，水平 1px 线、垂直定高线；颜色/粗细用 token | 垂直分隔需父容器有确定高度/align-stretch；低版本 Android 亚像素线显示 | 水平/垂直视觉；主题色；在 Row 中垂直布局 |

### 2.2 展示与媒体

| 组件 | 官方核心属性与必需项 | uni-app 实现建议 | 平台注意/风险 | 验收要点 |
| --- | --- | --- | --- | --- |
| **Text** | `text: DynamicString`（必填）；`variant`: caption/body（默认需核对）；`weight?`。v1.0 不再允许 h1–h5，标题用 Markdown `#`–`#####` 表达 | 纯文本/标题走 `text` 组件 + 主题 class；检测到 Markdown 语法走 `A2uiMarkdown`（安全解析成 `rich-text` nodes）。支持标题、段落、粗体/斜体、列表、引用、行内代码/代码块（以规范/官方实现为准的简单子集），不支持 HTML、图片、链接 | `rich-text` 的标签/样式支持因微信基础库、支付宝小程序和 App WebView 而异，支付宝需验证 rich-text 节点/样式覆盖；不能拼接未转义 HTML；行内/块级混排在窄屏换行；`caption` 与 `body` 的字号/行高原型需统一 | 文本/动态绑定/`formatString`；标题/强调/列表/代码等子集四端快照；注入 `<script>`、`<img onerror>`、原始 HTML 被转义或忽略；超长文本换行；`@accessibility` 生效 |
| **Image** | `url: DynamicString`（必填）；`description: DynamicString`；`fit`: contain/cover/fill/none/scaleDown；`variant`: icon/avatar/smallFeature/mediumFeature/largeFeature/header；`weight?` | `<image>` 映射：contain→aspectFit；cover→aspectFill；fill→scaleToFill；`none`/`scaleDown` 需测量容器与原图尺寸（获取图片信息）后计算展示尺寸，不能在 M0 前假装直接支持；variant 提供预设尺寸/圆角 token；加载中/失败占位；`lazy-load` 可配置 | 小程序 `image` 有默认宽高（需显式尺寸）；获取图片尺寸受网络/跨域影响，CORS 需宿主允许；`description` 作为无障碍文本映射到平台支持方式；远程图片 URL 策略由宿主配置 | `fit` 5 种在各平台快照；缺 URL/加载失败占位；圆角/头像裁切；动态 `url` 更新；alt/无障碍；大图内存与懒加载 |
| **Icon** | `name`: 59 个命名图标之一 **或** `{ svgPath: DynamicString }` **或** DataBinding（必填）；`weight?` | Tier A 命名图标：库自带统一图标字体/静态 SVG 资源 + 映射表（不要依赖内置 `<icon>` 的少量类型）。`svgPath`：H5/App-Vue 可评估 `<image src="data:image/svg+xml,...">` 或 CSS mask；微信/支付宝小程序需专项尖峰（动态 SVG 渲染受平台限制） | **高风险**：若微信或支付宝小程序无法可靠渲染运行时任意 `svgPath`，可选方案：(a) 降级为通用图标/占位并上报 `UNSUPPORTED_FEATURE`（此时不得宣称全量 Basic Catalog 等价）；(b) 用 canvas 生成位图（需 M0 评估成本/清晰度/内存）；(c) 限制为命名图标集合。M0-05 必须在 5 人日内给出结论与证据 | 59 个命名图标视觉清单；未知名称回退与诊断；`{svgPath}` 各平台能力（含支付宝）结论入 ADR；主题尺寸/颜色；无障碍 label |
| **Video** | `url: DynamicString`（必填）；`posterUrl: DynamicString`；`weight?` | `<video :src :poster controls>`；默认不自动播放、不循环；提供播放/暂停/错误处理；surface 卸载或切换 Tab 时暂停并销毁 | 原生组件层级高于普通 view；`Modal`/固定定位覆盖时需 `cover-view` 或平台特例；支付宝 `cover-view` 不能嵌套/无 `scroll-top`，且不可假设具备微信同层渲染能力，M3-10 需给出支付宝可用方案/降级；多个视频不可同时自动播放；H5 浏览器自动播放策略；小程序视频域名白名单由宿主配置 | 播放/暂停/切换 URL/封面；错误占位；页面隐藏（onHide）暂停；卸载释放；四端（含支付宝）与普通布局/Modal 的叠加确认 |
| **AudioPlayer** | `url: DynamicString`（必填）；`description: DynamicString`；`weight?` | 自绘播放器（播放/暂停按钮、描述文本、可选进度），使用 `uni.createInnerAudioContext()`；同一 surface 建议只允许一个音频播放，播放新的可暂停旧的；组件卸载/隐藏时停止并销毁 | 需要宿主声明音频/网络权限；H5 首次播放必须由用户手势触发（自动播放会被拦截）；远程音频 CORS/域名白名单；播放错误码映射为可见提示；不能依赖旧 `<audio>` 的内置 UI | 点击播放/暂停/结束/切 URL；错误提示；卸载后无后台播放/定时器/回调泄漏；无障碍标签；pending/加载态 |

### 2.3 动作与输入

以下 6 个组件除 Button 外均在官方 schema 中引用 `Checkable`（可带 `@checks`）；实际字段必需项以原始 schema 为准。

| 组件 | 官方核心属性与必需项 | uni-app 实现建议 | 平台注意/风险 | 验收要点 |
| --- | --- | --- | --- | --- |
| **Button** | `child: Child`（必填，通常为 Text 或 Icon）；`action: Action`（必填：`event` 或 `functionCall`）；`variant`: default/primary/borderless；`weight?`；可带 `@checks` | 建议用重置样式的原生 `<button>` 或带 `role="button"`/键盘支持的自定义 view（M0 比较无障碍与样式一致性后定）；`disabled = action pending? / @checks 任一失败`；触发时调用 session action/func 调度；可加点击防抖避免重复触发副作用 | 原生 `<button>` 在小程序有默认样式与 `open-type` 差异，必须重置；纯 view 在 H5 键盘/读屏语义要补齐；Button 的子节点若为 Icon 需保留无障碍标签来源；异步 pending 时用户反馈 | variant 三种主题快照；事件 action 出站字段完整；functionCall 本地/远程；`@checks` 失败自动禁用；点击后 pending/错误恢复；同一按钮重复点击策略；子节点 Text/Icon 正确渲染 |
| **TextField** | `label: DynamicString`（必填）；`value: DynamicString`（必填，通常绑定 `{"@path":...}`）；`placeholder?: DynamicString`；`variant`: longText/number/shortText/obscured（默认 shortText）；`weight?`；可带 `@checks` | `variant=longText` → `<textarea>`（auto-height/rows 控制）；其他 → `<input>`；`number` → `type="number"`/`digit` 按平台；`obscured` → `password`（可评估显示切换，但默认不改变 schema 语义）；`:value` + `@input` 写回受控 dataModel；错误信息在 touched/提交或 `@checks` 失败时展示 | **v1.0 要求 value 必填**：无绑定时用户输入无法进入模型，需校验拒绝或明确报错，不静默降级为本地值；`number` 仍以 DynamicString 传输（校验/转换按 schema）；输入事件频繁，避免整页更新；失焦/键盘弹起时页面滚动；多行高度；剪贴板/IME 组合输入；**支付宝 `input` 1.9.0+ 提供 `controlled` 属性（value 完全受 setData 控制），且微信/支付宝聚焦态 input/textarea 可能是原生组件**，M3-10 需验证受控写回、光标/焦点保持与键盘弹起 | 4 种 variant 四端表现；受控取值与外部 `updateDataModel` 同步；输入只改本地模型不发包；必填/邮箱/长度/数值等 `@checks` 展示与按钮联动；焦点保持；disabled/键盘类型；超长与清空；支付宝快速输入+中文 IME 不丢字/不跳光标 |
| **CheckBox** | `label: DynamicString`（必填）；`value: DynamicBoolean`（必填）；`weight?`；可带 `@checks` | 自绘或 `checkbox-group` + `checkbox`，绑定 `:checked`，点击切换写回 boolean；label 可点击切换；错误态与禁用态 | A2UI `value` 是布尔，不是字符串；避免与 `ChoicePicker` 多选混淆；原生 `checkbox` 样式重置；`@checks` 为 false 时是否禁用编辑/仅显示错误需按规范确认；点击 label 不应双触发 | 勾选/取消写回模型；绑定到同路径的其他组件同步；动态 label；`@checks` 错误展示；键盘/读屏；快速连续点击状态不错乱 |
| **ChoicePicker** | `options: Array<{label: DynamicString, value: string}>`（必填）；`value: DynamicStringList`（必填，字符串数组）；`variant`: mutuallyExclusive/multipleSelection（默认 mutuallyExclusive）；`displayStyle`: checkbox/chips（默认 checkbox）；`filterable?: boolean`（默认 false）；`label?: DynamicString`；`weight?`；可带 `@checks` | checkbox 样式：自定义可点击行或 `checkbox-group`；chips：换行排列的可点击标签；mutuallyExclusive 选中新值后模型写成 `[value]`（取消选中可写 `[]`，需核对）；multipleSelection 切换数组项；`filterable` 提供本地搜索输入，按 label 过滤（大小写/本地化策略固定并测试）；空选项/无匹配占位 | 两种 variant × 两种 displayStyle × filterable 组合较多，拆成可单测的纯状态函数；动态 options 更新时保留仍存在的选中值，处理已消失的选中值（需核对规范/参考行为）；chips 在窄屏换行；小程序 `checkbox-group` 事件值类型；label 的 `aria` 关联 | 4 组主组合 + filterable；单选写单元素数组、多选可多值；取消/清空；选项 label 动态绑定；选择后 action context 取到最新值；键盘/读屏；超 50 项滚动性能 |
| **Slider** | `value: DynamicNumber`（必填）；`max: number`（必填）；`min?: number`（默认 0）；`steps?: integer`（≥1，离散分区数）；`label?: DynamicString`；`weight?`；可带 `@checks` | `<slider :min :max :step :value="displayValue" @changing @change>`；`steps` 存在时 `step=(max-min)/steps`（需与官方参考行为核对“步数 vs 分段数”语义及最小步长限制）；拖动中仅本地显示，变更节流/结束时写回模型（或 `changing` 节流写回并由测试确定）；展示 label 与当前值 | 小程序/App `<slider>` 的 `step` 要求正数且可能有最小粒度/浮点误差；`value` 超出 min/max 时钳制或报错需核对；label/value 对齐；不同平台拖动手感和事件频率差异 | min/max 默认与边界；steps 离散值吸附（含小数）；拖动不卡顿/不刷整页；外部更新值同步；`@checks`；禁用/无障碍；与 action context 联动 |
| **DateTimeInput** | `value: DynamicString`（必填，ISO 8601 日期/时间/日期时间；未设置用空串）；`enableDate?: boolean`（默认 false）；`enableTime?: boolean`（默认 false）；`min?`/`max?: DynamicString`（ISO 8601 date/time/date-time）；`label?: DynamicString`；`weight?`；可带 `@checks` | 根据 enableDate/enableTime 组合：date→`picker mode=date`；time→`picker mode=time`；两者都开→日期/时间两个 picker 按同一模型拼接；两者都关→只读/提示（需核对官方行为）；`min`/`max` 传递到 picker start/end 并二次校验；统一 ISO 格式化/解析工具 | **高风险**：uni `<picker>` 无 date-time 单控件；支付宝小程序 `picker` 的 date/time 模式可用，但 UI/交互有平台差异（如 Android 从中间弹出），`min/max` 传递与返回格式仍需真机核对；ISO 8601 与时区/本地时间转换；只选日期时是否写 `YYYY-MM-DD`、只选时间是否写 `HH:mm`、date-time 的分隔符/秒/时区偏移需以官方 schema/参考实现测试为准；`min/max` 为动态值；不同平台 picker 对 start/end 格式要求不同 | date/time/date+time 三类用例与 ISO 值断言（四端）；min/max 约束；动态 label；清空/未设置；时区模拟测试；`@checks`；读屏与本地化显示；平台 picker 返回值转换 |

### 2.4 通用横切要求（18 个组件都要满足）

1. **Node 合成**：所有组件可被静态分发器实例化，支持在 Row/Column/Card/List/Tabs/Modal 中嵌套，支持作为模板 `componentId` 及被多次实例化。
2. **动态属性**：所有声明为 Dynamic* 的属性都支持字面量、`@path`、`@call` 三种输入；异步函数有 pending 占位/旧值策略；属性缺失/类型不符时按 strict 报错或占位，不把 `undefined` 直接传给原生组件。
3. **无障碍**：`@accessibility.label`、`description`、`live`、`hidden` 映射到 H5/微信/支付宝/App 可用的语义属性；无显式值时从可见文本推断；输入/按钮/选择控件必须可被读屏操作。平台不支持的 ARIA 特性记录到兼容表，不静默宣称。
4. **主题**：颜色、字体、间距、圆角、阴影全部来自 tokens/类；禁止随 Agent payload 注入 CSS 字符串或任意颜色。
5. **生命周期**：组件 `unmounted`/Tab 切换/Modal 关闭/surface 删除时释放媒体、监听器、定时器和未决 UI 状态；避免后台播放与内存泄漏。
6. **错误隔离**：单个组件渲染异常由节点级错误边界捕获并显示降级占位，兄弟节点与 surface 保持可用；错误上报宿主诊断回调。
7. **测试契约**：每个组件至少具备：默认/全枚举快照或像素基线、动态绑定/函数输出、输入写回（适用时）、@checks（适用时）、无障碍属性、边界/错误状态、四端快照或真机记录（支付宝可按结构化验收清单留证）。

## 3. 14 个目录函数 + `@index`

### 3.1 校验函数（returnType: validationResult）

这些函数默认 `allowedCallers: rendererOnly`，只读输入并返回 `{valid:true}` 或 `{valid:false, ...}`；参数不可修改模型。

| 函数 | 参数（`args`） | 语义/实现注意事项 | 测试要点 |
| --- | --- | --- | --- |
| `required` | `value`（任意，必填） | 判断非 null/undefined/空。`false`/`0` 是否视为“已提供”、空数组/空对象/空字符串的判定须与官方一致；不把 `"false"` 当空 | null/undefined/""/[]/{}/false/0；动态绑定与 `formatString` |
| `regex` | `value: DynamicString`、`pattern: string`（必填） | 用 **A2UI regex 方言** 而非直接信任任意 JS RegExp。按规范：Unicode 模式、无 flags；仅允许字面量/字符类/常见转义/捕获与非捕获组/非嵌套正向和负向前瞻/分支/有界量词；禁止反向引用、后行断言、命名组、`\p{...}` 等；长度上限 256 code points；被测值上限 4096；静态回溯安全检查，超限/不支持返回 `EXPRESSION_ERROR`；可封装受控解释器而非 `new Function` | 官方正例/反例；长短边界；ReDoS 样本如 `(a+)+$`、`(a?){1000}...`、`(a|ab)*c`；Unicode；无效 pattern |
| `length` | `value`（string 或 array）、`min?: integer`、`max?: integer`（必填 value） | 对字符串按 code points 还是 UTF-16 length 需与官方实现/规范核对；数组按元素数；边界 inclusive；未提供 min/max 时按规范；负数/非法参数报错 | 空/边界 min/max/inclusive；emoji 等 surrogate pair；数组；非法参数 |
| `numeric` | `value: DynamicNumber`、`min?: number`、`max?: number` | 数值范围校验，处理 NaN/Infinity 与字符串强转规则；边界 inclusive；空值处理按官方 | 正常/边界/非法数值/动态绑定；与 and/or/not 组合 |
| `email` | `value: DynamicString`（必填） | 邮箱规则以官方参考/一致性用例为准，避免私自用过度严格或宽松正则；不做网络校验；返回结构化结果 | 有效/无效样例；空值；Unicode/本地部分是否允许按用例 |

### 3.2 格式化与文本函数（returnType: string）

这类函数依赖 locale 或设备能力，需统一 `LocaleProvider` 与可测试的时钟/时区。

| 函数 | 参数（`args`） | 语义/实现注意事项 | 测试要点 |
| --- | --- | --- | --- |
| `formatString` | `value: DynamicString`（必填） | 解析 `${...}` 插值；绝对/相对路径；函数调用仅具名参数；支持嵌套插值；`\${` 转义字面 `${`；非字符串值转换见规范；不能支持任意 JS 表达式；`${...}` 内函数解析到外层 formatString 的 catalog；系统函数无 catalog | 路径/相对作用域/嵌套函数/字面量转义/对象数组转换/非法表达式错误码/循环依赖/长度深度限制 |
| `formatNumber` | `value: DynamicNumber`、`decimals?: DynamicNumber`、`grouping?: DynamicBoolean`（必填 value） | 使用 locale provider 做小数位与分组；decimals 缺省语义（按 locale 0 或 2）需按官方描述；负数、四舍五入/舍入模式、NaN/Infinity 处理需固定；小程序若缺 `Intl.NumberFormat` 使用内置 locale 数据（v1 至少 zh-CN/en-US 可插拔） | en-US/zh-CN；0/2/多位小数；分组开/关；负数/大数/舍入；无 Intl 环境回退 |
| `formatCurrency` | `value: DynamicNumber`、`currency: DynamicString`（ISO 4217）、`decimals?`、`grouping?`（value/currency 必填） | 轮次 currency 符号/位置/小数位/分组，不依赖宿主默认浮点误差；KRW/JPY 等 0 位小数与 USD/EUR 2 位规则通过 locale/CLDR 数据；非法币种给出可解释错误/回退；处理负数 | USD/EUR/CNY/JPY/KWD 等；decimals 显式覆盖；grouping；非法代码；与 formatString 嵌套 |
| `formatDate` | `value: DynamicValue`、`format: DynamicString`（TR35 模式；必填） | 支持 schema 列出的 token：`yy`/`yyyy`/`M`/`MM`/`MMM`/`MMMM`/`d`/`dd`/`E`/`EEEE`/`h`/`hh`/`H`/`HH`/`mm`/`ss`/`a`；月/星期名称依 locale；value 接受 ISO 字符串/时间戳/Date 语义按规范；时区策略需说明（本地时区或 UTC，按官方测试）；非法日期返回可预期结果 | 每个 token；MMM/MMMM/E/EEEE 在 zh-CN/en-US；午夜/正午 12h；闰年/月末；时区固定测试环境；非法输入 |
| `pluralize` | `value: DynamicNumber`、`other: DynamicString`（必填）、`zero/one/two/few/many?` | 明确 zero=0/one=1/two=2 优先于 CLDR 类别；无显式覆盖时按 CLDR cardinal 规则与 locale，回退必须为 `other`；支持 locale 至少 en/zh-CN，可插拔其他数据；浮点数/负数按 CLDR 处理 | 0/1/2/5/1.5/-1；显式覆盖优先；en/zh-CN；缺 other 报错；与 formatString 组合 |

### 3.3 副作用函数（returnType: void）

| 函数 | 参数 | 语义/实现注意事项 | 测试要点 |
| --- | --- | --- | --- |
| `openUrl` | `url`（uri 字符串、DataBinding 或 FunctionCall；必填） | Catalog 明示 `requiresUserActivation:true`，按规范其 `allowedCallers` 为 `rendererOnly`；仅在真实用户点击的 action 中执行，在属性绑定/校验/`callRendererFunction` 中拒绝（`EXPRESSION_ERROR`/`INVALID_FUNCTION_CALL`）；core 做 URL scheme 策略检查；平台适配器决定打开浏览器/App 内置页/复制链接提示；失败按 `EXECUTION_ERROR`（本地动作失败）处理 | 手势成功打开；非手势被拒；`javascript:`/`data:`/`file:` 被拒；小程序降级提示；失败返回错误；不泄露敏感 URL 到日志 |

### 3.4 布尔组合函数（returnType: boolean）

| 函数 | 参数 | 语义/实现注意事项 | 测试要点 |
| --- | --- | --- | --- |
| `and` | `values: DynamicBoolean[]`（必填） | 先对每个元素应用 DynamicBoolean 强转（含 ValidationResult → `.valid`）；返回布尔；空数组语义、求值是否短路需与官方测试核对；作为 CheckRule.condition 时外层 false 转成带 message 的 ValidationResult | 空数组/全真/含假/ValidationResult/字符串数字/null 强转 |
| `or` | `values: DynamicBoolean[]`（必填） | 同上；返回值类型 boolean | 同上 |
| `not` | `value: DynamicBoolean`（必填） | 先强转再取反；不得把对象直接当 truthy 处理 | 布尔/ValidationResult/字符串/数字/null |

### 3.5 协议系统函数

| 函数 | 参数 | 语义/实现注意事项 | 测试要点 |
| --- | --- | --- | --- |
| `@index` | 可选 `offset: number`（默认 0） | 不在 Catalog 14 函数中；仅 template iteration 的 Collection Scope 可调用；嵌套列表取最内层；`offset` 为结果加偏移（如 1-based）；在根作用域静态调用 → `VALIDATION_FAILED`；在 `${...}`/动态解析中调用 → `EXPRESSION_ERROR`；在 `callRendererFunction` 中调用 → `EXECUTION_ERROR`；不能自定义同名 `@` 函数 | 单层/嵌套列表；offset；无循环各场景错误码；动态列表增删序号更新 |

### 3.6 函数横切验收

- **参数校验**：必填、类型、额外属性拒绝或宽松模式处理（由 schema 决定），错误带函数名与调用路径。
- **调用者权限**：`allowedCallers` 默认 `rendererOnly`；`agentOnly` 不可出现在 UI 属性/校验/动作；`rendererOrAgent` 与 `requiresUserActivation` 按规范组合校验；错误码准确。
- **无状态/纯函数优先**：除 `openUrl`、宿主可注入的时钟/locale 外，函数应可确定性测试；不要隐式依赖全局时区/系统语言（由 `LocaleProvider` 注入）。
- **locale 与平台回退**：M0 验证各端 `Intl` 支持；提供内置轻量 locale 包与扩展机制，确保同一输入在不同端得到同格式结果；若某 locale 数据未内置，明确回退 `en-US` 或 `zh-CN` 并在诊断中提示，不静默乱码。
- **函数注册可扩展**：宿主注册自定义函数走相同权限/校验/错误模型；`formatString` 内解析遵循调用方 catalog 规则。

## 4. 官方 Basic Catalog 兼容性声明口径

当且仅当以下条件全部满足时，v1.0 才对外宣称“支持 A2UI v1.0 Basic Catalog”：

1. 18 个组件的所有 schema 属性/必需项/枚举与默认值行为通过官方用例与项目契约测试；
2. 14 个目录函数 + `@index` 通过一致性测试，包括错误码、强制转换、权限与异步处理；
3. Tier A 四个平台（H5、微信小程序、支付宝小程序、App-Vue）均达到上述结果，并且无隐藏“仅 H5 可用”的必需属性（特别是 `Icon.svgPath`、Markdown 子集、`TextField` 受控输入、`DateTimeInput` 组合模式、`Modal`/`Video` 叠加等高风险项必须有明确结论）；支付宝不得因 `uni-automator` 不支持而被省略自动化/人工证据；
4. `supportedCatalogIds` 使用官方 `catalogId`，Catalog schema 与上游固定 commit 的差异报告为空（仅允许不改变行为的本地打包/元数据说明）。

若 M0/M3 发现某平台无法达到其中一项：

- **不冒充官方 Catalog**：发布使用带版本后缀的预览/子集 Catalog ID（例如 `https://<项目域名>/a2ui/catalogs/uni-app-preview/v1/catalog.json`，最终域名 M0 决定），Agent 必须按该 Catalog 生成；
- 在 README、插件市场页与 `package.json` 平台字段明确列出已支持/降级项；
- 把该差异登记为已知限制并纳入后续里程碑，而非在组件内部悄悄糊弄过去。
