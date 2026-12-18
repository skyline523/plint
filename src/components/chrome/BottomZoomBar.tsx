import { Minus, Plus } from 'lucide-react';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import type { CompactnessPreset } from '@/types/resume';

interface BottomZoomBarProps {
  visibleCount: number;
  effectiveScale: number;
  onFitWidth: () => void;
}

const COMPACTNESS_ORDER: CompactnessPreset[] = [
  'standard',
  'compact',
  'relaxed',
];

const COMPACTNESS_LABEL: Record<CompactnessPreset, string> = {
  relaxed: '宽松',
  standard: '标准',
  compact: '紧凑',
};

export function BottomZoomBar({
  visibleCount,
  effectiveScale,
  onFitWidth,
}: BottomZoomBarProps) {
  const resume = useActiveResume();
  const setCompactnessPreset = useResumeStore((s) => s.setCompactnessPreset);
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);
  const pageCount = useUIStore((s) => s.pageCount);
  const showToast = useUIStore((s) => s.showToast);

  const currentCompactness = resume.globalTheme.compactness;

  const handleCycleCompactness = () => {
    const idx = COMPACTNESS_ORDER.indexOf(currentCompactness);
    const next = COMPACTNESS_ORDER[(idx + 1) % COMPACTNESS_ORDER.length];
    setCompactnessPreset(next);
    showToast(`排版密度已切换为「${COMPACTNESS_LABEL[next]}」`, 'info');
  };

  return (
    <div className="studio-chrome pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-3">
      <div className="pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-background/95 px-3 py-1.5 text-[12px] text-foreground shadow-geist-md backdrop-blur-sm whitespace-nowrap">
        <span className="font-mono font-medium tabular-nums">
          共 {pageCount} 页
        </span>

        <span className="h-3.5 w-px bg-border" />

        <span className="font-mono tabular-nums text-muted-foreground">
          {visibleCount} 模块
        </span>

        <span className="h-3.5 w-px bg-border" />

        <button
          type="button"
          onClick={handleCycleCompactness}
          title="点击切换排版紧凑度（标准 / 紧凑 / 宽松）"
          className="cursor-pointer rounded-md px-2 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          密度：{COMPACTNESS_LABEL[currentCompactness]}
        </button>

        <span className="h-3.5 w-px bg-border" />

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            disabled={zoom <= 50}
            aria-label="缩小预览"
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="w-11 text-center font-mono text-[12px] font-medium tabular-nums">
            {Math.round(effectiveScale * 100)}%
          </span>
          <button
            type="button"
            disabled={zoom >= 150}
            aria-label="放大预览"
            onClick={() => setZoom(Math.min(150, zoom + 10))}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="h-3.5 w-px bg-border" />

        <button
          type="button"
          onClick={onFitWidth}
          title="自动适应当前预览宽度"
          className="cursor-pointer rounded-md px-2 py-0.5 text-[12px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          适应
        </button>
      </div>
    </div>
  );
}
