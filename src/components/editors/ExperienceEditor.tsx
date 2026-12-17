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
import { useResumeStore } from '@/store/useResumeStore';
import { createId } from '@/templates';
import type {
  ExperienceItem,
  ExperienceSection,
  ExperienceSectionData,
} from '@/types/resume';
import { BulletItemsEditor } from './BulletItemsEditor';

interface ExperienceEditorProps {
  section: ExperienceSection;
}

export function ExperienceEditor({ section }: ExperienceEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(
    section.data.items[0]?.id ?? null,
  );

  const patchData = (
    updater: (prev: ExperienceSectionData) => ExperienceSectionData,
  ) => {
    updateSectionData<'experience'>(section.id, updater);
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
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
    const newItem: ExperienceItem = {
      id: createId('exp'),
      organization: '公司 / 机构名称',
      dateRange: '2025年01月 - 至今',
      role: '岗位名称',
      visible: true,
      bullets: [
        {
          id: createId('b'),
          html: '描述核心职责、主导项目与可量化业务成果。',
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
                    {item.organization || '未命名机构'}
                  </div>
                  <div className="studio-muted truncate text-[10.5px]">
                    {item.role || '职位'} · {item.dateRange || '时间'}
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
                  title={item.visible ? '隐藏经历' : '显示经历'}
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
                  title="删除经历"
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
                    公司 / 机构名称
                  </label>
                  <Input
                    size="sm"
                    value={item.organization}
                    onValueChange={(organization) =>
                      updateItem(item.id, { organization })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="studio-muted block text-[11px]">
                      职位 / 角色
                    </label>
                    <Input
                      size="sm"
                      value={item.role}
                      onValueChange={(role) => updateItem(item.id, { role })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="studio-muted block text-[11px]">
                      起止时间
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

                <div className="space-y-1">
                  <label className="studio-muted block text-[11px]">
                    工作地点（可选）
                  </label>
                  <Input
                    size="sm"
                    value={item.location ?? ''}
                    onValueChange={(location) =>
                      updateItem(item.id, { location: location || undefined })
                    }
                    placeholder="留空则不显示"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="studio-muted block text-[11px] font-medium">
                    职责与成果要点
                  </span>
                  <BulletItemsEditor
                    items={item.bullets}
                    onChange={(bullets) => updateItem(item.id, { bullets })}
                    addLabel="添加经历要点"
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
        <span>添加工作经历</span>
      </button>
    </div>
  );
}
