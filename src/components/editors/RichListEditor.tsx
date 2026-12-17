import { useResumeStore } from '@/store/useResumeStore';
import type { RichListSection } from '@/types/resume';
import { BulletItemsEditor } from './BulletItemsEditor';

interface RichListEditorProps {
  section: RichListSection;
}

export function RichListEditor({ section }: RichListEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  return (
    <BulletItemsEditor
      items={section.data.items}
      onChange={(items) =>
        updateSectionData<'rich-list'>(section.id, () => ({ items }))
      }
      heading="要点内容"
      addLabel="添加要点"
    />
  );
}
