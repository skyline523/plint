import type {
  GlobalThemeConfig,
  ResolvedSectionStyle,
  ResumeSection,
} from '@/types/resume';
import { CustomTextSection } from './CustomTextSection';
import { EducationSection } from './EducationSection';
import { ExperienceSection } from './ExperienceSection';
import { HeaderSection } from './HeaderSection';
import { ProjectSection } from './ProjectSection';
import { RichListSection } from './RichListSection';

export function renderSectionContent(
  section: ResumeSection,
  resolvedStyle: ResolvedSectionStyle,
  globalTheme: GlobalThemeConfig,
) {
  switch (section.type) {
    case 'header':
      return (
        <HeaderSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
    case 'rich-list':
      return (
        <RichListSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
    case 'experience':
      return (
        <ExperienceSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
    case 'project':
      return (
        <ProjectSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
    case 'education':
      return (
        <EducationSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
    case 'custom-text':
      return (
        <CustomTextSection
          section={section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );
  }
}
