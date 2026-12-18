import { Glass, Stepper } from 'glisse';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import type { CompactnessPreset } from '@/types/resume';

interface BottomZoomBarProps {
  visibleCount: number;
  effectiveScale: number;
  isDockedSidebar: boolean;
  renderedSidebarWidth: number;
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
  isDockedSidebar,
  renderedSidebarWidth,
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
    <div
      className="studio-chrome fixed bottom-5 z-30 w-max max-w-[calc(100vw-24px)] -translate-x-1/2 transition-[left] duration-150"
      style={{
        left: isDockedSidebar
          ? `calc(50% + ${(renderedSidebarWidth + 24) / 2}px)`
          : '50%',
      }}
    >
      <Glass className="studio-glass-pill flex items-center gap-2.5 rounded-full px-4 py-1.5 whitespace-nowrap">
        <span className="tabular-nums text-[12px] font-semibold">
          共 {pageCount} 页
        </span>
        <span
          className="h-3.5 w-px"
          style={{ backgroundColor: 'var(--lg-separator)' }}
        />
        <span className="studio-muted tabular-nums text-[12px] font-medium">
          {visibleCount} 模块
        </span>
        <span
          className="h-3.5 w-px"
          style={{ backgroundColor: 'var(--lg-separator)' }}
        />
        <button
          type="button"
          onClick={handleCycleCompactness}
          title="点击切换排版紧凑度（标准 / 紧凑 / 宽松）"
          className="studio-muted cursor-pointer rounded-full px-2 py-0.5 text-[11.5px] font-medium transition-colors hover:bg-black/5 hover:text-current dark:hover:bg-white/10"
        >
          密度：{COMPACTNESS_LABEL[currentCompactness]}
        </button>
        <span
          className="h-3.5 w-px"
          style={{ backgroundColor: 'var(--lg-separator)' }}
        />
        <span className="tabular-nums w-10 text-center text-[12px] font-semibold">
          {Math.round(effectiveScale * 100)}%
        </span>
        <Stepper
          size="sm"
          min={50}
          max={150}
          step={10}
          value={zoom}
          onValueChange={setZoom}
        />
        <button
          type="button"
          onClick={onFitWidth}
          title="自动适应当前预览宽度"
          className="studio-muted cursor-pointer rounded-full px-2 py-0.5 text-[11.5px] font-medium transition-colors hover:bg-black/5 hover:text-current dark:hover:bg-white/10"
        >
          适应
        </button>
      </Glass>
    </div>
  );
}
