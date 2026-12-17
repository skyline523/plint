import { useEffect, useRef, useState } from 'react';
import {
  Button,
  Glass,
  Stepper,
  Switch,
  Toolbar,
  ToolbarTitle,
} from 'glisse';
import {
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  LayoutTemplate,
  Moon,
  PanelLeft,
  Redo2,
  RotateCcw,
  Sun,
  Undo2,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import {
  hasSectionOverride,
  MINIMAL_COLOR_SWATCHES,
  resolveSectionStyle,
  textStyleToCss,
} from '@/core/styleResolver';
import {
  useActiveResume,
  useResumeHistory,
  useResumeStore,
} from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import type { SectionType } from '@/types/resume';

const SIDEBAR_MAX_WIDTH = 480;
const SIDEBAR_MIN_WIDTH = 360;
const A4_BASE_WIDTH_PX = 794; // 210mm @ 96dpi
const LAYOUT_HORIZONTAL_GAPS = 64; // 左边距 16 + 栏间距 24 + 右边距 24

const SECTION_TYPE_LABEL: Record<SectionType, string> = {
  header: '头部',
  'rich-list': '列表',
  experience: '经历',
  project: '项目',
  education: '教育',
  'custom-text': '自由',
};

function getViewportWidth(): number {
  if (typeof document === 'undefined') return 1440;
  return document.documentElement.clientWidth || window.innerWidth;
}

export function App() {
  const hydrate = useResumeStore((s) => s.hydrate);
  const updateSectionStyle = useResumeStore((s) => s.updateSectionStyle);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const updateGlobalTheme = useResumeStore((s) => s.updateGlobalTheme);
  const setCompactnessPreset = useResumeStore((s) => s.setCompactnessPreset);
  const resume = useActiveResume();

  const canUndo = useResumeHistory((s) => s.pastStates.length > 0);
  const canRedo = useResumeHistory((s) => s.futureStates.length > 0);
  const undo = useResumeHistory((s) => s.undo);
  const redo = useResumeHistory((s) => s.redo);

  const studioTheme = useUIStore((s) => s.studioTheme);
  const toggleStudioTheme = useUIStore((s) => s.toggleStudioTheme);
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);
  const selectedSectionId = useUIStore((s) => s.selectedSectionId);
  const selectSection = useUIStore((s) => s.selectSection);
  const toggleSectionExpanded = useUIStore((s) => s.toggleSectionExpanded);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const setSidebarCollapsed = useUIStore((s) => s.setSidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const sidebarMode = useUIStore((s) => s.sidebarMode);
  const setSidebarMode = useUIStore((s) => s.setSidebarMode);

  const [viewportWidth, setViewportWidth] = useState<number>(getViewportWidth);
  const outlineItemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const initializedSelectionRef = useRef(false);
  const prevSqueezedRef = useRef<boolean | null>(null);
  const autoCollapsedBySqueezeRef = useRef(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  /* 监听视口宽度变化（不含滚动条），驱动弹性侧栏宽度与 360px 挤压强制收起 */
  useEffect(() => {
    const handleResize = () => setViewportWidth(getViewportWidth());
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  /* 计算当前缩放下侧栏可用空间：最大 480px，挤压至 <= 360px 时强制收起 */
  const desiredPaperWidth = Math.round(A4_BASE_WIDTH_PX * (zoom / 100));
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
  const isSidebarVisible = !sidebarCollapsed;
  const isOverlaySidebar = isSidebarVisible && isSidebarSqueezed;
  const isDockedSidebar = isSidebarVisible && !isSidebarSqueezed;
  const renderedSidebarWidth = isOverlaySidebar
    ? Math.min(SIDEBAR_MIN_WIDTH, Math.max(280, viewportWidth - 32))
    : dockedSidebarWidth;

  /* 防止在任何视口宽度或缩放下出现横向滚动条：纸面超出可视宽度时自动钳制展示比例 */
  const previewAvailableWidth = isDockedSidebar
    ? Math.max(320, viewportWidth - renderedSidebarWidth - LAYOUT_HORIZONTAL_GAPS)
    : Math.max(320, viewportWidth - 32);
  const effectiveScale = Math.min(
    zoom / 100,
    previewAvailableWidth / A4_BASE_WIDTH_PX,
  );
  const scaledPaperWidth = Math.round(A4_BASE_WIDTH_PX * effectiveScale);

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
      {/* 顶部悬浮 Glisse 工具栏（打印自动隐藏） */}
      <header className="studio-chrome studio-topbar-scrim fixed inset-x-0 top-0 z-30 px-4 pt-3 pb-4">
        <div className="mx-auto max-w-[1680px]">
          <Toolbar
            items={[
              [
                {
                  label: isSidebarVisible ? '收起左侧操作栏' : '展开左侧操作栏',
                  icon: <PanelLeft className="h-4 w-4" />,
                  pressed: isSidebarVisible,
                  onSelect: handleToggleSidebar,
                },
              ],
              <ToolbarTitle
                key="title"
                title={resume.name}
                subtitle="极简经典单栏 · Liquid Glass Studio"
              />,
              'spacer',
              [
                {
                  label: '撤销',
                  icon: <Undo2 className="h-4 w-4" />,
                  disabled: !canUndo,
                  onSelect: () => undo(),
                },
                {
                  label: '重做',
                  icon: <Redo2 className="h-4 w-4" />,
                  disabled: !canRedo,
                  onSelect: () => redo(),
                },
              ],
              [
                {
                  label: '模板库',
                  icon: <LayoutTemplate className="h-4 w-4" />,
                  onSelect: () => {},
                },
                {
                  label: studioTheme === 'light' ? '深色工作台' : '浅色工作台',
                  icon:
                    studioTheme === 'light' ? (
                      <Moon className="h-4 w-4" />
                    ) : (
                      <Sun className="h-4 w-4" />
                    ),
                  onSelect: toggleStudioTheme,
                },
              ],
              <Button
                key="export"
                variant="filled"
                size="md"
                icon={<Download className="h-4 w-4" />}
                onClick={() => window.print()}
              >
                导出 PDF
              </Button>,
            ]}
          />
        </div>
      </header>

      {/* 窄屏手动展开时的轻遮罩，点击空白即可收起 */}
      {isOverlaySidebar && (
        <div
          className="studio-chrome fixed inset-0 z-20 bg-black/15 backdrop-blur-[1px]"
          onClick={() => setSidebarCollapsed(true)}
        />
      )}

      {/* 左侧悬浮玻璃操作栏（最大 480px，弹性收缩，挤压到 <=360px 强制收起） */}
      {isSidebarVisible && (
        <aside
          className="studio-chrome fixed top-[68px] bottom-5 left-4 z-25 flex flex-col"
          style={{ width: `${renderedSidebarWidth}px` }}
        >
          <Glass
            variant="regular"
            className="studio-glass-panel flex h-full flex-col overflow-hidden rounded-[24px] p-4"
          >
            {/* 顶部一级 Tab 菜单：模块大纲 vs 全局页面 */}
            <div className="mb-3.5 space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[13px] font-semibold tracking-wide">
                  简历操作面板
                </span>
                <span className="studio-muted tabular-nums text-[11px]">
                  {visibleCount}/{resume.sections.length} 模块显示
                </span>
              </div>
              <FluidSegmentedControl
                size="sm"
                value={sidebarMode}
                onValueChange={(v) =>
                  setSidebarMode(v as 'modules' | 'global')
                }
                items={[
                  { value: 'modules', label: '模块大纲' },
                  { value: 'global', label: '全局页面' },
                ]}
              />
            </div>

            {sidebarMode === 'modules' ? (
              <GlassScrollArea
                className="flex-1"
                contentClassName="space-y-2 px-0.5 pr-2.5 pb-2"
                topInset={2}
                bottomInset={4}
                rightInset={0}
              >
                {resume.sections.map((section) => {
                  const isExpanded = selectedSectionId === section.id;
                  const customized = hasSectionOverride(section.styleOverride);
                  const resolved = resolveSectionStyle(
                    resume.globalTheme,
                    section.type,
                    section.styleOverride,
                  );

                  return (
                    <div
                      key={section.id}
                      ref={(el) => {
                        outlineItemRefs.current[section.id] = el;
                      }}
                      className="overflow-hidden rounded-2xl border transition-[border-color,background-color] duration-200"
                      style={{
                        backgroundColor: isExpanded
                          ? 'var(--studio-surface-subtle)'
                          : 'transparent',
                        borderColor: isExpanded
                          ? 'var(--studio-focus-ring)'
                          : 'var(--studio-border-subtle)',
                      }}
                    >
                      {/* 大纲标题栏：点击展开/收起 */}
                      <div
                        role="button"
                        tabIndex={0}
                        aria-expanded={isExpanded}
                        onClick={() => toggleSectionExpanded(section.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleSectionExpanded(section.id);
                          }
                        }}
                        className="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 select-none transition-colors"
                        style={{
                          backgroundColor: isExpanded
                            ? 'var(--studio-surface-active)'
                            : 'transparent',
                          opacity: section.visible ? 1 : 0.52,
                        }}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <ChevronRight
                            className={`studio-muted h-4 w-4 shrink-0 transition-transform duration-250 ease-out ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-[13px] font-semibold">
                                {section.title}
                              </span>
                              {customized && (
                                <span
                                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#007aff]"
                                  title="已自定义模块样式"
                                />
                              )}
                            </div>
                            <span className="studio-muted text-[11px]">
                              {SECTION_TYPE_LABEL[section.type]}模块
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-label={section.visible ? '隐藏模块' : '显示模块'}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSectionVisibility(section.id);
                          }}
                          className="studio-muted flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
                        >
                          {section.visible ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {/* 手风琴平滑高度过渡容器（0fr <-> 1fr） */}
                      <div
                        className="grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
                        style={{
                          gridTemplateRows: isExpanded ? '1fr' : '0fr',
                          opacity: isExpanded ? 1 : 0,
                        }}
                        aria-hidden={!isExpanded}
                      >
                        <div className="min-h-0 overflow-hidden">
                          <div
                            className="space-y-4 border-t px-3.5 pt-3.5 pb-4"
                            style={{
                              borderColor: 'var(--studio-border-subtle)',
                              pointerEvents: isExpanded ? 'auto' : 'none',
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <span className="studio-muted text-[11px] font-medium">
                                当前模块独立样式
                              </span>
                              {customized && (
                                <Button
                                  size="sm"
                                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                                  onClick={() => resetSectionStyle(section.id)}
                                >
                                  恢复默认
                                </Button>
                              )}
                            </div>

                            {/* 标题对齐 */}
                            <div className="space-y-1.5">
                              <div className="studio-muted text-[11.5px] font-medium">
                                标题对齐方式
                              </div>
                              <FluidSegmentedControl
                                size="sm"
                                value={resolved.title.textAlign}
                                onValueChange={(v) =>
                                  updateSectionStyle(section.id, {
                                    title: {
                                      textAlign: v as
                                        | 'left'
                                        | 'center'
                                        | 'right',
                                    },
                                  })
                                }
                                items={[
                                  { value: 'left', label: '左对齐' },
                                  { value: 'center', label: '居中' },
                                  { value: 'right', label: '右对齐' },
                                ]}
                              />
                            </div>

                            {/* 标题字号 */}
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="text-[12.5px] font-medium">
                                  标题字号
                                </div>
                                <div className="studio-muted tabular-nums text-[11px]">
                                  {resolved.title.fontSize} px
                                </div>
                              </div>
                              <Stepper
                                size="sm"
                                min={12}
                                max={28}
                                step={0.5}
                                value={resolved.title.fontSize}
                                onValueChange={(val) =>
                                  updateSectionStyle(section.id, {
                                    title: { fontSize: val },
                                  })
                                }
                              />
                            </div>

                            {/* 标题与分割线色板 */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="studio-muted text-[11.5px] font-medium">
                                  标题与分割线颜色
                                </span>
                                <span className="studio-muted tabular-nums text-[11px]">
                                  {resolved.title.color.toUpperCase()}
                                </span>
                              </div>
                              <div className="grid grid-cols-8 gap-2">
                                {MINIMAL_COLOR_SWATCHES.map((swatch) => {
                                  const isColorActive =
                                    resolved.title.color.toLowerCase() ===
                                    swatch.hex.toLowerCase();
                                  return (
                                    <button
                                      key={swatch.hex}
                                      type="button"
                                      title={swatch.name}
                                      aria-label={swatch.name}
                                      onClick={() =>
                                        updateSectionStyle(section.id, {
                                          title: { color: swatch.hex },
                                          divider: { color: swatch.hex },
                                        })
                                      }
                                      className="mx-auto h-6 w-6 cursor-pointer rounded-full transition-transform hover:scale-110"
                                      style={{
                                        backgroundColor: swatch.hex,
                                        boxShadow: isColorActive
                                          ? '0 0 0 2px var(--studio-bg-base), 0 0 0 3.5px #007aff'
                                          : 'inset 0 0 0 1px rgba(255,255,255,0.28)',
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            </div>

                            {/* 分割线开关 */}
                            {section.type !== 'header' && (
                              <div className="flex items-center justify-between pt-0.5">
                                <span className="text-[12.5px] font-medium">
                                  显示标题分割线
                                </span>
                                <Switch
                                  aria-label="显示标题分割线"
                                  checked={resolved.divider.visible}
                                  onCheckedChange={(checked) =>
                                    updateSectionStyle(section.id, {
                                      divider: { visible: checked },
                                    })
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </GlassScrollArea>
            ) : (
              /* 全局页面设置模式 */
              <GlassScrollArea
                className="flex-1"
                contentClassName="space-y-5 px-1 pr-2.5 pt-1"
                topInset={2}
                bottomInset={4}
                rightInset={0}
              >
                <div className="space-y-2">
                  <div className="studio-muted text-[11.5px] font-medium">
                    排版紧凑度预设
                  </div>
                  <FluidSegmentedControl
                    size="sm"
                    value={resume.globalTheme.compactness}
                    onValueChange={(v) =>
                      setCompactnessPreset(
                        v as 'relaxed' | 'standard' | 'compact',
                      )
                    }
                    items={[
                      { value: 'relaxed', label: '宽松' },
                      { value: 'standard', label: '标准' },
                      { value: 'compact', label: '紧凑' },
                    ]}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12.5px] font-medium">上下页边距</div>
                    <div className="studio-muted tabular-nums text-[11px]">
                      {resume.globalTheme.pageMarginTop} mm
                    </div>
                  </div>
                  <Stepper
                    size="sm"
                    min={8}
                    max={26}
                    step={1}
                    value={resume.globalTheme.pageMarginTop}
                    onValueChange={(val) =>
                      updateGlobalTheme({
                        pageMarginTop: val,
                        pageMarginBottom: val,
                      })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[12.5px] font-medium">左右页边距</div>
                    <div className="studio-muted tabular-nums text-[11px]">
                      {resume.globalTheme.pageMarginX} mm
                    </div>
                  </div>
                  <Stepper
                    size="sm"
                    min={8}
                    max={26}
                    step={1}
                    value={resume.globalTheme.pageMarginX}
                    onValueChange={(val) =>
                      updateGlobalTheme({ pageMarginX: val })
                    }
                  />
                </div>
              </GlassScrollArea>
            )}
          </Glass>
        </aside>
      )}

      {/* 右侧宽敞纯白 A4 预览舞台（接入 Liquid Glass 自动隐藏悬浮滚动条，彻底替代浏览器原生滚动条） */}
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
          <div
            className="relative"
            style={{ width: `${scaledPaperWidth}px` }}
          >
            <div
              className="resume-canvas-scale origin-top-left transition-transform duration-150"
              style={{
                width: `${A4_BASE_WIDTH_PX}px`,
                transform: `scale(${effectiveScale})`,
              }}
            >
              <article
                className="resume-paper"
                style={{
                  fontFamily: resume.globalTheme.fontFamily,
                  padding: `${resume.globalTheme.pageMarginTop}mm ${resume.globalTheme.pageMarginX}mm ${resume.globalTheme.pageMarginBottom}mm`,
                }}
              >
                {resume.sections
                  .filter((s) => s.visible)
                  .map((section) => {
                    const resolved = resolveSectionStyle(
                      resume.globalTheme,
                      section.type,
                      section.styleOverride,
                    );
                    const isSelected = selectedSectionId === section.id;

                    if (section.type === 'header') {
                      return (
                        <section
                          key={section.id}
                          className="resume-section-box cursor-pointer"
                          data-selected={isSelected}
                          style={{
                            marginTop: `${resolved.marginTop}px`,
                            marginBottom: `${resolved.marginBottom}px`,
                            textAlign: resolved.title.textAlign,
                          }}
                          onClick={() => handleSelectFromCanvas(section.id)}
                        >
                          <h1
                            className="m-0"
                            style={textStyleToCss(
                              resolved.title,
                              resume.globalTheme.fontFamily,
                            )}
                          >
                            {section.data.name}
                          </h1>
                          {section.data.rows
                            .filter((r) => r.visible)
                            .map((row) => (
                              <p
                                key={row.id}
                                className="mt-1 mb-0"
                                style={textStyleToCss(
                                  resolved.itemSubtitle,
                                  resume.globalTheme.fontFamily,
                                )}
                              >
                                {row.items
                                  .filter((item) => item.visible)
                                  .map((item) => item.text)
                                  .join(` ${section.data.separator} `)}
                              </p>
                            ))}
                        </section>
                      );
                    }

                    return (
                      <section
                        key={section.id}
                        className="resume-section-box cursor-pointer"
                        data-selected={isSelected}
                        style={{
                          marginTop: `${resolved.marginTop}px`,
                          marginBottom: `${resolved.marginBottom}px`,
                        }}
                        onClick={() => handleSelectFromCanvas(section.id)}
                      >
                        {section.showTitle && (
                          <div
                            className="resume-section-header"
                            style={{
                              paddingBottom: `${resolved.divider.marginTop}px`,
                              marginBottom: `${resolved.divider.marginBottom}px`,
                              borderBottom:
                                resolved.divider.visible &&
                                resolved.divider.style !== 'none' &&
                                resolved.divider.style !== 'left-bar'
                                  ? `${resolved.divider.thickness}px ${
                                      resolved.divider.style === 'dashed'
                                        ? 'dashed'
                                        : 'solid'
                                    } ${resolved.divider.color}`
                                  : 'none',
                              borderLeft:
                                resolved.divider.visible &&
                                resolved.divider.style === 'left-bar'
                                  ? `${Math.max(3, resolved.divider.thickness * 2)}px solid ${resolved.divider.color}`
                                  : 'none',
                              paddingLeft:
                                resolved.divider.visible &&
                                resolved.divider.style === 'left-bar'
                                  ? '8px'
                                  : undefined,
                            }}
                          >
                            <h2
                              className="m-0"
                              style={textStyleToCss(
                                resolved.title,
                                resume.globalTheme.fontFamily,
                              )}
                            >
                              {section.title}
                            </h2>
                          </div>
                        )}

                        {section.type === 'rich-list' && (
                          <ul
                            className="m-0 space-y-1 pl-4"
                            style={textStyleToCss(
                              resolved.body,
                              resume.globalTheme.fontFamily,
                            )}
                          >
                            {section.data.items
                              .filter((item) => item.visible)
                              .map((item) => (
                                <li
                                  key={item.id}
                                  dangerouslySetInnerHTML={{ __html: item.html }}
                                />
                              ))}
                          </ul>
                        )}

                        {section.type === 'experience' && (
                          <div
                            className="flex flex-col"
                            style={{ gap: `${resolved.itemGap}px` }}
                          >
                            {section.data.items
                              .filter((item) => item.visible)
                              .map((item) => (
                                <div key={item.id}>
                                  <div className="flex items-baseline justify-between gap-4">
                                    <div
                                      style={textStyleToCss(
                                        resolved.itemTitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.organization}
                                    </div>
                                    <div
                                      className="shrink-0 tabular-nums"
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.dateRange}
                                    </div>
                                  </div>
                                  {item.role && (
                                    <div
                                      className="mt-0.5 mb-1"
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.role}
                                    </div>
                                  )}
                                  <ul
                                    className="m-0 space-y-1 pl-4"
                                    style={textStyleToCss(
                                      resolved.body,
                                      resume.globalTheme.fontFamily,
                                    )}
                                  >
                                    {item.bullets
                                      .filter((b) => b.visible)
                                      .map((b) => (
                                        <li
                                          key={b.id}
                                          dangerouslySetInnerHTML={{
                                            __html: b.html,
                                          }}
                                        />
                                      ))}
                                  </ul>
                                </div>
                              ))}
                          </div>
                        )}

                        {section.type === 'project' && (
                          <div
                            className="flex flex-col"
                            style={{ gap: `${resolved.itemGap}px` }}
                          >
                            {section.data.items
                              .filter((item) => item.visible)
                              .map((item) => (
                                <div key={item.id}>
                                  <div className="flex items-baseline justify-between gap-4">
                                    <div
                                      style={textStyleToCss(
                                        resolved.itemTitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.name}
                                    </div>
                                    <div
                                      className="shrink-0 tabular-nums"
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.dateRange}
                                    </div>
                                  </div>
                                  {item.role && (
                                    <div
                                      className="mt-0.5 mb-1"
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.role}
                                    </div>
                                  )}
                                  {item.metaFields
                                    .filter((m) => m.visible)
                                    .map((meta) => (
                                      <p
                                        key={meta.id}
                                        className="mt-0 mb-1"
                                        style={textStyleToCss(
                                          resolved.body,
                                          resume.globalTheme.fontFamily,
                                        )}
                                      >
                                        <strong>{meta.label}：</strong>
                                        <span
                                          dangerouslySetInnerHTML={{
                                            __html: meta.valueHtml,
                                          }}
                                        />
                                      </p>
                                    ))}
                                  <ul
                                    className="m-0 space-y-1 pl-4"
                                    style={textStyleToCss(
                                      resolved.body,
                                      resume.globalTheme.fontFamily,
                                    )}
                                  >
                                    {item.bullets
                                      .filter((b) => b.visible)
                                      .map((b) => (
                                        <li
                                          key={b.id}
                                          dangerouslySetInnerHTML={{
                                            __html: b.html,
                                          }}
                                        />
                                      ))}
                                  </ul>
                                </div>
                              ))}
                          </div>
                        )}

                        {section.type === 'education' && (
                          <div
                            className="flex flex-col"
                            style={{ gap: `${resolved.itemGap}px` }}
                          >
                            {section.data.items
                              .filter((item) => item.visible)
                              .map((item) => (
                                <div key={item.id}>
                                  <div className="flex items-baseline justify-between gap-4">
                                    <div
                                      style={textStyleToCss(
                                        resolved.itemTitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.school}
                                    </div>
                                    <div
                                      className="shrink-0 tabular-nums"
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.dateRange}
                                    </div>
                                  </div>
                                  <div className="mt-0.5 flex items-baseline justify-between gap-4">
                                    <div
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.major}
                                    </div>
                                    <div
                                      style={textStyleToCss(
                                        resolved.itemSubtitle,
                                        resume.globalTheme.fontFamily,
                                      )}
                                    >
                                      {item.location}
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}

                        {section.type === 'custom-text' && (
                          <div
                            style={textStyleToCss(
                              resolved.body,
                              resume.globalTheme.fontFamily,
                            )}
                            dangerouslySetInnerHTML={{
                              __html: section.data.html,
                            }}
                          />
                        )}
                      </section>
                    );
                  })}
              </article>
            </div>
          </div>
        </div>
      </main>
      </GlassScrollArea>

      {/* 底部居中悬浮光学液态玻璃缩放胶囊（随左侧栏弹性宽度与右侧预览区实时居中对齐） */}
      <div
        className="studio-chrome fixed bottom-5 z-30 -translate-x-1/2 transition-[left] duration-150"
        style={{
          left: isDockedSidebar
            ? `calc(50% + ${(renderedSidebarWidth + 24) / 2}px)`
            : '50%',
        }}
      >
        <Glass className="studio-glass-pill flex items-center gap-3 rounded-full px-4 py-1.5">
          <span className="studio-muted tabular-nums text-[12px] font-medium">
            {visibleCount} 个模块
          </span>
          <span
            className="h-3.5 w-px"
            style={{ backgroundColor: 'var(--lg-separator)' }}
          />
          <span className="tabular-nums w-10 text-center text-[12px] font-semibold">
            {Math.round(effectiveScale * 100)}%
          </span>
          <Stepper
            size="sm"
            min={50}
            max={150}
            step={10}
            value={zoom}
            onValueChange={setZoom}
          />
        </Glass>
      </div>
    </div>
  );
}
