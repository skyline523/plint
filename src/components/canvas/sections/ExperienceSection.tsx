import { textStyleToCss } from '@/core/styleResolver';
import type {
  ExperienceSection as ExperienceSectionModel,
  GlobalThemeConfig,
  ResolvedSectionStyle,
} from '@/types/resume';
import { BulletList } from './BulletList';
import { ItemHeaderRow } from './ItemHeaderRow';

interface ExperienceSectionProps {
  section: ExperienceSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function ExperienceSection({
  section,
  resolvedStyle,
  globalTheme,
}: ExperienceSectionProps) {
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
            primary={item.organization}
            secondary={item.dateRange}
            layout={resolvedStyle.itemHeaderLayout}
            primaryStyle={itemTitleCss}
            secondaryStyle={itemSubtitleCss}
          />

          {(item.role || item.location) && (
            <div className="mt-0.5 mb-1 flex items-baseline justify-between gap-4">
              {item.role ? (
                <div style={itemSubtitleCss}>{item.role}</div>
              ) : (
                <span />
              )}
              {item.location && (
                <div className="shrink-0" style={itemSubtitleCss}>
                  {item.location}
                </div>
              )}
            </div>
          )}

          <BulletList
            items={item.bullets}
            bulletStyle={resolvedStyle.bulletStyle}
            textStyle={bodyCss}
          />
        </div>
      ))}
    </div>
  );
}
