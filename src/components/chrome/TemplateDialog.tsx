import { useEffect, useState, type CSSProperties } from 'react';
import { Button, Input, Modal, Switch } from 'glisse';
import { BookmarkPlus, Check, FilePlus2, Pencil, Sparkles, Trash2 } from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import {
  useActiveResume,
  useResumeStore,
} from '@/store/useResumeStore';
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

  const handleCreateNew = (preset: 'reference' | 'blank' | 'template-default') => {
    if (!selectedTemplate) return;
    const newResumeName =
      preset === 'blank'
        ? `${selectedTemplate.name}-空白简历`
        : preset === 'template-default' && !selectedTemplate.isBuiltin
          ? `${selectedTemplate.name}-副本`
          : `李桐-${selectedTemplate.name}`;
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
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeModal();
      }}
      title="极简模板库"
      size="sm"
      style={
        {
          '--lg-modal-width': '900px',
          '--lg-modal-height': '84vh',
        } as CSSProperties
      }
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="studio-switch-wrap">
              <Switch
                aria-label="切换时重置各模块独立样式"
                checked={resetOverrides}
                onCheckedChange={setResetOverrides}
              />
            </span>
            <span className="studio-muted text-[12px]">
              应用模板时重置模块独立覆盖样式
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              icon={<FilePlus2 className="h-3.5 w-3.5" />}
              onClick={() => handleCreateNew('blank')}
            >
              新建空白示例
            </Button>
            <Button
              size="sm"
              onClick={() =>
                handleCreateNew(
                  selectedTemplate?.isBuiltin ? 'reference' : 'template-default',
                )
              }
            >
              {selectedTemplate?.isBuiltin ? '新建参考底稿' : '以此模板新建'}
            </Button>
            <Button
              variant="filled"
              size="sm"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={handleApplyToCurrent}
            >
              应用到当前简历
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* 顶部筛选栏 + 另存为自定义模板入口 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-[290px]">
            <FluidSegmentedControl
              size="sm"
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
            size="sm"
            icon={<BookmarkPlus className="h-3.5 w-3.5" />}
            onClick={() => {
              setNewTplName(`${resume.name}模板`);
              setNewTplDesc('基于当前排版与样式保存的个人模板');
              setSaveFormOpen((prev) => !prev);
            }}
          >
            将当前简历存为模板
          </Button>
        </div>

        {/* 另存为自定义模板内联表单 */}
        {saveFormOpen && (
          <div
            className="flex flex-wrap items-end gap-2.5 rounded-2xl border p-3"
            style={{
              borderColor: 'var(--studio-focus-ring)',
              backgroundColor: 'var(--studio-surface-subtle)',
            }}
          >
            <div className="min-w-[180px] flex-1 space-y-1">
              <label className="studio-muted block text-[11px] font-medium">
                模板名称
              </label>
              <Input
                size="sm"
                value={newTplName}
                onValueChange={setNewTplName}
                placeholder="例如：AI 工程师单页紧凑模板"
              />
            </div>
            <div className="min-w-[220px] flex-[1.4] space-y-1">
              <label className="studio-muted block text-[11px] font-medium">
                风格说明
              </label>
              <Input
                size="sm"
                value={newTplDesc}
                onValueChange={setNewTplDesc}
                placeholder="简述排版特点，便于日后挑选"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                onClick={() => setSaveFormOpen(false)}
              >
                取消
              </Button>
              <Button
                variant="filled"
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
          <div
            className="studio-muted flex flex-col items-center justify-center rounded-2xl border border-dashed py-14 text-center text-[13px]"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          >
            <p className="m-0 font-medium">还没有保存个人自定义模板</p>
            <p className="mt-1 mb-0 text-[12px] opacity-80">
              调整好满意的极简排版后，点击右上角「将当前简历存为模板」即可归档复用。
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
                  className="group relative flex cursor-pointer flex-col rounded-2xl border p-3 text-left transition-all duration-150"
                  style={{
                    borderColor: isSelected
                      ? '#007aff'
                      : 'var(--studio-border-subtle)',
                    backgroundColor: isSelected
                      ? 'var(--studio-surface-active)'
                      : 'var(--studio-surface-subtle)',
                    boxShadow: isSelected
                      ? '0 0 0 1px #007aff'
                      : undefined,
                  }}
                >
                  {/* 真实微缩 A4 首页预览 */}
                  <div className="relative">
                    <TemplateThumbnail template={tpl} />
                    {isSelected && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#007aff] text-white shadow-md">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                    {isCurrent && (
                      <span className="absolute top-2 left-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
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
                          size="sm"
                          autoFocus
                          value={renameTplDraft}
                          onValueChange={setRenameTplDraft}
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
                        />
                      ) : (
                        <div className="truncate text-[13px] font-semibold">
                          {tpl.name}
                        </div>
                      )}
                      <p className="studio-muted mt-0.5 mb-0 line-clamp-2 text-[11px] leading-[1.45]">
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
                      <span
                        key={tag}
                        className="studio-muted rounded-full px-2 py-0.5 text-[10px] font-medium"
                        style={{
                          backgroundColor: 'var(--studio-surface-subtle)',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
