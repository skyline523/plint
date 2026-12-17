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
import { Download, LayoutTemplate, Moon, RotateCcw, Sun, Undo2, Redo2 } from 'lucide-react';
import {
  hasSectionOverride,
  resolveSectionStyle,
  textStyleToCss,
} from '@/core/styleResolver';
import {
  useActiveResume,
  useResumeHistory,
  useResumeStore,
} from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';

export function App() {
  const hydrate = useResumeStore((s) => s.hydrate);
  const updateSectionStyle = useResumeStore((s) => s.updateSectionStyle);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const resume = useActiveResume();

  const canUndo = useResumeHistory((s) => s.pastStates.length > 0);
  const canRedo = useResumeHistory((s) => s.futureStates.length > 0);
  const undo = useResumeHistory((s) => s.undo);
  const redo = useResumeHistory((s) => s.redo);

  const studioTheme = useUIStore((s) => s.studioTheme);
  const toggleStudioTheme = useUIStore((s) => s.toggleStudioTheme);
  const zoom = useUIStore((s) => s.zoom);
  const setZoom = useUIStore((s) => s.setZoom);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const headerSection = resume.sections.find((s) => s.type === 'header');
  const firstBodySection = resume.sections.find((s) => s.type === 'rich-list');
  const firstBodyResolved = firstBodySection
    ? resolveSectionStyle(
        resume.globalTheme,
        firstBodySection.type,
        firstBodySection.styleOverride,
      )
    : null;

  return (
    <div
      data-studio-theme={studioTheme}
      className="relative min-h-screen w-full transition-colors duration-300"
    >
      {/* 顶部悬浮 Glisse 工具栏（打印自动隐藏） */}
      <header className="studio-chrome sticky top-3 z-30 mx-auto max-w-[1440px] px-4">
        <Toolbar
          items={[
            <ToolbarTitle
              key="title"
              title={resume.name}
              subtitle="M1 内核引擎已接入 · 极简经典单栏"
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
      </header>

      {/* 主体：由真实 M1 Store 与三层样式引擎驱动的 A4 纸面预览 */}
      <main className="resume-canvas-stage relative mx-auto flex max-w-[1440px] items-start justify-center gap-6 px-6 pt-8 pb-24">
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
            {headerSection && headerSection.type === 'header' && (
              <div className="resume-section-box mb-3 text-center">
                <h1 className="m-0 text-[22px] font-bold leading-[1.3] text-[#111111]">
                  {headerSection.data.name}
                </h1>
                {headerSection.data.rows
                  .filter((r) => r.visible)
                  .map((row) => (
                    <p
                      key={row.id}
                      className="mt-1 mb-0 text-[11.5px] leading-[1.5] text-[#262626]"
                    >
                      {row.items
                        .filter((item) => item.visible)
                        .map((item) => item.text)
                        .join(` ${headerSection.data.separator} `)}
                    </p>
                  ))}
              </div>
            )}

            {firstBodySection &&
              firstBodySection.type === 'rich-list' &&
              firstBodyResolved && (
                <section
                  className="resume-section-box"
                  data-selected="true"
                  style={{
                    marginTop: `${firstBodyResolved.marginTop}px`,
                    marginBottom: `${firstBodyResolved.marginBottom}px`,
                  }}
                >
                  <div
                    className="resume-section-header"
                    style={{
                      paddingBottom: `${firstBodyResolved.divider.marginTop}px`,
                      marginBottom: `${firstBodyResolved.divider.marginBottom}px`,
                      borderBottom:
                        firstBodyResolved.divider.visible &&
                        firstBodyResolved.divider.style !== 'none'
                          ? `${firstBodyResolved.divider.thickness}px ${
                              firstBodyResolved.divider.style === 'dashed'
                                ? 'dashed'
                                : 'solid'
                            } ${firstBodyResolved.divider.color}`
                          : 'none',
                    }}
                  >
                    <h2
                      className="m-0"
                      style={textStyleToCss(
                        firstBodyResolved.title,
                        resume.globalTheme.fontFamily,
                      )}
                    >
                      {firstBodySection.title}
                    </h2>
                  </div>
                  <ul
                    className="m-0 space-y-1 pl-4"
                    style={textStyleToCss(
                      firstBodyResolved.body,
                      resume.globalTheme.fontFamily,
                    )}
                  >
                    {firstBodySection.data.items
                      .filter((item) => item.visible)
                      .map((item) => (
                        <li
                          key={item.id}
                          dangerouslySetInnerHTML={{ __html: item.html }}
                        />
                      ))}
                  </ul>
                </section>
              )}
          </article>
        </div>

        {/* 右侧 M1 Store 实时验证面板（M4 将升级为完整检查器） */}
        {firstBodySection && firstBodyResolved && (
          <aside className="studio-chrome sticky top-20 hidden w-[300px] shrink-0 xl:block">
            <Glass variant="regular" className="rounded-3xl p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide opacity-70">
                  M1 样式引擎实时联调
                </span>
                {hasSectionOverride(firstBodySection.styleOverride) && (
                  <Button
                    size="sm"
                    icon={<RotateCcw className="h-3.5 w-3.5" />}
                    onClick={() => resetSectionStyle(firstBodySection.id)}
                  >
                    重置
                  </Button>
                )}
              </div>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="text-xs opacity-75">模块标题对齐</div>
                  <SegmentedControl
                    size="sm"
                    value={firstBodyResolved.title.textAlign}
                    onValueChange={(v) =>
                      updateSectionStyle(firstBodySection.id, {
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

                <div className="flex items-center justify-between">
                  <span className="text-xs opacity-75">显示标题分割线</span>
                  <Switch
                    aria-label="显示标题分割线"
                    checked={firstBodyResolved.divider.visible}
                    onCheckedChange={(checked) =>
                      updateSectionStyle(firstBodySection.id, {
                        divider: { visible: checked },
                      })
                    }
                  />
                </div>
              </div>
            </Glass>
          </aside>
        )}
      </main>

      {/* 底部悬浮缩放胶囊 */}
      <div className="studio-chrome fixed bottom-5 left-1/2 z-30 -translate-x-1/2">
        <Glass
          variant="regular"
          className="flex items-center gap-3 rounded-full px-4 py-1.5"
        >
          <span className="tabular-nums text-xs font-medium opacity-80">
            模块数：{resume.sections.length}
          </span>
          <span className="h-3.5 w-px bg-current opacity-20" />
          <span className="tabular-nums w-10 text-center text-xs font-medium">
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
