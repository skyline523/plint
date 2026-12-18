import type { MutableRefObject } from 'react';
import { Glass, Menu, type MenuEntry } from 'glisse';
import {
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  ListChecks,
  Plus,
  UserRound,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import type { SectionType } from '@/types/resume';
import { GlobalStylePanel } from './GlobalStylePanel';
import { SectionOutlineCard } from './SectionOutlineCard';
import { SectionSortPopover } from './SectionSortPopover';

interface LeftOperationSidebarProps {
  width: number;
  outlineItemRefs: MutableRefObject<Record<string, HTMLDivElement | null>>;
}

export function LeftOperationSidebar({
  width,
  outlineItemRefs,
}: LeftOperationSidebarProps) {
  const resume = useActiveResume();
  const addSection = useResumeStore((s) => s.addSection);

  const selectedSectionId = useUIStore((s) => s.selectedSectionId);
  const selectSection = useUIStore((s) => s.selectSection);
  const setSectionPanelTab = useUIStore((s) => s.setSectionPanelTab);
  const sidebarMode = useUIStore((s) => s.sidebarMode);
  const setSidebarMode = useUIStore((s) => s.setSidebarMode);

  const handleAddModule = (type: SectionType) => {
    const newId = addSection(type, selectedSectionId ?? undefined);
    setSidebarMode('modules');
    setSectionPanelTab(newId, 'content');
    selectSection(newId);
    requestAnimationFrame(() => {
      outlineItemRefs.current[newId]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  const addMenuItems: MenuEntry[] = [
    {
      label: '要点列表（如个人优势 / 技能）',
      icon: <ListChecks className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('rich-list'),
    },
    {
      label: '工作 / 实习经历',
      icon: <Briefcase className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('experience'),
    },
    {
      label: '项目经历（含简介 / 技术栈）',
      icon: <FolderKanban className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('project'),
    },
    {
      label: '教育经历',
      icon: <GraduationCap className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('education'),
    },
    {
      label: '自定义纯富文本模块',
      icon: <FileText className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('custom-text'),
    },
    'separator',
    {
      label: '个人信息头部',
      icon: <UserRound className="h-3.5 w-3.5" />,
      onSelect: () => handleAddModule('header'),
    },
  ];

  const visibleCount = resume.sections.filter((s) => s.visible).length;

  return (
    <aside
      className="studio-chrome fixed top-[68px] bottom-5 left-4 z-25 flex flex-col"
      style={{ width: `${width}px` }}
    >
      <Glass
        variant="regular"
        className="studio-glass-panel flex h-full flex-col overflow-hidden rounded-[24px] p-4"
      >
        {/* 顶部标题 + 排序下拉按钮 + 添加模块菜单 + 一级 Tab 切换 */}
        <div className="mb-3 space-y-2.5">
          <div className="flex min-h-[30px] items-center justify-between gap-2 px-1">
            <div className="flex min-w-0 items-baseline gap-2">
              <span className="text-[13.5px] font-semibold tracking-wide">
                简历操作面板
              </span>
              <span className="studio-muted tabular-nums text-[11px]">
                {visibleCount}/{resume.sections.length} 显示
              </span>
            </div>

            <div className="sidebar-header-actions flex shrink-0 items-center gap-1.5">
              <SectionSortPopover />
              <Menu
                aria-label="添加简历模块"
                icon={<Plus className="h-3.5 w-3.5" />}
                align="end"
                items={addMenuItems}
              />
            </div>
          </div>

          <FluidSegmentedControl
            size="sm"
            value={sidebarMode}
            onValueChange={(v) => setSidebarMode(v as 'modules' | 'global')}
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
            {resume.sections.map((section) => (
              <SectionOutlineCard
                key={section.id}
                section={section}
                globalTheme={resume.globalTheme}
                isExpanded={selectedSectionId === section.id}
                registerRef={(el) => {
                  outlineItemRefs.current[section.id] = el;
                }}
              />
            ))}
          </GlassScrollArea>
        ) : (
          <GlassScrollArea
            className="flex-1"
            contentClassName="px-0.5 pr-2.5 pt-0.5"
            topInset={2}
            bottomInset={4}
            rightInset={0}
          >
            <GlobalStylePanel />
          </GlassScrollArea>
        )}
      </Glass>
    </aside>
  );
}
