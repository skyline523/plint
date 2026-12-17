import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

export interface GlassScrollAreaProps {
  children: ReactNode;
  className?: string;
  viewportClassName?: string;
  contentClassName?: string;
  topInset?: number;
  bottomInset?: number;
  rightInset?: number;
}

const MIN_THUMB_HEIGHT = 34;

/**
 * 契合 Apple Liquid Glass 质感的轻量悬浮滚动容器：
 * - 彻底隐藏浏览器原生滚动条，零布局占位
 * - 极细液态玻璃胶囊滑块（5px，悬停/拖拽平滑扩展至 7px）
 * - 默认自动隐藏，指针进入容器或滚动时平滑显现，离开后淡出
 * - 支持直接拖拽滑块、点击轨道跳转及 ResizeObserver 实时尺寸同步
 */
export function GlassScrollArea({
  children,
  className = '',
  viewportClassName = '',
  contentClassName = '',
  topInset = 6,
  bottomInset = 6,
  rightInset = 3,
}: GlassScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);

  const [hasOverflow, setHasOverflow] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const scrollHideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startY: number;
    startScrollTop: number;
    maxScrollTop: number;
    maxThumbOffset: number;
  } | null>(null);

  const syncThumb = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!viewport) return;

    const { scrollHeight, clientHeight, scrollTop } = viewport;
    const overflow = scrollHeight > clientHeight + 1;
    setHasOverflow((prev) => (prev === overflow ? prev : overflow));

    if (!overflow || !track || !thumb) return;

    const trackHeight = track.clientHeight;
    if (trackHeight <= 0) return;

    const ratio = clientHeight / scrollHeight;
    const thumbHeight = Math.min(
      trackHeight,
      Math.max(MIN_THUMB_HEIGHT, Math.round(ratio * trackHeight)),
    );
    const maxScrollTop = Math.max(1, scrollHeight - clientHeight);
    const maxThumbOffset = Math.max(0, trackHeight - thumbHeight);
    const thumbTop = (scrollTop / maxScrollTop) * maxThumbOffset;

    thumb.style.height = `${thumbHeight}px`;
    thumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport) return;

    syncThumb();

    const ro = new ResizeObserver(() => {
      syncThumb();
    });
    ro.observe(viewport);
    if (content) {
      ro.observe(content);
    }

    const handleScroll = () => {
      syncThumb();
      setIsScrolling(true);
      if (scrollHideTimerRef.current) {
        clearTimeout(scrollHideTimerRef.current);
      }
      scrollHideTimerRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 650);
    };

    viewport.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      ro.disconnect();
      viewport.removeEventListener('scroll', handleScroll);
      if (scrollHideTimerRef.current) {
        clearTimeout(scrollHideTimerRef.current);
      }
    };
  }, [syncThumb]);

  const handleThumbPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const viewport = viewportRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!viewport || !track || !thumb) return;

    const maxScrollTop = Math.max(1, viewport.scrollHeight - viewport.clientHeight);
    const maxThumbOffset = Math.max(1, track.clientHeight - thumb.clientHeight);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startScrollTop: viewport.scrollTop,
      maxScrollTop,
      maxThumbOffset,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleThumbPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport) return;

    const deltaY = e.clientY - drag.startY;
    const deltaScroll = (deltaY / drag.maxThumbOffset) * drag.maxScrollTop;
    viewport.scrollTop = drag.startScrollTop + deltaScroll;
  };

  const handleThumbPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleTrackPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== trackRef.current) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!viewport || !track || !thumb) return;

    const rect = track.getBoundingClientRect();
    const clickY = e.clientY - rect.top - thumb.clientHeight / 2;
    const maxThumbOffset = Math.max(1, track.clientHeight - thumb.clientHeight);
    const ratio = Math.min(1, Math.max(0, clickY / maxThumbOffset));
    const maxScrollTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
    viewport.scrollTo({
      top: ratio * maxScrollTop,
      behavior: 'smooth',
    });
  };

  const isVisible = hasOverflow && (isHovered || isScrolling || isDragging);

  return (
    <div
      className={`glass-scroll-root relative min-h-0 ${className}`}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <div
        ref={viewportRef}
        className={`glass-scroll-viewport h-full w-full overflow-y-auto overflow-x-hidden ${viewportClassName}`}
      >
        <div ref={contentRef} className={contentClassName}>
          {children}
        </div>
      </div>

      {/* Liquid Glass 悬浮自动隐藏滚动条轨道与滑块 */}
      <div
        ref={trackRef}
        aria-hidden="true"
        data-visible={isVisible ? 'true' : 'false'}
        data-dragging={isDragging ? 'true' : 'false'}
        onPointerDown={handleTrackPointerDown}
        className="studio-chrome glass-scrollbar-track"
        style={{
          top: `${topInset}px`,
          bottom: `${bottomInset}px`,
          right: `${rightInset}px`,
        }}
      >
        <div
          ref={thumbRef}
          onPointerDown={handleThumbPointerDown}
          onPointerMove={handleThumbPointerMove}
          onPointerUp={handleThumbPointerUp}
          onPointerCancel={handleThumbPointerUp}
          className="glass-scrollbar-thumb"
        />
      </div>
    </div>
  );
}
