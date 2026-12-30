# 检查与交付

默认“首批正文校准 ＋ 全篇完成后集中检查”：全篇内容回读结合**全程 2–3 张代表/高风险页视觉抽查**（小课件可更少），不逐页截图、不以 `review/status` 全页 `passed` 为门槛；仅跨页共性缺陷、新高风险版式或用户明确要求逐页视觉验收时扩范围并说明原因。

## 个人规则核对

有适用个人规范时，按[个人风格校准与验收](personal-style.md#校准与最终验收)对照 STORY 对应表逐条核对，并在现有 2–3 张抽查中优先兼顾个人页型、答案位或同图变式；无适用规范则跳过。

## 专业技能与学科图核对

- **专业技能产物**：按[学科接入](subject-integration.md)对照 STORY 核对真实工作流、产物、图级检查、素材登记及正确 `slideId` 上的 `assetId`（仅读规范/源码/路径或未用素材不算完成；替代须获确认并注明来源）。专业内容、图级审阅与 EN 抽查分计证据。
- **检索素材**：复用回执/回读确认 `assetId` 已插对应页；教材原图核图号/页码，通用素材记来源，缺图记原因；汇总口径为“已插教材原图位数 ÷ 适用教材原图位数”，抽查兼看清晰度与标注一致。
- **物理图科学性**：按[物理图接入](physics-integration.md)核对每幅独立图的对象、条件、公式、拓扑、方向、比例/示意、标签与结论；新/实质修改图须实际审阅渲染（图级检查，不扩大 EN 逐页截图）；动态物理图核初态/典型/临界及重置后的图形—读数—反馈一致。物理错误阻断对应交付，编译/行为断言/写入成功≠物理正确。

## 正文风格校准

首批代表性普通正文页写入后，从 2–3 张预算前移 1 张真实 EN 截图（有风格选项优先对应所选样卡的正文页；同套已校准或局部编辑复用，不做四套原生渲染或每批抽查）。

看图并按证据流程提交观察后核对：① 第一焦点尺度与阅读顺序（缩看先注意什么、常大能否看清对象与文字/入口，装饰是否喧宾夺主、挤小主图或穿卡缝，封面看题字与主体遮挡）；② 重点短语是否进富文本；③ 所选配色、字体与背景图稿（轮廓、覆盖、辨识度）是否兑现样卡与 DESIGN，净底例外是否合实际参数（背景不计教学配图数；主题矢量页比对源稿/节点/截图，摄影/排版按承诺图文关系验）；④ 适用个人规则是否落实。

缺主图、退回基础主题、承诺材质/背景变纯色、个人规则遗漏属交付缺口（非审美偏好），须先修共享 `spec`/结构并原位修当前页（不重插），再续后续批次；不为几像素间距或偏好循环校准。本次截图仅证所看版本，后续编辑推 revision 后留历史观察，不补拍点亮早期 `passed`（需声明已改页当前通过则在末尾抽查复查）。

## 内容核对优先复用回读

- **内容与页框**：按 STORY 核页数、页序、题干条件、原文、公式、答案与未完成项，核推理与可靠来源一致（不只看溢出），核未误入页脚/页码/重复教材栏（见[布局](layout.md#调用前检查)，误入则集中删）。交付前依据原生页回读与 HTML 源稿核对[教材配图图注规则](design.md#教材原图优先)，清除受影响页面图下、图旁、角标或覆盖文字中的教材版本，保留必要教学图注与原图自带标注（沿用已有视觉抽查）。复用完整无异常的 `layoutReadback.summary`，仅截断/缺细节/异常/修复时做有界 `manifest`/`document`/`slide`/`elements` 读取。
- **载体、素材与动画**：核对规划 HTML 活动已插入并过验、主图 `assetId` 已用对应页（本地 HTML/原生动画/装饰背景不替代）；汇总 HTML 页码/占比、已配动画页码与缺图页码，遗漏集中补齐或留未完成项。动画对照 STORY 按[动画回执](animations.md#失败撤销与交付)复用 `applied`，区漏提交/`notApplied`/`unknown`，禁事后改记静态或删计划；静态截图不能验证播放/点击推进。

## 默认少量视觉抽查

- **末尾选页与检查项**：余 1–2 张优先最密、重点或高风险页（复杂公式、图示、HTML 入口），封面非必拍、同版式不因换题重拍，缩略图仅辅看节奏。核主次、图文、标题、背景、配色、图注，密集页兼核富文本、上下标、句子连续性与答案揭示时机；不为字数/填充率/非阻断提示（见[布局](layout.md#主题与自动调整)）重排或加测。
- **批查与修复顺序**：先清已知阻断再取样；后续看图后**先提交整批观察再编辑**（任何编辑推 revision 使未提交截图失效）。需要原位改字、改样式、换图、重绘科学图（`regenerateDiagram`/`regenerateVector`）或整页替换时，先按需读一次[编辑当前 EN 文档](editing.md)；按页读 `slide`、已知元素读 `elements(view)`，合并独立 `setText`/`setRichText`/`setBounds`/`setStyle` 并回读一次；全批、动画与空白页清理完后集中复查问题及直接受影响页（复查图看过直提，期间不编辑；纯字未改布局不加图）。原文/公式错误、缺失、遮挡或不可读必修（通常 1 轮修＋复查，仍影响阅读最多再定向修 1 轮，否则报告）；孤行/轻微出血/偏好记 `advisories`。遇 `SLIDE_NOT_FOUND` 或 ID 解析失败先刷新 `manifest`，不猜 ID 或重建成功页。

## 证据只覆盖实际检查的页

同批只用[已核实的页 ID](layout.md#失败后的局部修复)，单脚本顺序截图，免先切页。查参可合查 `read.screenshot` 与 `read.review.submit`。图片须在后续模型请求实际投递并返回后才可提交观察，不在取图脚本内提交。

```javascript
for (const slideId of new Set(slideIds)) {
	if (!slideId) { text("缺少页 ID，先回读核实"); break; }
	const reply = await tools.courseware_read({ coursewareId, query: { kind: "screenshot", slideId } });
	const evidence = reply.reviewEvidence;
	if (!reply.images?.[0] || !evidence?.evidenceId || evidence.slideId !== slideId) {
		text({ slideId, reason: evidence?.reason ?? "图片或对应证据缺失" });
		continue;
	}
	text({ slideId, evidenceId: evidence.evidenceId });
	image(reply.images[0]);
}
```

仅对已看过且唯一关联页提交 `query:{kind:"review",action:"submit",slideId,evidenceId,verdict,observations:{content,layout,teachingVisual},advisories:[]}`（`verdict` 取 `"passed"` 或 `"needs-repair"`）。逐页核对 `status`、`warning` 和 `nextStep`。仅 `passed` 计当前版本通过。`stale` 在编辑完成后重新取证，`degraded` 披露未验证范围，`needs-repair` 先局部修复再复查。

编辑后不沿用旧 `evidenceId`，已改页须重拍审阅才可声明当前通过；未变页仅运行时证指纹与摘要相同时可复用。仅复用旧结论或全面验收时查 `review/status`（可触发后台截图；`revalidation:"partial"` 按需续查，`pending`/`stale`≠内容错）。未看页如实列未视觉审阅。

## 保存确认

最后一次修改后读取 `manifest`。仅在该版本 `syncState!=="synced"` 且有实例和版本时，调用一次 `await tools.courseware_lifecycle({action:"confirmSaved",coursewareId,expected:{editorInstanceId:m.editorInstanceId,revision:m.revision}})`（m 为该 manifest 顶层回执）。仅 `status==="confirmed"` 时再读一次 manifest，核对同课件、同实例、同版本、页数和 synced；cloudVersion 是云版本，不能当作编辑 revision。同步不代表重开或放映已验证。

pending、failed、changed、异常或缺少最终确认时保留课件，说明保存未确认及实际状态，交付记 partial（failure_stage 为 save）。不循环等待、不查云列表或改名探测，不重放编辑。

## 简短交付与互动页验收

最终交付列 EN 课件与本次完整教案（过程文件不列成果，按需给普通链接；教案已出课件未完须明缺口）。复用进度与回执简述：EN 入口、实际页数、HTML 活动页码/占比、已配动画页码与点击推进概要、未完成项；有适用个人规范简述范围/例外/缺失（缺文件须写「仅依已确认主题规则制作，完整规范尚未取得」）；涉及专业图简述技能/接入/受阻替代（不逐图发卡）。

交付必明“内容已核对；视觉抽查第 X/Y/Z 页；其余页未逐页截图检查”（不将抽查写全篇视觉通过；全面验收未完须披露缺口），并分别说明动画配置、真实播放、保存/云重开证据。互动页按[互动验证](interactive.md)执行断言：`html.verification.status=passed` 仅证隔离主路径与重置通过，`playbackVerification=notVerified` 表示桌面真实打开/关闭、重开复位与云同步未验，分开说明。
