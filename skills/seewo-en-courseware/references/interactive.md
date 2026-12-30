# 互动课件页

完整新课件默认混排原生讲解页与 HTML 互动页，STORY 逐页判定，适合学生操作并获反馈的页优先 HTML（用户指定纯静态或局部范围时遵守）。参数探索、拖拽建模、分类、预测验证或练习反馈用自包含 HTML/CSS/JS；简单分步揭示用原生动画，不得用动画页或纯“显示答案”静态页替代已规划 HTML 活动。模型自由设计，不预读整页示例或固定模板。

## 逐页选择与互动分布

判断学生能否通过选择、操作或试验影响页面并得有教学意义反馈：能则优先互动（短小证据判断、步骤排序、图文匹配、方法选择同样适合，不限于复杂模拟或每课仅一页）；不能则保留原生并在 STORY 简记理由。

| 学习任务 | 可操作的表达 |
| --- | --- |
| 观察与预测 | 先选预测，再改条件或观察对象，反馈预测与证据是否一致 |
| 阅读与理解 | 选证据词句、匹配图文或观点并给依据；开放题留多种合理解释 |
| 推理与建模 | 排序步骤、拼补图形、选下一步或调参数，反馈关系与理由 |
| 练习与辨析 | 分类、选方法、定位错步并改正，给针对性反馈与再尝试机会 |
| 归纳与迁移 | 补全关系图、匹配概念与情境，用结果回收本课结论 |

将活动分布到对应环节（连续任务可同页推进，不为占比拆碎，也不硬塞进单一大综合页）；规划末检查 HTML 页码与占比，连续可操作任务仍纯展示则调整。可复用本课活动的公共 CSS、Pointer Events、反馈与重置逻辑（制作时内联进各自源稿，每页自包含并独立验证），优先一条清楚可复位的核心操作。

## 教学与画面

在 STORY 记学生任务、核心操作、预期反馈与结论；按 DESIGN 与本课 [createCoursewareDesign](components.md#课件级风格与语义富文本) 导出的 `cssVariables` 保持配色、标题标记与强调语义一致（勿硬编码脱节色板，背景避开控件与反馈区），支持大屏单端操作（不设计多设备答题）。初始画面即呈可辨认模型/任务对象（如配方法拼补面积、判别式联动图像与根），状态变化给准确反馈并可重置，明确模型假设，不用仅换文案按钮冒充反馈。已规划活动须实际插入 EN（仅写 HTML 不算完成，无法完成须留缺口、勿静默改静态）。

源稿存 Session 工作区 `en-courseware/<课题>/interactive/<pageKey>.html`（`pageKey` 仅字母/数字/下划线/连字符；仅保当前会话可续编）。传给 `insertHtmlPage`/`updateHtmlPage` 的 `path` 须为该工作区相对路径（支持中文课题名，禁绝对路径；遇 `PATH_INVALID` 核对相对路径、`interactive` 目录与 `pageKey`，勿重命名中文目录或重建课件）。

画布规范：`html`/`body` 显式 `width:1280px; height:720px; margin:0; box-sizing:border-box`，加载即呈初态；全内联 CSS/JS/SVG/Canvas。图片在 `img[src]`/`srcset`/`source[srcset]`/SVG `image[href]`/`video[poster]`/CSS `url()` 写 `asset:<完整 assetId>`（脚本与 `data-*` 内不会内联，切图须预置节点切显隐/类名；本地预览用真实相对路径加 `#asset:<assetId>`）。除下方[白名单自建 CDN 与数学公式](#白名单自建-cdn-与数学公式)清单内的固定资源外，不可使用其他远程脚本/CDN、在线字体、外部 API、上传、业务凭据或父窗口桥；鼠标触控共用 Pointer Events（勿仅靠悬停/键盘）；必有操作提示、可见反馈、可暂停/复位动画与“重置”（重开回初态）。导入后为初始截图背景＋原生 AITool 按钮（网页文字不转 EN 原生文本，弹层运行、首次加载需网，不重画宿主按钮或自建加载桥）。

### 白名单自建 CDN 与数学公式

只加载当前页实际使用的库；仅允许以下与 Host 白名单一致的固定版本和完整 URL（禁止猜测、拼接、升级、降级或改用 unpkg、jsDelivr、cdnjs、Google Fonts、MathJax 等其他源）：

| 库           | 版本               | 适用场景           | 白名单 CDN 地址                                                                                                                                                                                                                                                                                                                                                                           |
| ------------ | ------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| KaTeX        | 0.16.9             | 数学/理科公式默认  | `katex.min.css`: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/katex-0.16.9/katex.min.css`<br>`katex.min.js`: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/katex-0.16.9/katex.min.js`<br>`auto-render.min.js`（可选）: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/katex-0.16.9/auto-render.min.js` |
| JSXGraph     | 1.11.0             | 动态函数与几何画板 | `jsxgraph.css`: `https://pro-en-ali-pub.en5static.com/seewo-bloom-script/uwiwilqquzmwjhnohulzwxypykphihhh.css`<br>`jsxgraphcore.js`: `https://pro-en-ali-pub.en5static.com/seewo-bloom-script/uwiwipkkuzmwjhnohulzwxpkwlhhihhh.js`                                                                                                                                                        |
| Three.js     | r128               | 3D 几何/天体/模型  | `three.min.js`: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/threejs-r128/three.min.js`<br>`OrbitControls.js`（可选）: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/threejs-r128/OrbitControls.js`                                                                                                                 |
| anime.js     | 3.2.1              | 过程演绎与平滑动效 | `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/animejs-3.2.1/anime.min.js`                                                                                                                                                                                                                                                                               |
| Hanzi Writer | 3.7.3 / data 2.0.1 | 生字笔顺与描红练习 | `hanzi-writer.min.js`: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/hanzi-writer-3.7.3/dist/hanzi-writer.min.js`<br>字数据前缀: `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/hanzi-writer-data-2.0.1/`                                                                                                                |
| Tailwind CSS | 3.4.17             | 按需原子样式布局   | `https://s0.seewo.com/cloud-static/seewo-resources/en-bloom/cdn-uploader/static/tailwindcss-3.4.17/index.js`                                                                                                                                                                                                                                                                              |

通用与分库约束：

- **通用加载**：`<link>` 与 `<script>` 加 `crossorigin="anonymous"`，且不使用 `async`/`defer`，确保首屏截图前同步完成初始化；数据请求使用 `credentials: "omit"`，不携带登录态或业务凭据。使用 Tailwind 时仍沿用本课 `cssVariables` 配色与既定视觉规格。
- **数学公式（默认 KaTeX）**：互动网页包含数学公式（如分式、根号、幂指、方程、不等式、函数表达式、几何与集合符号等）时，默认用 KaTeX 渲染 LaTeX，不用斜杠分数（如 `1/x`）或纯文本/Unicode 拼接替代；不含公式时不加载。字体由同版本 `katex.min.css` 自动从配套 `fonts/KaTeX_*.woff2/woff/ttf` 加载。优先对公式节点显式调用 `katex.render(latex, el, { displayMode, throwOnError: true })`（批量扫描用 `renderMathInElement`，正文用单美元 `$...$` 须显式配置 `{ left: "$", right: "$", display: false }` 并避开货币金额）；JS 字符串反斜杠须正确转义（如 `\\frac{1}{x}`、`\\sqrt{2}`）或用 `String.raw`。动态反馈、切题或调参产生的新公式须立即重渲染，确保初态与交互态无未解析源码或 `.katex-error`。由于 KaTeX 默认输出 `.katex-mathml` 与 `.katex-html`，将 `verification` 的 `data-cw-id` 文本断言挂在纯文本计数、状态或反馈节点上，不直接对含 KaTeX 的容器做整段 `text` 精确匹配。
- **JSXGraph**：画板使用显式宽高的空 `div.jxgbox`，通过 `JXG.JSXGraph.initBoard` 初始化并关闭不需要的缩放/导航。曲线与动态点直接传普通数值函数（如 `(x) => a * x * x`），不使用 `eval`、`new Function` 或依赖动态编译的 JessieCode/表达式字符串（隔离 CSP 禁止动态求值），也不让库联网加载外部公式引擎。
- **Three.js / anime.js**：`OrbitControls.js` 仅在需要视角控制时加载且放在 `three.min.js` 之后；3D 与动效均须支持暂停与重置，并配有可观察的文字/数值状态供 `verification` 断言。
- **Hanzi Writer**：仅在笔顺演示、描红或书写练习时使用；通过 `charDataLoader` 从上方固定字数据前缀读取 `encodeURIComponent(单汉字) + ".json"`（一次一个汉字、`credentials: "omit"`），缺字或加载失败时给出可见提示，不猜造笔画。

## 物理互动的额外要求

按[物理图接入](physics-integration.md)先定模型、参数范围与边界：同一状态派生图形、读数、单位与反馈，连续变化须重算（不只移底图或换文案），至少覆盖初态、典型变化、边界与重置，临界无有限解/超视口/非法输入分别处理；静态底图不冒充连续仿真，行为断言不能替代物理科学性核对。

## 一条有界验证流程

每页随插入/更新传 `verification` 由 Host 隔离执行真实输入。控件与反馈节点标唯一可见 `data-cw-id`（字母开头，含字母/数字/下划线/连字符，≤ 64 字），仅接受下列声明（非任意脚本）：

- `initial`：1–8 条初态断言（覆盖可证重置的答案/参数/反馈/位置）。
- `steps`：1–6 步，每步含 `action` 与 1–8 条 `expect`。
- `action`：`{kind:"click",target}`、`{kind:"drag",target,to}` 或 `{kind:"range",target,value}`（标准水平 `input[type=range]`，保留默认滑块几何不自定义 thumb 尺寸）。
- 断言：`{kind:"text",target,equals:"可见文本"}`（去首尾空白精确匹配）、`{kind:"value",target,equals:"字符串"}`、`{kind:"checked",target,equals:true}` 或 `{kind:"inside",target,container}`（字符串 ≤ 512 字；断言预期恒用 `equals`，`range` 输入用 `value` 数值，如 `{action:{kind:"range",target:"delta",value:1},expect:[{kind:"value",target:"delta",equals:"1"}]}`）。
- `resetTarget`：可点击重置控件 ID，执行后 Host 重验 `initial`。

主路径须产生可观察反馈/参数变化（勿只断言常驻标题；Canvas/SVG 变化配可观察数值/结论，断言通过≠数学或教学正确）。拖拽用目标容器 `getBoundingClientRect` 与 pointer 坐标判落点（若用 `elementFromPoint` 须排除拖动物体自身），共用 Pointer Events 并覆盖归位与重置。

## 插入与原页修改

每次 `tools.courseware_edit` 独占一个 HTML 操作（查参按[调用课件能力](../SKILL.md#调用课件能力)查 `edit.insertHtmlPage`/`edit.updateHtmlPage`）：

- 插入：`{kind:"insertHtmlPage",path,pageType:"interactive-html",anchor,verification,note?}`（`anchor` 为 `{kind:"start"|"end"}` 或 `{kind:"after",slideId}`，混排按 STORY 串行以前页 `slideId` 作 `after`，首张用 `start`）。`sequence.index` 与 `courseware_importHtmlPage` 仅留给整套 HTML 流程，混排首插与补插均走 `anchor`。
- 更新：保持原路径，外层必传新 `operationId` 与最新 manifest 顶层 `expected`（重试用同 ID 与参数）：`tools.courseware_edit({coursewareId,operationId,expected:{editorInstanceId,revision},operations:[{kind:"updateHtmlPage",path,pageType:"interactive-html",slideId,verification}]})`。

成功后记 `html.path`/`slideId`/`sourceDigest`/`verification` 与回执；更新仅替换受管资源，保留页序、元素身份、教师追加内容与几何位置（不建新页、不覆备注）；缺绑定或目标已改则保留原页并说明缺口。

### 读取原互动网页

1. 读 `manifest` 映页码到 `slideId`，读 `slide` 定网页 `elementId`，再读 `{kind:"elements",view:"raw",elementIds:[elementId],fields:["_type","url","displayUrl","previewUrl"]}`：`WebPresentationPage` 取 `elements[].saveInfo.url`，旧版 `AITool` 取 `displayUrl`/`previewUrl`。
2. 授权范围内读取托管 HTML，识别平台 `iframe` 包装时解析 `srcdoc` 去包装并存为当前 Session 工作区底稿；取不到则保留原页并说明缺口。
3. 本 Session 原绑定匹配课件/`slideId`/相对路径时原路径改稿并用 `updateHtmlPage` 更新；跨 Session 取回的 HTML 可作底稿但原位更新仍需本 Session 有效绑定。

## 失败与交付

逐页核对 `contentStatus` 与 `preparation`：`contentStatus:"notApplied"` 且准备校验失败按报错行列/步骤/图序/断言预期与实际值修原稿（保原路径与位置，勿插探测页，同页最多两轮定向修复）。遇 `HTML_VERIFICATION_REQUIRED`/`HTML_VERIFICATION_INCOMPLETE`/`HTML_VERIFICATION_REDUCED` 保留初态、全部步骤、断言与重置，按原教学目标修正页面/目标/预期值；发布失败不用临时 URL。

`HTML_PAGE_ALREADY_INSERTED` 改原页更新；`HTML_UPDATE_VERSION_REQUIRED` 补真实版本；`HTML_PAGE_SOURCE_UNAVAILABLE` 不猜原稿；`HTML_UPDATE_TARGET_CHANGED` 或版本冲突先读当前页；`HTML_PAGE_OUTCOME_UNKNOWN`/超时/断连先查 `operation-status` 与实际页（不换 ID/路径重放）。交付按[检查与交付](review.md)区分隔离主路径通过（`html.verification.status=passed`）与未验证的桌面真实打开/重开/同步（`playbackVerification=notVerified`）。
