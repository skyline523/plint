import { useRef, useState, type ChangeEvent } from 'react';
import { Button, Input, Menu, Toolbar, ToolbarTitle, type MenuEntry } from 'glisse';
import {
  Check,
  CopyPlus,
  Download,
  FileDown,
  FileJson,
  FileUp,
  FolderOpen,
  LayoutTemplate,
  Maximize2,
  Minimize2,
  Moon,
  PanelLeft,
  Redo2,
  Sun,
  Trash2,
  Undo2,
} from 'lucide-react';
import {
  exportResumeToJson,
  exportResumeToPdf,
  readAndParseResumeJson,
} from '@/core/exportImport';
import {
  useActiveResume,
  useResumeHistory,
  useResumeStore,
} from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import { getTemplateById } from '@/templates';

interface TopToolbarProps {
  isSidebarVisible: boolean;
  onToggleSidebar: () => void;
}

export function TopToolbar({
  isSidebarVisible,
  onToggleSidebar,
}: TopToolbarProps) {
  const resume = useActiveResume();
  const resumes = useResumeStore((s) => s.resumes);
  const customTemplates = useResumeStore((s) => s.customTemplates);
  const renameResume = useResumeStore((s) => s.renameResume);
  const setActiveResume = useResumeStore((s) => s.setActiveResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);
  const importResume = useResumeStore((s) => s.importResume);

  const canUndo = useResumeHistory((s) => s.pastStates.length > 0);
  const canRedo = useResumeHistory((s) => s.futureStates.length > 0);
  const undo = useResumeHistory((s) => s.undo);
  const redo = useResumeHistory((s) => s.redo);

  const studioTheme = useUIStore((s) => s.studioTheme);
  const toggleStudioTheme = useUIStore((s) => s.toggleStudioTheme);
  const previewOnly = useUIStore((s) => s.previewOnly);
  const togglePreviewOnly = useUIStore((s) => s.togglePreviewOnly);
  const openModal = useUIStore((s) => s.openModal);
  const selectSection = useUIStore((s) => s.selectSection);
  const showToast = useUIStore((s) => s.showToast);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(resume.name);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentTemplateName =
    getTemplateById(resume.templateId, customTemplates)?.name ?? '极简经典单栏';
  const resumeList = Object.values(resumes).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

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
    showToast('打印弹窗中请选择「另存为 PDF」并将边距设为「无」', 'info');
    exportResumeToPdf(resume.name);
  };

  const handleExportJson = () => {
    const filename = exportResumeToJson(resume);
    showToast(`已导出 JSON 备份：${filename}`, 'success');
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const result = await readAndParseResumeJson(file);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }

    const newId = importResume(result.data);
    const imported = useResumeStore.getState().resumes[newId];
    const firstBody =
      imported?.sections.find((s) => s.type !== 'header') ??
      imported?.sections[0];
    selectSection(firstBody?.id ?? null);
    showToast(`已成功导入简历《${result.data.name}》`, 'success');
  };

  const handleSwitchResume = (id: string) => {
    setActiveResume(id);
    const target = useResumeStore.getState().resumes[id];
    const firstBody =
      target?.sections.find((s) => s.type !== 'header') ?? target?.sections[0];
    selectSection(firstBody?.id ?? null);
    if (target) {
      showToast(`已切换至《${target.name}》`, 'info');
    }
  };

  const fileMenuItems: MenuEntry[] = [
    {
      label: '导出 JSON 备份',
      icon: <FileDown className="h-3.5 w-3.5" />,
      onSelect: handleExportJson,
    },
    {
      label: '导入 JSON 备份',
      icon: <FileUp className="h-3.5 w-3.5" />,
      onSelect: () => fileInputRef.current?.click(),
    },
    'separator',
    {
      label: '复制为新简历副本',
      icon: <CopyPlus className="h-3.5 w-3.5" />,
      onSelect: () => {
        const copyId = duplicateResume(resume.id);
        if (copyId) {
          showToast('已创建简历副本，可独立编辑投递版本', 'success');
        }
      },
    },
    ...(resumeList.length > 1
      ? [
          'separator' as const,
          ...resumeList.map((doc) => ({
            label: doc.name,
            icon:
              doc.id === resume.id ? (
                <Check className="h-3.5 w-3.5 text-[#007aff]" />
              ) : (
                <FolderOpen className="h-3.5 w-3.5 opacity-65" />
              ),
            onSelect: () => handleSwitchResume(doc.id),
          })),
          'separator' as const,
          {
            label: '删除当前简历',
            icon: <Trash2 className="h-3.5 w-3.5" />,
            destructive: true,
            onSelect: () => {
              const name = resume.name;
              deleteResume(resume.id);
              showToast(`已删除简历《${name}》`, 'info');
            },
          },
        ]
      : []),
  ];

  return (
    <header className="studio-chrome studio-topbar-scrim fixed inset-x-0 top-0 z-30 px-4 pt-3 pb-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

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
                  subtitle={`${currentTemplateName}${
                    resumeList.length > 1 ? ` · 共 ${resumeList.length} 份简历` : ''
                  }`}
                />
              </div>
            ),
            'spacer',
            [
              {
                label: '撤销 (Ctrl+Z)',
                icon: <Undo2 className="h-4 w-4" />,
                disabled: !canUndo,
                onSelect: () => undo(),
              },
              {
                label: '重做 (Ctrl+Shift+Z)',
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
                label: previewOnly ? '退出纯净预览 (Ctrl+\\)' : '纯净预览 (Ctrl+\\)',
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
            <div key="json-menu" className="topbar-menu-wrap">
              <Menu
                aria-label="JSON 备份与多简历管理"
                icon={<FileJson className="h-4 w-4" />}
                align="end"
                items={fileMenuItems}
              />
            </div>,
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
