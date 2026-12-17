import { textStyleToCss } from '@/core/styleResolver';
import type {
  EducationSection as EducationSectionModel,
  GlobalThemeConfig,
  ResolvedSectionStyle,
} from '@/types/resume';
import { ItemHeaderRow } from './ItemHeaderRow';

interface EducationSectionProps {
  section: EducationSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function EducationSection({
  section,
  resolvedStyle,
  globalTheme,
}: EducationSectionProps) {
  const visibleItems = section.data.items.filter((item) => item.visible);
  if (visibleItems.length === 0) return null;

  const itemTitleCss = textStyleToCss(
    resolvedStyle.itemTitle,
    globalTheme.fontFamily,
  );
  const itemSubtitleCss = textStyleToCss(
    resolvedStyle.itemSubtitle,
    globalTheme.fontFamily,
  );
  const bodyCss = textStyleToCss(resolvedStyle.body, globalTheme.fontFamily);

  return (
    <div
      className="flex flex-col"
      style={{ gap: `${resolvedStyle.itemGap}px` }}
    >
      {visibleItems.map((item) => (
        <div
          key={item.id}
          className={
            resolvedStyle.keepItemsTogether
              ? 'resume-item-keep-together'
              : undefined
          }
        >
          <ItemHeaderRow
            primary={item.school}
            secondary={item.dateRange}
            layout={resolvedStyle.itemHeaderLayout}
            primaryStyle={itemTitleCss}
            secondaryStyle={itemSubtitleCss}
          />

          {(item.major || item.location) && (
            <div className="mt-0.5 flex items-baseline justify-between gap-4">
              <div style={itemSubtitleCss}>{item.major}</div>
              {item.location && (
                <div className="shrink-0" style={itemSubtitleCss}>
                  {item.location}
                </div>
              )}
            </div>
          )}

          {item.extraHtml && (
            <div
              className="resume-rich-html mt-1"
              style={bodyCss}
              dangerouslySetInnerHTML={{ __html: item.extraHtml }}
            />
          )}
        </div>
      ))}
    </div>
  );
}
