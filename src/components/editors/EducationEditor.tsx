import { Input } from 'glisse';
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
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

  return (
    <div className="space-y-2.5">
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
