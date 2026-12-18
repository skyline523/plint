import type { MutableRefObject } from 'react';
import {
  Briefcase,
  FileText,
  FolderKanban,
  GraduationCap,
  Plus,
  UserRound,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { GlassScrollArea } from '@/components/controls/GlassScrollArea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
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

  const visibleCount = resume.sections.filter((s) => s.visible).length;

  return (
      <aside
        data-tour="sidebar-outline"
        className="flex h-full shrink-0 flex-col border-r border-border bg-background"
        style={{ width: `${width}px` }}
      >
      {/* 顶部标题 + 排序 / 新增按钮 + 一级 Tab 切换 */}
      <div className="shrink-0 space-y-3 border-b border-border px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-[13.5px] font-semibold tracking-tight text-foreground">
              简历操作面板
            </span>
            <Badge variant="secondary" className="font-mono text-[10.5px] tabular-nums">
              {visibleCount}/{resume.sections.length} 显示
            </Badge>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <SectionSortPopover />

            <DropdownMenu>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      aria-label="添加简历模块"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent>添加简历模块</TooltipContent>
              </Tooltip>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => handleAddModule('custom-text')}>
                  <FileText />
                  <span>富文本模块（个人优势 / 技能 / 简介）</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleAddModule('experience')}>
                  <Briefcase />
                  <span>工作 / 实习经历</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleAddModule('project')}>
                  <FolderKanban />
                  <span>项目经历</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleAddModule('education')}>
                  <GraduationCap />
                  <span>教育经历</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => handleAddModule('header')}>
                  <UserRound />
                  <span>个人信息头部</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div data-tour="sidebar-mode-switch">
          <FluidSegmentedControl
            value={sidebarMode}
            onValueChange={(v) => setSidebarMode(v as 'modules' | 'global')}
            items={[
              { value: 'modules', label: '模块大纲' },
              { value: 'global', label: '全局页面' },
            ]}
          />
        </div>
      </div>

      {/* 列表滚动内容区 */}
      {sidebarMode === 'modules' ? (
        <GlassScrollArea
          className="flex-1"
          contentClassName="space-y-2 p-3.5"
          topInset={4}
          bottomInset={4}
          rightInset={2}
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
          contentClassName="p-3.5"
          topInset={4}
          bottomInset={4}
          rightInset={2}
        >
          <GlobalStylePanel />
        </GlassScrollArea>
      )}
    </aside>
  );
}
