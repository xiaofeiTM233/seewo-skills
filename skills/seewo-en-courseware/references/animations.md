# 教学动画

按教学与阅读节奏主动安排动画：服务答案揭晓、步骤推导，也帮助封面、目录、知识介绍与总结页建立阅读顺序与衔接，不因“普通展示页”省略动画；用户要求静态或指定风格时遵守。

## 场景与节奏

在 STORY 阶段逐页确定原生动画与推进顺序（以下为建议，不设比例或数量配额；多要点讲解/推导/对照/答案默认分组呈现，确需同时阅读简记静态理由，勿无理由把其余页全标静态）：

| 页面场景 | 可采用的呈现方式 |
| --- | --- |
| 封面、章节页 | 内容常显，配简短 Fade 过渡；需开场停顿可点击淡入标题/导语 |
| 目录、目标、普通知识介绍 | 标题常显，按讲解顺序分组淡入要点/图文；短小需整体阅读可一次呈现 |
| 图文赏析、对比、原文与释义 | 先展观察对象，再点击呈解释/对比/结论；同义图、文与卡片背景同步出现 |
| 总结、回顾 | 按知识结构分组呈现，或整页常显配简短过渡收束 |
| 答案揭晓、步骤推导 | 保留题干与必要条件，点击揭示答案或下一步，留足思考时间 |

普通页优先简短 `FadeIn` 或 `Fade` 过渡、少量分组（勿为每个短句/图标/装饰单点）；需同时阅读的表格/全诗/全图常显或整组呈现；连续页效果一致，确有方向关系再用移入/擦入。教师点击推独立步骤，同一步同步出现，紧密关联无需停顿用 `afterPrevious`；默认 400ms、无延迟、播一次。首步必须 `click`（不支持进页自动启元素序列；切页自然显现用页面过渡，勿造自动触发参数）。

## 生成

将 STORY 确定的元素动画或过渡写入 `page.animationPlan` 并随 `insertSlideLayout` 同次提交（规划文字本身不生成动画；不事后再查 ID 补写）。布局节点用唯一 `key`，答案揭示步骤标 `purpose:"answerReveal"`；容器目标含背景与全部后代（防先露字或留空底）；每条要点/公式/答案作独立块（不要求单文本框内逐字/逐行播）。批次草稿保留完整 `page`（含 `root` 与 `animationPlan`），仅过渡带 `steps:[]` 与 `transition`（如 `{steps:[],transition:{effect:"Fade",durationMs:400}}`），仅明确静态省略。HTML 页内部交互在 HTML 内实现，勿给截图背景套原生步骤冒充。

`steps[].purpose` 可选且仅接受 `answerReveal`/`explanation`/`emphasis`（提问或展题干用 `explanation`，不新增 `question`）；校验报错按路径与合法值修当前页。

```json
{
  "schemaVersion": 2,
  "title": "练习讲解",
  "theme": "academic",
  "root": {
    "kind": "flex", "key": "node-1", "direction": "column", "gap": 32, "padding": 60,
    "children": [
      { "kind": "text", "key": "node-2", "paragraphs": [{ "runs": [{ "text": "计算 6 × 7" }] }] },
      {
        "kind": "flex", "key": "answer", "direction": "column", "padding": 24, "style": { "backgroundColor": "#E8F2FF" },
        "children": [{ "kind": "text", "key": "node-4", "paragraphs": [{ "runs": [{ "text": "答案：42" }] }] }]
      },
      { "kind": "text", "key": "explanation", "paragraphs": [{ "runs": [{ "text": "可以分解为 6 × 5 + 6 × 2。" }] }] }
    ]
  },
  "animationPlan": {
    "steps": [
      { "key": "reveal-answer", "start": "click", "purpose": "answerReveal", "effects": [{ "targetKey": "answer", "effect": "FadeIn" }] },
      { "key": "explain", "start": "afterPrevious", "purpose": "explanation", "effects": [{ "targetKey": "explanation", "effect": "FadeIn" }] }
    ]
  }
}
```

参数：`durationMs` 1–10000、`delayMs` 0–10000（整数毫秒）；首步必须 `click`，同一步 `effects` 同步，`afterPrevious` 等上组结束。支持 `FadeIn`/`FadeOut`、`TranslateIn`/`TranslateOut`、`DiagonalWipeIn`/`DiagonalWipeOut`、`Zoom`、`Transparency`；移入/擦入支持 `orientation`：`LeftToRight`（默认）/`RightToLeft`/`TopToBottom`/`BottomToTop`；`Zoom.scale` 0.5–2（默认 1.1）、`Transparency.opacity` 0–1（默认 0.5），二者仅用于单个原生元素且为结束状态（不自动还原）。可选 `transition` 支持 `None`/`Fade`/`SlideToLeft`/`SlideToRight`/`SlideToTop`/`SlideToBottom`（按需设置，不默认每页加）。

每元素最多一个出现、一个强调、一个消失动画；父容器 `key` 绑定全部子元素，禁止对父子重复同类别（用互不重叠子组 `key`）。缺 key、首步非 click 或可静态判定的父子冲突在内容写入前拒绝；路径、音效、元素点击触发与复合动画仅保留、不创作。

## 原位编辑

普通改字/样式/换图保留动画，新增默认静态。仅需改动画时按真实 `slideId` 读 `animations` 取动画 ID、元素 ID、步骤与 `editorInstanceId`/`revision`（查参可合查 `read.animations` 与如 `edit.insertAnimationSteps`）：

```javascript
const query = { kind: "animations", slideId };
const first = await tools.courseware_read({ coursewareId, query });
if (first.data?.nextOffset !== undefined) {
  const next = await tools.courseware_read({
    coursewareId,
    query: { ...query, offset: first.data.nextOffset, knownRevision: first.revision },
  });
  text({ total: next.data?.total, nextOffset: next.data?.nextOffset, revision: next.revision });
}
```

`offset` 必须为数字（勿转字符串或用 `cursor`）；版本变化或 `CURSOR_STALE` 重读首页并按新 `revision` 续读。动画写入每次独占一个 operation 并带新 `operationId` 与最新 `expected:{editorInstanceId,revision}`：

- `insertAnimationSteps`：`slideId`、`anchor`（`{kind:"start"|"end"}` 或 `{kind:"after",animationId}`）、`steps`（`effects` 用 `elementIds:[...]` 代 `targetKey`，无步骤 key），可选 `transition`。
- `updateAnimation`：`slideId`、`animationId`、`parameters`（只填需改项）。
- `removeAnimations`：`slideId`、`animationIds`。
- `moveAnimationStep`：`slideId`、步骤内任一 `animationId`、`anchor`、`start`（整组移动）。
- `setSlideTransition`：`slideId`、`transition`（`None` 移除）。

字段报错只修报错字段，不改静态页；已有复杂动画不可编辑项原样保留，安全不明时拒重排。删带动画元素前先删对应动画，触发源不可直删；Shape 换 Picture 若影响动画身份则拒绝保留原元素。

## 失败、撤销与交付

`insertSlideLayout` 先提交内容、再提交动画（独立撤销记录），动画回执在顶层 `reply.animation`，原位动画回执在对应 `reply.applied[].animation`。内容已写而动画失败或未知时停批并保留页 ID，核实现状后仅原位修动画，不重新插页。

- `applied`：已配置且回读一致，后续写入用 `reply.nextExpected`（含生成动画的最终版本），缺失就重读，不沿用内容阶段版本。仅有过渡时 `steps` 可空，单独核对 `transition`。
- `notApplied`：未应用或已回滚动画前状态，内容保留。
- `unknown`：部分写入或中断，查 `operation-status` 与当前页 `animations`（编辑器重建后操作记录可能缺失，不证明未写入），勿盲目重放。
- 回执缺失：先核提交参数区分漏提交与待查，定向读当前页 `animations` 后再补写。

核对时对照原 STORY 的目标内容、绑定、点击分组与自动接续及计划/已配页码差额；`animations.total` 为元素动画条目数非点击数（容器可展开多条）。严禁事后改记静态或删计划消遗漏；答案揭示未落实（含漏提交）交付必提示“授课前必须修复，答案可能直接可见”。最后按当前文档输出“第几次点击显示什么、哪些自动接续”摘要并引导原生播放核对；静态截图不能证明初始隐藏、同步或播放，内容写入、动画回读、真实播放与保存重开分开说明。
