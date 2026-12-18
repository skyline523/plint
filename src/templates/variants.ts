import type { ResumeTemplate } from '@/types/resume';
import { createClassicMinimalTheme } from './classicMinimal';
import { createReferenceResumeSections } from './sampleData';

/**
 * 变体 2：现代左对齐极简（Left-Aligned Modern）
 * 头部左对齐、左侧 3px 竖条标题装饰、短横线列表符号、两端对齐正文
 */
function createLeftAlignedModernTheme() {
  const base = createClassicMinimalTheme();
  return {
    ...base,
    pageMarginTop: 14,
    pageMarginBottom: 14,
    pageMarginX: 16,
    defaultSectionStyle: {
      ...base.defaultSectionStyle,
      title: {
        ...base.defaultSectionStyle.title,
        fontSize: 14,
        letterSpacing: 0.5,
        textAlign: 'left' as const,
      },
      divider: {
        visible: true,
        style: 'left-bar' as const,
        thickness: 1.5,
        color: '#111111',
        marginTop: 0,
        marginBottom: 8,
      },
      body: {
        ...base.defaultSectionStyle.body,
        textAlign: 'justify' as const,
      },
      bulletStyle: 'dash' as const,
      marginTop: 15,
    },
    defaultHeaderStyle: {
      ...base.defaultHeaderStyle,
      title: {
        ...base.defaultHeaderStyle.title,
        fontSize: 24,
        textAlign: 'left' as const,
      },
      itemSubtitle: {
        ...base.defaultHeaderStyle.itemSubtitle,
        textAlign: 'left' as const,
      },
      marginBottom: 14,
    },
  };
}

export const LEFT_ALIGNED_MODERN_TEMPLATE: ResumeTemplate = {
  id: 'left-aligned-modern',
  name: '现代左对齐极简',
  description:
    '全左对齐阅读动线，左侧细竖条标题强调搭配短横线要点与两端对齐正文，适合工程与产品简历。',
  isBuiltin: true,
  tags: ['极简', '左对齐', '左竖条'],
  createdAt: 1765929601000,
  defaultTheme: createLeftAlignedModernTheme(),
  defaultSections: createReferenceResumeSections(),
};

/**
 * 变体 3：纯粹留白极简（Pure Whitespace）
 * 无分割线、典雅极简宋体、拉宽中文标题字间距，纯粹以字重与留白构建高级刊物秩序
 */
function createPureWhitespaceTheme() {
  const base = createClassicMinimalTheme();
  return {
    ...base,
    fontFamily:
      '"Songti SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif',
    pageMarginTop: 16,
    pageMarginBottom: 16,
    pageMarginX: 18,
    defaultSectionStyle: {
      ...base.defaultSectionStyle,
      title: {
        ...base.defaultSectionStyle.title,
        fontSize: 14,
        fontWeight: 700 as const,
        letterSpacing: 2,
        textAlign: 'left' as const,
      },
      divider: {
        visible: false,
        style: 'none' as const,
        thickness: 1,
        color: '#111111',
        marginTop: 0,
        marginBottom: 7,
      },
      body: {
        ...base.defaultSectionStyle.body,
        lineHeight: 1.62,
      },
      bulletStyle: 'circle' as const,
      marginTop: 18,
      itemGap: 11,
    },
    defaultHeaderStyle: {
      ...base.defaultHeaderStyle,
      title: {
        ...base.defaultHeaderStyle.title,
        fontSize: 23,
        letterSpacing: 3,
        textAlign: 'center' as const,
      },
      marginBottom: 16,
    },
  };
}

export const PURE_WHITESPACE_TEMPLATE: ResumeTemplate = {
  id: 'pure-whitespace',
  name: '纯粹留白极简',
  description:
    '隐去全部装饰分割线，以典雅宋体、宽字距标题与克制留白营造瑞士刊物级呼吸感。',
  isBuiltin: true,
  tags: ['极简', '无分割线', '刊物风'],
  createdAt: 1765929602000,
  defaultTheme: createPureWhitespaceTheme(),
  defaultSections: createReferenceResumeSections(),
};
