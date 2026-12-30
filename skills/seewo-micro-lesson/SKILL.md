---
name: seewo-micro-lesson
description: 使用微课共享能力查询工作区、素材和课程，创建微课、确认课程要求与大纲、跟踪生成、改名及分享。适用于从微课设计、现有课件或教案生成微课，不负责分享页质量检查和修复。
displayName: 互动微课
description_cn: 从微课设计、课件或教案生成互动微课，并跟踪生成与分享。
argument-hint: 生成一份互动微课
metadata:
  category: 备授课
---

# 微课创作与管理

## 创作执行记录

- 编排/选材或修改微课前，若 `"creationTask_start" in tools`，调 `tools.creationTask_start({business_type: "interactive_micro_lesson", action_type})`（新建 `"create"`，修改/重生成 `"update"`），`text` 输出并沿用 `execution_id`；不可用或失败继续原流程。
- `fully_ready` 交付后、最终回复前调 `tools.creationTask_finish({execution_id, result: "success", artifact_count: 1, artifact_type: "micro_lesson", resource_id})`；`partially_ready` 且 `summary.delivery: card` 已交付用 `"partial"`；无法交付/失败/取消用 `"fail"`/`"cancel"`（可附 `failure_stage("model"|"generation"|"save"|"delivery"|"unknown")`/`error_code`），处理中或未知继续原操作。`resource_id` 取自回执，无则省；只传编码、数量与稳定 ID。

先读[希沃一刻选材与教学设计](references/source-preparation.md)按会话能力选定生成方式（选材用 `ask_user`）。分享页检查与 HTML/题卡修复转 `seewo-micro-lesson-quality-review`，勿用重生成代替修复。

## 入口

通过 `codemode` 调宿主微课工具：云端生成/查询/管理走 MCP 工具（`mcp__company_capabilities__micro_flux_query/generate/manage`），本地面板/文件走 `microFlux` 命名空间；凭据由宿主提供，不索要/输出 Token，缺能力报限制，写操作遵循审批。首次发现与首批调用合并在**同一次 `codemode`** 内，一次查清云端与本地工具名及签名（按需 `await api(toolName)` 查入参），按返回名调 `tools[toolName]`，不猜工具名或直连 HTTP：

```javascript
text([await api({ query: "micro_flux" }), await api("microFlux")].join("\n"));
```

资源不能混用：`workspace_id` 是工作区，`workspace_file_id` 是素材，`run_id` 是微课，`operation_id` 是生成任务。列表按分页返回，不把第一页第一条当作最新课程。读取仅输出所需摘要，完整 DTO 保留在执行环境。

## 创作流程

1. 用 `list_workspaces`、`list_materials` 查素材，仅 `ready=true` 可用于既有工作区；新工作区传真实 `sources`，已有工作区选已解析文件。仅给主题或重设计时按 [微课设计](references/micro-lesson-design.md) 编制 `lesson_design`（可独立或附带参考素材），保留用户原安排；仅合同声明时用，不伪造 `source_id`，不传旧 `source`。
2. 按[选材与提交](references/source-preparation.md)选 `approval_policy`（默认显式 `autonomous`，需选要求或确认大纲用 `interactive`），带新幂等键调 `start_generation`；一次只启一次，结果未知先查原任务。
3. 调 `generation_wait` 持续跟踪：宿主单次调用内按 20s 窗口自动续等并刷进度卡，至首次 `generating_pages`、`action_required`、`terminal` 或上限；**勿写短 `timeout_ms`（如 55s）或外层轮询循环**。非终态（首次 `generating_pages` 或 `timeout`）带 `after_state: summary.state` 再调一次，不 final、不让用户追问；只留有限 `summary`，缺 wait 报版本不足。
4. `autonomous` 由平台推进两次确认，不调 `confirm_generation`。`interactive` 到 `awaiting_teaching_design` 按[宿主课程要求自动选择与提交](references/source-preparation.md#宿主课程要求自动选择与提交)读预览、输出 Markdown 并提交 `teaching_design`。
5. 到 `awaiting_plan_confirmation` 读真实 `generation_preview` 完整展示一次 Markdown 大纲：课名 `###`，每节 `####`（不用 `#`/`##`），下接两列表格 `标题 | 说明` 展 `outline[].pages`（无页码列，原序一页一行，保留完整 `description`；`|` 转义 `\|`、换行改空格，无 HTML、不改写/截断/压缩；缺页数据如实说明不补造，留异常状态）。**不再 ask**（仅用户要求确认大纲时等），直调 `confirm_generation(stage: lesson_plan, expected_state: awaiting_plan_confirmation)` 并说明“展示大纲后开始生成”，不称用户已确认；大纲不入 wait 摘要、不重印、首期不改重生成；恢复先核对已提交依据。
6. `generation_wait` 返 `reason: terminal` 立即停等并在本轮收尾（按需调 `creationTask_finish` / `share_lesson`），不重复查 `generation_status`（仅终态未知或曾用 `suppress` 补查一次）。`summary.completion.fully_ready=true` 为全完成；`partially_ready` 为本轮结束，有 `summary.delivery: card` 说明待修复互动页数，否则说明成功与失败页数。分别说明停止/失败；`player_ready` 仅可预览；冲突或未知先查原任务。
7. 交付前轻量核对：`fully_ready` / `partially_ready` 后，结合终态摘要与按需 `inspect_lesson(run_id)` 页清单及互动页源码，核对实际页数、互动页真实交互监听（区分可操作控件与纯时间线动画）、`lesson_design.required_points` 覆盖及失败/异常页（不阻断正常交付）。本机未打开微课播放面板时勿调用 `microFlux_read(screenshot)`；若 `partially_ready`、有失败/异常页、互动页仅为自动动画或用户要质检，如实告知并引导转 `seewo-micro-lesson-quality-review` 复检修复。回复须按实际核验范围据实报告：仅在成功调用 `inspect_lesson` 拿到页清单且未逐页视觉抽查时，才可写“已完成生成状态与页清单核对，未执行逐页视觉渲染抽查”；未调用 `inspect_lesson`、调用失败或无权限核验时，严禁宣称已核对页清单，必须明确说明“仅拿到终态摘要，未核验页清单和渲染效果”。

停止 Agent 仅取消跟踪，后台可能继续；仅用户明确要求停止时调 `stop_generation`。恢复沿用原 `operation_id`，不再次 `start_generation`。

## 管理与交付

查询/改名/分享用 `list_lessons`、`rename_workspace` / `rename_lesson`、`share_lesson`（可交付后再分享）；不调后台裸路径，不复用修复工具作创作入口。

创建、确认与跟踪用默认展示，由一刻展开进度与「打开微课」卡片（表单/大纲阶段只处理当前步）。正文简述结果、实际核验口径（仅终态摘要 / 已核对页清单 / 是否逐页视觉抽查）与待修复页数，不输出生成或工作区地址。
