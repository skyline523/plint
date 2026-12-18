import type { ReactNode } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface SegmentedItem {
  value: string;
  label: string;
}

export interface FluidSegmentedControlProps {
  value: string;
  onValueChange: (value: string) => void;
  items: SegmentedItem[];
  className?: string;
}

/**
 * Vercel Geist 风格自适应分段控制器：
 * - 等分网格布局，任意宽度下 0 误差对齐
 * - 纯白 / 黑曜石激活块配 1px hairline 描边阴影，克制清晰
 */
export function FluidSegmentedControl({
  value,
  onValueChange,
  items,
  className,
}: FluidSegmentedControlProps) {
  return (
    <div
      role="tablist"
      className={cn(
        'grid w-full rounded-md border border-border bg-muted p-[3px]',
        className,
      )}
      style={{
        gridTemplateColumns: `repeat(${Math.max(1, items.length)}, minmax(0, 1fr))`,
      }}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (!active) onValueChange(item.value);
            }}
            className={cn(
              'h-7 cursor-pointer truncate rounded-[4px] px-2 text-[12px] transition-[background-color,color,box-shadow] duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              active
                ? 'bg-background font-medium text-foreground shadow-geist-border'
                : 'font-normal text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface IconSegmentedItem {
  value: string;
  label: string;
  icon: ReactNode;
}

export interface IconSegmentedControlProps {
  value: string;
  onValueChange: (value: string) => void;
  items: IconSegmentedItem[];
  ariaLabel?: string;
  className?: string;
}

/** 紧凑型图标分段控件（常用于单行两端对齐的对齐方式 / 线条样式选择） */
export function IconSegmentedControl({
  value,
  onValueChange,
  items,
  ariaLabel,
  className,
}: IconSegmentedControlProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex h-7 items-center gap-0.5 rounded-md border border-border bg-muted p-[2px]',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <Tooltip key={item.value}>
            <TooltipTrigger asChild>
              <button
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={item.label}
                onClick={() => {
                  if (!active) onValueChange(item.value);
                }}
                className={cn(
                  'inline-flex h-full w-7 cursor-pointer items-center justify-center rounded-[4px] transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                  active
                    ? 'bg-background text-foreground shadow-geist-border'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {item.icon}
              </button>
            </TooltipTrigger>
            <TooltipContent>{item.label}</TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
