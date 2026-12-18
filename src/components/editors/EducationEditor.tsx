import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { DragSortPopover } from '@/components/controls/DragSortPopover';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Input } from '@/components/ui/input';
import { useResumeStore } from '@/store/useResumeStore';
import { createId } from '@/templates';
import type {
  EducationItem,
  EducationSection,
  EducationSectionData,
} from '@/types/resume';

interface EducationEditorProps {
  section: EducationSection;
}

export function EducationEditor({ section }: EducationEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  const patchData = (
    updater: (prev: EducationSectionData) => EducationSectionData,
  ) => {
    updateSectionData<'education'>(section.id, updater);
  };

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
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

  return (
    <div className="space-y-2.5">
      {section.data.items.length >= 2 && (
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            教育经历（{section.data.items.length}）
          </span>
          <DragSortPopover
            title="调整教育经历顺序"
            triggerAriaLabel="调整教育经历顺序"
            triggerVariant="subtle"
            triggerLabel="排序"
            popoverWidth={280}
            items={section.data.items.map((item, idx) => ({
              id: item.id,
              label: item.school || `教育经历 ${idx + 1}`,
              dimmed: !item.visible,
            }))}
            onReorder={reorderItems}
          />
        </div>
      )}

      {section.data.items.map((item, idx) => (
        <div
          key={item.id}
          className="space-y-2.5 rounded-lg border border-border bg-muted/40 p-2.5"
          style={{ opacity: item.visible ? 1 : 0.55 }}
        >
          <div className="flex items-center justify-between">
            <span className="truncate text-[12px] font-semibold text-foreground">
              {item.school || `教育经历 ${idx + 1}`}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                title={item.visible ? '隐藏' : '显示'}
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
                title="删除"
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

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="block text-[11px] text-muted-foreground">
                学校名称
              </label>
              <Input
                value={item.school}
                onChange={(e) =>
                  updateItem(item.id, { school: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[11px] text-muted-foreground">
                专业 / 学历
              </label>
              <Input
                value={item.major}
                onChange={(e) =>
                  updateItem(item.id, { major: e.target.value })
                }
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-muted-foreground">
              所在城市
            </label>
            <Input
              value={item.location}
              onChange={(e) =>
                updateItem(item.id, { location: e.target.value })
              }
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-muted-foreground">
              就读时间
            </label>
            <DateRangePicker
              value={item.dateRange}
              onChange={(dateRange) => updateItem(item.id, { dateRange })}
              placeholder="选择入学与毕业年月"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[11px] text-muted-foreground">
              补充说明（可选，如 GPA / 荣誉）
            </label>
            <RichTextEditor
              value={item.extraHtml ?? ''}
              onChange={(extraHtml) => {
                const stripped = extraHtml.replace(/<[^>]+>/g, '').trim();
                updateItem(item.id, {
                  extraHtml: stripped ? extraHtml : undefined,
                });
              }}
              placeholder="留空则不显示"
              multiline
              minHeight={44}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          patchData((prev) => ({
            items: [
              ...prev.items,
              {
                id: createId('edu'),
                school: '学校名称',
                dateRange: '2019年09月 - 2023年06月',
                major: '专业 / 学历',
                location: '城市',
                visible: true,
              },
            ],
          }))
        }
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:border-[var(--border-strong)] hover:bg-muted/60 hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>添加教育经历</span>
      </button>
    </div>
  );
}
