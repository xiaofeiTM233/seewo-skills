# 编辑当前 EN 文档

只编辑用户指定范围，模糊反馈只澄清影响范围的部分。无需重做教学准备或全篇风格选择。当前 EN 文档是事实来源，STORY 和 DESIGN 仅作参考。复用当前 manifest 的页序和版本，缺失或过期再读，定向核对目标页或元素。按[调用课件能力](../SKILL.md#调用课件能力)查不熟悉的操作。

## 读取目标

- 布局插页后直接复用 `applied[0].elementBindings[key]` 中的元素 ID 数组；多个 ID 时用 `elements` 配 `view:"semantic"` 核对类型再改，重开或替换后重新取 ID。整页读 `slide`，可用 `elementTypes:["formula"]` 定位原生公式。
- 空数组和空字符串可以是合法结果，缺字段不能补零或推断为空。`notModified` 只复用同一课件、查询和版本的已有结果，缺原文就去掉 `knownRevision` 重读。分页按 `nextCursor` 续传 `cursor`，`truncated` 时核实所需内容是否完整。重连、换课件或版本冲突时重新核对目标及顶层版本。

```javascript
const r = await tools.courseware_read({ coursewareId, query: { kind: "slide", slideId } });
if (!Array.isArray(r.data?.elements)) throw new Error("缺少 data.elements，不能判断页面为空");
const texts = r.data.elements.filter(e => typeof e.text === "string")
  .map(({ elementId, text, textTruncated }) => ({ elementId, text, textTruncated }));
text({ slideId, texts, truncated: r.truncated || r.data.truncated, nextCursor: r.nextCursor });
```

## 局部布局

改文字、字号、位置或图片前，定向读目标及相邻元素的 `bounds`。原位编辑不会自动重排邻居。按实际画布和邻居边界核对可用空间，保留有意叠放。改后回读受影响区域，必要时用 `setBounds` 同步调整相关元素并截图复核。单个标签、图形或样式问题优先局部修，不整页替换。

## 写入与回读

- 每批 3–4 页顺序处理，互不依赖的普通修改可在限额内合并；独占操作单独提交，[动画编辑](animations.md#原位编辑)先读现有步骤与版本（普通修改保留动画，新增默认静态，动画与内容分别撤销）。
- 传外层 `operationId` 配最新 `expected:{editorInstanceId,revision}`。首步从本课件可信读取获取；每次成功且目标一致后立即令 `expected = reply.nextExpected`，跨脚本同时 `store("expected:"+coursewareId, expected)`，不沿用上一步的变量或缓存。缺失先回读；幂等重试可能返回历史版本，版本冲突须核对现状，勿直接换版本重放。
- `contentStatus:"notApplied"` 且 `preparation.status:"failed"` 才认定准备失败、内容未提交；内容已写而动画失败/未知时保留页面只修动画；未知写入查 `operation-status` 并读实际页面，不换 ID 重放。
- 已有课件改完后分批回读，创建后集中修复可按批用 `elements` 定向回读；重排或换图看真实截图，纯文字/样式仅查有视觉风险页，证据规则见[验收规则](review.md#证据只覆盖实际检查的页)。

## 文字与标注

先比较实际文字和目标文字。相同就停止，回读不符先核实，不重复提交相同的 setText。`setText` 整体替换纯文本，沿用原段落默认样式，传真实换行，保留空段与尾换行。布局中的 `$...$` 在这里会原样显示。保留上下标用 `setRichText` 的 `baseline`。修换行不重建元素。

混合字体、强调和分段用 `setRichText` 原位改目标框，传 elementId、paragraphs 和非空 style。段落结构同 TSX 的 `text.paragraphs`，用目标框现有样式补齐默认格式。只改标注时保留原文、元素 ID、其余 run 和段落属性。不用 setStyle 整段加粗或 patchElementRaw 拼整个对象。

语义摘要只显示整体文字和首 run 样式。原格式不清时定向读 `query:{kind:"elements",view:"raw",elementIds:[id],fields:["richText"]}`。原生 background.color、decoration（Underline/None）、fontVariants（Normal/Superscript/Subscript）分别映射为 run 的 backgroundColor、underline、baseline。传实际颜色如 `#F0DFD6`，不用主题 token。取消强调可用透明背景、`underline:false`、`baseline:"normal"`。无法无损表达时不整框覆盖。回读目标 richText，换行或上下标有变化时在既有抽查中核对高度。

## 图片、科学图与整页替换

- 按[教材原图优先](design.md#教材原图优先)查替换图，使用登记的 assetId。核对色标、箭头、图注、出处及揭示顺序，保留互动，记录仍缺图的页。替换教材图时，在备课记录或教师备注中更新可核实的出处。已有图注含教材版本时，原位删去版本说明，保留必要的图名、教学说明和原图标注。`replaceImage` 可能改变元素 ID，以实际回执或回读为准。
- 仅 `generatedSource.status:"ready"` 时按 source.kind 选 `regenerateDiagram` 或 `regenerateVector`。读当前版本，带稳定 operationId 和 expected 独占提交。保留源渲染尺寸和当前边界，几何变化时同步改独立原生标签。来源缺损、版本不支持或图片已替换时不猜参数，普通 replaceImage 会清除原来源。定向回读，按既有策略抽查。
- 整页重设计先读完整内容。用 `insertSlideLayout` 锚定原 slideId 之后，分批创建全部候选，再核对内容、截图并修复。删除前重读原页，只有原页未变且候选已验证时才单独删除原页。否则保留两页再核对。不先删或删到零页。插入与删除是不同 Undo 事务。
- 含动画、音视频、活动、未知元素或无法可靠恢复身份的原图时，优先原位编辑。无法重新登记的原图仍保留，不用相似图替代。仅复查受影响内容，若无改善则调整布局，不反复加边框或换色。

## 箭头与图形标注

addShape与insertSlideLayout的shape使用相同shapeType和direction合同，详见[原生箭头与标注图形](layout.md#原生箭头与标注图形)。已创建图形用setStyle原位调整strokeColor/strokeWidth/strokeDash，solid可清除虚线；setBounds调整位置、大小或rotation，保留原生对象身份。direction是创建参数，不传给setStyle/setBounds。已有对象改指向优先旋转、移动与缩放；没有自动吸附和随动，不宣称调整关联文字后箭头会自动重连。

核对箭头或描边时只读取目标元素的raw字段geometry、line、lineType、penSetting、foreground、thickness。EN描边在foreground，虚线在penSetting.dashStyle；语义摘要不是完整图形格式。局部修复后回读这些字段，必要时纳入既有代表页抽查，不为每个箭头增加截图。

## 互动页改稿

修改已有课件的 HTML 互动页时，先按 [读取原互动网页](interactive.md#读取原互动网页) 定位目标页并取回原 HTML，以它为底稿。当前 Session 有可用的原页绑定时，保持已绑定的源路径与 `slideId`，用 `updateHtmlPage` 原位更新。缺少绑定时保留原页并说明缺口。
