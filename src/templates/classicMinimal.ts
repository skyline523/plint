import type {
  GlobalThemeConfig,
  ResumeDocument,
  ResumeTemplate,
} from '@/types/resume';
import {
  createBlankSampleSections,
  createId,
  createReferenceResumeSections,
} from './sampleData';

export const CLASSIC_MINIMAL_TEMPLATE_ID = 'classic-minimal';

export const CLASSIC_MINIMAL_FONT_FAMILY =
  '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", "Inter", -apple-system, sans-serif';

/**
 * 基准模板《极简经典单栏（Classic Minimal）》全局主题
 * 严格对齐参考简历（《李桐-个人简历》）的视觉比例与排版规范
 */
export function createClassicMinimalTheme(): GlobalThemeConfig {
  return {
    fontFamily: CLASSIC_MINIMAL_FONT_FAMILY,
    pageMarginTop: 14,
    pageMarginBottom: 14,
    pageMarginX: 16,
    primaryColor: '#111111',
    textColor: '#1f1f1f',
    mutedColor: '#4b5563',
    accentColor: '#111111',
    compactness: 'standard',
    defaultSectionStyle: {
      title: {
        fontSize: 14.5,
        color: '#111111',
        fontWeight: 700,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.4,
        textAlign: 'left',
      },
      divider: {
        visible: true,
        style: 'solid',
        thickness: 1.5,
        color: '#1a1a1a',
        marginTop: 4,
        marginBottom: 8,
      },
      itemTitle: {
        fontSize: 12.5,
        color: '#111111',
        fontWeight: 700,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.45,
        textAlign: 'left',
      },
      itemSubtitle: {
        fontSize: 11.5,
        color: '#262626',
        fontWeight: 400,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.45,
        textAlign: 'left',
      },
      body: {
        fontSize: 11.5,
        color: '#1f1f1f',
        fontWeight: 400,
        fontStyle: 'normal',
        textDecoration: 'none',
        letterSpacing: 0,
        lineHeight: 1.55,
        textAlign: 'left',
      },
      bulletStyle: 'disc',
      itemHeaderLayout: 'split',
      marginTop: 14,
      marginBottom: 0,
      itemGap: 10,
      keepItemsTogether: false,
    },
    defaultHeaderStyle: {
      title: {
        fontSize: 22,
        color: '#111111',
        fontWeight: 700,
        lineHeight: 1.3,
        textAlign: 'center',
      },
      itemSubtitle: {
        fontSize: 11.5,
        color: '#262626',
        fontWeight: 400,
        lineHeight: 1.55,
        textAlign: 'center',
      },
      divider: {
        visible: false,
        style: 'none',
      },
      marginTop: 0,
      marginBottom: 12,
    },
  };
}

export const CLASSIC_MINIMAL_TEMPLATE: ResumeTemplate = {
  id: CLASSIC_MINIMAL_TEMPLATE_ID,
  name: '极简经典单栏',
  description:
    '以参考简历为原型 1:1 复刻：居中大号姓名头部、通栏细实分割线、左右两端对齐时间轴与高信息密度要点排版，极致克制专业。',
  isBuiltin: true,
  tags: ['极简', '单栏', '参考同款', '技术岗推荐'],
  createdAt: 1765929600000,
  defaultTheme: createClassicMinimalTheme(),
  defaultSections: createReferenceResumeSections(),
};

export interface CreateResumeOptions {
  name?: string;
  preset?: 'reference' | 'blank' | 'template-default';
}

export function createResumeFromTemplate(
  template: ResumeTemplate,
  options: CreateResumeOptions = {},
): ResumeDocument {
  const now = Date.now();
  const preset = options.preset ?? 'template-default';

  const sections =
    preset === 'reference'
      ? createReferenceResumeSections()
      : preset === 'blank'
        ? createBlankSampleSections()
        : structuredClone(template.defaultSections);

  return {
    id: createId('resume'),
    name: options.name ?? (preset === 'blank' ? '未命名极简简历' : '李桐-个人简历'),
    templateId: template.id,
    createdAt: now,
    updatedAt: now,
    globalTheme: structuredClone(template.defaultTheme),
    sections,
  };
}
