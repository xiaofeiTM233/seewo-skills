# Node CLI 合同

入口为 `scripts/webpage.mjs`，仅依赖 Node 内置模块。在 Session Workspace 执行，只接受工作区内的普通文件，支持相对路径和工作区内绝对路径，拒绝越界路径及符号链接。

唯一命令 `check --file <HTML>` 只读检查最终文件，返回大小、内联脚本数、`staticChecks`、`warnings` 与 `browserInteraction`。`--help` 列出可用命令。成功返回 JSON `ok:true`，失败返回 `ok:false,error:<分类>` 并以非零状态退出。图片和音视频公开上传由原生工具 `tools.files_uploadPublic({ path })` 负责，详见[配图与媒体公开发布](images.md)。

`check` 检查完整文档的 doctype/html/head/body、标签属性、普通内联 JavaScript 和事件属性语法、JSON script，以及遗留 `asset:` 图片占位符。它不转换、注入或执行 HTML，不检查版本，不限制图片、样式、脚本等外链来源。直接使用真实 URL 或 data URL，不再使用 `asset:<id>` / `getAssetUrl()` 构建约定。

外链脚本和 module 脚本返回未校验提示，需浏览器验证；`browserInteraction` 始终是 `not-verified`。此检查不是完整 HTML 标准验证器或安全过滤器，不检查远端依赖可用性和教学事实，也不替代宿主文件授权。

HTML 最大 100 MiB，stdout 最大 16 KiB。`inlineSelectedImage` 只接受最大 20 MiB 的单张图片。Base64 编码约增加三分之一体积，以最终 HTML 的实测大小为准。
