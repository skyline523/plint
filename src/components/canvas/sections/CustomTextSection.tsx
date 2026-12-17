import { textStyleToCss } from '@/core/styleResolver';
import type {
  CustomTextSection as CustomTextSectionModel,
  GlobalThemeConfig,
  ResolvedSectionStyle,
} from '@/types/resume';

interface CustomTextSectionProps {
  section: CustomTextSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function CustomTextSection({
  section,
  resolvedStyle,
  globalTheme,
}: CustomTextSectionProps) {
  const bodyCss = textStyleToCss(resolvedStyle.body, globalTheme.fontFamily);

  return (
    <div
      className="resume-rich-html resume-custom-prose"
      style={bodyCss}
      dangerouslySetInnerHTML={{ __html: section.data.html }}
    />
  );
}
