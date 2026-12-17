import type { CSSProperties } from 'react';
import type { ItemHeaderLayout } from '@/types/resume';

interface ItemHeaderRowProps {
  primary: string;
  secondary?: string;
  layout: ItemHeaderLayout;
  primaryStyle: CSSProperties;
  secondaryStyle: CSSProperties;
}

export function ItemHeaderRow({
  primary,
  secondary,
  layout,
  primaryStyle,
  secondaryStyle,
}: ItemHeaderRowProps) {
  if (layout === 'stacked') {
    return (
      <div className="flex flex-col">
        <div style={primaryStyle}>{primary}</div>
        {secondary && (
          <div className="tabular-nums" style={secondaryStyle}>
            {secondary}
          </div>
        )}
      </div>
    );
  }

  if (layout === 'inline') {
    return (
      <div className="flex flex-wrap items-baseline gap-x-2.5">
        <div style={primaryStyle}>{primary}</div>
        {secondary && (
          <div className="tabular-nums opacity-85" style={secondaryStyle}>
            {secondary}
          </div>
        )}
      </div>
    );
  }

  // 默认 split：左侧主标题 + 右侧时间（与参考简历一致）
  return (
    <div className="flex items-baseline justify-between gap-4">
      <div style={primaryStyle}>{primary}</div>
      {secondary && (
        <div className="shrink-0 tabular-nums" style={secondaryStyle}>
          {secondary}
        </div>
      )}
    </div>
  );
}
