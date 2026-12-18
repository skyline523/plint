/**
 * A4 纸张物理尺寸与 96dpi CSS 像素换算常量
 * 标准 A4: 210mm × 297mm
 */
export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const MM_TO_PX = 96 / 25.4; // ≈ 3.7795275591
export const A4_WIDTH_PX = Math.round(A4_WIDTH_MM * MM_TO_PX); // 794px
export const A4_HEIGHT_PX = Math.round(A4_HEIGHT_MM * MM_TO_PX); // 1123px

/** 预览时相邻两张 A4 纸之间的桌面间隔（px，打印时归零） */
export const PAGE_GAP_PX = 24;

/** 计算单张 A4 纸除去上下页边距后的实际可打印内容高度（px） */
export function getPrintableHeightPx(
  pageMarginTopMm: number,
  pageMarginBottomMm: number,
): number {
  const verticalMarginsPx = (pageMarginTopMm + pageMarginBottomMm) * MM_TO_PX;
  // 预留 3px 浮点渲染容差，确保严格落入打印态 296.5mm 纸张高度内，避免末行裁切或溢出
  return Math.max(120, A4_HEIGHT_PX - verticalMarginsPx - 3);
}

export interface MeasurableSliceMeta {
  id: string;
  sectionId: string;
  /** 本切片与前一个切片在同一页时的顶部间距（px）；位于新页首行时自动归零 */
  spaceBefore: number;
  /** 防孤立保护：为 true 时尽量与下一个切片保持在同一页（用于模块标题、公司/项目头部） */
  keepWithNext?: boolean;
}

/**
 * 将测量后的原子切片按单页可打印高度装箱为多页数组（返回每页包含的切片索引数组）。
 * 规则：
 * 1. 每页首行切片的 spaceBefore 自动归零，保证每页顶部严格贴合 pageMarginTop；
 * 2. 若某切片标记 keepWithNext，且当前页放不下「本切片 + 紧邻后续关联切片」，则整体推至下一页顶部，杜绝标题孤立在页底；
 * 3. 单个切片本身高于整页时，若当前页已有内容则先换页，再放入新页避免死循环。
 */
export function paginateMeasuredSlices(
  slices: MeasurableSliceMeta[],
  heights: number[],
  printableHeightPx: number,
): number[][] {
  if (slices.length === 0) return [[]];

  const pages: number[][] = [];
  let currentPage: number[] = [];
  let usedHeight = 0;

  for (let i = 0; i < slices.length; i += 1) {
    const slice = slices[i];
    const h = heights[i] ?? 0;
    const isPageStart = currentPage.length === 0;
    const gap = isPageStart ? 0 : slice.spaceBefore;

    // 计算带 keepWithNext 链条所需的最小连续高度（最多向前看 2 步：如 模块标题 -> 条目头部 -> 首条要点）
    let requiredHeight = gap + h;
    if (slice.keepWithNext && !isPageStart) {
      let lookAhead = i;
      let chainExtra = 0;
      let steps = 0;
      while (
        slices[lookAhead]?.keepWithNext &&
        lookAhead + 1 < slices.length &&
        slices[lookAhead + 1].sectionId === slice.sectionId &&
        steps < 2
      ) {
        lookAhead += 1;
        steps += 1;
        chainExtra += slices[lookAhead].spaceBefore + (heights[lookAhead] ?? 0);
      }
      // 仅当整个链条本身能放进一张空白页时才整体下移，避免大块导致当前页大片留白
      if (h + chainExtra <= printableHeightPx) {
        requiredHeight = gap + h + chainExtra;
      }
    }

    if (!isPageStart && usedHeight + requiredHeight > printableHeightPx) {
      pages.push(currentPage);
      currentPage = [i];
      usedHeight = h;
    } else {
      currentPage.push(i);
      usedHeight += gap + h;
    }
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages.length > 0 ? pages : [[]];
}
