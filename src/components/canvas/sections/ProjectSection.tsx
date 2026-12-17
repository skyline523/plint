import { textStyleToCss } from '@/core/styleResolver';
import type {
  GlobalThemeConfig,
  ProjectSection as ProjectSectionModel,
  ResolvedSectionStyle,
} from '@/types/resume';
import { BulletList } from './BulletList';
import { ItemHeaderRow } from './ItemHeaderRow';

interface ProjectSectionProps {
  section: ProjectSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function ProjectSection({
  section,
  resolvedStyle,
  globalTheme,
}: ProjectSectionProps) {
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
            primary={item.name}
            secondary={item.dateRange}
            layout={resolvedStyle.itemHeaderLayout}
            primaryStyle={itemTitleCss}
            secondaryStyle={itemSubtitleCss}
          />

          {item.role && (
            <div className="mt-0.5 mb-1" style={itemSubtitleCss}>
              {item.role}
            </div>
          )}

          {item.metaFields
            .filter((meta) => meta.visible)
            .map((meta) => (
              <p
                key={meta.id}
                className="resume-rich-html mt-0 mb-1"
                style={bodyCss}
              >
                {meta.label && <strong>{meta.label}：</strong>}
                <span dangerouslySetInnerHTML={{ __html: meta.valueHtml }} />
              </p>
            ))}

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
