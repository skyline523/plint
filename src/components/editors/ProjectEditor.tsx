import { useState } from 'react';
import { Input } from 'glisse';
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { useResumeStore } from '@/store/useResumeStore';
import { createId } from '@/templates';
import type {
  ProjectItem,
  ProjectSection,
  ProjectSectionData,
} from '@/types/resume';
import { BulletItemsEditor } from './BulletItemsEditor';

interface ProjectEditorProps {
  section: ProjectSection;
}

export function ProjectEditor({ section }: ProjectEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(
    section.data.items[0]?.id ?? null,
  );

  const patchData = (
    updater: (prev: ProjectSectionData) => ProjectSectionData,
  ) => {
    updateSectionData<'project'>(section.id, updater);
  };

  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    patchData((prev) => ({
      items: prev.items.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= section.data.items.length) return;
    patchData((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { items: next };
    });
  };

  const addItem = () => {
    const newItem: ProjectItem = {
      id: createId('proj'),
      name: '新项目名称',
      dateRange: '2026年01月 - 至今',
      role: '核心开发',
      visible: true,
      metaFields: [
        {
          id: createId('meta'),
          label: '项目简介',
          valueHtml: '简述项目背景与解决的业务痛点。',
          visible: true,
        },
        {
          id: createId('meta'),
          label: '技术栈',
          valueHtml: 'TypeScript、React、Node.js',
          visible: true,
        },
      ],
      bullets: [
        {
          id: createId('b'),
          html: '<strong>核心难点与方案：</strong>描述架构设计与可量化成果。',
          visible: true,
        },
      ],
    };
    patchData((prev) => ({ items: [...prev.items, newItem] }));
    setExpandedItemId(newItem.id);
  };

  return (
    <div className="space-y-2.5">
      {section.data.items.map((item, idx) => {
        const isOpen = expandedItemId === item.id;
        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-xl border"
            style={{
              borderColor: 'var(--studio-border-subtle)',
              backgroundColor: 'var(--studio-editor-bg)',
              opacity: item.visible ? 1 : 0.55,
            }}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => setExpandedItemId(isOpen ? null : item.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setExpandedItemId(isOpen ? null : item.id);
                }
              }}
              className="flex cursor-pointer items-center justify-between gap-1.5 px-2.5 py-2 select-none"
            >
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <ChevronRight
                  className={`studio-muted h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-90' : ''
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-semibold">
                    {item.name || '未命名项目'}
                  </div>
                  <div className="studio-muted truncate text-[10.5px]">
                    {item.role || '角色'} · {item.dateRange || '周期'}
                  </div>
                </div>
              </div>

              <div
                className="flex items-center gap-0.5"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  title="上移"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  className="tiptap-tool-btn disabled:opacity-25"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="下移"
                  disabled={idx === section.data.items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  className="tiptap-tool-btn disabled:opacity-25"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title={item.visible ? '隐藏项目' : '显示项目'}
                  onClick={() => updateItem(item.id, { visible: !item.visible })}
                  className="tiptap-tool-btn"
                >
                  {item.visible ? (
                    <Eye className="h-3 w-3" />
                  ) : (
                    <EyeOff className="h-3 w-3" />
                  )}
                </button>
                <button
                  type="button"
                  title="删除项目"
                  onClick={() =>
                    patchData((prev) => ({
                      items: prev.items.filter((i) => i.id !== item.id),
                    }))
                  }
                  className="tiptap-tool-btn hover:text-[#ff383c]"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>

            {isOpen && (
              <div
                className="space-y-3 border-t p-2.5"
                style={{ borderColor: 'var(--studio-border-subtle)' }}
              >
                <div className="space-y-1">
                  <label className="studio-muted block text-[11px]">
                    项目名称
                  </label>
                  <Input
                    size="sm"
                    value={item.name}
                    onValueChange={(name) => updateItem(item.id, { name })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="studio-muted block text-[11px]">
                      担任角色
                    </label>
                    <Input
                      size="sm"
                      value={item.role}
                      onValueChange={(role) => updateItem(item.id, { role })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="studio-muted block text-[11px]">
                      项目周期
                    </label>
                    <Input
                      size="sm"
                      value={item.dateRange}
                      onValueChange={(dateRange) =>
                        updateItem(item.id, { dateRange })
                      }
                    />
                  </div>
                </div>

                {/* 可自定义前缀标签的元数据行（项目简介 / 技术栈等） */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="studio-muted text-[11px] font-medium">
                      项目简介 / 技术栈行
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.id, {
                          metaFields: [
                            ...item.metaFields,
                            {
                              id: createId('meta'),
                              label: '自定义标签',
                              valueHtml: '输入说明文字',
                              visible: true,
                            },
                          ],
                        })
                      }
                      className="flex cursor-pointer items-center gap-0.5 text-[11px] font-medium text-[#007aff] hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      <span>添加字段</span>
                    </button>
                  </div>

                  {item.metaFields.map((meta) => (
                    <div
                      key={meta.id}
                      className="space-y-1.5 rounded-lg border p-2"
                      style={{
                        borderColor: 'var(--studio-border-subtle)',
                        opacity: meta.visible ? 1 : 0.5,
                      }}
                    >
                      <div className="flex items-center gap-1.5">
                        <div className="min-w-0 flex-1">
                          <Input
                            size="sm"
                            value={meta.label}
                            onValueChange={(label) =>
                              updateItem(item.id, {
                                metaFields: item.metaFields.map((m) =>
                                  m.id === meta.id ? { ...m, label } : m,
                                ),
                              })
                            }
                            placeholder="标签名（如：项目简介）"
                          />
                        </div>
                        <button
                          type="button"
                          title={meta.visible ? '隐藏此行' : '显示此行'}
                          onClick={() =>
                            updateItem(item.id, {
                              metaFields: item.metaFields.map((m) =>
                                m.id === meta.id
                                  ? { ...m, visible: !m.visible }
                                  : m,
                              ),
                            })
                          }
                          className="tiptap-tool-btn shrink-0"
                        >
                          {meta.visible ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          title="删除此行"
                          onClick={() =>
                            updateItem(item.id, {
                              metaFields: item.metaFields.filter(
                                (m) => m.id !== meta.id,
                              ),
                            })
                          }
                          className="tiptap-tool-btn shrink-0 hover:text-[#ff383c]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                      <RichTextEditor
                        value={meta.valueHtml}
                        onChange={(valueHtml) =>
                          updateItem(item.id, {
                            metaFields: item.metaFields.map((m) =>
                              m.id === meta.id ? { ...m, valueHtml } : m,
                            ),
                          })
                        }
                        minHeight={36}
                      />
                    </div>
                  ))}
                </div>

                {/* 核心成果要点 */}
                <div className="space-y-1.5">
                  <span className="studio-muted block text-[11px] font-medium">
                    核心亮点与成果要点
                  </span>
                  <BulletItemsEditor
                    items={item.bullets}
                    onChange={(bullets) => updateItem(item.id, { bullets })}
                    addLabel="添加项目要点"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={addItem}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed py-2 text-[12px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        style={{ borderColor: 'var(--studio-border-subtle)' }}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>添加项目经历</span>
      </button>
    </div>
  );
}
