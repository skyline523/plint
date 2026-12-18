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
  ProjectItem,
  ProjectMetaField,
  ProjectSection,
  ProjectSectionData,
  RichListItem,
} from '@/types/resume';

interface ProjectEditorProps {
  section: ProjectSection;
}

/** 兼容旧版 metaFields + bullets 结构，平滑合并为统一纯富文本 HTML */
function legacyProjectToHtml(
  metaFields: ProjectMetaField[],
  bullets: RichListItem[],
): string {
  const parts: string[] = [];

  metaFields
    .filter((m) => m.visible && (m.label.trim() || m.valueHtml.trim()))
    .forEach((m) => {
      const prefix = m.label.trim() ? `<strong>${m.label.trim()}：</strong>` : '';
      parts.push(`<p>${prefix}${m.valueHtml}</p>`);
    });

  const visibleBullets = bullets.filter((b) => b.visible && b.html.trim());
  if (visibleBullets.length > 0) {
    parts.push(
      `<ul>${visibleBullets.map((b) => `<li><p>${b.html}</p></li>`).join('')}</ul>`,
    );
  }

  return parts.length > 0 ? parts.join('') : '<p></p>';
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
    const newItem: ProjectItem = {
      id: createId('proj'),
      name: '新项目名称',
      dateRange: '2026年01月 - 至今',
      role: '核心开发',
      visible: true,
      metaFields: [],
      bullets: [],
      contentHtml: [
        '<p><strong>项目简介：</strong>简述项目背景与解决的核心业务痛点。</p>',
        '<p><strong>技术栈：</strong>TypeScript、React、Node.js</p>',
        '<ul><li><p><strong>核心难点与方案：</strong>描述架构设计与可量化成果。</p></li></ul>',
      ].join(''),
    };
    patchData((prev) => ({ items: [...prev.items, newItem] }));
    setExpandedItemId(newItem.id);
  };

  return (
    <div className="space-y-2.5">
      {section.data.items.length >= 2 && (
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            项目列表（{section.data.items.length}）
          </span>
          <DragSortPopover
            title="调整项目顺序"
            triggerAriaLabel="调整项目顺序"
            triggerVariant="subtle"
            triggerLabel="排序"
            popoverWidth={280}
            items={section.data.items.map((item, idx) => ({
              id: item.id,
              label: item.name || `项目 ${idx + 1}`,
              dimmed: !item.visible,
            }))}
            onReorder={reorderItems}
          />
        </div>
      )}

      {section.data.items.map((item) => {
        const isOpen = expandedItemId === item.id;
        const contentHtml =
          item.contentHtml ?? legacyProjectToHtml(item.metaFields, item.bullets);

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
                    {item.name || '未命名项目'}
                  </div>
                  <div className="truncate text-[10.5px] text-muted-foreground">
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
                  className="tiptap-tool-btn hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>

            {isOpen && (
              <div className="space-y-3 border-t border-border bg-card p-2.5">
                <div className="grid grid-cols-[1.4fr_1fr] gap-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] text-muted-foreground">
                      项目名称
                    </label>
                    <Input
                      value={item.name}
                      onChange={(e) =>
                        updateItem(item.id, { name: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] text-muted-foreground">
                      担任角色
                    </label>
                    <Input
                      value={item.role}
                      onChange={(e) =>
                        updateItem(item.id, { role: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] text-muted-foreground">
                    项目周期
                  </label>
                  <DateRangePicker
                    value={item.dateRange}
                    onChange={(dateRange) => updateItem(item.id, { dateRange })}
                    placeholder="选择项目起止年月"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-[11px] font-medium text-muted-foreground">
                    项目简介与内容（支持段落、无序/有序列表与富文本）
                  </span>
                  <RichTextEditor
                    value={contentHtml}
                    onChange={(nextHtml) =>
                      updateItem(item.id, { contentHtml: nextHtml })
                    }
                    placeholder="输入项目简介、技术栈与核心亮点，可使用工具栏切换列表..."
                    multiline
                    minHeight={140}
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
        <span>添加项目经历</span>
      </button>
    </div>
  );
}
