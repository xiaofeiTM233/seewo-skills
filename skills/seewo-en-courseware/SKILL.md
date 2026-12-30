---
name: seewo-en-courseware
description: 用 TSX 新建、续作或编辑希沃白板原生课件，支持个人教学风格、HTML 互动页混排与验收。
displayName: 希沃白板课件
description_cn: 按个人教学风格制作可编辑的希沃白板课件，贯通风格读取、页面落实和验收。
argument-hint: 生成一份希沃白板课件
metadata:
  category: 教学素材
---

# 希沃白板课件

新课件另建作品并避开同名目录冲突；续作先核对已有作品、进度与源稿路径；仅修改按[编辑](references/editing.md)以当前 EN 文档为准。仅创建、修改或诊断本技能时，不生成课件、提炼风格或保存记忆。

## 创作执行记录

确认制作或修改后、教材核对或编辑前登记一次：无原执行 ID 且 `"creationTask_start" in tools` 时，调 `tools.creationTask_start({business_type:"whiteboard_courseware",action_type})`（新建 `"create"`，修改 `"update"`），用 `text` 输出 `execution_id` 并在后续跨轮复用；不可用或失败时继续创作。

## 调用课件能力

首次使用白板课件且本会话缺少可靠用法时，在 codemode 用 `return await api("courseware_help")` 看操作目录。已知完整主题可直接查详情，如 `return await tools.courseware_help({topics:["read.manifest","edit.setBounds"]})`。建议每次查 1–3 项，按需可合查更多，按提示续查缺项。已有同版本用法和回执示例就复用。

- 帮助无需课件 ID。旧版无目录时用 `tools.courseware_help({})`，无帮助工具时按具体工具名查声明。`tools.courseware_lifecycle` 创建/改名，`tools.courseware_read` 查询，`tools.courseware_edit` 修改，`tools.courseware_present` 定位展示。`createCoursewareDesign(spec)` 为内置函数。
- 按阶段读参考，合并独立查询。编辑已有元素前读[编辑](references/editing.md)，复用同一课件当前版本的完整真实 ID（可存映射、仅展示索引，不截断补齐）。按页序写入并逐项检查回执，失败停批，未知写入先按[局部修复](references/layout.md#失败后的局部修复)核实，不重放。

`courseware_read` 仅用于当前用户个人课件；分析云端已保存版本用 `tools.mcp__company_capabilities__courseware_parse`（公共课件 ID/版本取自资源库详情，解析失败不得转用编辑器读取；解析不含未同步修改，不能代替视觉验收）。

## 教学准备

1. **新课件先核对教材。** 登记后先用 `web_search` 等联网核对新版教材章节与内容（早于读制作参考、问课时或规划）。首轮只用用户已给主题、学科、年级、地区、出版社和“新版/最新”，年份须已核实，不猜出版社或节次；优先现行教材、出版社与教育主管部门资料，缺官方课页用标明版次教辅交叉核对，默认最新在用版本。有影响内容的差异再问（选项仅列已核实节次）。搜索不可用时不立即重试；无法核实时索取封面/目录/课页并说明缺口。交代版次、范围与来源并复用；纯版式/文案修改免重查。
2. **落实个人风格（按需读取）。** 先核对有效记忆索引（`PROFILE`/`MEMORY`）与用户本次是否提供风格规范文件或沿用要求（记忆关闭时不读/恢复历史记忆）。**仅当存在适用个人教学风格主题、用户提供风格规范文件或明确要求按个人风格制作时**，在教案、选风格和页面规划前读[个人风格读取、落实与验收](references/personal-style.md)并完整落实；否则在规划中简记“无适用个人风格规范”，跳过该文件按通用设计推进（不自动重提炼，不迁入无关学科/课型偏好）。科学性、可读性与权限内，用户当前要求优先，适用已确认个人规范优先于通用默认。
3. **核对课标和教案。** 新课件执行 `seewo-lesson-plan` 的「课标必读」（旧版缺此节则查适用课标原文及出处）。已有设计核对教材范围适用即承接；无适用设计且用户只要课件时，用 `ask_user` 问“是否先生成教学设计再制作课件？”，选项“先生成教学设计（推荐）”与“直接制作课件”并等待（已明确不重问）；直接制作只组织目标、活动及完整题目，不另写教案。

### 选择先生成教学设计时

按 `seewo-lesson-plan` 组织保存教案：可写云教案时将完整 Markdown 传给 `tools.teachingPlan_lifecycle`（不另存本地副本，改稿先读同 `planUid` 局部更新）；仅缺必要能力时降级到本课目录 `教学设计.md`（失败/未知不算能力缺失）。展示链接/预览及目标、重难点、流程、活动、练习与评价摘要（无法展示时对话给全文），用 `ask_user` 问“这份教案是否符合预期？确认后我再制作课件。”，提供“确认，开始制作课件”与“需要修改教案”（可填意见，修改后再确认，无工具用文字问）。确认当前内容后再选风格与建课件。

## 规划与制作

1. 按[生成与风格选择](references/workflow.md)补齐缺口；风格、个人方向、模板已明确或用户要求直接出稿则跳过四套预览，否则按 `visualize` 内联预览或降级并用 `ask_user` 等选择后复用图稿。
2. 同轮写简短 `STORY.md` 和 `DESIGN.md`（有适用个人规范附[个人规则对应表](references/personal-style.md#规则进入-story-与-design)）。STORY 按页规划任务、焦点、素材、[动画](references/animations.md#场景与节奏)与[互动](references/interactive.md)（新课件默认原生与 HTML 混排，适合操作反馈优先 HTML，遵守静态/局部范围）。
3. DESIGN 按[视觉设计](references/design.md)记录配色、背景与例外，用同一 `CoursewareDesignSpec` 驱动原生页与 HTML CSS 变量，页框与无页脚见[布局](references/layout.md#调用前检查)。必要教学图注可就近排版；原生页与 HTML 互动页引用教材图时，禁止在图下、图旁或覆盖文字中标注教材版本，教材出处记入备课记录、教师备注或交付说明。
4. 按[分批制作](references/workflow.md#尽早打开并分批制作)尽早建课件，每批 3–4 页。按[布局](references/layout.md)核对参数，同一次 codemode 按页序逐次 `await`，每次独占一个 `insertSlideLayout`（随页提交 `animationPlan`，仅明确静态省略）或带真实锚点的 `insertHtmlPage`（先过验证再交付）。
5. 首批正文写入后按[正文风格校准](references/review.md#正文风格校准)纠偏；失败按[局部修复](references/layout.md#失败后的局部修复)保留背景、配图、动画与互动验证仅修问题节点，完成后集中检查。

### 按需获取素材

- 复用适用图；按[素材准备与复用](references/design.md#素材准备与复用)先批查教材图库并记图号/页码，缺口再补通用库或按需切换插画，看图确认后用真实 `assetId`/`coursewareSource` 插入。
- 物理、化学、生物等专业图在 STORY 阶段读[学科接入](references/subject-integration.md)；新绘或实质改物理图按[物理图接入](references/physics-integration.md)用 `seewo-physics-illustration`。静态 SVG 转 PNG 核对，分步揭示留独立图层，连续调参按专业模型实现；缺依赖说明缺口。
- 精确数学图用 [diagram](references/math-visuals.md)。原生页独立公式 `<formula latex="..." />`（多行 `latex={[...]}`），行内 `$...$`；不用斜杠代分式，仅明确不支持时按[公式回退](references/layout.md#公式能力与回退)处理。HTML 互动页中的数学公式默认按[白名单自建 CDN 与数学公式](references/interactive.md#白名单自建-cdn-与数学公式)用 KaTeX 渲染，互动视觉与组件按需选用同清单内的白名单库。
- 仅用用户提供视频，按[原生视频](references/video.md)规划区间并用 `addVideo`/video 节点插入，不用封面冒充。

### 用户指定已有资源或网页时

按 `teaching-resource-catalog` 检索古诗文、微课、互动网页或仿真实验并引真实链接。需插入时核对 `edit.insertOnlinePage` 与资源工具：经审批调 `tools.teachingResource_saveForCourseware` 一次，复用返回的 `resourceType`/`resourceId` 作 cloud 来源（失败/未知不自动重试或改 URL；仅旧版明确支持资源 URL 时用 `teachingResource_get({...,prepareForCourseware:true})` 刷新）；无法插入则给入口、说明缺口并续做其他页。

已有在线网页用 `insertOnlinePage`：云盘互动网页/仿真实验用业务 ID 及可选版本，公开网页仅接受 `*.seewo.com` 子域稳定 HTTPS 最终播放地址。要求搜并插且明确匹配时经审批直插并告知来源，不改 HTML；第 1 页用 `start`，第 N 页锚定原第 N−1 页后，默认追加；回读新增页与同步状态，播放另验。

## 检查与交付

按[检查与交付](references/review.md)复用回读核对全篇内容、个人规则（若适用）、配图、互动与动画；全程默认抽查 2–3 张代表/高风险页（含首批校准），同批顺序取图经 `image(reply.images[0])` 输出，下一轮看图后先用 `courseware_read` 的 `query:{kind:"review",action:"submit",...}` 逐页提交整批观察并核对回执，再修改或交付（截图本身不算通过），交付区分内容核对、动画配置与视觉抽查范围。

交付前用最后一次修改后的 manifest 核实页数与同步。仅未确认时按[保存确认](references/review.md#保存确认)调用一次 `courseware_lifecycle` 的 `confirmSaved`。未确认则明确说明、以 partial 交付，不循环等待或改名探测。

仅交付本次创建/编辑的 EN 课件与本次完整教案（互动页随课件交付，过程文件不登记为成果；仅用户另需独立配图时用 `publish_file` 发定稿）。规划、预览、草稿与降级教案存于工作区 `en-courseware/<课题短名>/`，参考路径相对本技能解析，遇 ENOENT 核对真实路径不猜位置。

正式交付或明确终止后、最终回复前，有原执行 ID 且 `"creationTask_finish" in tools` 时调 `tools.creationTask_finish({execution_id,result,artifact_count,artifact_type:"courseware",resource_id})`（只计实际交付课件与教案，主课件 ID 取回执无则略；`result` 用 `"success"`/`"partial"`/`"fail"`/`"cancel"`，可附 `failure_stage("model"|"generation"|"save"|"delivery"|"unknown")`/`error_code`，仅传编码、数量与稳定 ID；待确认时继续原任务）。
