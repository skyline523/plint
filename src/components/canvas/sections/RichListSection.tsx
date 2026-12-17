import { textStyleToCss } from '@/core/styleResolver';
import type {
  GlobalThemeConfig,
  ResolvedSectionStyle,
  RichListSection as RichListSectionModel,
} from '@/types/resume';
import { BulletList } from './BulletList';

interface RichListSectionProps {
  section: RichListSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function RichListSection({
  section,
  resolvedStyle,
  globalTheme,
}: RichListSectionProps) {
  const bodyCss = textStyleToCss(resolvedStyle.body, globalTheme.fontFamily);

  return (
    <BulletList
      items={section.data.items}
      bulletStyle={resolvedStyle.bulletStyle}
      textStyle={bodyCss}
    />
  );
}
