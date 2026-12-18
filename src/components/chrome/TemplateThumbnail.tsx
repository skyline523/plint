import type { ResumeTemplate } from '@/types/resume';
import { MiniPaperThumbnail } from './MiniPaperThumbnail';

interface TemplateThumbnailProps {
  template: ResumeTemplate;
}

export function TemplateThumbnail({ template }: TemplateThumbnailProps) {
  return (
    <MiniPaperThumbnail
      sections={template.defaultSections}
      theme={template.defaultTheme}
    />
  );
}
