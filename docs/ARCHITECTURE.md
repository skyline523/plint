# 技术架构与核心机制文档（ARCHITECTURE）

> **文档版本**：v1.0  
> **创建日期**：2026-12-17  
> **关联文档**：[PRD.md](./PRD.md) · [DESIGN.md](./DESIGN.md) · [TASKS.md](./TASKS.md)  
> **运行模式**：纯前端 Local-First SPA，零后端依赖，开箱本地运行与静态部署

---

## 1. 技术选型与依赖清单

| 维度 | 选型 | 选用理由 |
| :--- | :--- | :--- |
| **核心框架** | `React 19` + `TypeScript 5` + `Vite 6` | 极速热更新、强类型保障复杂 Schema、生态成熟 |
| **工作台 UI 组件库** | **`glisse`** (`v1.0.2+`) | Apple Liquid Glass 风格 React 组件库，零重型运行时依赖，完整覆盖工作台交互控件，**无需引入 `shadcn/ui`** |
| **原子布局样式** | `Tailwind CSS v4` | 仅负责工作台布局、间距、响应式和少量微组件排版，与 Glisse 样式互不干扰 |
| **图标库** | `lucide-react` | 极细线性风格，契合极简与 Apple 视觉规范 |
| **行内富文本** | `@tiptap/react` + 按需扩展包 | 无头架构，支持行内加粗/斜体/下划线/颜色/链接/列表与 Markdown 快捷键，完美匹配 Glisse 悬浮气泡栏 |
| **拖拽排序** | `@dnd-kit/core` + `@dnd-kit/sortable` | 轻量、无障碍友好、支持模块级与条目级流畅排序 |
| **状态管理与撤销** | `zustand` + `zundo` | 极简状态模型，`zundo` 原生提供 `undo / redo` 历史时间线 |
| **本地持久化** | `idb-keyval` (IndexedDB) + `localStorage` 降级 | 容量大、异步不阻塞主线程，支持多份简历与自定义模板长期存储 |
| **数据校验** | `zod` | 导入外部 `.json` 简历文件时执行严格 Schema 校验与版本迁移 |
| **PDF 导出** | 原生 `@media print` + `@page` 矢量打印 | 100% 矢量清晰度、文字可复制、链接可点击、ATS 招聘系统友好 |

> **开发提效提示**：Glisse 官方提供 AI 编码技能包，初始化项目时可按需安装 `npx skills add 0kzh/glisse`，帮助精准使用其组件 API 与样式约定。

---

## 2. 目录结构规划

采用清晰的功能域分层结构，重点做到**“工作台 UI 层”与“A4 简历渲染内核层”物理隔离**：

```text
resumer-creator/
├── docs/                           # 项目文档
│   ├── PRD.md                      # 产品需求文档
│   ├── DESIGN.md                   # UI/UX 与视觉设计规范
│   ├── ARCHITECTURE.md             # 技术架构文档（本文档）
│   └── TASKS.md                    # 分阶段开发任务清单
├── public/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles/
│   │   ├── globals.css             # Tailwind 引入 + 工作台背景与主题变量
│   │   ├── glisse-overrides.css    # Glisse 主题微调（如需）
│   │   ├── resume-paper.css        # A4 纸面基础排版（与工作台完全隔离）
│   │   └── print.css               # @media print 与 @page 精准打印隔离规则
│   ├── types/
│   │   ├── resume.ts               # 核心 Schema（Document/Section/StyleOverride/Template）
│   │   └── schema.ts               # Zod 校验 Schema（用于 JSON 导入与持久化迁移）
│   ├── store/
│   │   ├── useResumeStore.ts       # 文档/模板数据状态（接入 zundo Undo/Redo + IDB 自动保存）
│   │   └── useUIStore.ts           # 纯 UI 瞬态（选中模块、缩放比、面板折叠、弹窗状态）
│   ├── core/
│   │   ├── styleResolver.ts        # 三层样式合并引擎（Global → ModuleOverride → CSS）
│   │   ├── pagination.ts           # A4 物理高度换算与分页位置计算工具
│   │   ├── exportImport.ts         # JSON 导入/导出、打印触发与标题文件名处理
│   │   └── storage.ts              # IndexedDB 持久化与 Schema 版本迁移适配器
│   ├── templates/
│   │   ├── index.ts                # 模板注册表与切换应用逻辑
│   │   ├── classicMinimal.ts       # 首发基准模板：极简经典单栏（参考简历 1:1 复刻）
│   │   ├── sampleData.ts           # 预置数据（参考简历结构底稿 + 通用脱敏示例）
│   │   └── variants/               # P1 扩充模板（左对齐极简、纯粹留白极简等）
│   └── components/
│       ├── chrome/                 # Glisse 工作台外壳层（打印时整体隐藏）
│       │   ├── TopToolbar.tsx      # 顶部悬浮 Glisse Toolbar
│       │   ├── LeftSidebar.tsx     # 左侧大纲/表单编辑区（含拖拽排序）
│       │   ├── RightInspector.tsx  # 右侧模块样式 & 全局样式自定义面板
│       │   ├── BottomZoomBar.tsx   # 底部悬浮页码与缩放胶囊
│       │   ├── TemplateDialog.tsx  # 模板库弹窗（内置 + 我的模板）
│       │   └── ResumeSheet.tsx     # 多简历版本管理抽屉
│       ├── controls/               # 基于 Glisse 封装的轻量微控件
│       │   ├── ColorSwatchPicker.tsx
│       │   ├── InspectorGroup.tsx
│       │   ├── RichTextEditor.tsx  # Tiptap 编辑器 + Glass 悬浮工具条
│       │   └── SortableItem.tsx
│       ├── editors/                # 各类模块的左侧结构化编辑表单
│       │   ├── HeaderEditor.tsx
│       │   ├── RichListEditor.tsx
│       │   ├── ExperienceEditor.tsx
│       │   ├── ProjectEditor.tsx
│       │   ├── EducationEditor.tsx
│       │   └── CustomTextEditor.tsx
│       └── canvas/                 # 纯净 A4 简历纸面渲染引擎（打印主体）
│           ├── ResumeCanvas.tsx    # A4 纸张容器、缩放外壳与分页参考线
│           ├── SectionWrapper.tsx  # 统一处理标题、分割线、选中态与右键菜单
│           └── sections/           # 6 类模块纯展示/直编渲染器
│               ├── HeaderSection.tsx
│               ├── RichListSection.tsx
│               ├── ExperienceSection.tsx
│               ├── ProjectSection.tsx
│               ├── EducationSection.tsx
│               └── CustomTextSection.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. 状态管理与撤销重做设计

### 3.1 双 Store 职责边界（防止污染 Undo 栈）
为了确保用户按下 `Ctrl+Z` 时只撤销**真实的简历内容或样式修改**，绝不会因为切换标签、缩放画布或点击选中模块而误触发回退，状态严格拆分为两个独立 Store：

1. **`useUIStore`（不持久化或轻量保存偏好，不进入 Undo 栈）**
   - `selectedSectionId: string | null`（驱动左侧手风琴大纲的当前高亮与展开项，点击已展开项可置为 `null` 收起）
   - `sidebarMode: 'modules' | 'global'` / `sectionPanelTab: 'content' | 'style'`
   - `sidebarCollapsed: boolean` / `previewOnly: boolean`
   - `zoom: number`（默认 `95`）
   - `studioTheme: 'light' | 'dark'`（同步写入 `document.documentElement.dataset.theme` 驱动 Glisse 浅/深色）
   - `activeModal: 'none' | 'templates' | 'resumes' | 'save-template'`
   - `pageCount: number`（由画布 `ResizeObserver` 实时回写）

2. **`useResumeStore`（核心持久化状态 + `zundo` 历史记录）**
   - `activeResumeId: string`
   - `resumes: Record<string, ResumeDocument>`
   - `customTemplates: ResumeTemplate[]`
   - **Undo 策略**：使用 `zundo` 的 `temporal` 中间件，配置 `limit: 60`，并通过 `partialize` 仅监听当前编辑中的 `resumes[activeResumeId]`；配合 `equality` 检查与高频滑块/输入防抖（例如 `300ms` 合并一次历史快照），避免拖动滑块时 1 秒生成 50 条无效历史记录。

### 3.2 本地持久化与数据容错
- **防抖自动保存**：订阅 `useResumeStore` 变更，防抖 `400ms` 写入 IndexedDB（Key: `minimal-resume-creator:v1`）。
- **Schema 版本号**：持久化根对象携带 `schemaVersion: 1`，后续结构升级时可通过 `migrateState()` 无损升级旧数据。
- **首次启动初始化**：检测到本地无数据时，自动基于内置 `classic-minimal` 模板创建首份默认简历并打开，零门槛直接进入编辑态。

---

## 4. 三层样式解析引擎（Style Resolution Engine）

用户核心诉求是“每个模块都能自定义标题、字号、颜色、文字格式与对齐方式，同时支持全局统一和一键重置”。系统通过纯函数 `resolveSectionStyle` 实现确定性合并：

```ts
// 优先级：行内富文本 (Tiptap HTML) > 模块独立覆盖 (section.styleOverride) > 全局默认 (globalTheme.defaultSectionStyle)
export function resolveSectionStyle(
  globalTheme: GlobalThemeConfig,
  override?: SectionStyleOverride
): ResolvedSectionStyle {
  const base = globalTheme.defaultSectionStyle;
  return {
    title:        { ...base.title,        ...override?.title },
    divider:      { ...base.divider,      ...override?.divider },
    itemTitle:    { ...base.itemTitle,    ...override?.itemTitle },
    itemSubtitle: { ...base.itemSubtitle, ...override?.itemSubtitle },
    body:         { ...base.body,         ...override?.body },
    bulletStyle:  override?.bulletStyle  ?? base.bulletStyle,
    marginTop:    override?.marginTop    ?? base.marginTop,
    marginBottom: override?.marginBottom ?? base.marginBottom,
    itemGap:      override?.itemGap      ?? base.itemGap,
  };
}
```

### 关键操作闭环
- **判定是否已覆盖**：`hasSectionOverride(override)` 检查是否存在非 `undefined` 字段，驱动右侧面板显示“已自定义”标识。
- **重置当前模块**：将 `section.styleOverride` 置为 `undefined`，瞬间回退至全局主题。
- **同步样式到全部模块**：将当前模块的 `styleOverride` 按需合入 `globalTheme.defaultSectionStyle`（或批量写入其他同类模块），并清空冗余覆盖。
- **样式应用方式**：在 `SectionWrapper` 及各 `Section` 渲染器中直接输出内联 `React.CSSProperties` / CSS Variables，**不依赖 Tailwind 动态拼类名**，保证任意字号（如 `13.5px`）、任意 Hex 颜色、任意对齐方式 100% 即时生效且打印完全一致。

---

## 5. 模板解耦与切换机制

### 5.1 模板定义结构
每个模板（内置模板与用户另存的自定义模板）共享同一套 `ResumeTemplate` 结构：
- 元信息：`id`, `name`, `description`, `isBuiltin`, `tags`
- 样式蓝图：`defaultTheme: GlobalThemeConfig`（含页面边距、全局字体、各模块默认标题/分割线/对齐样式）
- 结构蓝图：`defaultSections: ResumeSection[]`（用于“以此模板新建简历”）

### 5.2 无损切换策略
当用户在模板库点击“**应用到当前简历**”时：
1. 更新 `resume.templateId = targetTemplate.id`；
2. 替换 `resume.globalTheme = structuredClone(targetTemplate.defaultTheme)`；
3. **完整保留 `resume.sections` 的全部内容数据**；
4. 弹窗提供勾选开关「同时清除各模块的独立样式覆盖」（默认开启以便完整呈现新模板风格，关闭则保留用户个性微调）；
5. 整个切换动作合并为单步 Undo 快照，用户不满意按 `Ctrl+Z` 即可瞬间还原。

---

## 6. 富文本编辑与排版一致性

- **核心场景**：参考简历中大量出现**“要点前缀加粗 + 句中技术关键词加粗”**（如 `• **AI Agent 应用落地与编排**：...熟练使用 **Vercel AI SDK（Core / UI）**...`）。
- **Tiptap 轻量化集成**：
  - 仅挂载必要扩展：`Document`, `Paragraph`, `Text`, `Bold`, `Italic`, `Underline`, `Strike`, `TextStyle`, `Color`, `Link`, `BulletList`, `OrderedList`, `ListItem`。
  - 启用 Markdown 输入规则（输入 `**text**` 自动加粗，输入 `- ` 自动列表）。
  - 失去焦点或防抖 `250ms` 同步序列化后的精简 HTML 至 `useResumeStore`，避免每次敲击按键导致整棵画布重渲染卡顿。
  - 导入外部 JSON 时通过白名单标签过滤（仅放行 `p/strong/em/u/s/span/a/ul/ol/li/br` 及安全的 `style="color:..."` / `href`），杜绝 XSS 风险。

---

## 7. A4 分页测量与无损矢量 PDF 导出管线

### 7.1 A4 物理标尺与实时分页线
- 标准 A4 尺寸：`210mm × 297mm`。按 CSS 标准 `96dpi` 换算：
  - 宽度：`210 × 3.7795275591 ≈ 793.7px`（逻辑渲染基宽 `794px`）
  - 单页高度：`297 × 3.7795275591 ≈ 1122.5px`
- 画布渲染容器使用 `ResizeObserver` 实时监听实体纸面内容高度 `contentHeight`，计算 `pageCount = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX))`。
- 在每 `k × 297mm` 处通过绝对定位叠加一层 `pointer-events: none` 的分页提示虚线与页码标签（如 `第 1 页结束 · 第 2 页开始`），辅助用户直觉把控一页/两页篇幅。

### 7.2 精确打印导出机制（`@media print`）
导出 PDF 按钮触发流程：
1. 临时将 `document.title` 设为当前简历名称（如 `李桐-AI应用开发工程师`），使浏览器“另存为 PDF”默认文件名即刻正确；
2. 调用 `window.print()`；
3. 打印结束后在 `afterprint` 事件中恢复原网页标题。

配套 `src/styles/print.css` 核心规则：
```css
@page {
  size: A4 portrait;
  margin: 0; /* 页边距由简历容器内部 padding 精确控制，避免不同浏览器默认页眉页脚偏移 */
}

@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .studio-chrome,
  .page-break-guide {
    display: none !important;
  }

  .resume-canvas-viewport {
    transform: none !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 0 !important;
    width: 210mm !important;
  }

  /* 防止模块标题孤立在页底 */
  .resume-section-header {
    break-after: avoid;
    page-break-after: avoid;
  }

  /* 可选：防止短条目被拦腰截断 */
  .resume-item-keep-together {
    break-inside: avoid;
    page-break-inside: avoid;
  }
}
```

> **浏览器打印提示**：首次点击导出 PDF 时，可在轻提示中提醒用户在浏览器打印设置中保持“边距：无”并关闭“页眉和页脚”（一次设置后浏览器会自动记住），即可每次获得 100% 无损矢量 PDF。
