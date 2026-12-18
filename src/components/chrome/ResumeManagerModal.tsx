import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Check,
  ChevronDown,
  CopyPlus,
  FileDown,
  FilePlus2,
  FileText,
  FileUp,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
  readAndParseResumeJson,
} from '@/core/exportImport';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import { CLASSIC_MINIMAL_TEMPLATE_ID, getTemplateById } from '@/templates';
import { MiniPaperThumbnail } from './MiniPaperThumbnail';

function formatUpdatedAt(timestamp: number): string {
  const date = new Date(timestamp);
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${m}-${d} ${hh}:${mm}`;
}

export function ResumeManagerModal() {
  const activeModal = useUIStore((s) => s.activeModal);
  const closeModal = useUIStore((s) => s.closeModal);
  const selectSection = useUIStore((s) => s.selectSection);
  const showToast = useUIStore((s) => s.showToast);

  const activeResumeId = useResumeStore((s) => s.activeResumeId);
  const resumes = useResumeStore((s) => s.resumes);
  const customTemplates = useResumeStore((s) => s.customTemplates);
  const setActiveResume = useResumeStore((s) => s.setActiveResume);
  const createResume = useResumeStore((s) => s.createResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const renameResume = useResumeStore((s) => s.renameResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);
  const importResume = useResumeStore((s) => s.importResume);

  const isOpen = activeModal === 'resumes';
  const [query, setQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setRenamingId(null);
      setConfirmDeleteId(null);
    }
  }, [isOpen]);

  const allResumes = Object.values(resumes).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );

  const filteredResumes = allResumes.filter((doc) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const tplName =
      getTemplateById(doc.templateId, customTemplates)?.name.toLowerCase() ?? '';
    return doc.name.toLowerCase().includes(q) || tplName.includes(q);
  });

  const focusFirstBodySection = (resumeId: string) => {
    const doc = useResumeStore.getState().resumes[resumeId];
    const firstBody =
      doc?.sections.find((s) => s.type !== 'header') ?? doc?.sections[0];
    selectSection(firstBody?.id ?? null);
  };

  const handleOpenResume = (id: string) => {
    if (renamingId === id) return;
    setActiveResume(id);
    focusFirstBodySection(id);
    closeModal();
    const target = useResumeStore.getState().resumes[id];
    if (target) {
      showToast(`已切换至《${target.name}》`, 'info');
    }
  };

  const handleCreate = (preset: 'sample' | 'blank') => {
    const count = allResumes.length + 1;
    const name =
      preset === 'blank' ? `空白简历 ${count}` : `我的简历 ${count}`;
    const newId = createResume({
      templateId: CLASSIC_MINIMAL_TEMPLATE_ID,
      name,
      preset,
    });
    focusFirstBodySection(newId);
    setRenamingId(newId);
    setRenameDraft(name);
    showToast(`已创建《${name}》，可直接修改名称`, 'success');
  };

  const handleDuplicate = (id: string) => {
    const copyId = duplicateResume(id);
    if (!copyId) return;
    const copy = useResumeStore.getState().resumes[copyId];
    focusFirstBodySection(copyId);
    setRenamingId(copyId);
    setRenameDraft(copy?.name ?? '');
    showToast('已复制新岗位版本，请修改简历名称', 'success');
  };

  const startRename = (id: string, currentName: string) => {
    setConfirmDeleteId(null);
    setRenamingId(id);
    setRenameDraft(currentName);
  };

  const commitRename = (id: string) => {
    const trimmed = renameDraft.trim();
    if (trimmed) {
      renameResume(id, trimmed);
    }
    setRenamingId(null);
  };

  const handleDelete = (id: string, name: string) => {
    if (allResumes.length <= 1) return;
    deleteResume(id);
    setConfirmDeleteId(null);
    const nextActiveId = useResumeStore.getState().activeResumeId;
    focusFirstBodySection(nextActiveId);
    showToast(`已删除简历《${name}》`, 'info');
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const result = await readAndParseResumeJson(file);
    if (!result.ok) {
      showToast(result.error, 'error');
      return;
    }
    const newId = importResume(result.data);
    focusFirstBodySection(newId);
    showToast(`已导入《${result.data.name}》`, 'success');
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeModal();
      }}
    >
      <DialogContent className="h-[82vh] max-w-[920px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>我的简历管理</DialogTitle>
            <Badge variant="secondary" className="font-mono tabular-nums">
              {allResumes.length}
            </Badge>
          </div>
          <DialogDescription>
            所有简历均自动保存在本地浏览器。点击卡片即可切换编辑，也可通过「复制」按不同投递岗位维护多个版本。
          </DialogDescription>
        </DialogHeader>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => void handleImportFile(e)}
        />

        {/* 顶部搜索与新建操作栏 */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-border px-6 py-3">
          <div className="relative min-w-[200px] max-w-[300px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索简历名称或模板..."
              className="pr-7 pl-8"
            />
            {query && (
              <button
                type="button"
                aria-label="清空搜索"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp className="h-3.5 w-3.5" />
              <span>导入 JSON</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="default" size="sm" className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  <span>新建简历</span>
                  <ChevronDown className="h-3 w-3 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[228px]">
                <DropdownMenuItem
                  onSelect={() => handleCreate('sample')}
                  className="flex-col items-start gap-0.5 py-2"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    从示范简历开始
                  </span>
                  <span className="pl-5 text-[11px] text-muted-foreground">
                    包含完整脱敏范例，可直接替换改写
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleCreate('blank')}
                  className="flex-col items-start gap-0.5 py-2"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <FilePlus2 className="h-3.5 w-3.5 text-muted-foreground" />
                    从精简空白开始
                  </span>
                  <span className="pl-5 text-[11px] text-muted-foreground">
                    仅保留基础模块骨架，从零开始填写
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* 简历卡片网格 */}
        <GlassScrollArea
          className="min-h-0 flex-1"
          contentClassName="p-6"
          topInset={6}
          bottomInset={6}
          rightInset={4}
        >
          {filteredResumes.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-14 text-center text-[13px] text-muted-foreground">
              没有找到匹配「{query}」的简历
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {filteredResumes.map((doc) => {
                const isCurrent = doc.id === activeResumeId;
                const isRenaming = renamingId === doc.id;
                const isConfirmingDelete = confirmDeleteId === doc.id;
                const tplName =
                  getTemplateById(doc.templateId, customTemplates)?.name ??
                  '经典单栏';
                const visibleSections = doc.sections.filter((s) => s.visible).length;

                return (
                  <div
                    key={doc.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleOpenResume(doc.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleOpenResume(doc.id);
                      }
                    }}
                    className={cn(
                      'group flex cursor-pointer flex-col rounded-lg border bg-card p-3 text-left transition-all duration-150',
                      isCurrent
                        ? 'border-foreground ring-1 ring-foreground'
                        : 'border-border hover:border-[var(--border-strong)]',
                    )}
                  >
                    {/* 真实微缩 A4 首页预览 */}
                    <div className="relative">
                      <MiniPaperThumbnail
                        sections={doc.sections}
                        theme={doc.globalTheme}
                      />
                      {isCurrent ? (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-foreground px-2 py-0.5 text-[10.5px] font-medium text-background shadow-xs">
                          <Check className="h-3 w-3" />
                          当前编辑
                        </span>
                      ) : (
                        <span className="pointer-events-none absolute top-2 left-2 inline-flex items-center rounded-md bg-black/75 px-2 py-0.5 text-[10.5px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                          点击切换编辑
                        </span>
                      )}
                    </div>

                    {/* 标题与元信息 */}
                    <div
                      className="mt-2.5 space-y-1"
                      onClick={(e) => {
                        if (isRenaming) e.stopPropagation();
                      }}
                    >
                      {isRenaming ? (
                        <Input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => commitRename(doc.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename(doc.id);
                            if (e.key === 'Escape') setRenamingId(null);
                          }}
                          aria-label="重命名简历"
                          className="h-7"
                        />
                      ) : (
                        <div className="truncate text-[13px] font-semibold text-foreground">
                          {doc.name}
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="truncate">{tplName}</span>
                        <span className="shrink-0 font-mono tabular-nums">
                          {visibleSections} 模块 · {formatUpdatedAt(doc.updatedAt)}
                        </span>
                      </div>
                    </div>

                    {/* 底部单卡操作栏 */}
                    <div
                      className="mt-2.5 flex items-center justify-between border-t border-border pt-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isConfirmingDelete ? (
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-[11.5px] font-medium text-destructive">
                            确认删除此简历？
                          </span>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              取消
                            </Button>
                            <Button
                              variant="destructive"
                              size="xs"
                              onClick={() => handleDelete(doc.id, doc.name)}
                            >
                              删除
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-0.5">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`重命名 ${doc.name}`}
                                  onClick={() => startRename(doc.id, doc.name)}
                                  className="outline-icon-btn"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>重命名简历</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`复制 ${doc.name}`}
                                  onClick={() => handleDuplicate(doc.id)}
                                  className="outline-icon-btn"
                                >
                                  <CopyPlus className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>复制为新岗位版本</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  aria-label={`导出 ${doc.name} JSON`}
                                  onClick={() => {
                                    const file = exportResumeToJson(doc);
                                    showToast(`已导出 ${file}`, 'success');
                                  }}
                                  className="outline-icon-btn"
                                >
                                  <FileDown className="h-3.5 w-3.5" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>导出 JSON 备份</TooltipContent>
                            </Tooltip>
                          </div>

                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span>
                                <button
                                  type="button"
                                  aria-label={`删除 ${doc.name}`}
                                  disabled={allResumes.length <= 1}
                                  onClick={() => setConfirmDeleteId(doc.id)}
                                  className="outline-icon-btn outline-icon-btn-danger disabled:cursor-default disabled:opacity-25"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </span>
                            </TooltipTrigger>
                            <TooltipContent>
                              {allResumes.length <= 1
                                ? '至少需保留一份简历'
                                : '删除此简历'}
                            </TooltipContent>
                          </Tooltip>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassScrollArea>

        <DialogFooter>
          <span className="font-mono text-[11.5px] text-muted-foreground">
            IndexedDB 本地持久化已启用
          </span>
          <Button variant="outline" size="sm" onClick={closeModal}>
            完成
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
