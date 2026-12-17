import { Input } from 'glisse';
import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { DragSortPopover } from '@/components/controls/DragSortPopover';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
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
          <span className="studio-muted text-[11px] font-medium">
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
          className="space-y-2.5 rounded-xl border p-2.5"
          style={{
            borderColor: 'var(--studio-border-subtle)',
            backgroundColor: 'var(--studio-editor-bg)',
            opacity: item.visible ? 1 : 0.55,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="truncate text-[12px] font-semibold">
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
                className="tiptap-tool-btn hover:text-[#ff383c]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="studio-muted block text-[11px]">学校名称</label>
              <Input
                size="sm"
                value={item.school}
                onValueChange={(school) => updateItem(item.id, { school })}
              />
            </div>
            <div className="space-y-1">
              <label className="studio-muted block text-[11px]">就读时间</label>
              <Input
                size="sm"
                value={item.dateRange}
                onValueChange={(dateRange) => updateItem(item.id, { dateRange })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="studio-muted block text-[11px]">专业 / 学历</label>
              <Input
                size="sm"
                value={item.major}
                onValueChange={(major) => updateItem(item.id, { major })}
              />
            </div>
            <div className="space-y-1">
              <label className="studio-muted block text-[11px]">所在城市</label>
              <Input
                size="sm"
                value={item.location}
                onValueChange={(location) => updateItem(item.id, { location })}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="studio-muted block text-[11px]">
              补充说明（可选，如 GPA / 荣誉）
            </label>
            <RichTextEditor
              value={item.extraHtml ?? ''}
              onChange={(extraHtml) =>
                updateItem(item.id, {
                  extraHtml: extraHtml.trim() ? extraHtml : undefined,
                })
              }
              placeholder="留空则不显示"
              minHeight={34}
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
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed py-2 text-[12px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        style={{ borderColor: 'var(--studio-border-subtle)' }}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>添加教育经历</span>
      </button>
    </div>
  );
}
