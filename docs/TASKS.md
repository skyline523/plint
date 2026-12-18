# 分阶段开发任务清单（TASKS）

> **文档版本**：v1.0  
> **创建日期**：2026-12-17  
> **关联文档**：[PRD.md](./PRD.md) · [DESIGN.md](./DESIGN.md) · [ARCHITECTURE.md](./ARCHITECTURE.md)  
> **执行策略**：先完成 M0–M5（完整 MVP，可直接投入个人日常使用并导出高质量简历），再推进 M6（P1 效率增强与多模板扩充）。

---

## 里程碑总览

| 阶段 | 名称 | 核心目标 | 优先级 |
| :--- | :--- | :--- | :---: |
| **M0** | 项目脚手架与基础设施 | 初始化 React + Vite + TS + Glisse + Tailwind 工程并验证渲染与打印链路 | P0 |
| **M1** | 核心模型、状态与基准模板 | 完成 Schema、三层样式引擎、Undo/Redo、IndexedDB 与《极简经典单栏》1:1 数据 | P0 |
| **M2** | A4 画布与 6 类模块渲染 | 在纯白 A4 纸面上高保真还原参考简历，并具备实时分页提示线与缩放 | P0 |
| **M3** | Glisse 工作台与内容编辑 | 搭建 Liquid Glass 悬浮工作台、模块拖拽排序、结构化表单与 Tiptap 行内富文本 | P0 |
| **M4** | 模块级精细样式自定义 | 实现每个模块的标题、字号、颜色、格式、对齐方式、分割线独立配置与重置/同步 | P0 |
| **M5** | 模板库、矢量 PDF 与 JSON | 上线模板库弹窗、精准 `@media print` PDF 导出、JSON 导入导出与快捷键 | P0 |
| **M6** | P1 效率增强与模板扩展 | 另存为自定义模板、多简历管理抽屉、新增 2 套极简模板、一键紧凑度调节 | P1 |

---

## M0：项目脚手架与基础设施（Bootstrap）

- [x] **T0.1 初始化 Vite + React 19 + TypeScript 工程**
  - 使用 `pnpm` 初始化工程结构，配置 `tsconfig.json` 路径别名（`@/* -> src/*`）。
- [x] **T0.2 安装核心依赖并验证 Glisse**
  - 安装 `glisse`、`tailwindcss`、`lucide-react`、`zustand`、`zundo`、`idb-keyval`、`zod`、`@dnd-kit/core`、`@dnd-kit/sortable`、`@dnd-kit/utilities`、`@tiptap/react`、`@tiptap/pm` 及按需 Tiptap 扩展。
  - 引入 `glisse/styles.css`，编写最小验证页确认 Glisse `Glass`、`Toolbar`、`Button`、`SegmentedControl`、`Slider`、`Dialog` 正常渲染无样式冲突。
- [x] **T0.3 建立样式隔离层**
  - 创建 `src/styles/globals.css`（工作台浅色/深色背景变量与 Tailwind 层）、`src/styles/resume-paper.css`（纯白 A4 纸面排版基础）、`src/styles/print.css`（`@media print` 与 `@page` 隔离规则）。

**M0 验收标准**：`pnpm dev` 启动无报错；Glisse 玻璃组件与 Tailwind 布局共存正常；TypeScript 与生产构建 `pnpm build` 通过。

---

## M1：核心数据模型、样式引擎与基准模板（Core Engine）

- [x] **T1.1 定义 TypeScript Schema 与 Zod 校验规则**
  - 实现 `src/types/resume.ts`（`TextStyleConfig`、`DividerStyleConfig`、`SectionStyleOverride`、`ResumeSection`、`GlobalThemeConfig`、`ResumeDocument`、`ResumeTemplate` 及 6 类模块的强类型 `data` 定义）。
  - 实现 `src/types/schema.ts` 的 Zod 校验器，保障 JSON 导入安全。
- [x] **T1.2 实现三层样式解析引擎**
  - 编写 `src/core/styleResolver.ts`：`resolveSectionStyle()`、`hasSectionOverride()`、样式转 CSS Properties 辅助函数。
- [x] **T1.3 实现内置基准模板《极简经典单栏（Classic Minimal）》**
  - 编写 `src/templates/classicMinimal.ts`，1:1 映射参考简历（《李桐-个人简历》）的默认边距、字号、字重、行高、居中头部、细实分割线与模块间距。
  - 编写 `src/templates/sampleData.ts`（提供参考简历底稿结构与通用脱敏示例数据两份预设）。
- [x] **T1.4 搭建双 Store 与持久化层**
  - 实现 `src/store/useUIStore.ts`（选中模块、左右面板折叠、当前 Tab、缩放比、工作台主题、弹窗状态）。
  - 实现 `src/store/useResumeStore.ts`（集成 `zundo` Undo/Redo 历史栈，提供模块增删改/排序/显隐/样式覆盖/重置/同步/切换模板等全套 Actions）。
  - 实现 `src/core/storage.ts`（IndexedDB 防抖自动保存 + 首次启动自动载入默认模板）。

**M1 验收标准**：通过控制台或单元测试验证样式合并优先级、重置覆盖、Undo/Redo 回退及刷新后数据自动恢复。

---

## M2：A4 简历画布与 6 类模块渲染内核（Canvas Renderer）

- [x] **T2.1 搭建 A4 纸面容器与实时分页线**
  - 实现 `src/core/pagination.ts` 与 `src/components/canvas/ResumeCanvas.tsx`：按 A4 物理比例（`210mm` / `794px` 基宽）渲染纯白纸面，接入 `ResizeObserver` 自动计算页数并在每页边界叠加非打印虚线提示条。
- [x] **T2.2 实现统一模块外壳 `SectionWrapper`**
  - 渲染模块标题（支持显隐、自定义文案、字号/颜色/字重/斜体/下划线/字距/对齐）与分割线（实线/虚线/左竖线/无、粗细、颜色）。
  - 实现画布悬停虚线轮廓、选中高亮轮廓（无位移 `outline`）、悬浮快捷操作小条（上移/下移/隐藏/复制/删除）与 Glisse `ContextMenu` 右键菜单。
- [x] **T2.3 实现 6 类模块渲染器**
  - `HeaderSection`：居中/左/右对齐姓名、动态联系信息行与基础标签行、自定义分隔符（`|` / `·` / `/`）。
  - `RichListSection`：要点列表（对应“个人优势”），支持列表符号切换与行内富文本渲染。
  - `ExperienceSection`：左右两端分布头部（公司 + 时间）、岗位副标题、富文本要点列表。
  - `ProjectSection`：左右两端分布头部（项目名 + 周期）、角色副标题、可开关的元数据行（`项目简介：`、`技术栈：`）、核心成果要点列表。
  - `EducationSection`：双行左右两端分布（学校+时间 / 专业+地点）。
  - `CustomTextSection`：自由自定义富文本模块。

**M2 验收标准**：填入参考简历内容后，画布呈现与参考 PDF 在版式结构、视觉节奏与分页位置上高度一致。

---

## M3：Glisse Liquid Glass 悬浮工作台与内容编辑（Studio Chrome）

- [x] **T3.1 搭建顶部悬浮 `TopToolbar` 与底部悬浮 `BottomZoomBar`**
  - 顶部使用 Glisse `Toolbar`：简历标题可点击重命名、打开模板库、撤销/重做（显示禁用状态）、切换左右侧栏、切换浅色/深色工作台、JSON 导入导出菜单、导出 PDF 主按钮。
  - 底部使用 Glisse `Glass` 胶囊：实时页数（如 `共 2 页`）、缩放 `Stepper`/`Button`（`50%–150%`）、一键“适应宽度”、纯净预览切换。
- [x] **T3.2 搭建左侧悬浮 `LeftOperationSidebar`（手风琴大纲 + 拖拽排序 + 内容表单）**
  - 使用 Glisse `SegmentedControl`（`FluidSegmentedControl`）在模块大纲/全局页面及展开态「内容编辑 / 模块样式」间切换。
  - **模块大纲**：基于 `@dnd-kit/sortable` 实现流畅拖拽排序、眼睛显隐开关、复制/删除操作，顶部「添加模块」Glisse `Menu`（支持新增 6 类模块）。
  - **内容编辑**：点击画布模块或大纲项后，就地展开对应模块的结构化编辑表单（`HeaderEditor`、`RichListEditor`、`ExperienceEditor`、`ProjectEditor`、`EducationEditor`、`CustomTextEditor`），支持模块内部条目排序、新增、折叠、隐藏与删除。
- [x] **T3.3 集成轻量 `RichTextEditor`（Tiptap + 紧凑行内工具栏）**
  - 封装支持加粗、斜体、下划线、删除线、局部改色、插入链接、列表与 Markdown 快捷键的轻量富文本输入组件。
  - 聚焦时展示轻量行内格式工具栏，支持实时双向同步与 Undo/Redo 回退。

**M3 验收标准**：用户无需修改代码即可在工作台中完整录入、增删、排序、隐藏所有模块与条目，并流畅使用行内加粗和列表排版。

---

## M4：模块级与全局样式精细自定义面板（Style Inspector）

- [x] **T4.1 封装样式面板基础微控件**
  - `InspectorGroup`（可折叠属性分组，支持平滑高度过渡与“已自定义”蓝色指示点）。
  - *(注：按个人极简黑白需求已精简掉颜色选择器)*。
- [x] **T4.2 实现「模块样式」全维度自定义面板（`SectionStyleInspector`）**
  - **标题与分割线组**：标题对齐 `FluidSegmentedControl`（左/中/右）、分割线开关与样式（底部实线/底部虚线/左侧竖条）、分割线粗细与上下间距 `Stepper`。
  - **字号与间距组**：模块标题/姓名字号、条目主标题字号、次级信息字号、正文字号、正文行高 `Slider`、模块上下外边距与条目间距。
  - **文字格式与排版组**：标题与正文分别支持字重 `Select`（300–700）、斜体/下划线/删除线开关、字间距、局部字体覆写、列表符号样式（`•` / `◦` / `–` / `1.` / 无）、正文对齐方式（左对齐 / 两端对齐 / 居中 / 右对齐）、条目抬头排布（左右两端 / 连续行内 / 上下堆叠）与单条完整不跨页开关。
  - **效率操作栏**：「重置」与「同步全部」按钮。
- [x] **T4.3 实现「全局页面样式」面板（`GlobalStylePanel`）**
  - 配置排版紧凑度预设、全局字体族、A4 独立上/下/左右页边距（`mm`）、全局默认字号与行高、默认分割线/标题字重/正文对齐/列表符号。

**M4 验收标准**：任意选中一个模块修改其标题文字、大小、颜色、格式和对齐方式，画布实时无卡顿更新；其他未覆盖模块保持独立；点击重置可精准还原全局默认。

---

## M5：模板库、矢量 PDF 导出与数据便携（MVP 闭环）

- [x] **T5.1 实现模板库弹窗 `TemplateDialog`**
  - 使用 Glisse `Modal` + `FluidSegmentedControl`（全部 / 内置 / 我的），并预置 3 套极简内置模板（`极简经典单栏（参考同款）`、`现代左对齐极简`、`纯粹留白极简`）及「将当前简历存为模板」内联表单。
  - 渲染真实微缩比例的 A4 首页预览卡片（`TemplateThumbnail`）。
  - 支持「应用到当前简历（保留内容，可选是否重置模块独立覆盖）」与「新建空白示例 / 新建参考底稿」。
- [x] **T5.2 完善无损矢量 PDF 导出**
  - 实现 `exportResumeToPdf()`：自动临时同步 `document.title` 为简历名称 → 触发 `window.print()` → 还原标题，配合多张独立实体 A4 纸张实现 1:1 矢量输出。
- [x] **T5.3 实现 JSON 导入/导出、多简历切换与全局快捷键**
  - 实现单份简历 JSON 导出（带日期时间戳文件名）及 Zod 严格校验导入（含 `GlassToast` 错误/成功反馈），顶栏集成多版本副本创建与切换菜单。
  - 绑定高频快捷键：`Ctrl/Cmd + Z`（撤销）、`Ctrl/Cmd + Shift + Z`（重做）、`Ctrl/Cmd + \`（纯净预览）、`Ctrl/Cmd + P`（导出 PDF）、`Ctrl/Cmd + S`（本地自动保存提示）。

**M5 验收标准**：完成全部 PRD P0 验收条目，即可投入个人真实简历编辑与投递使用。

---

## M6：P1 体验增强与扩展（Post-MVP）

- [x] **T6.1 保存当前简历为自定义模板**
  - 模板库提供「将当前简历存为模板」内联表单，填写名称/简介后存入 `customTemplates`，支持在模板库管理（就地重命名 / 删除）。
- [x] **T6.2 扩充内置极简模板变体**
  - 新增 `现代左对齐极简（Left-Aligned Modern）`：头部左对齐 + 左侧细竖条模块标题 + 短横线列表符号 + 两端对齐正文。
  - 新增 `纯粹留白极简（Pure Whitespace）`：无分割线、典雅极简宋体、拉宽中文标题字距、纯粹靠留白与字重区分层级。
- [x] **T6.3 独立多份简历管理中心 `ResumeManagerModal`**
  - 顶栏独立「我的简历管理」入口，弹窗卡片网格展示全部简历的真实微缩 A4 首页预览，支持实时搜索过滤、新建空白/参考底稿、导入 JSON、一键复制岗位副本并就地重命名、单份导出 JSON、二次确认安全删除与一键切换编辑。
- [x] **T6.4 一键紧凑度调节（防多出几行跨页）**
  - 在底部悬浮缩放条与全局面板同步提供「宽松 / 标准 / 紧凑」三档预设一键循环切换，等比微调行高、段距与页边距，快速将简历控制在理想页数。
