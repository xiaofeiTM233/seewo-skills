# 可选布局组件 API

启用内置 en-courseware 后由原生 codemode 扩展注入，直接写 JSX（无需 import/React/第三方库），仅展开为现有 flex/stack/text/shape/image 节点，不建页、不自动绑动画。

各组件须传页内唯一 `key`（派生 `${key}-title`/`${key}-image` 等，防重名），`location` 自动注入。仅 `PageFrame`/`QuotePanel`/`StepMarker`/`ConclusionBand` 四个容器接受 `children`（内文字用 `<text>` 包裹，不传裸字符串）；`SectionHeading`/`ImagePanel`/`CornerMotif`/`VectorGraphic` 为叶子组件，编译与运行时均拒绝 `children`。除根页框外，`box` 接受[布局](layout.md)约束。

| 组件 | 必填参数 | 可选参数 | 输出与使用范围 |
| --- | --- | --- | --- |
| `PageFrame` | `key`、`title:string` | `section:string`、`footer:string`、`margin`、`headerHeight`、`footerHeight`、`titleRule`、`footerRule`、`children` | 根页框；默认边距 64、标题 0–120、正文 120–656、无页脚（margin 40–160、headerHeight 80–240、footerHeight 40–100）。常规不传 section/footer/footerHeight/footerRule；单独 section 不触发页脚也不补“课堂活动”，仅显式非空 footer 留自定义页脚（默认高 60）。短线默认关、不自动加角饰，不传 box；特殊封面直组原生节点。 |
| `SectionHeading` | `key`、`title:string` | `eyebrow:string`、`box` | 独立标题区（小字、标题、短线）；PageFrame 已内置勿重复加。叶子组件。 |
| `QuotePanel` | `key` | `source:string`、`variant:"plain"\|"rail"\|"soft"`、`box`、`children` | 默认 rail 仅侧线（随引文高）；plain 无底无侧线，soft 加浅底；含正文容器与可选来源（不自动核验）。 |
| `ImagePanel` | `key`、`assetId:string` | `caption:string`、`height:number`、`fit:"contain"\|"cover"`、`focus:[number,number]`、`opacity:number`、`box` | 宽随容器、图高默认 330（图注另占高），叶子组件。cover 默认居中，`focus` 0–1 设源图焦点，`opacity` 0–1；精确科学图常用 contain。 |
| `StepMarker` | `key`、`number:string`、`title:string` | `box`、`children` | 编号区宽 56（数字自然高、背景椭圆随高伸展），右为标题与正文；`number` 用短步骤号如 `"1"`，不自动连线或加动画。 |
| `ConclusionBand` | `key` | `label:string`、`variant:"plain"\|"soft"`、`box`、`children` | 默认 soft 柔和强调底，plain 无底无内边距；适合问题/结论/反馈/支架，不强制占满余高。 |
| `CornerMotif` | `key` | `theme`、`box` | 默认 132×44 局部原生角饰（ink/red-gold 叶形，余几何圆点）；PageFrame 不自动加，按主题显式用，叶子组件，不代主图。 |
| `MathText` | `key` | `role`、`group`、`box`、`style`、`children` | 行内公式与中文混排快捷组件，把 `$...$` 转为 `{ formula }` run（转义 `\$`）展开为对齐原生 `Text`+`MathFormula`；`paragraphs` 内可调 `mathRuns(str)`。能力见[公式能力与回退](layout.md#公式能力与回退)。 |

`page.theme` 定颜色与字体；`CornerMotif.theme` 传同值选形态，`PageFrame.theme` 仅兼容保留。组件不接受任意 style/CSS/阴影/字体栈，仅为可选快捷写法，不强制套用。`VectorGraphic` 见[矢量图解](vector-graphics.md)；写入与动画见[制作流程](workflow.md)、[教学动画](animations.md)。

## 课件级风格与语义富文本

内置 `createCoursewareDesign(spec)` 在写入前统一展开颜色、文字角色与背景，输出标准 `page`（不加 `palette`/`design` 字段）。`spec` 为可序列化共享数据，随首批草稿存 `store`，后续读取后重建工厂（不存函数对象、不靠全局变量）。

```tsx
const spec: CoursewareDesignSpec = {
  palette: {
    background: "#F6F0E6", ink: "#16263D", accent: "#C8762F",
    accentSoft: "#F0E2CE", surface: "#FFFBF4", muted: "#5B5348",
    decorative: "#D8A05A", line: "#E6DED1", onAccent: "#FFFFFF"
  },
  textStyles: { title: { color: "$ink", fontFamily: "Songti SC" } }
};
const design = createCoursewareDesign(spec);
const rawPage = {
  schemaVersion: 2, title: "寻找证据", theme: "ink",
  animationPlan: { steps: [
    { key: "reveal", start: "click", purpose: "answerReveal",
      effects: [{ targetKey: "answer", effect: "FadeIn" }] }
  ] },
  root: <PageFrame key="p3" title="寻找证据">
    <QuotePanel key="source" variant="plain">
      <text key="words" paragraphs={[
        design.paragraph(["观察", {text:"关键变化", emphasis:"concept"}, "，说明你的依据。"], {spaceAfter:12})
      ]} />
    </QuotePanel>
    <text key="answer" paragraphs={[
      design.paragraph([{text:"用观察到的变化支持结论。", emphasis:"conclusion"}])
    ]} />
  </PageFrame>
};
const page = design.apply(rawPage); // 作为 insertSlideLayout.page；原始草稿保持不变

// 封面单独构图，保留本页过渡。
const coverPage = design.apply({
  schemaVersion: 2, title: "观察与发现", theme: "ink",
  animationPlan: { steps: [], transition: { effect: "Fade", durationMs: 400 } },
  root: <flex key="cover" direction="column" padding={84} gap={24}>
    <text key="cover-title" role="title">观察与发现</text>
  </flex>
}, { includeBackground: false });
```

上例色板仅演示接口，每套课件按选定方向另定；字体按实际环境回退。

- `palette`：九色均须具体色值（不引用 `$token`）。`apply` 展开同名 token 并为未设色文字补色，保留显式色；`page.theme` 仍管字体回退与字号下限；深浅变体同 `spec` 同步派生前/背景。
- `textStyles`：可选 title/body/caption 的 fontFamily/fontSize/color/bold/italic；未设字号继续原生适配。
- `spec.backgroundElements`：可选 shape/image/vector **元素数组**，放配置内。JSON 节点须写 `kind`（图形同时 `kind:"shape"`、`shapeType:"rect"`）、唯一 `key`、画布 `box:{x,y,width,height}`，图须登记 `assetId`。按绝对位置置于正文前、不占内容流，最终 key `${root.key}-decor-${key}`（防重名）；正文/答案不放此、不绑教学动画。
- `apply(rawPage,{includeBackground:false})`：可选**布尔开关**（默认 true），仅控本页是否加共享装饰，不改页底/正文/配图/动画；仅净底或独立构图页关闭，勿传数组作第二参、勿以关开关代修错。仅对未写草稿调一次，不改 key/图绑定/动画/源码位，不覆用户已编页。
- `paragraph(parts, options?)`：`parts` 为字符串或 run，可加 `emphasis`：`concept`/`condition`/`evidence`/`change`/`conclusion`（默认加粗着色/下划线/浅底/加粗着色/加粗着色，`spec.emphasis` 可覆写，局部 run 优先），`options` 支持 align/lineSpacing/spaceAfter。强调不等于隐藏，待揭示答案放独立节点配 `animationPlan`。
- `motifSvg(key)`：由 `spec.backgroundElements` 指定 vector 生成 1280×720 透明 SVG 层（缺节点报 `EN_LAYOUT_DESIGN_MOTIF`），用于风格卡与互动页。
- `vectorSvg(vector,{width,height})`：矢量源与色板生成可嵌入预览/互动 HTML 的 SVG（原生逻辑单位），见[主题矢量图稿](vector-graphics.md#主题矢量图稿)。
- `cssVariables`：导出 `--cw-background`/`--cw-ink`/`--cw-accent-soft` 等色板变量与 `--cw-title-font-family`/`font-size`/`color` 等角色变量供 HTML 与风格卡使用（字号基于 1280×720，窄栏外说明自适应）。

**旧写法迁移**：禁用 `background` 字段，数组改 `spec.backgroundElements`，开关改 `includeBackground`。旧稿 `design.apply(rawPage,{background:bg})` 报错时，将原 `bg` 完整移入 `createCoursewareDesign({...spec,backgroundElements:bg})`（补齐 `kind`）并改为 `design.apply(rawPage)`，禁止删 `bg`；编译拒绝用 `draftId` 按[局部修复](layout.md#失败后的局部修复)修两处，保留 `animationPlan`、配图与互动验证。
