import { useState } from 'react';
import { ChevronRight, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { DragSortPopover } from '@/components/controls/DragSortPopover';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/store/useResumeStore';
import { createId } from '@/templates';
import type {
  ExperienceItem,
  ExperienceSection,
  ExperienceSectionData,
  RichListItem,
} from '@/types/resume';

interface ExperienceEditorProps {
  section: ExperienceSection;
}

/** 兼容旧版分条要点数据，自动合并为无序列表富文本 HTML */
function legacyBulletsToHtml(bullets: RichListItem[]): string {
  const visible = bullets.filter((b) => b.visible && b.html.trim());
  if (visible.length === 0) return '<p></p>';
  return `<ul>${visible.map((b) => `<li><p>${b.html}</p></li>`).join('')}</ul>`;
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

  const reorderItems = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    patchData((prev) => {
      const next = [...prev.items];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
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
      bullets: [],
      contentHtml:
        '<ul><li><p>描述核心职责、主导项目与可量化业务成果。</p></li></ul>',
    };
    patchData((prev) => ({ items: [...prev.items, newItem] }));
    setExpandedItemId(newItem.id);
  };

  return (
    <div className="space-y-2.5">
      {section.data.items.length >= 2 && (
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            经历列表（{section.data.items.length}）
          </span>
          <DragSortPopover
            title="调整工作经历顺序"
            triggerAriaLabel="调整工作经历顺序"
            triggerVariant="subtle"
            triggerLabel="排序"
            popoverWidth={280}
            items={section.data.items.map((item, idx) => ({
              id: item.id,
              label: item.organization || `经历 ${idx + 1}`,
              dimmed: !item.visible,
            }))}
            onReorder={reorderItems}
          />
        </div>
      )}

      {section.data.items.map((item) => {
        const isOpen = expandedItemId === item.id;
        const contentHtml = item.contentHtml ?? legacyBulletsToHtml(item.bullets);

        return (
          <div
            key={item.id}
            className="overflow-hidden rounded-lg border border-border bg-muted/40"
            style={{ opacity: item.visible ? 1 : 0.55 }}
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
              className="flex cursor-pointer items-center justify-between gap-1.5 px-2.5 py-2 select-none hover:bg-muted/80"
            >
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <ChevronRight
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150',
                    isOpen && 'rotate-90 text-foreground',
                  )}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12px] font-semibold text-foreground">
                    {item.organization || '未命名机构'}
                  </div>
                  <div className="truncate text-[10.5px] text-muted-foreground">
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
                  className="tiptap-tool-btn hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="space-y-3 border-t border-border bg-card p-2.5">
                <div className="space-y-1">
                  <label className="block text-[11px] text-muted-foreground">
                    公司 / 机构名称
                  </label>
                  <Input
                    value={item.organization}
                    onChange={(e) =>
                      updateItem(item.id, { organization: e.target.value })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] text-muted-foreground">
                      职位 / 角色
                    </label>
                    <Input
                      value={item.role}
                      onChange={(e) =>
                        updateItem(item.id, { role: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] text-muted-foreground">
                      工作地点（可选）
                    </label>
                    <Input
                      value={item.location ?? ''}
                      onChange={(e) =>
                        updateItem(item.id, {
                          location: e.target.value || undefined,
                        })
                      }
                      placeholder="留空则不显示"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] text-muted-foreground">
                    起止时间
                  </label>
                  <DateRangePicker
                    value={item.dateRange}
                    onChange={(dateRange) => updateItem(item.id, { dateRange })}
                    placeholder="选择入职与离职年月"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-medium text-muted-foreground">
                    工作内容与成果（支持无序/有序列表与富文本）
                  </span>
                  <RichTextEditor
                    value={contentHtml}
                    onChange={(nextHtml) =>
                      updateItem(item.id, { contentHtml: nextHtml })
                    }
                    placeholder="输入工作职责与成果，可使用工具栏切换无序/有序列表..."
                    multiline
                    minHeight={110}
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
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:border-[var(--border-strong)] hover:bg-muted/60 hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>添加工作经历</span>
      </button>
    </div>
  );
}
