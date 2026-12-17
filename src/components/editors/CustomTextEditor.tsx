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
      <span className="studio-muted block text-[11.5px] font-medium">
        自由富文本内容（支持段落、加粗、链接与列表）
      </span>
      <RichTextEditor
        value={section.data.html}
        onChange={(html) =>
          updateSectionData<'custom-text'>(section.id, () => ({ html }))
        }
        multiline
        minHeight={110}
      />
    </div>
  );
}
