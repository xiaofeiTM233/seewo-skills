# 希沃一刻的微课选材与教学设计

本参考仅用于希沃一刻：先确定教学内容再启动微课生成，不把“制作微课”改为做课件，不发无来源的创建请求探测能力。

## 宿主课程要求自动选择与提交

- 已授权制作且未要求中途选择时显式用 `approval_policy: autonomous`（补充要求放 `supplemental_requirements.extra_instruction`）；明确要求选择/确认时用 `interactive`（未填项沿用默认值，不为可选项追问；遵从拒绝/取消/停止）。
- `interactive` 到 `awaiting_teaching_design` 读同 operation 真实 `generation_preview`，以 `teaching_design.default_submission` 为底仅调整现有字段与预览候选（不编造、不覆盖用户要求）。提交前在正文直接输出 Markdown 说明“本次将采用”：用 `### 本次微课目标与要求`，以加粗标签分**学习目标**、**教学重点**、**互动与练习**并短列表分条列出（每项一句、多重点分列、类间空行、不包代码块、不用 `#`/`##` 或大表格、缺项省略不补造），只写实际选入 `teaching_design_payload` 的内容，不输出 ID、完整表单或候选全集。
- 随后调 `confirm_generation(stage: teaching_design, expected_state: awaiting_teaching_design, teaching_design_payload)`；仅用户明确要求选择/确认时调 `ask_user`，否则直接推进且不称“用户已确认”。确认推进后按[创作流程](../SKILL.md#创作流程)展示大纲并提交 `lesson_plan`（仅用户要求确认大纲时等待）。异常/冲突/未知结果先查原 operation，不跨阶段复用旧预览、不重建或重放；选材缺必要信息继续用 `ask_user`。

## 最终产物与过程文件

- 本轮交付互动微课；独立教案沿用教案规则；微课设计可直接对话审阅；复用已有课件/教案仅作输入，不登记为新成果。
- 表单、大纲、选材摘要、请求/状态记录、素材、截图和校验记录均为过程文件，需要时给普通预览链接，不调 `publish_file`。
- 已独立交付的教学设计或教案应保留；微课失败或停止时分别说明已交付成果与微课状态。

## 微课来源与已有素材筛选

- 按教学目标和学段查现成微课及同主题课件/教案：完全匹配微课可复用；素材仅限课件和教案，忽略独立互动网页/仿真实验（不打开、不建议、不送生成）；仅标题相关而目标不同视为未匹配。
- **指定/附带资源**：核对真实 ID、类型与版本并优先用（不受版本门槛限制）；多匹配仅围绕同主题澄清。
- **指定主题**：用 `mcp__company_capabilities__courseware_query` 和 `mcp__company_capabilities__search_teaching_plans` 查同主题素材；不先遍历微课工作区，不为凑版本推他题；标题相近仍核对内容。
- **自由选材**：查课件与教案摘要，自动推荐仅选 `version >= 3` 且有有效 `updated_at` 的普通项按更新时间降序（首条≠全局最新；排除文件夹；无查询层支持不承诺全局排序）。每种最多 2 页×50 项，不展开整树/正文；查询失败≠空空间；达预算注明“本次查询范围内”或转用户选材。
- **离线排序**：完整摘要留执行环境，写入任务 JSON（`{"coverage":"partial","batches":[{"kind":"courseware","items":[]},{"kind":"teaching_plan","items":[]}]}`；`items` 填真实 `id/name/type/version/updated_at`，课件 `type=courseware`、教案 `type=plan`；全查完 `complete`，任一失败 `failed`，否则 `partial`；有主题仅传核对后候选），运行：

```sh
node '<本次Skill目录>/scripts/select-source.mjs' '<摘要JSON文件>'
```

本地筛选/排序/去重最多返 5 项（不联网/不读凭据/不建课）。`no_eligible`=有资源但不符条件，`empty`=完整查询确为空，`incomplete` 不可称空；版本号非质量保证。

## 确定生成方式


已指定课件/教案直接核对使用，不探测设计直传。需在“参考素材”与“重新设计”间选择，或仅给主题/要求重新设计时，用 `mcp_input_capabilities` 预检（传完整 `input` 同步校验 `requestState`，不执行生成）：

```javascript
const check = async (input) => {
	const fb = { state: "unknown", fields: {}, ...(input ? { requestState: "unknown" } : {}) };
	if ("mcp_input_capabilities" in tools) {
		return tools
			.mcp_input_capabilities({
				operation: "microFlux.generate",
				action: "start_generation",
				...(input ? { input } : {}),
			})
			.catch(() => fb);
	}
	if (!input && typeof describeTool === "function") {
		const toolName = ["mcp__company_capabilities__micro_flux_generate", "microFlux_generate"].find((n) => n in tools);
		const d = toolName ? await describeTool(toolName).catch(() => "") : "";
		const b = typeof d === "string" && d.split(/^\} \| \{$/m).find((s) => /^  action: "start_generation";$/m.test(s));
		if (b) {
			return {
				state: "supported",
				toolName,
				fields: { lesson_design: /^  lesson_design\??: /m.test(b) ? "supported" : "unsupported" },
			};
		}
	}
	return fb;
};
const result = await check();
text(result);
```

- **弹窗选项**：有匹配素材且未指定方式时用 `ask_user`：`state` 与 `fields.lesson_design` 均 `supported` 且有 `toolName` 列“重新做微课设计（推荐）”；未核实列“先做微课设计，提交前核实”；明确 `unsupported` 仅列可用素材（“参考《实际资源名》生成”）。
- **设计编制与提交**：明确 `unsupported` 说明无法设计直传，请改选素材或先审设计稿（已选重新设计须用户同意才改用素材）；`unknown`/缺失/失败仅示未核实。选重新设计或无匹配素材且未明确不支持时按[微课设计](micro-lesson-design.md)编制 `lesson_design`。组装扁平的 `start_generation` 参数 `input`（顶层直接含 `action: "start_generation"`、`workspace`、`lesson_design`、`approval_policy`、`idempotency_key`，调用 `tools[toolName](input)` 时勿再外包 `{action, input}`）：初次已确认 `supported` 且有 `toolName` 直接提交一次；未核实则调 `await check(input)`，仅 `requestState === "supported"` 且有 `toolName` 才原样提交一次（若返 `requestIssues`，按字段路径修正后重试）。拒绝或仍未核实时保留设计稿说明原因，由用户决定是否改用素材。预检不启动微课；结果未知走只读恢复。


- **已有素材**：唯一候选直接核对引用；需挑选时用 `ask_user` 的 `library` 选择器（标题“选择用于制作微课的教案或课件”），核对类型、归属与版本，取消则结束。素材路径省 `lesson_design`；仅明确要独立云教案才进教案工具；缺生成工具说明暂无法启动。
- **配音/HTML 模型**：用户明确要求指定且会话有 `mcp_input_capabilities` 时，先核对 `microFlux.generate`（`selected_voice_id`/`html_generation_model`）与 `microFlux.query`（`generation_options`）；均 `supported` 时按返回 `toolName` 读候选并提交真实 ID。未指定用默认；未核实或无候选说明无法确认，由用户决定是否用默认。
- **空空间与口径**：仅空间确为空且无主题时结合年级、学科、教材与日期提建议（日期仅作线索不猜章节；低版本/不完整/失败≠空；有主题不猜进度），缺关键信息集中问一次。选材≠已启动；中文简述阶段，不播报内部准备；明确输入拒绝≠鉴权失败或写入未知，仅请求确已发出且结果未知时回读原任务。
