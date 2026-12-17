import type { CSSProperties } from 'react';
import { bulletStyleToCssListType } from '@/core/styleResolver';
import type { BulletStyle, RichListItem } from '@/types/resume';

interface BulletListProps {
  items: RichListItem[];
  bulletStyle: BulletStyle;
  textStyle: CSSProperties;
}

export function BulletList({ items, bulletStyle, textStyle }: BulletListProps) {
  const visibleItems = items.filter((item) => item.visible);
  if (visibleItems.length === 0) return null;

  const isOrdered = bulletStyle === 'decimal';
  const isDash = bulletStyle === 'dash';
  const isNone = bulletStyle === 'none';

  const listStyle: CSSProperties = {
    ...textStyle,
    listStyleType: bulletStyleToCssListType(bulletStyle),
    paddingLeft: isNone ? 0 : isDash ? '14px' : '16px',
  };

  if (isOrdered) {
    return (
      <ol className="resume-rich-list m-0 space-y-1" style={listStyle}>
        {visibleItems.map((item) => (
          <li
            key={item.id}
            className="resume-rich-html"
            dangerouslySetInnerHTML={{ __html: item.html }}
          />
        ))}
      </ol>
    );
  }

  return (
    <ul
      className={`resume-rich-list m-0 space-y-1 ${isDash ? 'resume-bullet-dash' : ''}`}
      style={listStyle}
    >
      {visibleItems.map((item) => (
        <li
          key={item.id}
          className="resume-rich-html"
          dangerouslySetInnerHTML={{ __html: item.html }}
        />
      ))}
    </ul>
  );
}
