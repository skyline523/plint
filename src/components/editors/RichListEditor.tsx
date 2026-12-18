import { useMemo } from 'react';
import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { useResumeStore } from '@/store/useResumeStore';
import type { RichListItem, RichListSection } from '@/types/resume';

interface RichListEditorProps {
  section: RichListSection;
}

/** 将历史分条要点合并为标准无序列表 HTML，平滑过渡到统一富文本编辑 */
function legacyItemsToHtml(items: RichListItem[]): string {
  const visible = items.filter((item) => item.visible && item.html.trim());
  if (visible.length === 0) return '<p></p>';
  return `<ul>${visible.map((item) => `<li><p>${item.html}</p></li>`).join('')}</ul>`;
}

export function RichListEditor({ section }: RichListEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  const htmlValue = useMemo(
    () => section.data.html ?? legacyItemsToHtml(section.data.items),
    [section.data.html, section.data.items],
  );

  return (
    <div className="space-y-1.5">
      <span className="block text-[11.5px] font-medium text-muted-foreground">
        模块内容（支持段落、无序/有序列表、加粗与链接）
      </span>
      <RichTextEditor
        value={htmlValue}
        onChange={(html) =>
          updateSectionData<'rich-list'>(section.id, (prev) => ({
            ...prev,
            html,
          }))
        }
        placeholder="输入模块内容，可使用工具栏切换无序/有序列表或输入 - / 1. 快速创建列表..."
        multiline
        minHeight={140}
      />
    </div>
  );
}
