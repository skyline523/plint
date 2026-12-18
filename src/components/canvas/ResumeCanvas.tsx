import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  getPrintableHeightPx,
  PAGE_GAP_PX,
  paginateMeasuredSlices,
} from '@/core/pagination';
import { useUIStore } from '@/store/useUIStore';
import type { ResumeDocument, ResumeSection } from '@/types/resume';
import { buildResumeSlices, type ResumeSlice } from './buildResumeSlices';
import { SectionWrapper } from './SectionWrapper';
import { SliceRenderer } from './SliceRenderer';

interface ResumeCanvasProps {
  resume: ResumeDocument;
  effectiveScale: number;
  selectedSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
}

interface PageSectionGroup {
  section: ResumeSection;
  sectionIndex: number;
  /** 本模块在当前页上的段前间距（若位于页首则自动归零） */
  groupMarginTop: number;
  items: Array<{ slice: ResumeSlice; marginTop: number }>;
}

/** 将同一页中属于同一模块的连续切片归组，以保持统一的悬停/选中描边与右键菜单 */
function groupSlicesBySection(
  pageSliceIndices: number[],
  allSlices: ResumeSlice[],
): PageSectionGroup[] {
  const groups: PageSectionGroup[] = [];

  pageSliceIndices.forEach((sliceIdx, posInPage) => {
    const slice = allSlices[sliceIdx];
    if (!slice) return;
    const effectiveGap = posInPage === 0 ? 0 : slice.spaceBefore;
    const prevGroup = groups[groups.length - 1];

    if (prevGroup && prevGroup.section.id === slice.sectionId) {
      prevGroup.items.push({ slice, marginTop: effectiveGap });
    } else {
      groups.push({
        section: slice.section,
        sectionIndex: slice.sectionIndex,
        groupMarginTop: effectiveGap,
        items: [{ slice, marginTop: 0 }],
      });
    }
  });

  return groups;
}

export function ResumeCanvas({
  resume,
  effectiveScale,
  selectedSectionId,
  onSelectSection,
}: ResumeCanvasProps) {
  const setPageCount = useUIStore((s) => s.setPageCount);
  const measureRootRef = useRef<HTMLDivElement | null>(null);
  const lastSignatureRef = useRef<string>('');

  const slices = useMemo(
    () => buildResumeSlices(resume.sections, resume.globalTheme),
    [resume.sections, resume.globalTheme],
  );

  const [pageIndices, setPageIndices] = useState<number[][]>(() =>
    slices.length > 0 ? [slices.map((_, idx) => idx)] : [[]],
  );

  const printableHeightPx = getPrintableHeightPx(
    resume.globalTheme.pageMarginTop,
    resume.globalTheme.pageMarginBottom,
  );

  useLayoutEffect(() => {
    const measureRoot = measureRootRef.current;
    if (!measureRoot) return;

    const runPagination = () => {
      // 离屏测量层被隐藏（如打印态 @media print 或容器尚未布局）时跳过重算，保留已有分页结果
      if (measureRoot.getBoundingClientRect().width === 0) return;

      const nodes = measureRoot.querySelectorAll<HTMLElement>('[data-measure-idx]');
      const heights = new Array<number>(slices.length).fill(0);
      nodes.forEach((node) => {
        const idx = Number(node.dataset.measureIdx);
        if (!Number.isNaN(idx)) {
          // 使用 getBoundingClientRect().height（容器无缩放）保留亚像素精度，防止累计误差
          heights[idx] = node.getBoundingClientRect().height;
        }
      });

      if (slices.length > 0 && heights.every((h) => h === 0)) return;

      const nextPages = paginateMeasuredSlices(slices, heights, printableHeightPx);
      const signature = nextPages.map((p) => p.join(',')).join('|');
      if (signature !== lastSignatureRef.current) {
        lastSignatureRef.current = signature;
        setPageIndices(nextPages);
        setPageCount(nextPages.length);
      }
    };

    runPagination();

    const ro = new ResizeObserver(() => {
      runPagination();
    });
    ro.observe(measureRoot);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) runPagination();
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [slices, printableHeightPx, resume.globalTheme, setPageCount]);

  /* 记录每个模块首次出现的页码，确保悬浮快捷操作条只出现一次 */
  const firstPageOfSection = useMemo(() => {
    const map = new Map<string, number>();
    pageIndices.forEach((indices, pageIdx) => {
      indices.forEach((sliceIdx) => {
        const slice = slices[sliceIdx];
        if (slice && !map.has(slice.sectionId)) {
          map.set(slice.sectionId, pageIdx);
        }
      });
    });
    return map;
  }, [pageIndices, slices]);

  const pageCount = Math.max(1, pageIndices.length);
  const unscaledStackHeight =
    pageCount * A4_HEIGHT_PX + (pageCount - 1) * PAGE_GAP_PX;
  const scaledWidth = Math.round(A4_WIDTH_PX * effectiveScale);
  const scaledHeight = Math.round(unscaledStackHeight * effectiveScale);

  const pagePaddingCss = `${resume.globalTheme.pageMarginTop}mm ${resume.globalTheme.pageMarginX}mm ${resume.globalTheme.pageMarginBottom}mm`;

  return (
    <>
      {/* 离屏等比 1:1 物理测量层（不参与打印、不缩放，确保每个切片高度精确到亚像素） */}
      <div
        aria-hidden="true"
        className="studio-chrome resume-measure-stage"
        style={{
          fontFamily: resume.globalTheme.fontFamily,
          paddingLeft: `${resume.globalTheme.pageMarginX}mm`,
          paddingRight: `${resume.globalTheme.pageMarginX}mm`,
        }}
      >
        <div ref={measureRootRef} className="resume-paper-measure">
          {slices.map((slice, idx) => (
            <div key={slice.id} data-measure-idx={idx}>
              <SliceRenderer slice={slice} globalTheme={resume.globalTheme} />
            </div>
          ))}
        </div>
      </div>

      {/* 真实多张独立实体 A4 纸张舞台 */}
      <div
        className="resume-canvas-footprint relative"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
        }}
      >
        <div
          className="resume-canvas-scale origin-top-left transition-transform duration-150"
          style={{
            width: `${A4_WIDTH_PX}px`,
            transform: `scale(${effectiveScale})`,
          }}
        >
          <div
            className="resume-pages-stack flex flex-col"
            style={{ gap: `${PAGE_GAP_PX}px` }}
          >
            {pageIndices.map((indices, pageIdx) => {
              const groups = groupSlicesBySection(indices, slices);

              return (
                <article
                  key={`page-${pageIdx + 1}`}
                  className="resume-paper resume-paper-sheet"
                  data-page-number={pageIdx + 1}
                  style={{
                    fontFamily: resume.globalTheme.fontFamily,
                    padding: pagePaddingCss,
                  }}
                >
                  {/* 页码角标（仅预览态可见，打印自动隐藏） */}
                  {pageCount > 1 && (
                    <span
                      className="studio-chrome resume-page-corner-label"
                      aria-hidden="true"
                    >
                      第 {pageIdx + 1} / {pageCount} 页
                    </span>
                  )}

                  {groups.map((group) => (
                    <SectionWrapper
                      key={`${group.section.id}-p${pageIdx}`}
                      section={group.section}
                      sectionIndex={group.sectionIndex}
                      totalSections={resume.sections.length}
                      isSelected={selectedSectionId === group.section.id}
                      showQuickActions={
                        firstPageOfSection.get(group.section.id) === pageIdx
                      }
                      marginTopPx={group.groupMarginTop}
                      onSelect={onSelectSection}
                    >
                      {group.items.map(({ slice, marginTop }) => (
                        <div
                          key={slice.id}
                          style={{
                            marginTop: marginTop > 0 ? `${marginTop}px` : undefined,
                          }}
                        >
                          <SliceRenderer
                            slice={slice}
                            globalTheme={resume.globalTheme}
                          />
                        </div>
                      ))}
                    </SectionWrapper>
                  ))}
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
