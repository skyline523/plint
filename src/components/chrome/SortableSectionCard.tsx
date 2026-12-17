import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button, Input, Stepper, Switch } from 'glisse';
import {
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { renderSectionEditor } from '@/components/editors/renderEditor';
import {
  hasSectionOverride,
  MINIMAL_COLOR_SWATCHES,
  resolveSectionStyle,
} from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
import { useUIStore, type SectionPanelTab } from '@/store/useUIStore';
import type {
  GlobalThemeConfig,
  ResumeSection,
  SectionType,
} from '@/types/resume';

const SECTION_TYPE_LABEL: Record<SectionType, string> = {
  header: '头部',
  'rich-list': '列表',
  experience: '经历',
  project: '项目',
  education: '教育',
  'custom-text': '自由',
};

interface SortableSectionCardProps {
  section: ResumeSection;
  globalTheme: GlobalThemeConfig;
  isExpanded: boolean;
  registerRef: (el: HTMLDivElement | null) => void;
}

export function SortableSectionCard({
  section,
  globalTheme,
  isExpanded,
  registerRef,
}: SortableSectionCardProps) {
  const updateSectionMeta = useResumeStore((s) => s.updateSectionMeta);
  const updateSectionStyle = useResumeStore((s) => s.updateSectionStyle);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const duplicateSection = useResumeStore((s) => s.duplicateSection);
  const removeSection = useResumeStore((s) => s.removeSection);

  const toggleSectionExpanded = useUIStore((s) => s.toggleSectionExpanded);
  const selectSection = useUIStore((s) => s.selectSection);
  const sectionPanelTab = useUIStore((s) => s.sectionPanelTab);
  const setSectionPanelTab = useUIStore((s) => s.setSectionPanelTab);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const customized = hasSectionOverride(section.styleOverride);
  const resolved = resolveSectionStyle(
    globalTheme,
    section.type,
    section.styleOverride,
  );

  const dragStyle = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : undefined,
    opacity: isDragging ? 0.85 : 1,
  };

  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        registerRef(node);
      }}
      style={{
        ...dragStyle,
        backgroundColor: isExpanded
          ? 'var(--studio-surface-subtle)'
          : 'transparent',
        borderColor: isExpanded
          ? 'var(--studio-focus-ring)'
          : 'var(--studio-border-subtle)',
      }}
      className="overflow-hidden rounded-2xl border transition-[border-color,background-color] duration-200"
    >
      {/* 大纲标题栏：左侧拖拽手柄 + 展开箭头 + 标题 + 快捷显隐/复制/删除 */}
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
        className="flex cursor-pointer items-center justify-between gap-1.5 px-2.5 py-2.5 select-none transition-colors"
        style={{
          backgroundColor: isExpanded
            ? 'var(--studio-surface-active)'
            : 'transparent',
          opacity: section.visible ? 1 : 0.52,
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          {/* 拖拽排序手柄 */}
          <button
            type="button"
            aria-label="拖拽排序模块"
            title="按住拖拽调整模块顺序"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
            className="studio-muted flex h-6 w-5 shrink-0 cursor-grab items-center justify-center rounded-md hover:bg-black/5 active:cursor-grabbing dark:hover:bg-white/10"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>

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

        <div
          className="flex shrink-0 items-center gap-0.5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="复制模块"
            aria-label="复制模块"
            onClick={() => {
              const newId = duplicateSection(section.id);
              if (newId) selectSection(newId);
            }}
            className="studio-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title={section.visible ? '隐藏模块' : '显示模块'}
            aria-label={section.visible ? '隐藏模块' : '显示模块'}
            onClick={() => toggleSectionVisibility(section.id)}
            className="studio-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-black/5 dark:hover:bg-white/10"
          >
            {section.visible ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            title="删除模块"
            aria-label="删除模块"
            onClick={() => removeSection(section.id)}
            className="studio-muted flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-red-500/12 hover:text-[#ff383c]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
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
            className="space-y-3.5 border-t px-3.5 pt-3 pb-4"
            style={{
              borderColor: 'var(--studio-border-subtle)',
              pointerEvents: isExpanded ? 'auto' : 'none',
            }}
          >
            {/* 展开后的二级切换：内容编辑 vs 模块样式 */}
            <FluidSegmentedControl
              size="sm"
              value={sectionPanelTab}
              onValueChange={(v) => setSectionPanelTab(v as SectionPanelTab)}
              items={[
                { value: 'content', label: '内容编辑' },
                { value: 'style', label: '模块样式' },
              ]}
            />

            {sectionPanelTab === 'content' ? (
              <div className="space-y-3.5">
                {/* 自定义模块标题（非头部模块可编辑标题文案与显隐） */}
                {section.type !== 'header' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="studio-muted text-[11.5px] font-medium">
                        模块标题文字
                      </label>
                      <div className="flex items-center gap-1.5">
                        <span className="studio-muted text-[11px]">显示标题</span>
                        <Switch
                          aria-label="显示模块标题"
                          checked={section.showTitle}
                          onCheckedChange={(showTitle) =>
                            updateSectionMeta(section.id, { showTitle })
                          }
                        />
                      </div>
                    </div>
                    <Input
                      size="sm"
                      value={section.title}
                      onValueChange={(title) =>
                        updateSectionMeta(section.id, { title })
                      }
                      placeholder="输入模块标题（如：项目经历）"
                    />
                  </div>
                )}

                {/* 仅在展开态挂载富文本编辑表单，避免折叠态后台创建多余 Tiptap 实例 */}
                {isExpanded && renderSectionEditor(section)}
              </div>
            ) : (
              <div className="space-y-4">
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
                          textAlign: v as 'left' | 'center' | 'right',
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
                    <div className="text-[12.5px] font-medium">标题字号</div>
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
