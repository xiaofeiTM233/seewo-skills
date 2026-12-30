---
name: seewo-interactive-webpage
description: 创建和修改独立的教学互动
  HTML，按授权保存云端作品并交付本地文件。适用于音视频互动、课堂小游戏、参数模拟、拖拽分类、步骤演示或本地答题计分；整套云课件和 EN 课件使用对应技能。
displayName: 互动网页
description_cn: 课件难以表达的内容，可以交给「互动网页」试一试。
argument-hint: 生成一份互动网页
metadata:
  category: 教学素材
---

# 互动网页

在原生 codemode 中通过 `tools` 调用 `images_*`、`files_uploadPublic` 和 `interactiveWebpage_*` 领域工具，参数直接传结构化对象。需要发现或核对参数时，在 codemode 内使用 `searchTools` / `describeTool`，已有适用声明时直接复用。领域工具直接返回业务 DTO，每次调用仍由 Host 校验授权、撤销和业务确认。

直接在会话工作区编写最终 HTML。新建作品先确定主题名称，最终文件使用 `artifacts/interactive-webpages/<主题>/<作品名称>.html`，例如 `artifacts/interactive-webpages/positive-negative-numbers/正数与负数 · 互动课堂.html`。文件名去掉 `.html` 后与页面 `<title>`、云端发布的 `name` 一致，不使用 `index.html`、`demo.html` 等通用文件名交付；名称含 Windows 文件名禁用字符（`<>:"/\|?*`）、控制字符或末尾空格、句点时，先整理为合法名称，再统一用于这三处。

修改时直接编辑原文件；已发布作品继续使用原路径，避免改变按 Session 与路径关联的云端作品身份。不创建草稿、素材清单、构建产物或版本记录。获准发布时保存同一云端作品并递增版本，同时保留本地 HTML；不导入 EN 课件。

最终产物为互动网页，保留本地 HTML。云保存成功时交付云端作品入口；云端失败或结果未知时交付工具返回的本地文件入口并说明状态。配图、音视频、脚本、截图和校验记录等均为过程文件，不登记为最终产物。

用户要求插入对话原图时，直接调用原生工具 `user_images({action:"materialize", ref})` 取得工作区相对路径 `path`。没有该图的真实 `ref` 时先用 `user_images({action:"list"})` 查找。不要扫描目录、要求用户另存已有图片或重新生图。取得工作区副本不代表用户同意公开。

默认制作在线 HTML。按本次要求和授权选择交付方式，用户要求离线时不依赖外链。曾经的上传、离线交付或网络情况不代表本次授权与环境。

## 制作与交付

1. 确定教学目标、用户操作、状态变化、反馈及重置行为。确认开始新建或修改互动网页后，在编写或准备素材前用 codemode 调用 `tools.creationTask_start({business_type: "interactive_web", action_type})`（新建传 `"create"`，修改已有作品传 `"update"`），用 `text` 输出并保留返回的 `execution_id` 供跨轮继续。按需用 `searchTools` 确认工具可用，工具不可用或上报失败时继续原流程。信息足够就继续；交互设计参考 [交互设计](references/interaction-design.md)。
2. 写页面前确定主视觉。文学故事、人物、自然景观、历史情境默认使用主题图片。有合适素材就复用，否则用 `tools.images_create` 准备一张可复用的主视觉，默认 `mode: "auto"`，用户明确要求 AI 生图才用 `"generate"`。只有教学内容需要不同场景时才增加图片。精确数学或实验示意可用 SVG/Canvas。查看实际图片并用于页面，不以简单几何占位或“零依赖”为由跳过配图。详见[配图与媒体公开发布](references/images.md)。
3. 在线网页优先复用已有可用公有链接。本地图片、视频和音频按[媒体发布规范](references/images.md)处理。用户要求离线时不上传素材。仅允许本地使用或拒绝公开时，禁止上传或将素材内嵌进云端网页。需要公开上传时，先说明持链接者无需登录即可访问，再逐个调用 `tools.files_uploadPublic({ path })`，仅传工作区相对路径。工具在受保护模式下逐文件弹窗确认，完全访问模式下直接上传，无需另行询问。仅在 `status: "uploaded"` 且 `verification: "passed"` 时引用返回的 `url`，不自动重传。直接编写 HTML/CSS/JavaScript 实现文字、题目、热点和交互。
4. 运行 `check --file`，修复静态问题。有浏览器能力时完成一轮核心交互与截图检查，默认覆盖课堂宽屏和一个窄屏；只为实际发现的缺陷追加修复与局部复查，按 [验收](references/review.md) 收敛。外链或 module 脚本需在浏览器验证；静态通过不代表视觉或功能完成。
5. 核心交互正确、图片可见、音视频可播放且能跳转、无阻断错误或明显遮挡时，核对新建作品的实际 HTML 文件名与作品名称一致；不要只在说明文字中写主题名而交付 `index.html`。不为轻微装饰差异继续多轮微调。
6. 作品及所含素材允许云端交付且 `interactiveWebpage.publish` 可用时，在 codemode 中调用一次 `tools.interactiveWebpage_publish({path, name})` 完成交付，不再对同一 HTML 调用 `publish_file`。`path` 是会话工作区内相对路径，`name` 是作品标题；该调用会重新做静态校验、登记本地文件并尝试保存云端作品。每次修改后重新校验，再发布同一路径。根据回执说明云端 UID、版本和保存状态：云端保存成功时交付云端作品入口；失败或结果待确认时使用工具返回的本地成果入口，不宣称云端保存成功。没有桌面 Host 能力时同样使用工具返回的本地入口。若本地登记未确认，保留文件并说明尚未正式交付，不重新生成已有 HTML。确定未提交的取消或失败可以继续修改后发布。结果待确认时，同一文件和标题再次发布会复用原 `requestId` 和创建/更新参数（更新保留原目标 `version`）重试；如果遇到版本冲突，仍无法自动确认先前请求是否保存成功，不要将其报告为确定失败；若文件或标题已变化，停止云端发布并告知用户旧请求结果仍不明确。
7. 仅交付本地文件或 `interactiveWebpage.publish` 不可用时，调用一次 `publish_file({path, summary})` 登记本地最终 HTML，并说明云端未保存；登记失败或结果未确认时保留文件并说明尚未正式交付。说明核心交互、联网依赖和实际验证范围；没有浏览器能力时明确“未做浏览器渲染与交互验收”。
8. 正式登记最终 HTML 后，在最终回复前以原 ID 调用 `tools.creationTask_finish({execution_id, result: "success", artifact_count: 1, artifact_type: "interactive_web", resource_id})`。本地正式交付成功即可记录成功，云端状态按发布回执说明。稳定资源 ID 取自工具回执，无 ID 时省略。正式交付部分成果时用 `partial`，明确失败或取消时用 `fail` 或 `cancel`（可附 `failure_stage("model"|"generation"|"save"|"delivery"|"unknown")`、`error_code`），未知时保留原记录。只传编码、数量和稳定资源 ID。

## 脚本

将 `<skill-dir>` 替换为本技能所在目录，在 Session Workspace 中使用产品 Node 执行，无需安装依赖或配置环境变量。详细返回值见 [脚本合同](references/cli.md)。

```bash
node <skill-dir>/scripts/webpage.mjs check --file "artifacts/interactive-webpages/fractions/分数的意义 · 互动课堂.html"
```

媒体上传只用上述原生工具。不提权或改用 Shell 直连接口，不导出 Cookie、Token 或 CStore 密钥。按[媒体发布规范](references/images.md)复用选定素材，内嵌时同一图片只写入一次。
