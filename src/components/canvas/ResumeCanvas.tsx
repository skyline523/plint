import { useEffect, useRef, useState } from 'react';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  calculatePagination,
  type PaginationMetrics,
} from '@/core/pagination';
import { useUIStore } from '@/store/useUIStore';
import type { ResumeDocument } from '@/types/resume';
import { SectionWrapper } from './SectionWrapper';

interface ResumeCanvasProps {
  resume: ResumeDocument;
  effectiveScale: number;
  selectedSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
}

export function ResumeCanvas({
  resume,
  effectiveScale,
  selectedSectionId,
  onSelectSection,
}: ResumeCanvasProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const setPageCount = useUIStore((s) => s.setPageCount);

  const [pagination, setPagination] = useState<PaginationMetrics>({
    pageCount: 1,
    breakOffsetsPx: [],
    minPaperHeightPx: A4_HEIGHT_PX,
  });

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const measure = () => {
      // offsetHeight 不受外层 transform: scale() 影响，始终返回精确 A4 逻辑像素高度
      const next = calculatePagination(el.offsetHeight);
      setPagination((prev) => {
        if (
          prev.pageCount === next.pageCount &&
          prev.minPaperHeightPx === next.minPaperHeightPx
        ) {
          return prev;
        }
        return next;
      });
      setPageCount(next.pageCount);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [resume.globalTheme, resume.sections, setPageCount]);

  const scaledPaperWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledPaperHeight = Math.round(
    pagination.minPaperHeightPx * effectiveScale,
  );

  return (
    <div
      className="resume-canvas-footprint relative"
      style={{
        width: `${scaledPaperWidth}px`,
        minHeight: `${scaledPaperHeight}px`,
      }}
    >
      <div
        className="resume-canvas-scale origin-top-left transition-transform duration-150"
        style={{
          width: `${A4_WIDTH_PX}px`,
          transform: `scale(${effectiveScale})`,
        }}
      >
        <article
          className="resume-paper"
          style={{
            fontFamily: resume.globalTheme.fontFamily,
            minHeight: `${pagination.minPaperHeightPx}px`,
          }}
        >
          {/* 实体内容层（用于精确测量实际 A4 逻辑高度） */}
          <div
            ref={contentRef}
            style={{
              padding: `${resume.globalTheme.pageMarginTop}mm ${resume.globalTheme.pageMarginX}mm ${resume.globalTheme.pageMarginBottom}mm`,
            }}
          >
            {resume.sections.map((section, index) => {
              if (!section.visible) return null;
              return (
                <SectionWrapper
                  key={section.id}
                  section={section}
                  sectionIndex={index}
                  totalSections={resume.sections.length}
                  globalTheme={resume.globalTheme}
                  isSelected={selectedSectionId === section.id}
                  onSelect={onSelectSection}
                />
              );
            })}
          </div>

          {/* 实时 A4 分页参考线（纯视觉提示，打印自动隐藏） */}
          {pagination.breakOffsetsPx.map((offsetY, idx) => (
            <div
              key={offsetY}
              className="page-break-guide"
              style={{ top: `${offsetY}px` }}
              aria-hidden="true"
            >
              <span className="page-break-badge">
                第 {idx + 1} 页结束 · 第 {idx + 2} 页开始
              </span>
            </div>
          ))}
        </article>
      </div>
    </div>
  );
}
