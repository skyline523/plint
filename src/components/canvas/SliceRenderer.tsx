import type { CSSProperties } from 'react';
import {
  bulletStyleToCssListType,
  textStyleToCss,
} from '@/core/styleResolver';
import type { GlobalThemeConfig } from '@/types/resume';
import type { ResumeSlice } from './buildResumeSlices';
import { BulletList } from './sections/BulletList';
import { HeaderSection } from './sections/HeaderSection';
import { ItemHeaderRow } from './sections/ItemHeaderRow';

interface SliceRendererProps {
  slice: ResumeSlice;
  globalTheme: GlobalThemeConfig;
}

/** 渲染单个原子排版切片，确保测量层与真实分页纸面层像素 100% 一致 */
export function SliceRenderer({ slice, globalTheme }: SliceRendererProps) {
  const { payload, resolvedStyle } = slice;
  const font = globalTheme.fontFamily;

  switch (payload.kind) {
    case 'header':
      return (
        <HeaderSection
          section={payload.section}
          resolvedStyle={resolvedStyle}
          globalTheme={globalTheme}
        />
      );

    case 'section-title': {
      const divider = resolvedStyle.divider;
      const showBottomRule =
        divider.visible &&
        divider.style !== 'none' &&
        divider.style !== 'left-bar';
      const showLeftBar = divider.visible && divider.style === 'left-bar';

      const headerStyle: CSSProperties = {
        paddingBottom: showBottomRule ? `${divider.marginTop}px` : undefined,
        borderBottom: showBottomRule
          ? `${divider.thickness}px ${
              divider.style === 'dashed' ? 'dashed' : 'solid'
            } ${divider.color}`
          : 'none',
        borderLeft: showLeftBar
          ? `${Math.max(3, divider.thickness * 2)}px solid ${divider.color}`
          : 'none',
        paddingLeft: showLeftBar ? '8px' : undefined,
      };

      return (
        <div className="resume-section-header" style={headerStyle}>
          <h2 className="m-0" style={textStyleToCss(resolvedStyle.title, font)}>
            {payload.title}
          </h2>
        </div>
      );
    }

    case 'bullet': {
      const bodyCss = textStyleToCss(resolvedStyle.body, font);
      const { bulletStyle } = resolvedStyle;
      const isOrdered = bulletStyle === 'decimal';
      const isDash = bulletStyle === 'dash';
      const isNone = bulletStyle === 'none';

      const listStyle: CSSProperties = {
        ...bodyCss,
        listStyleType: bulletStyleToCssListType(bulletStyle),
        paddingLeft: isNone ? 0 : isDash ? '14px' : '16px',
      };

      if (isOrdered) {
        return (
          <ol
            start={payload.bulletNumber}
            className="resume-rich-list m-0"
            style={listStyle}
          >
            <li
              className="resume-rich-html"
              dangerouslySetInnerHTML={{ __html: payload.item.html }}
            />
          </ol>
        );
      }

      return (
        <ul
          className={`resume-rich-list m-0 ${isDash ? 'resume-bullet-dash' : ''}`}
          style={listStyle}
        >
          <li
            className="resume-rich-html"
            dangerouslySetInnerHTML={{ __html: payload.item.html }}
          />
        </ul>
      );
    }

    case 'experience-head': {
      const { item } = payload;
      const itemTitleCss = textStyleToCss(resolvedStyle.itemTitle, font);
      const itemSubtitleCss = textStyleToCss(resolvedStyle.itemSubtitle, font);

      return (
        <div>
          <ItemHeaderRow
            primary={item.organization}
            secondary={item.dateRange}
            layout={resolvedStyle.itemHeaderLayout}
            primaryStyle={itemTitleCss}
            secondaryStyle={itemSubtitleCss}
          />
          {(item.role || item.location) && (
            <div className="mt-0.5 flex items-baseline justify-between gap-4">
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
        </div>
      );
    }

    case 'experience-whole': {
      const { item } = payload;
      const itemTitleCss = textStyleToCss(resolvedStyle.itemTitle, font);
      const itemSubtitleCss = textStyleToCss(resolvedStyle.itemSubtitle, font);
      const bodyCss = textStyleToCss(resolvedStyle.body, font);

      return (
        <div>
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
      );
    }

    case 'project-head': {
      const { item } = payload;
      const itemTitleCss = textStyleToCss(resolvedStyle.itemTitle, font);
      const itemSubtitleCss = textStyleToCss(resolvedStyle.itemSubtitle, font);

      return (
        <div>
          <ItemHeaderRow
            primary={item.name}
            secondary={item.dateRange}
            layout={resolvedStyle.itemHeaderLayout}
            primaryStyle={itemTitleCss}
            secondaryStyle={itemSubtitleCss}
          />
          {item.role && (
            <div className="mt-0.5" style={itemSubtitleCss}>
              {item.role}
            </div>
          )}
        </div>
      );
    }

    case 'project-meta': {
      const bodyCss = textStyleToCss(resolvedStyle.body, font);
      return (
        <p className="resume-rich-html m-0" style={bodyCss}>
          {payload.meta.label && <strong>{payload.meta.label}：</strong>}
          <span dangerouslySetInnerHTML={{ __html: payload.meta.valueHtml }} />
        </p>
      );
    }

    case 'project-whole': {
      const { item } = payload;
      const itemTitleCss = textStyleToCss(resolvedStyle.itemTitle, font);
      const itemSubtitleCss = textStyleToCss(resolvedStyle.itemSubtitle, font);
      const bodyCss = textStyleToCss(resolvedStyle.body, font);

      return (
        <div>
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
      );
    }

    case 'education-item': {
      const { item } = payload;
      const itemTitleCss = textStyleToCss(resolvedStyle.itemTitle, font);
      const itemSubtitleCss = textStyleToCss(resolvedStyle.itemSubtitle, font);
      const bodyCss = textStyleToCss(resolvedStyle.body, font);

      return (
        <div>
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
      );
    }

    case 'custom-text': {
      const bodyCss = textStyleToCss(resolvedStyle.body, font);
      return (
        <div
          className="resume-rich-html resume-custom-prose"
          style={bodyCss}
          dangerouslySetInnerHTML={{ __html: payload.html }}
        />
      );
    }
  }
}
