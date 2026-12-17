import type { CSSProperties } from 'react';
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
import {
  hasSectionOverride,
  resolveSectionStyle,
  textStyleToCss,
} from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
import type { GlobalThemeConfig, ResumeSection } from '@/types/resume';
import { renderSectionContent } from './sections/renderSection';

interface SectionWrapperProps {
  section: ResumeSection;
  sectionIndex: number;
  totalSections: number;
  globalTheme: GlobalThemeConfig;
  isSelected: boolean;
  onSelect: (sectionId: string) => void;
}

export function SectionWrapper({
  section,
  sectionIndex,
  totalSections,
  globalTheme,
  isSelected,
  onSelect,
}: SectionWrapperProps) {
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const duplicateSection = useResumeStore((s) => s.duplicateSection);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const syncSectionStyleToAll = useResumeStore((s) => s.syncSectionStyleToAll);
  const removeSection = useResumeStore((s) => s.removeSection);

  const resolved = resolveSectionStyle(
    globalTheme,
    section.type,
    section.styleOverride,
  );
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

  const divider = resolved.divider;
  const showBottomRule =
    divider.visible && divider.style !== 'none' && divider.style !== 'left-bar';
  const showLeftBar = divider.visible && divider.style === 'left-bar';

  const headerContainerStyle: CSSProperties = {
    paddingBottom: showBottomRule ? `${divider.marginTop}px` : undefined,
    marginBottom: `${divider.marginBottom}px`,
    borderBottom: showBottomRule
      ? `${divider.thickness}px ${divider.style === 'dashed' ? 'dashed' : 'solid'} ${divider.color}`
      : 'none',
    borderLeft: showLeftBar
      ? `${Math.max(3, divider.thickness * 2)}px solid ${divider.color}`
      : 'none',
    paddingLeft: showLeftBar ? '8px' : undefined,
  };

  return (
    <ContextMenu items={contextMenuItems} aria-label={`${section.title} 模块菜单`}>
      <section
        className="resume-section-box cursor-pointer"
        data-selected={isSelected}
        data-section-id={section.id}
        style={{
          marginTop: `${resolved.marginTop}px`,
          marginBottom: `${resolved.marginBottom}px`,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(section.id);
        }}
      >
        {/* 选中态右上角悬浮快捷操作条（打印自动隐藏，不影响纸面排版） */}
        {isSelected && (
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

        {/* 统一模块标题与分割线（Header 模块自有姓名标题，不重复渲染） */}
        {section.type !== 'header' && section.showTitle && (
          <div className="resume-section-header" style={headerContainerStyle}>
            <h2
              className="m-0"
              style={textStyleToCss(resolved.title, globalTheme.fontFamily)}
            >
              {section.title}
            </h2>
          </div>
        )}

        {/* 模块主体渲染 */}
        {renderSectionContent(section, resolved, globalTheme)}
      </section>
    </ContextMenu>
  );
}
