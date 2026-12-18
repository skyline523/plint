import { useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  CopyPlus,
  Download,
  Eye,
  EyeOff,
  FileDown,
  FileJson,
  Files,
  FileUp,
  HelpCircle,
  LayoutTemplate,
  Monitor,
  Moon,
  PanelLeft,
  Redo2,
  Sun,
  Undo2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { BrandLogo } from './BrandLogo';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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
import { useUIStore, type StudioTheme } from '@/store/useUIStore';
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
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const importResume = useResumeStore((s) => s.importResume);

  const canUndo = useResumeHistory((s) => s.pastStates.length > 0);
  const canRedo = useResumeHistory((s) => s.futureStates.length > 0);
  const undo = useResumeHistory((s) => s.undo);
  const redo = useResumeHistory((s) => s.redo);

  const studioTheme = useUIStore((s) => s.studioTheme);
  const setStudioTheme = useUIStore((s) => s.setStudioTheme);
  const previewOnly = useUIStore((s) => s.previewOnly);
  const togglePreviewOnly = useUIStore((s) => s.togglePreviewOnly);
  const openModal = useUIStore((s) => s.openModal);
  const startOnboarding = useUIStore((s) => s.startOnboarding);
  const selectSection = useUIStore((s) => s.selectSection);
  const showToast = useUIStore((s) => s.showToast);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(resume.name);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentTemplateName =
    getTemplateById(resume.templateId, customTemplates)?.name ?? '经典单栏';
  const resumeCount = Object.keys(resumes).length;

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

  return (
    <header className="studio-chrome z-30 flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-border bg-background px-4">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => void handleFileChange(e)}
      />

      {/* 左侧：侧栏开关 + 极简产品 Logo / 面包屑式简历标题（全行 h-7 + leading-none 严格垂直居中） */}
      <div className="flex h-7 min-w-0 items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={isSidebarVisible ? '收起左侧操作栏' : '展开左侧操作栏'}
              aria-pressed={isSidebarVisible}
              onClick={onToggleSidebar}
              className={isSidebarVisible ? 'bg-secondary text-foreground' : undefined}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isSidebarVisible ? '收起左侧操作栏' : '展开左侧操作栏'}
          </TooltipContent>
        </Tooltip>

        <div className="flex h-7 min-w-0 items-center gap-1">
          <BrandLogo className="h-5 w-5 shrink-0 text-foreground" />

          {/* Vercel 风格等比斜杠分隔符（严格垂直居中，浅/深主题均清晰锐利） */}
          <svg
            aria-hidden="true"
            viewBox="0 0 12 16"
            className="h-4 w-3 shrink-0 text-foreground/35"
            fill="none"
          >
            <line
              x1="8.5"
              y1="2.5"
              x2="3.5"
              y2="13.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>

          {editingTitle ? (
            <div className="flex h-7 w-[220px] items-center">
              <Input
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTitle();
                  if (e.key === 'Escape') setEditingTitle(false);
                }}
                aria-label="编辑简历名称"
                className="h-7 text-[13px] font-medium"
              />
            </div>
          ) : (
            <div className="flex h-7 min-w-0 items-center gap-2">
              <button
                type="button"
                title="点击重命名简历"
                onClick={startEditingTitle}
                className="inline-flex h-7 max-w-[260px] cursor-pointer items-center rounded-md px-1.5 text-[13.5px] leading-none font-semibold tracking-tight text-foreground transition-colors hover:bg-accent"
              >
                <span className="truncate leading-none">{resume.name}</span>
              </button>
              <Badge
                variant="secondary"
                className="hidden h-[22px] shrink-0 items-center px-2 py-0 text-[11px] leading-none font-normal sm:inline-flex"
              >
                {currentTemplateName}
              </Badge>
            </div>
          )}
        </div>
      </div>

      {/* 右侧：撤销重做 + 简历管理 / 模板库 + 纯净预览 / 主题 / JSON + 导出 PDF */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="inline-flex items-center overflow-hidden rounded-md border border-border bg-background">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                disabled={!canUndo}
                aria-label="撤销 (Ctrl+Z)"
                onClick={() => undo()}
                className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>撤销 (Ctrl+Z)</TooltipContent>
          </Tooltip>
          <span className="h-4 w-px bg-border" />
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                disabled={!canRedo}
                aria-label="重做 (Ctrl+Shift+Z)"
                onClick={() => redo()}
                className="flex h-7 w-7 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>重做 (Ctrl+Shift+Z)</TooltipContent>
          </Tooltip>
        </div>

        <div
          data-tour="toolbar-manage-group"
          className="inline-flex items-center gap-1.5"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={() => openModal('resumes')}
            className="gap-1.5"
          >
            <Files className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden md:inline">我的简历</span>
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 font-mono text-[10.5px] font-medium tabular-nums text-muted-foreground">
              {resumeCount}
            </span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => openModal('templates')}
            className="gap-1.5"
          >
            <LayoutTemplate className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="hidden md:inline">模板库</span>
          </Button>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={previewOnly ? '退出纯净预览' : '纯净预览'}
              aria-pressed={previewOnly}
              onClick={togglePreviewOnly}
              className={previewOnly ? 'bg-secondary text-foreground' : undefined}
            >
              {previewOnly ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {previewOnly ? '退出纯净预览 (Ctrl+\\)' : '纯净预览 (Ctrl+\\)'}
          </TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger asChild>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="切换工作台主题"
                >
                  {studioTheme === 'system' ? (
                    <Monitor className="h-3.5 w-3.5" />
                  ) : studioTheme === 'light' ? (
                    <Sun className="h-3.5 w-3.5" />
                  ) : (
                    <Moon className="h-3.5 w-3.5" />
                  )}
                </Button>
              </DropdownMenuTrigger>
            </TooltipTrigger>
            <TooltipContent>
              主题：
              {studioTheme === 'system'
                ? '跟随系统'
                : studioTheme === 'light'
                  ? '浅色模式'
                  : '深色模式'}
            </TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="end" className="min-w-[148px]">
            {(
              [
                { value: 'system', label: '跟随系统', icon: Monitor },
                { value: 'light', label: '浅色模式', icon: Sun },
                { value: 'dark', label: '深色模式', icon: Moon },
              ] as Array<{
                value: StudioTheme;
                label: string;
                icon: typeof Monitor;
              }>
            ).map(({ value, label, icon: Icon }) => (
              <DropdownMenuItem
                key={value}
                onSelect={() => setStudioTheme(value)}
                className="justify-between"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{label}</span>
                </span>
                {studioTheme === value && (
                  <Check className="h-3.5 w-3.5 text-foreground" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="打开新手使用引导"
              onClick={startOnboarding}
            >
              <HelpCircle className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>使用引导</TooltipContent>
        </Tooltip>

        <div
          data-tour="toolbar-export-group"
          className="inline-flex items-center gap-1.5"
        >
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label="JSON 备份与快速复制"
                  >
                    <FileJson className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>JSON 备份与副本</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={handleExportJson}>
                <FileDown />
                <span>导出 JSON 备份</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => fileInputRef.current?.click()}>
                <FileUp />
                <span>导入 JSON 备份</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => {
                  const copyId = duplicateResume(resume.id);
                  if (copyId) {
                    showToast('已创建简历副本，可在「我的简历」中统一管理', 'success');
                  }
                }}
              >
                <CopyPlus />
                <span>复制为新简历副本</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="default"
            size="sm"
            onClick={handleExportPdf}
            className="ml-0.5 h-8 gap-1.5 px-3 font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            <span>导出 PDF</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
