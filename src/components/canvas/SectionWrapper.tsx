import type { ReactNode } from 'react';
import { ContextMenu, type MenuEntry } from 'glisse';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  EyeOff,
  Layers,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { hasSectionOverride } from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
import type { ResumeSection } from '@/types/resume';

interface SectionWrapperProps {
  section: ResumeSection;
  sectionIndex: number;
  totalSections: number;
  isSelected: boolean;
  /** 仅在模块首次出现的页面展示悬浮快捷条，避免跨页重复 */
  showQuickActions?: boolean;
  marginTopPx?: number;
  onSelect: (sectionId: string) => void;
  children: ReactNode;
}

export function SectionWrapper({
  section,
  sectionIndex,
  totalSections,
  isSelected,
  showQuickActions = true,
  marginTopPx = 0,
  onSelect,
  children,
}: SectionWrapperProps) {
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const duplicateSection = useResumeStore((s) => s.duplicateSection);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const syncSectionStyleToAll = useResumeStore((s) => s.syncSectionStyleToAll);
  const removeSection = useResumeStore((s) => s.removeSection);

  const customized = hasSectionOverride(section.styleOverride);
  const canMoveUp = sectionIndex > 0;
  const canMoveDown = sectionIndex < totalSections - 1;
  const canSyncToAll = customized && section.type !== 'header';

  const contextMenuItems: MenuEntry[] = [
    {
      label: '上移模块',
      icon: <ArrowUp className="h-3.5 w-3.5" />,
      disabled: !canMoveUp,
      onSelect: () => reorderSections(sectionIndex, sectionIndex - 1),
    },
    {
      label: '下移模块',
      icon: <ArrowDown className="h-3.5 w-3.5" />,
      disabled: !canMoveDown,
      onSelect: () => reorderSections(sectionIndex, sectionIndex + 1),
    },
    {
      label: '复制模块',
      icon: <Copy className="h-3.5 w-3.5" />,
      onSelect: () => {
        const newId = duplicateSection(section.id);
        if (newId) onSelect(newId);
      },
    },
    {
      label: '隐藏模块',
      icon: <EyeOff className="h-3.5 w-3.5" />,
      onSelect: () => toggleSectionVisibility(section.id),
    },
    'separator',
    {
      label: '恢复全局默认样式',
      icon: <RotateCcw className="h-3.5 w-3.5" />,
      disabled: !customized,
      onSelect: () => resetSectionStyle(section.id),
    },
    {
      label: '将当前样式同步到全部模块',
      icon: <Layers className="h-3.5 w-3.5" />,
      disabled: !canSyncToAll,
      onSelect: () => syncSectionStyleToAll(section.id),
    },
    'separator',
    {
      label: '删除模块',
      icon: <Trash2 className="h-3.5 w-3.5" />,
      destructive: true,
      onSelect: () => removeSection(section.id),
    },
  ];

  return (
    <ContextMenu items={contextMenuItems} aria-label={`${section.title} 模块菜单`}>
      <section
        className="resume-section-box cursor-pointer"
        data-selected={isSelected}
        data-section-id={section.id}
        style={{
          marginTop: marginTopPx > 0 ? `${marginTopPx}px` : undefined,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(section.id);
        }}
      >
        {/* 选中态右上角悬浮快捷操作条（打印自动隐藏，不影响纸面排版） */}
        {isSelected && showQuickActions && (
          <div
            className="studio-chrome resume-section-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="resume-section-actions-tag">{section.title}</span>
            <button
              type="button"
              title="上移模块"
              aria-label="上移模块"
              disabled={!canMoveUp}
              onClick={() => reorderSections(sectionIndex, sectionIndex - 1)}
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="下移模块"
              aria-label="下移模块"
              disabled={!canMoveDown}
              onClick={() => reorderSections(sectionIndex, sectionIndex + 1)}
            >
              <ArrowDown className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="复制模块"
              aria-label="复制模块"
              onClick={() => {
                const newId = duplicateSection(section.id);
                if (newId) onSelect(newId);
              }}
            >
              <Copy className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="隐藏模块"
              aria-label="隐藏模块"
              onClick={() => toggleSectionVisibility(section.id)}
            >
              <EyeOff className="h-3 w-3" />
            </button>
            <button
              type="button"
              title="删除模块"
              aria-label="删除模块"
              className="danger"
              onClick={() => removeSection(section.id)}
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}

        {children}
      </section>
    </ContextMenu>
  );
}
