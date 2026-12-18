import { Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  DragSortPopover,
  htmlToPlainPreview,
} from '@/components/controls/DragSortPopover';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { createId } from '@/templates';
import type { RichListItem } from '@/types/resume';

interface BulletItemsEditorProps {
  items: RichListItem[];
  onChange: (items: RichListItem[]) => void;
  heading?: string;
  addLabel?: string;
}

export function BulletItemsEditor({
  items,
  onChange,
  heading = '要点列表',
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

  const handleReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const next = [...items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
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
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[11px] font-medium text-muted-foreground">
          {heading}（{items.length}）
        </span>
        {items.length >= 2 && (
          <DragSortPopover
            title="调整要点顺序"
            triggerAriaLabel="调整要点顺序"
            triggerVariant="subtle"
            triggerLabel="排序"
            popoverWidth={296}
            items={items.map((item, idx) => ({
              id: item.id,
              label: htmlToPlainPreview(item.html, `要点 ${idx + 1}`),
              dimmed: !item.visible,
            }))}
            onReorder={handleReorder}
          />
        )}
      </div>

      {items.map((item, idx) => (
        <div
          key={item.id}
          className="space-y-1.5"
          style={{ opacity: item.visible ? 1 : 0.52 }}
        >
          <div className="flex items-center justify-between px-0.5">
            <span className="font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
              要点 {idx + 1}
            </span>
            <div className="flex items-center gap-0.5">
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
                className="tiptap-tool-btn hover:text-destructive"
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
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed border-border py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:border-[var(--border-strong)] hover:bg-muted/60 hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}
