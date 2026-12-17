import { Glass, Stepper } from 'glisse';
import { useUIStore } from '@/store/useUIStore';

interface BottomZoomBarProps {
  visibleCount: number;
  effectiveScale: number;
  isDockedSidebar: boolean;
  renderedSidebarWidth: number;
  onFitWidth: () => void;
}

export function BottomZoomBar({
  visibleCount,
  effectiveScale,
  isDockedSidebar,
  renderedSidebarWidth,
  onFitWidth,
}: BottomZoomBarProps) {
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);
  const pageCount = useUIStore((s) => s.pageCount);

  return (
    <div
      className="studio-chrome fixed bottom-5 z-30 -translate-x-1/2 transition-[left] duration-150"
      style={{
        left: isDockedSidebar
          ? `calc(50% + ${(renderedSidebarWidth + 24) / 2}px)`
          : '50%',
      }}
    >
      <Glass className="studio-glass-pill flex items-center gap-3 rounded-full px-4 py-1.5">
        <span className="tabular-nums text-[12px] font-semibold">
          共 {pageCount} 页
        </span>
        <span
          className="h-3.5 w-px"
          style={{ backgroundColor: 'var(--lg-separator)' }}
        />
        <span className="studio-muted tabular-nums text-[12px] font-medium">
          {visibleCount} 个模块
        </span>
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
