import type { MutableRefObject } from 'react';
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Glass, Menu, Stepper, type MenuEntry } from 'glisse';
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
import { SortableSectionCard } from './SortableSectionCard';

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
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const updateGlobalTheme = useResumeStore((s) => s.updateGlobalTheme);
  const setCompactnessPreset = useResumeStore((s) => s.setCompactnessPreset);

  const selectedSectionId = useUIStore((s) => s.selectedSectionId);
  const selectSection = useUIStore((s) => s.selectSection);
  const setSectionPanelTab = useUIStore((s) => s.setSectionPanelTab);
  const sidebarMode = useUIStore((s) => s.sidebarMode);
  const setSidebarMode = useUIStore((s) => s.setSidebarMode);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = resume.sections.findIndex((s) => s.id === active.id);
    const toIndex = resume.sections.findIndex((s) => s.id === over.id);
    if (fromIndex >= 0 && toIndex >= 0) {
      reorderSections(fromIndex, toIndex);
    }
  };

  const handleAddModule = (type: SectionType) => {
    const newId = addSection(type, selectedSectionId ?? undefined);
    setSidebarMode('modules');
    setSectionPanelTab('content');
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
        {/* 顶部标题 + 添加模块菜单 + 一级 Tab 切换 */}
        <div className="mb-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold tracking-wide">
                简历操作面板
              </span>
              <span className="studio-muted tabular-nums text-[11px]">
                {visibleCount}/{resume.sections.length} 显示
              </span>
            </div>

            <Menu
              aria-label="添加简历模块"
              icon={<Plus className="h-4 w-4" />}
              align="end"
              items={addMenuItems}
            />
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
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={resume.sections.map((s) => s.id)}
                strategy={verticalListSortingStrategy}
              >
                {resume.sections.map((section) => (
                  <SortableSectionCard
                    key={section.id}
                    section={section}
                    globalTheme={resume.globalTheme}
                    isExpanded={selectedSectionId === section.id}
                    registerRef={(el) => {
                      outlineItemRefs.current[section.id] = el;
                    }}
                  />
                ))}
              </SortableContext>
            </DndContext>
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
                  setCompactnessPreset(v as 'relaxed' | 'standard' | 'compact')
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
                onValueChange={(val) => updateGlobalTheme({ pageMarginX: val })}
              />
            </div>
          </GlassScrollArea>
        )}
      </Glass>
    </aside>
  );
}
