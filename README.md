# Minimalist Resume Editor

一款面向个人自用、极简风格优先、支持模块级精细样式自定义与高精度矢量 PDF 导出的本地优先（Local-First）网页简历编辑器。

## 技术栈

- **框架**：React 19 + TypeScript + Vite
- **工作台组件库**：[Glisse](https://glisse.kelvinzhang.com/)（Apple Liquid Glass 风格）+ Tailwind CSS v4 + Lucide Icons
- **编辑器内核**：Tiptap（轻量行内富文本）+ `@dnd-kit`（拖拽排序）
- **状态与持久化**：Zustand + Zundo（Undo/Redo）+ IndexedDB (`idb-keyval`) + Zod
- **PDF 导出**：原生 `@media print` + `@page` 100% 矢量输出

## 项目文档

- [产品需求文档（PRD）](./docs/PRD.md)
- [UI/UX 设计规范（DESIGN）](./docs/DESIGN.md)
- [技术架构文档（ARCHITECTURE）](./docs/ARCHITECTURE.md)
- [分阶段开发清单（TASKS）](./docs/TASKS.md)

## 本地运行

```bash
pnpm install
pnpm dev
```

## 构建检查

```bash
pnpm build
```
