import type { ResumeSection } from '@/types/resume';
import { CustomTextEditor } from './CustomTextEditor';
import { EducationEditor } from './EducationEditor';
import { ExperienceEditor } from './ExperienceEditor';
import { HeaderEditor } from './HeaderEditor';
import { ProjectEditor } from './ProjectEditor';
import { RichListEditor } from './RichListEditor';

export function renderSectionEditor(section: ResumeSection) {
  switch (section.type) {
    case 'header':
      return <HeaderEditor section={section} />;
    case 'rich-list':
      return <RichListEditor section={section} />;
    case 'experience':
      return <ExperienceEditor section={section} />;
    case 'project':
      return <ProjectEditor section={section} />;
    case 'education':
      return <EducationEditor section={section} />;
    case 'custom-text':
      return <CustomTextEditor section={section} />;
  }
}
