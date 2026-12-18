import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import { Button, Input, Modal, SearchField } from 'glisse';
import {
  Check,
  CopyPlus,
  FileDown,
  FilePlus2,
  FileUp,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  exportResumeToJson,
  readAndParseResumeJson,
} from '@/core/exportImport';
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

  const handleCreate = (preset: 'reference' | 'blank') => {
    const count = allResumes.length + 1;
    const name =
      preset === 'blank' ? `新岗位简历 ${count}` : `李桐-定向简历 ${count}`;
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
    <Modal
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeModal();
      }}
      title={`我的简历管理（${allResumes.length}）`}
      size="sm"
      style={
        {
          '--lg-modal-width': '900px',
          '--lg-modal-height': '84vh',
        } as CSSProperties
      }
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <span className="studio-muted text-[12px]">
            所有简历均自动保存在本地浏览器，建议按投递岗位复制独立版本分别微调。
          </span>
          <Button size="sm" onClick={closeModal}>
            完成
          </Button>
        </div>
      }
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => void handleImportFile(e)}
      />

      <div className="space-y-4">
        {/* 顶部搜索与新建操作栏 */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-[200px] flex-1 max-w-[300px]">
            <SearchField
              size="sm"
              value={query}
              onValueChange={setQuery}
              placeholder="搜索简历名称或模板..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              icon={<FileUp className="h-3.5 w-3.5" />}
              onClick={() => fileInputRef.current?.click()}
            >
              导入 JSON
            </Button>
            <Button
              size="sm"
              icon={<FilePlus2 className="h-3.5 w-3.5" />}
              onClick={() => handleCreate('blank')}
            >
              新建空白简历
            </Button>
            <Button
              variant="filled"
              size="sm"
              icon={<Sparkles className="h-3.5 w-3.5" />}
              onClick={() => handleCreate('reference')}
            >
              新建参考底稿
            </Button>
          </div>
        </div>

        {/* 简历卡片网格 */}
        {filteredResumes.length === 0 ? (
          <div
            className="studio-muted flex flex-col items-center justify-center rounded-2xl border border-dashed py-14 text-center text-[13px]"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          >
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
                '极简经典单栏';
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
                  className="group flex cursor-pointer flex-col rounded-2xl border p-3 text-left transition-all duration-150"
                  style={{
                    borderColor: isCurrent
                      ? '#007aff'
                      : 'var(--studio-border-subtle)',
                    backgroundColor: isCurrent
                      ? 'var(--studio-surface-active)'
                      : 'var(--studio-surface-subtle)',
                    boxShadow: isCurrent ? '0 0 0 1px #007aff' : undefined,
                  }}
                >
                  {/* 真实微缩 A4 首页预览 */}
                  <div className="relative">
                    <MiniPaperThumbnail
                      sections={doc.sections}
                      theme={doc.globalTheme}
                    />
                    {isCurrent && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#007aff] px-2.5 py-0.5 text-[10.5px] font-semibold text-white shadow-sm">
                        <Check className="h-3 w-3" />
                        当前编辑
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
                        size="sm"
                        autoFocus
                        value={renameDraft}
                        onValueChange={setRenameDraft}
                        onBlur={() => commitRename(doc.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitRename(doc.id);
                          if (e.key === 'Escape') setRenamingId(null);
                        }}
                        aria-label="重命名简历"
                      />
                    ) : (
                      <div className="truncate text-[13px] font-semibold">
                        {doc.name}
                      </div>
                    )}

                    <div className="studio-muted flex items-center justify-between text-[11px]">
                      <span className="truncate">{tplName}</span>
                      <span className="shrink-0 tabular-nums">
                        {visibleSections} 模块 · {formatUpdatedAt(doc.updatedAt)}
                      </span>
                    </div>
                  </div>

                  {/* 底部单卡操作栏 */}
                  <div
                    className="mt-2.5 flex items-center justify-between border-t pt-2"
                    style={{ borderColor: 'var(--studio-border-subtle)' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isConfirmingDelete ? (
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-[11.5px] font-medium text-[#ff383c]">
                          确认删除此简历？
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            取消
                          </Button>
                          <Button
                            size="sm"
                            destructive
                            onClick={() => handleDelete(doc.id, doc.name)}
                          >
                            删除
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            title="重命名"
                            aria-label={`重命名 ${doc.name}`}
                            onClick={() => startRename(doc.id, doc.name)}
                            className="outline-icon-btn"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="复制为新岗位版本"
                            aria-label={`复制 ${doc.name}`}
                            onClick={() => handleDuplicate(doc.id)}
                            className="outline-icon-btn"
                          >
                            <CopyPlus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="导出此简历 JSON"
                            aria-label={`导出 ${doc.name} JSON`}
                            onClick={() => {
                              const file = exportResumeToJson(doc);
                              showToast(`已导出 ${file}`, 'success');
                            }}
                            className="outline-icon-btn"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          title={
                            allResumes.length <= 1
                              ? '至少保留一份简历'
                              : '删除此简历'
                          }
                          aria-label={`删除 ${doc.name}`}
                          disabled={allResumes.length <= 1}
                          onClick={() => setConfirmDeleteId(doc.id)}
                          className="outline-icon-btn outline-icon-btn-danger disabled:cursor-default disabled:opacity-25"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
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
