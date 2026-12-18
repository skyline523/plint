import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface StepperProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
  /** 传入时在 − 与 + 之间居中展示当前格式化数值（数字步进器形态） */
  displayValue?: string;
  className?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}

function clampAndRound(val: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, val));
  const decimals = (String(step).split('.')[1] ?? '').length;
  return Number(clamped.toFixed(decimals));
}

/** Vercel Geist 风格极简数字步进器（支持纯 −/+ 与 − | 数值 | + 两种形态） */
export function Stepper({
  value,
  min,
  max,
  step = 1,
  onValueChange,
  displayValue,
  className,
  decrementLabel = '减小数值',
  incrementLabel = '增大数值',
}: StepperProps) {
  const canDec = value > min + 1e-9;
  const canInc = value < max - 1e-9;

  return (
    <div
      className={cn(
        'inline-flex h-7 shrink-0 items-center overflow-hidden rounded-md border border-border bg-background',
        displayValue !== undefined && 'w-[108px]',
        className,
      )}
    >
      <button
        type="button"
        disabled={!canDec}
        aria-label={decrementLabel}
        onClick={() => onValueChange(clampAndRound(value - step, min, max, step))}
        className="flex h-full w-7 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
      >
        <Minus className="h-3 w-3" />
      </button>

      {displayValue !== undefined ? (
        <>
          <span className="h-3.5 w-px shrink-0 bg-border" />
          <span className="min-w-0 flex-1 px-1.5 text-center font-mono text-[11.5px] font-medium tabular-nums text-foreground select-none">
            {displayValue}
          </span>
          <span className="h-3.5 w-px shrink-0 bg-border" />
        </>
      ) : (
        <span className="h-3.5 w-px shrink-0 bg-border" />
      )}

      <button
        type="button"
        disabled={!canInc}
        aria-label={incrementLabel}
        onClick={() => onValueChange(clampAndRound(value + step, min, max, step))}
        className="flex h-full w-7 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}
