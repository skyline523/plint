import { useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

type DateFormatStyle = 'zh' | 'dot' | 'dash';

interface YearMonth {
  year: number;
  month: number; // 1 - 12
}

interface ParsedRange {
  start: YearMonth | null;
  end: YearMonth | 'present' | null;
  format: DateFormatStyle;
}

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const FORMAT_OPTIONS: Array<{ value: DateFormatStyle; label: string }> = [
  { value: 'zh', label: '年月' },
  { value: 'dot', label: '2026.03' },
  { value: 'dash', label: '2026-03' },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toMonthSerial(ym: YearMonth): number {
  return ym.year * 12 + (ym.month - 1);
}

function parseSingleToken(raw: string): YearMonth | 'present' | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^(至今|现在|present|now|current)$/i.test(s)) return 'present';

  const zhMatch = s.match(/^(\d{4})\s*年\s*(\d{1,2})\s*月?$/);
  if (zhMatch) {
    const year = Number(zhMatch[1]);
    const month = Math.min(12, Math.max(1, Number(zhMatch[2])));
    return { year, month };
  }

  const sepMatch = s.match(/^(\d{4})[./-](\d{1,2})$/);
  if (sepMatch) {
    const year = Number(sepMatch[1]);
    const month = Math.min(12, Math.max(1, Number(sepMatch[2])));
    return { year, month };
  }

  const yearOnly = s.match(/^(\d{4})年?$/);
  if (yearOnly) {
    return { year: Number(yearOnly[1]), month: 1 };
  }

  return null;
}

function detectFormat(raw: string): DateFormatStyle {
  if (/\d{4}\s*年/.test(raw)) return 'zh';
  if (/\d{4}\.\d{1,2}/.test(raw)) return 'dot';
  if (/\d{4}-\d{1,2}/.test(raw)) return 'dash';
  return 'zh';
}

function parseDateRange(raw: string): ParsedRange {
  const format = detectFormat(raw);
  const trimmed = raw.trim();
  if (!trimmed) {
    return { start: null, end: null, format };
  }

  // 支持 " - "、" – "、" ~ "、" 至 " 作为起止分隔符（避免误切 YYYY-MM 中的连字符）
  const parts = trimmed.split(/\s*(?:\s[-–—]\s|[–—~～]|\s+至\s+)\s*/);
  if (parts.length >= 2) {
    const startToken = parseSingleToken(parts[0]);
    const endToken = parseSingleToken(parts[1]);
    return {
      start: startToken && startToken !== 'present' ? startToken : null,
      end: endToken,
      format,
    };
  }

  const single = parseSingleToken(trimmed);
  return {
    start: single && single !== 'present' ? single : null,
    end: null,
    format,
  };
}

function formatYearMonth(ym: YearMonth, format: DateFormatStyle): string {
  switch (format) {
    case 'zh':
      return `${ym.year}年${pad2(ym.month)}月`;
    case 'dot':
      return `${ym.year}.${pad2(ym.month)}`;
    case 'dash':
      return `${ym.year}-${pad2(ym.month)}`;
  }
}

function formatRangeValue(
  start: YearMonth | null,
  end: YearMonth | 'present' | null,
  format: DateFormatStyle,
): string {
  if (!start && !end) return '';
  const startStr = start ? formatYearMonth(start, format) : '';
  const endStr =
    end === 'present' ? '至今' : end ? formatYearMonth(end, format) : '';
  if (startStr && endStr) return `${startStr} - ${endStr}`;
  return startStr || endStr;
}

export interface DateRangePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Vercel Geist 风格简历年月区间选择器：
 * - 专为简历场景优化（年月双阶段选择 + 一键「至今」）
 * - 自动兼容并可切换「2026年03月 / 2026.03 / 2026-03」格式
 */
export function DateRangePicker({
  value,
  onChange,
  placeholder = '选择起止时间',
  className,
}: DateRangePickerProps) {
  const parsed = useMemo(() => parseDateRange(value), [value]);
  const [open, setOpen] = useState(false);
  const [activeField, setActiveField] = useState<'start' | 'end'>('start');
  const [format, setFormat] = useState<DateFormatStyle>(parsed.format);
  const [viewYear, setViewYear] = useState<number>(
    parsed.start?.year ?? new Date().getFullYear(),
  );

  useEffect(() => {
    if (!open) return;
    setFormat(parsed.format);
    setActiveField('start');
    setViewYear(
      parsed.start?.year ??
        (parsed.end && parsed.end !== 'present'
          ? parsed.end.year
          : new Date().getFullYear()),
    );
  }, [open]);

  const handleSwitchField = (field: 'start' | 'end') => {
    setActiveField(field);
    if (field === 'start' && parsed.start) {
      setViewYear(parsed.start.year);
    } else if (field === 'end' && parsed.end && parsed.end !== 'present') {
      setViewYear(parsed.end.year);
    }
  };

  const handlePickMonth = (month: number) => {
    const picked: YearMonth = { year: viewYear, month };

    if (activeField === 'start') {
      let nextEnd = parsed.end;
      if (
        nextEnd &&
        nextEnd !== 'present' &&
        toMonthSerial(picked) > toMonthSerial(nextEnd)
      ) {
        nextEnd = null;
      }
      onChange(formatRangeValue(picked, nextEnd, format));
      setActiveField('end');
      if (nextEnd && nextEnd !== 'present') {
        setViewYear(nextEnd.year);
      }
      return;
    }

    // 选择结束月份
    if (parsed.start && toMonthSerial(picked) < toMonthSerial(parsed.start)) {
      // 若结束时间早于开始时间，自动对调为合法区间
      onChange(formatRangeValue(picked, parsed.start, format));
    } else {
      onChange(formatRangeValue(parsed.start, picked, format));
    }
    setOpen(false);
  };

  const handleSetPresent = () => {
    const fallbackStart = parsed.start ?? {
      year: viewYear,
      month: new Date().getMonth() + 1,
    };
    onChange(formatRangeValue(fallbackStart, 'present', format));
    setOpen(false);
  };

  const handleChangeFormat = (nextFormat: DateFormatStyle) => {
    setFormat(nextFormat);
    if (parsed.start || parsed.end) {
      onChange(formatRangeValue(parsed.start, parsed.end, nextFormat));
    }
  };

  const startSerial = parsed.start ? toMonthSerial(parsed.start) : null;
  const endSerial =
    parsed.end && parsed.end !== 'present' ? toMonthSerial(parsed.end) : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-2.5 text-left text-[12px] transition-[border-color,box-shadow] duration-150 outline-none hover:border-[var(--border-strong)] focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-foreground/10',
            open && 'border-foreground ring-2 ring-foreground/10',
            className,
          )}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span
              className={cn(
                'truncate font-mono text-[11.5px] tabular-nums',
                value ? 'text-foreground' : 'text-muted-foreground/70',
              )}
            >
              {value || placeholder}
            </span>
          </span>

          {value && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="清空时间"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </span>
          )}
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[276px] space-y-3 p-3">
        {/* 顶部双阶段切换：开始时间 / 结束时间 */}
        <div className="grid grid-cols-2 gap-1 rounded-md border border-border bg-muted p-0.5">
          <button
            type="button"
            onClick={() => handleSwitchField('start')}
            className={cn(
              'flex cursor-pointer flex-col items-start rounded-[4px] px-2 py-1 text-left transition-colors',
              activeField === 'start'
                ? 'bg-background text-foreground shadow-geist-border'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <span className="text-[10px] opacity-70">开始时间</span>
            <span className="font-mono text-[11.5px] font-medium tabular-nums">
              {parsed.start ? formatYearMonth(parsed.start, format) : '请选择'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSwitchField('end')}
            className={cn(
              'flex cursor-pointer flex-col items-start rounded-[4px] px-2 py-1 text-left transition-colors',
              activeField === 'end'
                ? 'bg-background text-foreground shadow-geist-border'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <span className="text-[10px] opacity-70">结束时间</span>
            <span className="font-mono text-[11.5px] font-medium tabular-nums">
              {parsed.end === 'present'
                ? '至今'
                : parsed.end
                  ? formatYearMonth(parsed.end, format)
                  : '请选择'}
            </span>
          </button>
        </div>

        {/* 年份切换栏 */}
        <div className="flex items-center justify-between px-0.5">
          <button
            type="button"
            aria-label="上一年"
            onClick={() => setViewYear((y) => Math.max(1980, y - 1))}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="font-mono text-[13px] font-semibold tabular-nums text-foreground">
            {viewYear} 年
          </span>

          <button
            type="button"
            aria-label="下一年"
            onClick={() => setViewYear((y) => Math.min(2040, y + 1))}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 12 月份网格 */}
        <div className="grid grid-cols-4 gap-1">
          {MONTHS.map((m) => {
            const serial = toMonthSerial({ year: viewYear, month: m });
            const isStart = startSerial !== null && serial === startSerial;
            const isEnd = endSerial !== null && serial === endSerial;
            const isEdge = isStart || isEnd;
            const isInRange =
              startSerial !== null &&
              endSerial !== null &&
              serial > startSerial &&
              serial < endSerial;

            return (
              <button
                key={m}
                type="button"
                onClick={() => handlePickMonth(m)}
                className={cn(
                  'h-7 cursor-pointer rounded-md font-mono text-[11.5px] tabular-nums transition-colors',
                  isEdge
                    ? 'bg-primary font-medium text-primary-foreground'
                    : isInRange
                      ? 'bg-secondary font-medium text-foreground'
                      : 'text-foreground hover:bg-accent',
                )}
              >
                {m}月
              </button>
            );
          })}
        </div>

        {/* 底部操作：一键「至今」 + 显示格式切换 */}
        <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
          <button
            type="button"
            onClick={handleSetPresent}
            className={cn(
              'h-6 cursor-pointer rounded-md border px-2 text-[11px] font-medium transition-colors',
              parsed.end === 'present'
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background text-foreground hover:bg-accent',
            )}
          >
            至今
          </button>

          <div className="inline-flex items-center gap-0.5 rounded-md border border-border bg-muted p-0.5">
            {FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleChangeFormat(opt.value)}
                className={cn(
                  'h-5 cursor-pointer rounded-[3px] px-1.5 font-mono text-[10px] transition-colors',
                  format === opt.value
                    ? 'bg-background font-medium text-foreground shadow-geist-border'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
