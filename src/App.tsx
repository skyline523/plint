import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ResumeCanvas } from '@/components/canvas/ResumeCanvas';
import { BottomZoomBar } from '@/components/chrome/BottomZoomBar';
import { LeftOperationSidebar } from '@/components/chrome/LeftOperationSidebar';
import { OnboardingTour } from '@/components/chrome/OnboardingTour';
import { ResumeManagerModal } from '@/components/chrome/ResumeManagerModal';
import { TemplateDialog } from '@/components/chrome/TemplateDialog';
import { TopToolbar } from '@/components/chrome/TopToolbar';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import { GlassToast } from '@/components/controls/GlassToast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { A4_WIDTH_PX } from '@/core/pagination';
import { useGlobalShortcuts } from '@/core/useGlobalShortcuts';
import { cn } from '@/lib/utils';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import {
  hasSeenOnboarding,
  SIDEBAR_DEFAULT_WIDTH,
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  useUIStore,
} from '@/store/useUIStore';

const CANVAS_HORIZONTAL_PADDING = 48;

function getViewportWidth(): number {
  if (typeof document === 'undefined') return 1440;
  return document.documentElement.clientWidth || window.innerWidth;
}

export function App() {
  const hydrate = useResumeStore((s) => s.hydrate);
  const isHydrated = useResumeStore((s) => s.isHydrated);
  const resume = useActiveResume();

  const studioTheme = useUIStore((s) => s.studioTheme);
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);
  const selectedSectionId = useUIStore((s) => s.selectedSectionId);
  const selectSection = useUIStore((s) => s.selectSection);
  const sidebarWidth = useUIStore((s) => s.sidebarWidth);
  const setSidebarWidth = useUIStore((s) => s.setSidebarWidth);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useUIStore((s) => s.setSidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const previewOnly = useUIStore((s) => s.previewOnly);
  const startOnboarding = useUIStore((s) => s.startOnboarding);

  const [viewportWidth, setViewportWidth] = useState<number>(getViewportWidth);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [dragSidebarWidth, setDragSidebarWidth] = useState<number | null>(null);

  const outlineItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const initializedSelectionRef = useRef(false);
  const onboardingTriggeredRef = useRef(false);
  const prevSqueezedRef = useRef<boolean | null>(null);
  const autoCollapsedBySqueezeRef = useRef(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  /* 首次访问自动展示 4 步轻引导（仅未读时触发一次，支持随时跳过或从顶栏「?」重看） */
  useEffect(() => {
    if (!isHydrated || onboardingTriggeredRef.current) return;
    onboardingTriggeredRef.current = true;
    if (hasSeenOnboarding()) return;
    const timer = window.setTimeout(() => {
      startOnboarding();
    }, 360);
    return () => window.clearTimeout(timer);
  }, [isHydrated, startOnboarding]);

  useGlobalShortcuts();

  /* 监听视口宽度变化，驱动自适应停靠宽度与窄屏自动收起/恢复 */
  useEffect(() => {
    const handleResize = () => setViewportWidth(getViewportWidth());
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /* 优先保障右侧 A4 简历按当前缩放比完整展示：窗口变窄时先自适应缩小左侧操作栏（600→340px），触底后再自动收起为浮层抽屉 */
  const desiredPaperWidth = Math.round(A4_WIDTH_PX * (zoom / 100));
  const desiredPreviewColumnWidth = desiredPaperWidth + CANVAS_HORIZONTAL_PADDING;
  const maxAdaptiveDockedWidth = viewportWidth - desiredPreviewColumnWidth;
  const isSidebarSqueezed = maxAdaptiveDockedWidth < SIDEBAR_MIN_WIDTH;

  useEffect(() => {
    const wasSqueezed = prevSqueezedRef.current;
    prevSqueezedRef.current = isSidebarSqueezed;

    if (isSidebarSqueezed && (wasSqueezed === false || wasSqueezed === null)) {
      if (!useUIStore.getState().sidebarCollapsed) {
        autoCollapsedBySqueezeRef.current = true;
        setSidebarCollapsed(true);
      }
      return;
    }

    if (!isSidebarSqueezed && wasSqueezed === true) {
      if (autoCollapsedBySqueezeRef.current) {
        autoCollapsedBySqueezeRef.current = false;
        setSidebarCollapsed(false);
      }
    }
  }, [isSidebarSqueezed, setSidebarCollapsed]);

  const handleToggleSidebar = () => {
    if (!isSidebarSqueezed) {
      autoCollapsedBySqueezeRef.current = false;
    }
    toggleSidebar();
  };

  /* 计算当前视口下允许的最大侧栏宽度：宽屏支持至 600px，中窄屏随视口平滑自适应 */
  const maxAllowedSidebarWidth = isSidebarSqueezed
    ? Math.min(SIDEBAR_MAX_WIDTH, Math.max(296, viewportWidth - 40))
    : Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, maxAdaptiveDockedWidth));

  const minAllowedSidebarWidth = isSidebarSqueezed
    ? Math.min(SIDEBAR_MIN_WIDTH, maxAllowedSidebarWidth)
    : SIDEBAR_MIN_WIDTH;

  const activePreferredWidth = dragSidebarWidth ?? sidebarWidth;
  const renderedSidebarWidth = Math.min(
    maxAllowedSidebarWidth,
    Math.max(minAllowedSidebarWidth, Math.round(activePreferredWidth)),
  );

  const isSidebarVisible = !sidebarCollapsed && !previewOnly;
  const isDockedSidebar = isSidebarVisible && !isSidebarSqueezed;

  const previewAvailableWidth = isDockedSidebar
    ? Math.max(320, viewportWidth - renderedSidebarWidth - CANVAS_HORIZONTAL_PADDING)
    : Math.max(320, viewportWidth - 32);
  const effectiveScale = Math.min(
    zoom / 100,
    previewAvailableWidth / A4_WIDTH_PX,
  );

  const handleFitWidth = () => {
    const targetPct = Math.floor((previewAvailableWidth / A4_WIDTH_PX) * 100);
    setZoom(Math.min(120, Math.max(50, targetPct)));
  };

  /* 侧栏右边缘拖拽伸缩（零延迟跟随光标 + 松手持久化） */
  const handleSidebarResizeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !isSidebarVisible) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startWidth = renderedSidebarWidth;
    let latestWidth = startWidth;

    setIsResizingSidebar(true);
    setDragSidebarWidth(startWidth);
    document.body.classList.add('sidebar-resizing');

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const next = Math.min(
        maxAllowedSidebarWidth,
        Math.max(minAllowedSidebarWidth, Math.round(startWidth + (moveEvent.clientX - startX))),
      );
      latestWidth = next;
      setDragSidebarWidth(next);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.body.classList.remove('sidebar-resizing');
      setIsResizingSidebar(false);
      setDragSidebarWidth(null);
      setSidebarWidth(latestWidth);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  const handleSidebarResizeReset = () => {
    setSidebarWidth(SIDEBAR_DEFAULT_WIDTH);
  };

  /* 首次载入默认展开第一个正文模块（个人优势） */
  useEffect(() => {
    if (initializedSelectionRef.current) return;
    const firstBody =
      resume.sections.find((s) => s.type !== 'header') ?? resume.sections[0];
    if (firstBody) {
      initializedSelectionRef.current = true;
      selectSection(firstBody.id);
    }
  }, [resume.sections, selectSection]);

  /* 同步系统/浅色/深色主题到 <html>，跟随系统时实时响应 OS 主题变化 */
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolved =
        studioTheme === 'system'
          ? mediaQuery.matches
            ? 'dark'
            : 'light'
          : studioTheme;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.classList.toggle('dark', resolved === 'dark');
    };

    applyTheme();

    if (studioTheme !== 'system') return;
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [studioTheme]);

  const handleSelectFromCanvas = (sectionId: string) => {
    selectSection(sectionId);
    requestAnimationFrame(() => {
      outlineItemRefs.current[sectionId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  const visibleCount = resume.sections.filter((s) => s.visible).length;

  const resizeHandle = (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="拖拽调整左侧操作栏宽度（双击恢复默认宽度）"
      aria-valuemin={minAllowedSidebarWidth}
      aria-valuemax={maxAllowedSidebarWidth}
      aria-valuenow={renderedSidebarWidth}
      title="拖拽调整宽度，双击恢复默认 600px"
      onPointerDown={handleSidebarResizeStart}
      onDoubleClick={handleSidebarResizeReset}
      className="group absolute top-0 right-0 bottom-0 z-30 w-2 -mr-1 cursor-col-resize select-none"
    >
      <div
        className={cn(
          'mx-auto h-full w-[2px] transition-colors duration-150',
          isResizingSidebar
            ? 'bg-[var(--geist-blue)]'
            : 'bg-transparent group-hover:bg-foreground/30',
        )}
      />
    </div>
  );

  return (
    <TooltipProvider delayDuration={280}>
      <div className="studio-app-shell flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
        <TopToolbar
          isSidebarVisible={isSidebarVisible}
          onToggleSidebar={handleToggleSidebar}
        />

        <div className="studio-workspace-body relative flex min-h-0 flex-1 overflow-hidden">
          {isSidebarSqueezed ? (
            <>
              {/* 窄屏浮层抽屉遮罩（平滑淡入淡出） */}
              <div
                aria-hidden={!isSidebarVisible}
                className={cn(
                  'studio-chrome fixed inset-x-0 top-[52px] bottom-0 z-20 bg-black/25 transition-opacity duration-250 ease-out dark:bg-black/60',
                  isSidebarVisible
                    ? 'pointer-events-auto opacity-100'
                    : 'pointer-events-none opacity-0',
                )}
                onClick={() => setSidebarCollapsed(true)}
              />

              {/* 窄屏浮层抽屉容器（平滑左滑进出 + 支持右边缘手动伸缩） */}
              <div
                aria-hidden={!isSidebarVisible}
                inert={!isSidebarVisible}
                className={cn(
                  'studio-chrome fixed top-[52px] bottom-0 left-0 z-30 will-change-transform',
                  !isResizingSidebar &&
                    'transition-[transform,opacity] duration-260 ease-[cubic-bezier(0.32,0.72,0,1)]',
                  isSidebarVisible
                    ? 'translate-x-0 opacity-100 shadow-geist-md'
                    : 'pointer-events-none -translate-x-full opacity-0 shadow-none',
                )}
                style={{ width: `${renderedSidebarWidth}px` }}
              >
                <LeftOperationSidebar
                  width={renderedSidebarWidth}
                  outlineItemRefs={outlineItemRefs}
                />
                {isSidebarVisible && resizeHandle}
              </div>
            </>
          ) : (
            /* 桌面端停靠抽屉：支持 340–600px 手动拖拽 + 视口自适应 + 收起/展开平滑动画 */
            <div
              aria-hidden={!isSidebarVisible}
              inert={!isSidebarVisible}
              className={cn(
                'studio-chrome relative z-10 h-full shrink-0 overflow-visible',
                !isResizingSidebar &&
                  'transition-[width] duration-260 ease-[cubic-bezier(0.32,0.72,0,1)]',
                !isSidebarVisible && 'pointer-events-none overflow-hidden',
              )}
              style={{
                width: isSidebarVisible ? `${renderedSidebarWidth}px` : '0px',
              }}
            >
              <div className="h-full w-full overflow-hidden">
                <div
                  className={cn(
                    'h-full will-change-transform',
                    !isResizingSidebar &&
                      'transition-[transform,opacity] duration-260 ease-[cubic-bezier(0.32,0.72,0,1)]',
                    isSidebarVisible
                      ? 'translate-x-0 opacity-100'
                      : '-translate-x-full opacity-40',
                  )}
                  style={{ width: `${renderedSidebarWidth}px` }}
                >
                  <LeftOperationSidebar
                    width={renderedSidebarWidth}
                    outlineItemRefs={outlineItemRefs}
                  />
                </div>
              </div>
              {isSidebarVisible && resizeHandle}
            </div>
          )}

          {/* 右侧 Vercel 风格纯净微点阵 A4 预览舞台 */}
          <div className="studio-canvas-column geist-canvas-bg relative flex min-w-0 flex-1 flex-col overflow-hidden">
            <GlassScrollArea
              className="h-full w-full"
              topInset={8}
              bottomInset={8}
              rightInset={4}
            >
              <main className="resume-canvas-stage flex min-h-full w-full justify-center overflow-x-clip px-6 pt-8 pb-24">
                <div className="flex w-full justify-center">
                  <ResumeCanvas
                    resume={resume}
                    effectiveScale={effectiveScale}
                    selectedSectionId={selectedSectionId}
                    onSelectSection={handleSelectFromCanvas}
                  />
                </div>
              </main>
            </GlassScrollArea>

            <BottomZoomBar
              visibleCount={visibleCount}
              effectiveScale={effectiveScale}
              onFitWidth={handleFitWidth}
            />
          </div>
        </div>

        <ResumeManagerModal />
        <TemplateDialog />
        <OnboardingTour />
        <GlassToast />
      </div>
    </TooltipProvider>
  );
}
