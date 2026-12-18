import { useEffect, useRef, useState } from 'react';
import { ResumeCanvas } from '@/components/canvas/ResumeCanvas';
import { BottomZoomBar } from '@/components/chrome/BottomZoomBar';
import { LeftOperationSidebar } from '@/components/chrome/LeftOperationSidebar';
import { ResumeManagerModal } from '@/components/chrome/ResumeManagerModal';
import { TemplateDialog } from '@/components/chrome/TemplateDialog';
import { TopToolbar } from '@/components/chrome/TopToolbar';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import { GlassToast } from '@/components/controls/GlassToast';
import { A4_WIDTH_PX } from '@/core/pagination';
import { useGlobalShortcuts } from '@/core/useGlobalShortcuts';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';

const SIDEBAR_MAX_WIDTH = 480;
const SIDEBAR_MIN_WIDTH = 360;
const LAYOUT_HORIZONTAL_GAPS = 64; // 左边距 16 + 栏间距 24 + 右边距 24

function getViewportWidth(): number {
  if (typeof document === 'undefined') return 1440;
  return document.documentElement.clientWidth || window.innerWidth;
}

export function App() {
  const hydrate = useResumeStore((s) => s.hydrate);
  const resume = useActiveResume();

  const studioTheme = useUIStore((s) => s.studioTheme);
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);
  const selectedSectionId = useUIStore((s) => s.selectedSectionId);
  const selectSection = useUIStore((s) => s.selectSection);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useUIStore((s) => s.setSidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const previewOnly = useUIStore((s) => s.previewOnly);

  const [viewportWidth, setViewportWidth] = useState<number>(getViewportWidth);
  const outlineItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const initializedSelectionRef = useRef(false);
  const prevSqueezedRef = useRef<boolean | null>(null);
  const autoCollapsedBySqueezeRef = useRef(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useGlobalShortcuts();

  /* 监听视口宽度变化，驱动弹性侧栏宽度与 <=360px 挤压自动收起/恢复 */
  useEffect(() => {
    const handleResize = () => setViewportWidth(getViewportWidth());
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const desiredPaperWidth = Math.round(A4_WIDTH_PX * (zoom / 100));
  const availableForSidebar =
    viewportWidth - desiredPaperWidth - LAYOUT_HORIZONTAL_GAPS;
  const isSidebarSqueezed = availableForSidebar <= SIDEBAR_MIN_WIDTH;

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

  const dockedSidebarWidth = Math.min(
    SIDEBAR_MAX_WIDTH,
    Math.max(SIDEBAR_MIN_WIDTH, Math.floor(availableForSidebar)),
  );
  const isSidebarVisible = !sidebarCollapsed && !previewOnly;
  const isOverlaySidebar = isSidebarVisible && isSidebarSqueezed;
  const isDockedSidebar = isSidebarVisible && !isSidebarSqueezed;
  const renderedSidebarWidth = isOverlaySidebar
    ? Math.min(SIDEBAR_MIN_WIDTH, Math.max(280, viewportWidth - 32))
    : dockedSidebarWidth;

  const previewAvailableWidth = isDockedSidebar
    ? Math.max(320, viewportWidth - renderedSidebarWidth - LAYOUT_HORIZONTAL_GAPS)
    : Math.max(320, viewportWidth - 32);
  const effectiveScale = Math.min(
    zoom / 100,
    previewAvailableWidth / A4_WIDTH_PX,
  );

  const handleFitWidth = () => {
    const targetPct = Math.floor((previewAvailableWidth / A4_WIDTH_PX) * 100);
    setZoom(Math.min(120, Math.max(50, targetPct)));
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

  /* 同步 data-theme 到 <html>，确保 Glisse 浅/深 Liquid Glass 精确匹配 */
  useEffect(() => {
    document.documentElement.dataset.theme = studioTheme;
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

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <TopToolbar
        isSidebarVisible={isSidebarVisible}
        onToggleSidebar={handleToggleSidebar}
      />

      {/* 窄屏手动展开时的轻遮罩 */}
      {isOverlaySidebar && (
        <div
          className="studio-chrome fixed inset-0 z-20 bg-black/15 backdrop-blur-[1px]"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {isSidebarVisible && (
        <LeftOperationSidebar
          width={renderedSidebarWidth}
          outlineItemRefs={outlineItemRefs}
        />
      )}

      {/* 右侧宽敞纯白 A4 预览舞台 */}
      <GlassScrollArea
        className="h-screen w-full"
        topInset={68}
        bottomInset={18}
        rightInset={6}
      >
        <main className="resume-canvas-stage flex min-h-screen w-full justify-center overflow-x-clip px-4 pt-[76px] pb-24">
          <div
            className="flex w-full justify-center"
            style={{
              paddingLeft: isDockedSidebar
                ? `${renderedSidebarWidth + 24}px`
                : '0px',
            }}
          >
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
        isDockedSidebar={isDockedSidebar}
        renderedSidebarWidth={renderedSidebarWidth}
        onFitWidth={handleFitWidth}
      />

      <ResumeManagerModal />
      <TemplateDialog />
      <GlassToast />
    </div>
  );
}
