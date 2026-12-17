import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { createId } from '@/templates';
import type { RichListItem } from '@/types/resume';

interface BulletItemsEditorProps {
  items: RichListItem[];
  onChange: (items: RichListItem[]) => void;
  addLabel?: string;
}

export function BulletItemsEditor({
  items,
  onChange,
  addLabel = '添加要点',
}: BulletItemsEditorProps) {
  const handleUpdateHtml = (id: string, html: string) => {
    onChange(items.map((item) => (item.id === id ? { ...item, html } : item)));
  };

  const handleToggleVisible = (id: string) => {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, visible: !item.visible } : item,
      ),
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onChange(next);
  };

  const handleRemove = (id: string) => {
    onChange(items.filter((item) => item.id !== id));
  };

  const handleAdd = () => {
    onChange([
      ...items,
      {
        id: createId('b'),
        html: '<strong>要点标题：</strong>输入具体经历与量化成果。',
        visible: true,
      },
    ]);
  };

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className="space-y-1.5"
          style={{ opacity: item.visible ? 1 : 0.52 }}
        >
          <div className="flex items-center justify-between px-0.5">
            <span className="studio-muted tabular-nums text-[11px] font-medium">
              要点 {idx + 1}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                title="上移"
                aria-label="上移要点"
                disabled={idx === 0}
                onClick={() => handleMove(idx, -1)}
                className="tiptap-tool-btn disabled:opacity-25"
              >
                <ArrowUp className="h-3 w-3" />
              </button>
              <button
                type="button"
                title="下移"
                aria-label="下移要点"
                disabled={idx === items.length - 1}
                onClick={() => handleMove(idx, 1)}
                className="tiptap-tool-btn disabled:opacity-25"
              >
                <ArrowDown className="h-3 w-3" />
              </button>
              <button
                type="button"
                title={item.visible ? '隐藏此条' : '显示此条'}
                aria-label={item.visible ? '隐藏要点' : '显示要点'}
                onClick={() => handleToggleVisible(item.id)}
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
                title="删除此条"
                aria-label="删除要点"
                onClick={() => handleRemove(item.id)}
                className="tiptap-tool-btn hover:text-[#ff383c]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <RichTextEditor
            value={item.html}
            onChange={(html) => handleUpdateHtml(item.id, html)}
            minHeight={44}
          />
        </div>
      ))}

      <button
        type="button"
        onClick={handleAdd}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed py-1.5 text-[12px] font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
        style={{ borderColor: 'var(--studio-border-subtle)' }}
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}
