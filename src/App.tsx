import { useState } from 'react';
import {
  Button,
  Glass,
  SegmentedControl,
  Stepper,
  Switch,
  Toolbar,
  ToolbarTitle,
} from 'glisse';
import { Download, LayoutTemplate, Moon, Sun } from 'lucide-react';

export function App() {
  const [studioTheme, setStudioTheme] = useState<'light' | 'dark'>('light');
  const [zoom, setZoom] = useState(90);
  const [titleAlign, setTitleAlign] = useState<'left' | 'center' | 'right'>('left');
  const [showDivider, setShowDivider] = useState(true);

  const handlePrint = () => {
    window.print();
  };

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
              title="Minimalist Resume Editor"
              subtitle="M0 脚手架已就绪 · Glisse Liquid Glass"
            />,
            'spacer',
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
                onSelect: () =>
                  setStudioTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
              },
            ],
            <Button
              key="export"
              variant="filled"
              size="md"
              icon={<Download className="h-4 w-4" />}
              onClick={handlePrint}
            >
              导出 PDF
            </Button>,
          ]}
        />
      </header>

      {/* 主体：纯净 A4 纸面预览 + 右侧迷你 Glisse 样式校验卡片 */}
      <main className="resume-canvas-stage relative mx-auto flex max-w-[1440px] items-start justify-center gap-6 px-6 pt-8 pb-24">
        <div
          className="resume-canvas-scale origin-top transition-transform duration-150"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          <article
            className="resume-paper"
            style={{ padding: '14mm 16mm' }}
          >
            <div className="resume-section-box mb-4 text-center">
              <h1 className="m-0 text-[22px] font-bold leading-[1.3] text-[#111111]">
                李桐
              </h1>
              <p className="mt-1.5 mb-0.5 text-[11.5px] text-[#262626]">
                13116336214 | 1414395519@qq.com
              </p>
              <p className="m-0 text-[11.5px] text-[#262626]">
                2001-03 | 男 | 深圳 | 5年经验
              </p>
            </div>

            <section className="resume-section-box mt-4" data-selected="true">
              <div
                className="resume-section-header pb-1 mb-2"
                style={{
                  textAlign: titleAlign,
                  borderBottom: showDivider ? '1.5px solid #1a1a1a' : 'none',
                }}
              >
                <h2 className="m-0 text-[14.5px] font-bold text-[#111111]">
                  个人优势
                </h2>
              </div>
              <ul className="m-0 pl-4 text-[11.5px] leading-[1.55] text-[#1f1f1f]">
                <li>
                  <strong>项目脚手架初始化完成：</strong>已集成 React 19 + TypeScript +
                  Vite + Glisse Liquid Glass + Tailwind CSS + Tiptap + Zustand/Zundo +
                  IndexedDB，并完成 A4 纸面与打印样式隔离验证。
                </li>
              </ul>
            </section>
          </article>
        </div>

        {/* 右侧 Glisse 控件联调预览卡片（M4 将升级为完整右侧检查器） */}
        <aside className="studio-chrome sticky top-20 hidden w-[300px] shrink-0 xl:block">
          <Glass variant="regular" className="rounded-3xl p-4">
            <div className="mb-3 text-xs font-semibold tracking-wide opacity-70">
              GLISSE 控件自检 · 模块样式
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs opacity-75">模块标题对齐</div>
                <SegmentedControl
                  size="sm"
                  value={titleAlign}
                  onValueChange={(v) =>
                    setTitleAlign(v as 'left' | 'center' | 'right')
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
                  checked={showDivider}
                  onCheckedChange={setShowDivider}
                />
              </div>
            </div>
          </Glass>
        </aside>
      </main>

      {/* 底部悬浮缩放胶囊 */}
      <div className="studio-chrome fixed bottom-5 left-1/2 z-30 -translate-x-1/2">
        <Glass
          variant="regular"
          className="flex items-center gap-3 rounded-full px-4 py-1.5"
        >
          <span className="tabular-nums text-xs font-medium opacity-80">
            第 1 / 1 页
          </span>
          <span className="h-3.5 w-px bg-current opacity-20" />
          <span className="tabular-nums w-10 text-center text-xs font-medium">
            {zoom}%
          </span>
          <Stepper
            size="sm"
            min={50}
            max={140}
            step={10}
            value={zoom}
            onValueChange={setZoom}
          />
        </Glass>
      </div>
    </div>
  );
}
