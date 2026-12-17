import { DragSortPopover } from '@/components/controls/DragSortPopover';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';

export function SectionSortPopover() {
  const resume = useActiveResume();
  const reorderSections = useResumeStore((s) => s.reorderSections);

  return (
    <DragSortPopover
      title="调整大纲顺序"
      triggerAriaLabel="调整大纲顺序"
      triggerVariant="glass"
      popoverWidth={260}
      items={resume.sections.map((section) => ({
        id: section.id,
        label: section.title,
        dimmed: !section.visible,
      }))}
      onReorder={reorderSections}
    />
  );
}
