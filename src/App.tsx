import { useEffect } from 'react';
import {
  Button,
  Glass,
  SegmentedControl,
  Stepper,
  Switch,
  Toolbar,
  ToolbarTitle,
} from 'glisse';
import {
  Download,
  Eye,
  EyeOff,
  LayoutTemplate,
  Moon,
  PanelLeft,
  PanelRight,
  Redo2,
  RotateCcw,
  Sun,
  Undo2,
} from 'lucide-react';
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
import type { ResumeSection, SectionType } from '@/types/resume';

const SECTION_TYPE_LABEL: Record<SectionType, string> = {
  header: '头部',
  'rich-list': '列表',
  experience: '经历',
  project: '项目',
  education: '教育',
  'custom-text': '自由',
};

export function App() {
  const hydrate = useResumeStore((s) => s.hydrate);
  const updateSectionStyle = useResumeStore((s) => s.updateSectionStyle);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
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
  const leftCollapsed = useUIStore((s) => s.leftCollapsed);
  const rightCollapsed = useUIStore((s) => s.rightCollapsed);
  const toggleLeftSidebar = useUIStore((s) => s.toggleLeftSidebar);
  const toggleRightSidebar = useUIStore((s) => s.toggleRightSidebar);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  /* 关键：同步 data-theme 到 <html>，让 Glisse 的浅色/深色 Liquid Glass Token 精确生效 */
  useEffect(() => {
    document.documentElement.dataset.theme = studioTheme;
  }, [studioTheme]);

  /* 默认选中第一个正文模块，方便直观体验右侧样式面板 */
  const activeSection: ResumeSection | undefined =
    resume.sections.find((s) => s.id === selectedSectionId) ??
    resume.sections.find((s) => s.type !== 'header') ??
    resume.sections[0];

  const activeResolved = activeSection
    ? resolveSectionStyle(
        resume.globalTheme,
        activeSection.type,
        activeSection.styleOverride,
      )
    : null;

  const visibleCount = resume.sections.filter((s) => s.visible).length;

  return (
    <div className="relative min-h-screen w-full">
      {/* 顶部悬浮 Glisse 工具栏（打印自动隐藏） */}
      <header className="studio-chrome studio-topbar-scrim fixed inset-x-0 top-0 z-30 px-4 pt-3 pb-4">
        <div className="mx-auto max-w-[1680px]">
          <Toolbar
            items={[
              [
                {
                  label: leftCollapsed ? '展开左侧大纲' : '收起左侧大纲',
                  icon: <PanelLeft className="h-4 w-4" />,
                  pressed: !leftCollapsed,
                  onSelect: toggleLeftSidebar,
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
                {
                  label: rightCollapsed ? '展开样式面板' : '收起样式面板',
                  icon: <PanelRight className="h-4 w-4" />,
                  pressed: !rightCollapsed,
                  onSelect: toggleRightSidebar,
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

      {/* 左侧悬浮玻璃大纲面板（打印自动隐藏） */}
      {!leftCollapsed && (
        <aside className="studio-chrome fixed top-[68px] bottom-5 left-4 z-20 hidden w-[264px] lg:flex lg:flex-col">
          <Glass
            variant="regular"
            className="studio-glass-panel flex h-full flex-col overflow-hidden rounded-[24px] p-3.5"
          >
            <div className="mb-2.5 flex items-center justify-between px-1.5">
              <span className="text-[12px] font-semibold tracking-wide">
                简历模块大纲
              </span>
              <span className="studio-muted tabular-nums text-[11px]">
                {visibleCount}/{resume.sections.length} 显示
              </span>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden pr-0.5">
              {resume.sections.map((section) => {
                const isSelected = activeSection?.id === section.id;
                const customized = hasSectionOverride(section.styleOverride);
                return (
                  <div
                    key={section.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectSection(section.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectSection(section.id);
                      }
                    }}
                    className="group flex cursor-pointer items-center justify-between rounded-2xl px-3 py-2 transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--studio-surface-active)'
                        : 'transparent',
                      opacity: section.visible ? 1 : 0.48,
                    }}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-medium">
                          {section.title}
                        </span>
                        {customized && (
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#007aff]"
                            title="已自定义独立样式"
                          />
                        )}
                      </div>
                      <span className="studio-muted text-[11px]">
                        {SECTION_TYPE_LABEL[section.type]}模块
                      </span>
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
                );
              })}
            </div>

            <div
              className="studio-muted mt-3 border-t pt-2.5 text-[11px] leading-relaxed"
              style={{ borderColor: 'var(--studio-border-subtle)' }}
            >
              点击左侧或画布中的任意模块，即可在右侧实时调整独立样式。
            </div>
          </Glass>
        </aside>
      )}

      {/* 中间纯白 A4 纸面舞台：左右自动避让悬浮玻璃面板，滚动时从顶/底玻璃下方自然穿过 */}
      <main
        className="resume-canvas-stage flex min-h-screen justify-center px-6 pt-[76px] pb-24 transition-[padding] duration-200"
        style={{
          paddingLeft: leftCollapsed ? '24px' : undefined,
          paddingRight: rightCollapsed ? '24px' : undefined,
        }}
      >
        <div
          className={`flex w-full justify-center transition-[padding] duration-200 ${
            !leftCollapsed ? 'lg:pl-[276px]' : ''
          } ${!rightCollapsed ? 'xl:pr-[308px]' : ''}`}
        >
          <div
            className="resume-canvas-scale origin-top transition-transform duration-150"
            style={{ transform: `scale(${zoom / 100})` }}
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
                  const isSelected = activeSection?.id === section.id;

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
                        onClick={() => selectSection(section.id)}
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
                      onClick={() => selectSection(section.id)}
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
                                        dangerouslySetInnerHTML={{ __html: b.html }}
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
                                        dangerouslySetInnerHTML={{ __html: b.html }}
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
                          dangerouslySetInnerHTML={{ __html: section.data.html }}
                        />
                      )}
                    </section>
                  );
                })}
            </article>
          </div>
        </div>
      </main>

      {/* 右侧悬浮玻璃样式面板（打印自动隐藏） */}
      {!rightCollapsed && activeSection && activeResolved && (
        <aside className="studio-chrome fixed top-[68px] right-4 bottom-5 z-20 hidden w-[296px] xl:flex xl:flex-col">
          <Glass
            variant="regular"
            className="studio-glass-panel flex h-full flex-col overflow-hidden rounded-[24px] p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold">
                  {activeSection.title}
                </div>
                <div className="studio-muted text-[11px]">
                  模块独立样式 · 实时预览
                </div>
              </div>
              {hasSectionOverride(activeSection.styleOverride) && (
                <Button
                  size="sm"
                  icon={<RotateCcw className="h-3.5 w-3.5" />}
                  onClick={() => resetSectionStyle(activeSection.id)}
                >
                  重置
                </Button>
              )}
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-0.5">
              {/* 标题对齐 */}
              <div className="space-y-2">
                <div className="studio-muted text-[11.5px] font-medium">
                  标题对齐方式
                </div>
                <SegmentedControl
                  size="sm"
                  value={activeResolved.title.textAlign}
                  onValueChange={(v) =>
                    updateSectionStyle(activeSection.id, {
                      title: { textAlign: v as 'left' | 'center' | 'right' },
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
                  <div className="text-[12.5px] font-medium">标题字号</div>
                  <div className="studio-muted tabular-nums text-[11px]">
                    {activeResolved.title.fontSize} px
                  </div>
                </div>
                <Stepper
                  size="sm"
                  min={12}
                  max={28}
                  step={0.5}
                  value={activeResolved.title.fontSize}
                  onValueChange={(val) =>
                    updateSectionStyle(activeSection.id, {
                      title: { fontSize: val },
                    })
                  }
                />
              </div>

              {/* 标题颜色 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="studio-muted text-[11.5px] font-medium">
                    标题与分割线色板
                  </span>
                  <span className="studio-muted tabular-nums text-[11px]">
                    {activeResolved.title.color.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {MINIMAL_COLOR_SWATCHES.map((swatch) => {
                    const selected =
                      activeResolved.title.color.toLowerCase() ===
                      swatch.hex.toLowerCase();
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        title={swatch.name}
                        aria-label={swatch.name}
                        onClick={() =>
                          updateSectionStyle(activeSection.id, {
                            title: { color: swatch.hex },
                            divider: { color: swatch.hex },
                          })
                        }
                        className="h-6 w-6 cursor-pointer rounded-full transition-transform hover:scale-110"
                        style={{
                          backgroundColor: swatch.hex,
                          boxShadow: selected
                            ? '0 0 0 2px var(--studio-bg-base), 0 0 0 3.5px #007aff'
                            : 'inset 0 0 0 1px rgba(255,255,255,0.28)',
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 分割线开关 */}
              {activeSection.type !== 'header' && (
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-medium">显示标题分割线</span>
                  <Switch
                    aria-label="显示标题分割线"
                    checked={activeResolved.divider.visible}
                    onCheckedChange={(checked) =>
                      updateSectionStyle(activeSection.id, {
                        divider: { visible: checked },
                      })
                    }
                  />
                </div>
              )}
            </div>
          </Glass>
        </aside>
      )}

      {/* 底部居中悬浮光学液态玻璃缩放胶囊 */}
      <div className="studio-chrome fixed bottom-5 left-1/2 z-30 -translate-x-1/2">
        <Glass className="studio-glass-pill flex items-center gap-3 rounded-full px-4 py-1.5">
          <span className="studio-muted tabular-nums text-[12px] font-medium">
            {visibleCount} 个模块
          </span>
          <span
            className="h-3.5 w-px"
            style={{ backgroundColor: 'var(--lg-separator)' }}
          />
          <span className="tabular-nums w-10 text-center text-[12px] font-semibold">
            {zoom}%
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
