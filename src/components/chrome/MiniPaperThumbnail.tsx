import { useEffect, useMemo, useRef, useState } from 'react';
import { buildResumeSlices } from '@/components/canvas/buildResumeSlices';
import { SliceRenderer } from '@/components/canvas/SliceRenderer';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from '@/core/pagination';
import type { GlobalThemeConfig, ResumeSection } from '@/types/resume';

interface MiniPaperThumbnailProps {
  sections: ResumeSection[];
  theme: GlobalThemeConfig;
}

/** 通用真实微缩 A4 首页渲染卡片（同时复用于模板库与多简历管理中心） */
export function MiniPaperThumbnail({
  sections,
  theme,
}: MiniPaperThumbnailProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.28);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / A4_WIDTH_PX);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const previewSlices = useMemo(
    () => buildResumeSlices(sections, theme).slice(0, 14),
    [sections, theme],
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border bg-white select-none"
      style={{
        aspectRatio: '210 / 297',
        borderColor: 'var(--studio-border-subtle)',
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
      }}
    >
      <div
        className="pointer-events-none origin-top-left"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
          backgroundColor: '#ffffff',
          color: '#111111',
          fontFamily: theme.fontFamily,
          padding: `${theme.pageMarginTop}mm ${theme.pageMarginX}mm ${theme.pageMarginBottom}mm`,
          boxSizing: 'border-box',
        }}
      >
        {previewSlices.map((slice, idx) => (
          <div
            key={slice.id}
            style={{
              marginTop:
                idx === 0 || slice.spaceBefore <= 0
                  ? undefined
                  : `${slice.spaceBefore}px`,
            }}
          >
            <SliceRenderer slice={slice} globalTheme={theme} />
          </div>
        ))}
      </div>
    </div>
  );
}
