import { useEffect, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  FilePlus2,
  FileText,
  HelpCircle,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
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
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import { getAllTemplates } from '@/templates';
import { TemplateThumbnail } from './TemplateThumbnail';

type TemplateFilter = 'all' | 'builtin' | 'custom';

export function TemplateDialog() {
  const activeModal = useUIStore((s) => s.activeModal);
  const closeModal = useUIStore((s) => s.closeModal);
  const showToast = useUIStore((s) => s.showToast);
  const selectSection = useUIStore((s) => s.selectSection);

  const resume = useActiveResume();
  const customTemplates = useResumeStore((s) => s.customTemplates);
  const applyTemplate = useResumeStore((s) => s.applyTemplate);
  const createResume = useResumeStore((s) => s.createResume);
  const saveCurrentAsTemplate = useResumeStore((s) => s.saveCurrentAsTemplate);
  const renameCustomTemplate = useResumeStore((s) => s.renameCustomTemplate);
  const deleteCustomTemplate = useResumeStore((s) => s.deleteCustomTemplate);

  const isOpen = activeModal === 'templates';
  const allTemplates = getAllTemplates(customTemplates);

  const [filter, setFilter] = useState<TemplateFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(resume.templateId);
  const [resetOverrides, setResetOverrides] = useState(true);
  const [saveFormOpen, setSaveFormOpen] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplDesc, setNewTplDesc] = useState('');
  const [renamingTplId, setRenamingTplId] = useState<string | null>(null);
  const [renameTplDraft, setRenameTplDraft] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedId(resume.templateId);
      setSaveFormOpen(false);
    }
  }, [isOpen, resume.templateId]);

  const visibleTemplates = allTemplates.filter((tpl) => {
    if (filter === 'builtin') return tpl.isBuiltin;
    if (filter === 'custom') return !tpl.isBuiltin;
    return true;
  });

  const selectedTemplate =
    allTemplates.find((tpl) => tpl.id === selectedId) ?? allTemplates[0];

  const handleApplyToCurrent = () => {
    if (!selectedTemplate) return;
    applyTemplate(selectedTemplate.id, {
      resetSectionOverrides: resetOverrides,
    });
    closeModal();
    showToast(`已切换为模板《${selectedTemplate.name}》，内容已完整保留`, 'success');
  };

  const handleCreateNew = (preset: 'sample' | 'blank' | 'template-default') => {
    if (!selectedTemplate) return;
    const newResumeName =
      preset === 'blank'
        ? `${selectedTemplate.name}-空白简历`
        : preset === 'template-default' && !selectedTemplate.isBuiltin
          ? `${selectedTemplate.name}-副本`
          : `${selectedTemplate.name}-示范简历`;
    createResume({
      templateId: selectedTemplate.id,
      name: newResumeName,
      preset,
    });
    const nextDoc =
      useResumeStore.getState().resumes[useResumeStore.getState().activeResumeId];
    const firstBody =
      nextDoc?.sections.find((s) => s.type !== 'header') ?? nextDoc?.sections[0];
    selectSection(firstBody?.id ?? null);
    closeModal();
    showToast(`已基于《${selectedTemplate.name}》创建新简历`, 'success');
  };

  const handleSaveCustomTemplate = () => {
    const trimmed = newTplName.trim();
    if (!trimmed) {
      showToast('请输入自定义模板名称', 'error');
      return;
    }
    const id = saveCurrentAsTemplate(trimmed, newTplDesc);
    if (id) {
      setSelectedId(id);
      setFilter('custom');
      setSaveFormOpen(false);
      setNewTplName('');
      setNewTplDesc('');
      showToast(`已保存自定义模板《${trimmed}》`, 'success');
    }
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
          <DialogTitle>模板库</DialogTitle>
          <DialogDescription>
            点击卡片选中模板后，可「应用到当前简历」（仅换排版，文字内容完整保留），或基于该模板新建一份简历。
          </DialogDescription>
        </DialogHeader>

        {/* 顶部筛选栏 + 另存为自定义模板入口 */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-3">
          <div className="w-[290px]">
            <FluidSegmentedControl
              value={filter}
              onValueChange={(v) => setFilter(v as TemplateFilter)}
              items={[
                { value: 'all', label: `全部 (${allTemplates.length})` },
                {
                  value: 'builtin',
                  label: `内置 (${allTemplates.filter((t) => t.isBuiltin).length})`,
                },
                { value: 'custom', label: `我的 (${customTemplates.length})` },
              ]}
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setNewTplName(`${resume.name}模板`);
              setNewTplDesc('基于当前排版与样式保存的个人模板');
              setSaveFormOpen((prev) => !prev);
            }}
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>将当前简历存为模板</span>
          </Button>
        </div>

        <GlassScrollArea
          className="min-h-0 flex-1"
          contentClassName="space-y-4 p-6"
          topInset={6}
          bottomInset={6}
          rightInset={4}
        >
          {/* 另存为自定义模板内联表单 */}
          {saveFormOpen && (
            <div className="flex flex-wrap items-end gap-2.5 rounded-lg border border-foreground/40 bg-muted/60 p-3.5">
              <div className="min-w-[180px] flex-1 space-y-1">
                <label className="block text-[11px] font-medium text-muted-foreground">
                  模板名称
                </label>
                <Input
                  value={newTplName}
                  onChange={(e) => setNewTplName(e.target.value)}
                  placeholder="例如：AI 工程师单页紧凑模板"
                />
              </div>
              <div className="min-w-[220px] flex-[1.4] space-y-1">
                <label className="block text-[11px] font-medium text-muted-foreground">
                  风格说明
                </label>
                <Input
                  value={newTplDesc}
                  onChange={(e) => setNewTplDesc(e.target.value)}
                  placeholder="简述排版特点，便于日后挑选"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSaveFormOpen(false)}
                >
                  取消
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleSaveCustomTemplate}
                >
                  保存模板
                </Button>
              </div>
            </div>
          )}

          {/* 模板卡片栅格 */}
          {visibleTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-14 text-center text-[13px] text-muted-foreground">
              <p className="m-0 font-medium text-foreground">
                还没有保存个人自定义模板
              </p>
              <p className="mt-1 mb-0 text-[12px]">
                调整好满意的排版后，点击右上角「将当前简历存为模板」即可归档复用。
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {visibleTemplates.map((tpl) => {
                const isSelected = selectedTemplate?.id === tpl.id;
                const isCurrent = resume.templateId === tpl.id;

                return (
                  <div
                    key={tpl.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedId(tpl.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(tpl.id);
                      }
                    }}
                    className={cn(
                      'group relative flex cursor-pointer flex-col rounded-lg border bg-card p-3 text-left transition-all duration-150',
                      isSelected
                        ? 'border-foreground ring-1 ring-foreground'
                        : 'border-border hover:border-[var(--border-strong)]',
                    )}
                  >
                    {/* 真实微缩 A4 首页预览 */}
                    <div className="relative">
                      <TemplateThumbnail template={tpl} />
                      {isSelected && (
                        <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-foreground text-background shadow-sm">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                      {isCurrent && (
                        <span className="absolute top-2 left-2 rounded-md bg-black/80 px-2 py-0.5 text-[10px] font-medium text-white">
                          当前使用
                        </span>
                      )}
                    </div>

                    {/* 模板信息 */}
                    <div className="mt-2.5 flex items-start justify-between gap-2">
                      <div
                        className="min-w-0 flex-1"
                        onClick={(e) => {
                          if (renamingTplId === tpl.id) e.stopPropagation();
                        }}
                      >
                        {renamingTplId === tpl.id ? (
                          <Input
                            autoFocus
                            value={renameTplDraft}
                            onChange={(e) => setRenameTplDraft(e.target.value)}
                            onBlur={() => {
                              if (renameTplDraft.trim()) {
                                renameCustomTemplate(tpl.id, renameTplDraft);
                              }
                              setRenamingTplId(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                if (renameTplDraft.trim()) {
                                  renameCustomTemplate(tpl.id, renameTplDraft);
                                }
                                setRenamingTplId(null);
                              } else if (e.key === 'Escape') {
                                setRenamingTplId(null);
                              }
                            }}
                            aria-label="重命名自定义模板"
                            className="h-7"
                          />
                        ) : (
                          <div className="truncate text-[13px] font-semibold text-foreground">
                            {tpl.name}
                          </div>
                        )}
                        <p className="mt-0.5 mb-0 line-clamp-2 text-[11.5px] leading-[1.45] text-muted-foreground">
                          {tpl.description}
                        </p>
                      </div>

                      {!tpl.isBuiltin && (
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            title="重命名模板"
                            aria-label={`重命名模板 ${tpl.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenamingTplId(tpl.id);
                              setRenameTplDraft(tpl.name);
                            }}
                            className="outline-icon-btn"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="删除自定义模板"
                            aria-label={`删除模板 ${tpl.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteCustomTemplate(tpl.id);
                              if (selectedId === tpl.id) {
                                setSelectedId(allTemplates[0]?.id ?? '');
                              }
                              showToast(`已删除模板《${tpl.name}》`, 'info');
                            }}
                            className="outline-icon-btn outline-icon-btn-danger"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 标签 */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {tpl.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-[10px] font-normal"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassScrollArea>

        <DialogFooter className="flex-wrap">
          <div className="flex items-center gap-2">
            <label className="flex cursor-pointer items-center gap-2">
              <Switch
                aria-label="应用模板时重置各模块单独微调"
                checked={resetOverrides}
                onCheckedChange={setResetOverrides}
              />
              <span className="text-[12px] text-muted-foreground">
                重置各模块单独微调
              </span>
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label="了解重置单模块微调的含义"
                  className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[240px] leading-relaxed">
                开启后将清除各模块单独改过的字号与间距，完全采用新模板风格；关闭则保留你对个别模块的独立微调。
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span>以此模板新建</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[228px]">
                <DropdownMenuItem
                  onSelect={() =>
                    handleCreateNew(
                      selectedTemplate?.isBuiltin ? 'sample' : 'template-default',
                    )
                  }
                  className="flex-col items-start gap-0.5 py-2"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    {selectedTemplate?.isBuiltin ? '含示范内容新建' : '沿用此模板内容新建'}
                  </span>
                  <span className="pl-5 text-[11px] text-muted-foreground">
                    {selectedTemplate?.isBuiltin
                      ? '预填完整排版范例，便于直接对照改写'
                      : '复制该自定义模板的排版与默认结构'}
                  </span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => handleCreateNew('blank')}
                  className="flex-col items-start gap-0.5 py-2"
                >
                  <span className="flex items-center gap-1.5 font-medium text-foreground">
                    <FilePlus2 className="h-3.5 w-3.5 text-muted-foreground" />
                    以精简空白骨架新建
                  </span>
                  <span className="pl-5 text-[11px] text-muted-foreground">
                    仅保留基础模块与占位提示，从零填写
                  </span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="default"
              size="sm"
              onClick={handleApplyToCurrent}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>应用到当前简历</span>
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
