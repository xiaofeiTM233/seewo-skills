# TSX 原生课件布局

codemode 支持纯函数组件、循环与 TypeScript/TSX（含无 JSX 类型标注），无需 import，不用 React/DOM/CSS/第三方库。自由组合节点，不默认套 PageFrame 或读样例；内置 `createCoursewareDesign` 可直接调用，仅打算使用预设快捷组件时再按需读[组件 API](components.md)（不猜未声明标签）。

每次 `tools.courseware_edit` 独占一项 `insertSlideLayout`（追加用 `anchor:{kind:"end"}`），传完整 `page:{schemaVersion:2,title,theme,root,animationPlan}`（root 为 TSX 布局树，旧 row/column JSON 已移除）。动画与过渡按[教学动画](animations.md#生成)随页写入，仅明确静态省略。参不清按[调用课件能力](../SKILL.md#调用课件能力)查 `edit.insertSlideLayout`。

## 调用前检查

逐层算可用空间：主轴可分配尺寸 = 父容器内尺寸 − 流内固定项 − 各段间距，内边距只扣一次。等分余宽用并列 `grow:1`，不要让百分比占满后再加 gap。绝对定位按实际父框核对偏移加宽高；图片、独立图注与间距分别计入。原生文字四边各有 10 个逻辑单位内边距。遇 `SHORT_TEXT_WRAP` 先核对是否有意折行，再用提示宽度局部调整并检查邻居，不为提示重插整页。

编号、短标签让原生文字自行定宽，正文占余宽。多行列表可给编号统一的 `minWidth` 作对齐起点，较长编号仍能展开，例如：

```tsx
<flex key="step" direction="row" align="start" gap={12}>
  <text key="number" box={{minWidth:44}}>2</text>
  <text key="instruction" box={{grow:1}}>先写出判断依据，再与同桌核对。</text>
</flex>
```

- **页框与无页脚约束**：从 720 扣上下边距、实际标题区与各段 gap。全篇不绘固定页脚、页码/总页数、底部教材/署名栏或装饰性进度条，不留空页脚带，也不迁至页眉/角标（`PageFrame` 不传 `section`/`footer`/`footerHeight`/`footerRule`）。`pageKey`、页序与总数仅用于 STORY/工具；教材定位按需封面单独说明一次，普通素材的必要来源可就近说明，教材配图按[教材原图优先](design.md#教材原图优先)处理图注和出处。标题用具体问题或内容，去无意义英文眉题、章节序号、套话与口号，保留真实题号、操作步骤与互动导航。
- **字号、弹性与高度**：字号下限与出血容差见[主题与自动调整](#主题与自动调整)。横向余栏用 `box={{grow:1}}`（显式 basis/width 优先）；仅同维对照默认等高，避免满高空卡。文字/标签/图注优先自动高度（16 号单行图注含内边距约 40 高，28 号标签未必放进 40 高），图注就近用剩余宽度，教材配图按[图注规则](design.md#教材原图优先)省去版本信息，超预算先改分栏或拆页，不删必要正文。
- **节点写法与排错**：`text` 只放字符串或 paragraphs/runs；背景用兄弟节点 `shape`（如 `shapeType="rect"`）；数学比较符放字符串表达式内如 `<text key="condition">{"Δ > 0 时有两个不相等的实数根"}</text>`；装饰留画布内，出血用素材裁切。独立科学图可标 `const diagram: CoursewareDiagram = {...}`，多边形 `vertices` 为 3–12 个点 ID。按报错 key、行列与约束修正，只重试未成功页，不可插测试页探测能力。

## 组件与约束

- `flex`：`direction` 为 row/column（默认 column，gap 默认 24），支持 wrap、align(start/center/end/stretch)、justify(start/center/end/space-between)、gap、padding（单数字，非四边对象）；`lockedSpacing` 锁该容器 gap/padding，正文内可用独立 flex 保有限适配。
- `stack`：叠放，子节点用 `box` 的 x/y/width/height 定位；装饰先于正文且 key 分开，正文防遮挡。
- `text`：字符串 children、显式 `paragraphs` 与 `design.paragraph(...)` 均自动规范化换行并原生支持行内 `$...$` 公式（如 `{"已知 $\\frac{x+1}{2}=\\frac{3}{4}$，求 $x$"}`，转义用 `\$`，金额 `$100` 不误触发）；显式换行用 `{"第一段\n第二段"}`。段落 `align` 用 `Left/Center/Right/Justify`，与 flex 的小写对齐值不同。富文本用 `paragraphs`，不能与文字 children 共用，勿用 `<text>{节点}</text>` 包布局节点。纯文本 run 禁裸写 `\frac{`、`\sqrt{`、`$$`（`RAW_LATEX_IN_TEXT`）及数学斜杠分式如 `= 1/2`、`y = k/x`、`π/2`、`2π/ω`、`±√3/2`、`(x+1)/2`（`PLAIN_SLASH_FRACTION`）。
- `formula`：EN 原生可编辑公式（`MathFormula`），`latex` 接受单行字符串或 ≤ 16 行数组，支持 `role`/`group`/`lockedFont`/`style.fontSize`/`style.color`（支持主题 token）；独立分式/繁分式/根式/多行推导优先 `<formula>`，未设 `box.width` 自动贴自然宽；不支持 `\begin{cases}`/`\begin{array}`，多行改 `latex={[...]}`。
- 行内分式与中文混排：`<text>`/`paragraphs`/`design.paragraph(...)` 内写 `$...$`（或 `<MathText>` / `{ formula: "\\frac{x+1}{2}" }` run），按行宽折行、基线对齐并拆为同 `key` 动画绑定的原生 `Text` + `MathFormula`。简单幂次/角标（`x²`、`aₙ`）优先原生 `baseline` 上下标。
- `image.source`：已登记 `{ kind: "asset", assetId }` 或本地 `{ kind: "file", path }`（PNG/JPEG/WebP/GIF 授权读取登记，SVG 按[静态图接入](subject-integration.md#静态图)转 PNG）。`fit` 支持 `contain`（不裁切）与 `cover`（默认居中，`focus={[0.7,0.3]}` 设 0–1 焦点），`style={{opacity:0.5}}` 调透明度。
- `vector`：受限几何/曲线转透明图并存源，标注用原生 text，见[矢量图解](vector-graphics.md)。
- `shape`：`rect`/`ellipse`/`roundRect`/`line`/`arrow`/`doubleArrow`/`triangle`/`diamond`/`bracket`/`brace`，原生可编辑图形。
- `diagram`：[理科绘图](math-visuals.md)结构化对象，输出图片并存源。

每节点须页内唯一 `key`。`box` 支持宽高/百分比/min/max/grow/shrink/basis/`position:'absolute'`/x/y（Yoga 子集，非任意 CSS）；横排 `grow>0` 无 width 默认 `basis:0, shrink:1`（显式优先），纵排按内容基准分配。TSX 结果直接为布局节点（非 React 元素，不访 `.props`，直接改 `box`/`style`/`children`）。普通文字不设固定高，固定高仍检溢出；超限按报错 key、行列与约束先修高/间距/父分配，再换版或拆页，不删正文或标 caption 绕过。

## 公式能力与回退

TSX 直接属性写 `latex="\frac{1}{2}"`，JS 字符串写 `latex={"\\frac{1}{2}"}`；遇 `FORMULA_UNSUPPORTED` 先在内存查 `latex` 仅留单反斜杠，不插探测页或原样重试。首次写公式复用 `edit.insertSlideLayout` 说明（旧版查 `courseware_edit` 是否含 `Native EN formulas are supported in insertSlideLayout`）；说明不明或仅见 `root: unknown` 时仅内存探测，得 `kind: "formula"` 即继续：

```tsx
const node = <formula key="formula-probe" latex="\frac{1}{2}" />;
if (node.kind === "formula") text({ kind: node.kind, latex: node.latex });
```

仅以下情况对受影响公式改用原生 `<text>`、水平 `<shape shapeType="line" direction="right" />` 和 `baseline` 上下标并交付简记原因：① 工具明确不支持或内存探测拒绝 `<formula>`（整页避用 `<formula>`/`<MathText>`/`mathRuns`/`$...$`）；② 诊断明确当前公式不受原生支持且无法改写（如纯中文分子/分母分式）。他错按[局部修复](#失败后的局部修复)处理。

## 原生箭头与标注图形

简单关系与标注优先 `shape`，不生图或拼小图形。`arrow` 单向、`doubleArrow` 双向；`line`/`arrow`/`doubleArrow` 支持 `direction`：`right`/`left`/`up`/`down`/`upRight`/`downRight`/`upLeft`/`downLeft`（箭头默认 `right`，`line` 默认 `upRight`，水平/垂直线须显式指定）。水平线居中高、垂直线居中宽、斜线连角点，盒子宽高须留足方向长度防退化为点。

`shape.style` 支持 `strokeColor`/`strokeWidth`/`strokeDash`（solid/dashed/dotted）/`opacity`，填充用 `backgroundColor`；line/箭头/括号默认开放无填充。描边优先 `$accent`/`$line`，普通箭头建议 2–4 逻辑单位。`bracket`（左方括号）/`brace`（左花括号）归纳相邻信息，`triangle`/`diamond` 作提示/判断标记不代文字。标注放独立原生 `text`，箭头两端留隙避穿字，虚实线仅解释关系差异；不承诺吸附、避障、随动或内置文字，复杂关系用 `vector`/`diagram`。

## 主题与自动调整

主题：`academic`/`navy`/`red-gold`/`ink`/`bright`（视觉与配色见[运行时主题与配色变化](design.md#运行时主题与配色变化)）。颜色 token：`$background`（页底）、`$surface`（内容底）、`$ink`（主文）、`$muted`（次文）、`$accent`（强调）、`$onAccent`（`$accent` 实底文字）、`$accentSoft`（柔和强调底）、`$decorative`（装饰）、`$line`（分隔），由主题解析，不在组件复制色表。

1280×720 逻辑单位（他布等比）：普通主题自动缩字 body 28→26→24、title 40→36→32，caption 默认 16 不缩字；`bright` 正文 32→30→28、标题 40→36→34；低年级用他主题设 `bodyMinimum:28` 或更高（只提下限）。未设字体按角色解析并记录回退，测量输出同字体，勿写死 Arial。

根页框 gap/padding 稳定，正文内未锁定间距按 100%→85%→70% 适配，再按 `role+group` 缩字（默认 `group:"page"`）；显式 `fontSize`/`lockedFont` 只锁本节点。画布内容器/边距越界、≤ 4 逻辑单位轻微出血（`GEOMETRY_MINOR_OVERFLOW`）与显式小字号（`FONT_BELOW_RECOMMENDED`）仅记入 `layout.diagnostics`/`staticAdvisories`，写入成功并随既有抽查判断，**不因此重试、提前截图或重排**；文字放不下、明显裁切与非法字号（`staticIssues`）仍阻断，必须修正。

段内重点用 `paragraphs`/`runs`（`**重点**` 不变粗，`<b>`/`<mark>` 不支持）。run 支持 `bold`/`italic`/`color`/`fontFamily`、`backgroundColor`（词级底色，TSX 支持 token，高亮优先 `$accentSoft` 配 `$ink`，异于框 `style.backgroundColor`）、`underline`（布尔）、`baseline`（`normal`/`superscript`/`subscript`），随段换行；取消用 `backgroundColor:"rgba(0,0,0,0)"`、`underline:false`、`baseline:"normal"`，上下标留正文基准字号由 EN 处理。强调策略见[正文富文本与重点标注](design.md#正文富文本与重点标注)。

```tsx
const quote = (
	<text
		key="quote"
		paragraphs={[
			{
				runs: [
					{ text: "先观察", bold: true, backgroundColor: "$accentSoft" },
					{ text: "，再用证据解释。", underline: true },
				],
				lineSpacing: 1.2,
				spaceAfter: 12,
			},
			{ runs: [{ text: "颜色、声音与动作共同构成画面。" }] },
		]}
	/>
);
```

确认本课件内容写入成功后，从 `layoutReadback.status==="returned"` 的 `summary.slideId` 或 `applied[0].slideIds` 唯一项保存真实页 ID（含静态页）。两处冲突、多项或缺少可用 ID 时停止截图和依赖写入，回读 manifest 与目标页核实位置和内容，不按草稿标题猜 ID，不重复插页。

普通新建布局页可省略 `operationId` 与 `expected`，由工具按准备时的版本校验（含视频页按视频规则）。下一步依赖版本时用本次 `nextExpected`，缺失先回读。

`insertSlideLayout` 返回 `layoutReadback` 与顶层 `animation`（原位在 `applied[].animation`），按[动画回执](animations.md#失败撤销与交付)分记；用 `text({...})` 输出必要字段不预 `JSON.stringify`。硬限：单页 200 节点/12 层、单文字 4000 字、128 段、每段 128 runs；不一次超大提交拼全篇。

## 失败后的局部修复

**批次暂存与页级容错**：建空白课件与搜图分开提交（建完存 ID 正常结束再搜图）。每批先在同一次 codemode 用 `store(key,value)` 存本批展开参数（含 `animationPlan`）、课件 ID 与下页位置（只存图片 `assetId`/`path` 不存 base64；单条 ≤ 262,144c、总 `store` ≤ 1,048,576c，成功页可用 `store(key, undefined)` 清理），再逐页 `try/catch` 写入：失败存进度与诊断后立即停批并正常结束（循环用 `break`；辅助函数返回失败时调用方也须停止，先修共享约束再续批）（**勿再 `throw`** 丢进度，勿把捕获错报成功）。`store` 仅脚本正常结束时持久化且不证已写；下一轮 `load(key)` 仅修失败页，超时/崩溃或草稿缺失先查实际文档。编译拒绝时 `store` 未执行，按 `draftId` 修复；`// @options:` 只放首行，不复制进补丁。

**修复不得删减原方案**：保留共享 `backgroundElements`、本页装饰、配图 `source`、完整 `animationPlan`（仅过渡缺 `steps` 补 `steps:[]` 留 `transition`）与 HTML 路径/交互/反馈/`verification`，并对照原稿与 STORY/DESIGN 自检。背景放错位置按[组件 API](components.md#课件级风格与语义富文本)迁移，勿设 `includeBackground:false` 绕过；互动校验失败修动作/反馈，勿删验证或改静态页。

- **参数未派发**：按报错路径和约束只改错项，信息不足再查对应主题。
- **TSX 编译错**：看 diagnostics 原始行列、excerpt 光标与 related 开括号，先修括号/逗号等语法。宽高放 `box` 内（`box={{width:370}}` 非 `<stack width={370}>`），`theme="academic"` 非 `theme:`。未过编译未执行，不重做教材/风格/成功页。
- **未写布局错**：`load` 当前页树，按诊断 `key` 修 `box`/gap/padding/父分配并只重试本页；文字高不足先去固定高，容器溢出按余高调主辅不盲目缩字，只输出补丁与摘要，不把节点 `key` 当 `elementId`。
- **已写页问题**：用真实 `elementId` 原位修复（见[编辑](editing.md)），不重插同一页，不覆用户修改。
- **脚本与业务回执**：即使正常返回也要核对各项 `applied`、`preparation`、`contentStatus` 和动画状态。脚本抛错或捕获后，结合 `BUSINESS_WRITE_RECOVERY` 分清已完成、未执行和待核实项。`completed` 未回滚，复用 `resource.id` 续做，不重建课件。
- **写入未知**：取消、超时或缺确定回执时停止相关写入。有原 `operationId` 就在同一课件查 `operation-status`，再核对实际页。仍不明则记录待核实，不换 ID 重放或放宽文件权限。

编译拒绝含 `draftId` 时，宿主已在本 Session 保存未执行原稿，下次 codemode 只提交一行补丁指令（JSON 换行写 `\n`）：

```javascript
// @courseware-repair: {"draftId":"<本次回执的 draftId>","edits":[{"oldText":"<精确且唯一的原文片段>","newText":"<修正后的片段>"}]}
```

每项替换须唯一匹配（含糊补上下文），按序应用 1–20 项；保首行 `// @options:`，勿在指令后追加代码。补丁仍走原编译、沙箱与权限；再失败用新 `draftId`，同原稿仅允许尝试一次防重复写入；草稿未保存/不可见时依诊断修源稿，不臆造 ID。

同页同类阻断最多两轮定向修复；仍失败则简化局部结构（单栏、自动高、减嵌套与固定尺寸），仍保留完整教学内容、装饰、动画与互动，不连续猜尺寸或提前截图探未写布局。固定宽度的圆标或短标签优先用自动宽，避免窄固定宽触发 `TEXT_OVERFLOW`。
