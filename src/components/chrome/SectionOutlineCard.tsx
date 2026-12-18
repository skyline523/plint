import { ChevronRight, Copy, Eye, EyeOff, Trash2 } from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { renderSectionEditor } from '@/components/editors/renderEditor';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { hasSectionOverride } from '@/core/styleResolver';
import { cn } from '@/lib/utils';
import { useResumeStore } from '@/store/useResumeStore';
import { useUIStore, type SectionPanelTab } from '@/store/useUIStore';
import type { GlobalThemeConfig, ResumeSection } from '@/types/resume';
import { SectionStyleInspector } from './SectionStyleInspector';

interface SectionOutlineCardProps {
  section: ResumeSection;
  globalTheme: GlobalThemeConfig;
  isExpanded: boolean;
  registerRef: (el: HTMLDivElement | null) => void;
}

export function SectionOutlineCard({
  section,
  globalTheme,
  isExpanded,
  registerRef,
}: SectionOutlineCardProps) {
  const updateSectionMeta = useResumeStore((s) => s.updateSectionMeta);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const duplicateSection = useResumeStore((s) => s.duplicateSection);
  const removeSection = useResumeStore((s) => s.removeSection);

  const toggleSectionExpanded = useUIStore((s) => s.toggleSectionExpanded);
  const selectSection = useUIStore((s) => s.selectSection);
  const activeTab = useUIStore(
    (s) => s.sectionTabs[section.id] ?? 'content',
  );
  const setSectionPanelTab = useUIStore((s) => s.setSectionPanelTab);
  const hasCustomStyle = hasSectionOverride(section.styleOverride);

  return (
    <div
      ref={registerRef}
      className={cn(
        'overflow-hidden rounded-lg border bg-card transition-[border-color,box-shadow] duration-150',
        isExpanded
          ? 'border-foreground/75 shadow-geist-sm'
          : 'border-border hover:border-[var(--border-strong)]',
      )}
    >
      {/* 大纲标题栏 */}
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
        className={cn(
          'flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 select-none transition-colors',
          isExpanded ? 'bg-muted/70' : 'hover:bg-muted/40',
        )}
        style={{ opacity: section.visible ? 1 : 0.5 }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <ChevronRight
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
              isExpanded && 'rotate-90 text-foreground',
            )}
          />

          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="truncate text-[13px] font-medium text-foreground">
              {section.title}
            </span>
            {hasCustomStyle && (
              <span
                title="此模块已自定义独立样式"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--geist-blue)]"
              />
            )}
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
            className="outline-icon-btn"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title={section.visible ? '隐藏模块' : '显示模块'}
            aria-label={section.visible ? '隐藏模块' : '显示模块'}
            onClick={() => toggleSectionVisibility(section.id)}
            className="outline-icon-btn"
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
            className="outline-icon-btn outline-icon-btn-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 手风琴平滑高度过渡容器 */}
      <div
        className="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
        style={{
          gridTemplateRows: isExpanded ? '1fr' : '0fr',
          opacity: isExpanded ? 1 : 0,
        }}
        aria-hidden={!isExpanded}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className="space-y-3.5 border-t border-border px-3 pt-3 pb-3.5"
            style={{ pointerEvents: isExpanded ? 'auto' : 'none' }}
          >
            {/* 每个大纲独立的二级切换：内容 vs 样式 */}
            <FluidSegmentedControl
              value={activeTab}
              onValueChange={(v) =>
                setSectionPanelTab(section.id, v as SectionPanelTab)
              }
              items={[
                { value: 'content', label: '编辑内容' },
                {
                  value: 'style',
                  label: hasCustomStyle ? '本模块样式 · 已微调' : '本模块样式',
                },
              ]}
            />

            {activeTab === 'content' ? (
              <div className="space-y-3.5">
                {section.type !== 'header' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11.5px] font-medium text-muted-foreground">
                        模块标题
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-muted-foreground">
                          显示标题
                        </span>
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
                      value={section.title}
                      onChange={(e) =>
                        updateSectionMeta(section.id, { title: e.target.value })
                      }
                      placeholder="输入模块标题（如：项目经历）"
                    />
                  </div>
                )}

                {isExpanded && renderSectionEditor(section)}
              </div>
            ) : (
              isExpanded && (
                <SectionStyleInspector
                  section={section}
                  globalTheme={globalTheme}
                />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
