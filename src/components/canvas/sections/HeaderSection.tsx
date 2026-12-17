import { Fragment } from 'react';
import { textStyleToCss } from '@/core/styleResolver';
import type {
  GlobalThemeConfig,
  HeaderSection as HeaderSectionModel,
  ResolvedSectionStyle,
} from '@/types/resume';

interface HeaderSectionProps {
  section: HeaderSectionModel;
  resolvedStyle: ResolvedSectionStyle;
  globalTheme: GlobalThemeConfig;
}

export function HeaderSection({
  section,
  resolvedStyle,
  globalTheme,
}: HeaderSectionProps) {
  const { data } = section;
  const nameCss = textStyleToCss(resolvedStyle.title, globalTheme.fontFamily);
  const subtitleCss = textStyleToCss(
    resolvedStyle.itemSubtitle,
    globalTheme.fontFamily,
  );
  // 头部信息行默认跟随头部标题的对齐方式（若用户未单独指定 itemSubtitle 对齐）
  const rowAlign =
    section.styleOverride?.itemSubtitle?.textAlign ?? resolvedStyle.title.textAlign;

  const separatorDisplay =
    data.separator === ' ' ? '\u00A0\u00A0' : ` ${data.separator} `;

  return (
    <div style={{ textAlign: resolvedStyle.title.textAlign }}>
      <h1 className="m-0" style={nameCss}>
        {data.name}
      </h1>

      {data.subtitle && (
        <p
          className="mt-1 mb-0"
          style={{ ...subtitleCss, textAlign: rowAlign, fontWeight: 500 }}
        >
          {data.subtitle}
        </p>
      )}

      {data.rows
        .filter((row) => row.visible)
        .map((row) => {
          const visibleItems = row.items.filter(
            (item) => item.visible && item.text.trim().length > 0,
          );
          if (visibleItems.length === 0) return null;

          return (
            <p
              key={row.id}
              className="mt-1 mb-0"
              style={{ ...subtitleCss, textAlign: rowAlign }}
            >
              {visibleItems.map((item, idx) => (
                <Fragment key={item.id}>
                  {idx > 0 && (
                    <span className="opacity-70">{separatorDisplay}</span>
                  )}
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={
                        item.href.startsWith('http')
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className="resume-header-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span>{item.text}</span>
                  )}
                </Fragment>
              ))}
            </p>
          );
        })}
    </div>
  );
}
