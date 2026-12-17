import { useState } from 'react';
import { Button, Input, Toolbar, ToolbarTitle } from 'glisse';
import {
  Download,
  LayoutTemplate,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  Redo2,
  Sun,
  Undo2,
} from 'lucide-react';
import {
  useActiveResume,
  useResumeHistory,
  useResumeStore,
} from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';

interface TopToolbarProps {
  isSidebarVisible: boolean;
  onToggleSidebar: () => void;
}

export function TopToolbar({
  isSidebarVisible,
  onToggleSidebar,
}: TopToolbarProps) {
  const resume = useActiveResume();
  const renameResume = useResumeStore((s) => s.renameResume);

  const canUndo = useResumeHistory((s) => s.pastStates.length > 0);
  const canRedo = useResumeHistory((s) => s.futureStates.length > 0);
  const undo = useResumeHistory((s) => s.undo);
  const redo = useResumeHistory((s) => s.redo);

  const studioTheme = useUIStore((s) => s.studioTheme);
  const toggleStudioTheme = useUIStore((s) => s.toggleStudioTheme);
  const previewOnly = useUIStore((s) => s.previewOnly);
  const togglePreviewOnly = useUIStore((s) => s.togglePreviewOnly);
  const openModal = useUIStore((s) => s.openModal);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(resume.name);

  const startEditingTitle = () => {
    setTitleDraft(resume.name);
    setEditingTitle(true);
  };

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== resume.name) {
      renameResume(resume.id, trimmed);
    }
    setEditingTitle(false);
  };

  const handleExportPdf = () => {
    const prevTitle = document.title;
    document.title = resume.name;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
  };

  return (
    <header className="studio-chrome studio-topbar-scrim fixed inset-x-0 top-0 z-30 px-4 pt-3 pb-4">
      <div className="mx-auto max-w-[1680px]">
        <Toolbar
          items={[
            [
              {
                label: isSidebarVisible ? '收起左侧操作栏' : '展开左侧操作栏',
                icon: <PanelLeft className="h-4 w-4" />,
                pressed: isSidebarVisible,
                onSelect: onToggleSidebar,
              },
            ],
            editingTitle ? (
              <div key="title-input" className="w-[220px]">
                <Input
                  size="sm"
                  autoFocus
                  value={titleDraft}
                  onValueChange={setTitleDraft}
                  onBlur={commitTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitTitle();
                    if (e.key === 'Escape') setEditingTitle(false);
                  }}
                  aria-label="编辑简历名称"
                />
              </div>
            ) : (
              <div
                key="title"
                role="button"
                tabIndex={0}
                title="点击重命名简历"
                onClick={startEditingTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    startEditingTitle();
                  }
                }}
                className="cursor-pointer rounded-xl px-1.5 py-0.5 transition-colors hover:bg-black/5 dark:hover:bg-white/10"
              >
                <ToolbarTitle
                  title={resume.name}
                  subtitle="极简经典单栏 · 点击可重命名"
                />
              </div>
            ),
            'spacer',
            [
              {
                label: '撤销',
                icon: <Undo2 className="h-4 w-4" />,
                disabled: !canUndo,
                onSelect: () => undo(),
              },
              {
                label: '重做',
                icon: <Redo2 className="h-4 w-4" />,
                disabled: !canRedo,
                onSelect: () => redo(),
              },
            ],
            [
              {
                label: '模板库',
                icon: <LayoutTemplate className="h-4 w-4" />,
                onSelect: () => openModal('templates'),
              },
              {
                label: previewOnly ? '退出纯净预览' : '纯净预览',
                icon: previewOnly ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                ),
                pressed: previewOnly,
                onSelect: togglePreviewOnly,
              },
              {
                label: studioTheme === 'light' ? '深色工作台' : '浅色工作台',
                icon:
                  studioTheme === 'light' ? (
                    <Moon className="h-4 w-4" />
                  ) : (
                    <Sun className="h-4 w-4" />
                  ),
                onSelect: toggleStudioTheme,
              },
            ],
            <Button
              key="export"
              variant="filled"
              size="md"
              icon={<Download className="h-4 w-4" />}
              onClick={handleExportPdf}
            >
              导出 PDF
            </Button>,
          ]}
        />
      </div>
    </header>
  );
}
