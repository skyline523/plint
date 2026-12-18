import { useEffect, useMemo, useRef, useState } from 'react';
import { buildResumeSlices } from '@/components/canvas/buildResumeSlices';
import { SliceRenderer } from '@/components/canvas/SliceRenderer';
import { A4_HEIGHT_PX, A4_WIDTH_PX } from '@/core/pagination';
import type { ResumeTemplate } from '@/types/resume';

interface TemplateThumbnailProps {
  template: ResumeTemplate;
}

/** 真实微缩 A4 首页渲染卡片（实时呈现模板排版风格，而非静态假图） */
export function TemplateThumbnail({ template }: TemplateThumbnailProps) {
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
    () =>
      buildResumeSlices(template.defaultSections, template.defaultTheme).slice(
        0,
        14,
      ),
    [template.defaultSections, template.defaultTheme],
  );

  const theme = template.defaultTheme;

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
              marginTop: idx === 0 || slice.spaceBefore <= 0 ? undefined : `${slice.spaceBefore}px`,
            }}
          >
            <SliceRenderer slice={slice} globalTheme={theme} />
          </div>
        ))}
      </div>
    </div>
  );
}
