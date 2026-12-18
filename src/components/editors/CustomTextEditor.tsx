import { RichTextEditor } from '@/components/controls/RichTextEditor';
import { useResumeStore } from '@/store/useResumeStore';
import type { CustomTextSection } from '@/types/resume';

interface CustomTextEditorProps {
  section: CustomTextSection;
}

export function CustomTextEditor({ section }: CustomTextEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  return (
    <div className="space-y-1.5">
      <span className="block text-[11.5px] font-medium text-muted-foreground">
        模块内容（支持段落、无序/有序列表、加粗与链接）
      </span>
      <RichTextEditor
        value={section.data.html}
        onChange={(html) =>
          updateSectionData<'custom-text'>(section.id, () => ({ html }))
        }
        placeholder="输入模块内容，可使用工具栏切换无序/有序列表或输入 - / 1. 快速创建列表..."
        multiline
        minHeight={140}
      />
    </div>
  );
}
