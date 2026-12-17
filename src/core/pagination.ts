/**
 * A4 纸张物理尺寸与 96dpi CSS 像素换算常量
 * 标准 A4: 210mm × 297mm
 */
export const A4_WIDTH_MM = 210;
export const A4_HEIGHT_MM = 297;
export const MM_TO_PX = 96 / 25.4; // ≈ 3.7795275591
export const A4_WIDTH_PX = Math.round(A4_WIDTH_MM * MM_TO_PX); // 794px
export const A4_HEIGHT_PX = Math.round(A4_HEIGHT_MM * MM_TO_PX); // 1123px

export interface PaginationMetrics {
  pageCount: number;
  /** 每一页底部的分页线偏移位置（px），共 pageCount - 1 条 */
  breakOffsetsPx: number[];
  /** 画布建议最小高度（整页倍数），保证末页呈现完整 A4 纸张视觉 */
  minPaperHeightPx: number;
}

/**
 * 根据简历内容实际渲染高度计算页数与分页提示线位置。
 * 留出 4px 浮点测量容差，防止刚好贴边一页时误判为 2 页。
 */
export function calculatePagination(contentHeightPx: number): PaginationMetrics {
  const safeHeight = Math.max(0, contentHeightPx);
  const tolerance = 4;
  const pageCount = Math.max(
    1,
    Math.ceil(Math.max(1, safeHeight - tolerance) / A4_HEIGHT_PX),
  );

  const breakOffsetsPx: number[] = [];
  for (let i = 1; i < pageCount; i += 1) {
    breakOffsetsPx.push(i * A4_HEIGHT_PX);
  }

  return {
    pageCount,
    breakOffsetsPx,
    minPaperHeightPx: pageCount * A4_HEIGHT_PX,
  };
}
