import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buildResumeSlices } from '@/components/canvas/buildResumeSlices';
import { SliceRenderer } from '@/components/canvas/SliceRenderer';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  getPrintableHeightPx,
  paginateMeasuredSlices,
} from '@/core/pagination';
import type { GlobalThemeConfig, ResumeSection } from '@/types/resume';

interface MiniPaperThumbnailProps {
  sections: ResumeSection[];
  theme: GlobalThemeConfig;
  /** 多页文档时在右下角展示极简页数徽标（如「共 2 页」） */
  showPageBadge?: boolean;
}

/**
 * 真实微缩 A4 首页渲染卡片（复用于「我的简历管理」与「模板库」）：
 * - 完整套用 `.resume-paper` 纸面样式，真实还原项目符号、字体与间距
 * - 使用与主画布一致的 `paginateMeasuredSlices` 精确测算第 1 页边界，
 *   严格裁剪只显示第 1 页内容，不提前截断也不在页底裁断半行文字
 */
export function MiniPaperThumbnail({
  sections,
  theme,
  showPageBadge = true,
}: MiniPaperThumbnailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const paperRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(0.28);
  const [paginationInfo, setPaginationInfo] = useState<{
    page1EndIndex: number | null;
    totalPages: number;
  }>({ page1EndIndex: null, totalPages: 1 });

  const allSlices = useMemo(
    () => buildResumeSlices(sections, theme),
    [sections, theme],
  );

  const printableHeightPx = getPrintableHeightPx(
    theme.pageMarginTop,
    theme.pageMarginBottom,
  );

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const syncScale = () => {
      const w = container.clientWidth;
      if (w > 0) {
        setScale(w / A4_WIDTH_PX);
      }
    };

    syncScale();
    const ro = new ResizeObserver(syncScale);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const paperEl = paperRef.current;
    const contentEl = contentRef.current;
    if (!paperEl || !contentEl) return;

    const measurePage1 = () => {
      const renderedPaperWidth = paperEl.getBoundingClientRect().width;
      if (renderedPaperWidth <= 0) return;
      const actualScale = renderedPaperWidth / A4_WIDTH_PX;

      const nodes = contentEl.querySelectorAll<HTMLElement>('[data-thumb-idx]');
      const heights = new Array<number>(allSlices.length).fill(0);
      nodes.forEach((node) => {
        const idx = Number(node.dataset.thumbIdx);
        if (!Number.isNaN(idx)) {
          heights[idx] = node.getBoundingClientRect().height / actualScale;
        }
      });

      if (allSlices.length > 0 && heights.every((h) => h === 0)) return;

      const pages = paginateMeasuredSlices(allSlices, heights, printableHeightPx);
      const nextEnd = pages[0]?.length ?? allSlices.length;
      const nextTotal = Math.max(1, pages.length);

      setPaginationInfo((prev) =>
        prev.page1EndIndex === nextEnd && prev.totalPages === nextTotal
          ? prev
          : { page1EndIndex: nextEnd, totalPages: nextTotal },
      );
    };

    measurePage1();

    const ro = new ResizeObserver(measurePage1);
    ro.observe(contentEl);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measurePage1();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [allSlices, printableHeightPx, scale]);

  const { page1EndIndex, totalPages } = paginationInfo;

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-md border border-border bg-white shadow-geist-sm select-none"
      style={{ aspectRatio: '210 / 297' }}
    >
      <div
        ref={paperRef}
        className="resume-paper pointer-events-none origin-top-left"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
          backgroundColor: '#ffffff',
          color: '#111111',
          fontFamily: theme.fontFamily,
          padding: `${theme.pageMarginTop}mm ${theme.pageMarginX}mm ${theme.pageMarginBottom}mm`,
          boxSizing: 'border-box',
          boxShadow: 'none',
          overflow: 'hidden',
        }}
      >
        {/* 严格按第 1 页可打印高度裁剪并隐藏第 2 页起切片，保持真实页边距与零半行截断 */}
        <div
          ref={contentRef}
          style={{
            height: `${printableHeightPx}px`,
            overflow: 'hidden',
          }}
        >
          {allSlices.map((slice, idx) => {
            const isBeyondPage1 =
              page1EndIndex !== null && idx >= page1EndIndex;

            return (
              <div
                key={slice.id}
                data-thumb-idx={idx}
                style={{
                  marginTop:
                    idx === 0 || slice.spaceBefore <= 0
                      ? undefined
                      : `${slice.spaceBefore}px`,
                  visibility: isBeyondPage1 ? 'hidden' : 'visible',
                }}
              >
                <SliceRenderer slice={slice} globalTheme={theme} />
              </div>
            );
          })}
        </div>
      </div>

      {/* 多页简历微缩预览右下角页数标识 */}
      {showPageBadge && totalPages > 1 && (
        <span className="pointer-events-none absolute right-2 bottom-2 rounded-md border border-black/10 bg-white/90 px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-neutral-600 shadow-xs backdrop-blur-[2px]">
          1 / {totalPages} 页
        </span>
      )}
    </div>
  );
}
