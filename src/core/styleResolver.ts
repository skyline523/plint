import type { CSSProperties } from 'react';
import type {
  BulletStyle,
  CompactnessPreset,
  DividerStyleConfig,
  GlobalThemeConfig,
  ResolvedDividerStyle,
  ResolvedSectionStyle,
  ResolvedTextStyle,
  SectionStyleOverride,
  SectionType,
  TextStyleConfig,
} from '@/types/resume';

function mergeTextStyle(
  base: ResolvedTextStyle,
  ...overrides: Array<TextStyleConfig | undefined>
): ResolvedTextStyle {
  const merged: ResolvedTextStyle = { ...base };
  for (const override of overrides) {
    if (!override) continue;
    if (override.fontSize !== undefined) merged.fontSize = override.fontSize;
    if (override.color !== undefined) merged.color = override.color;
    if (override.fontWeight !== undefined) merged.fontWeight = override.fontWeight;
    if (override.fontStyle !== undefined) merged.fontStyle = override.fontStyle;
    if (override.textDecoration !== undefined) {
      merged.textDecoration = override.textDecoration;
    }
    if (override.letterSpacing !== undefined) {
      merged.letterSpacing = override.letterSpacing;
    }
    if (override.lineHeight !== undefined) merged.lineHeight = override.lineHeight;
    if (override.textAlign !== undefined) merged.textAlign = override.textAlign;
    if (override.fontFamily !== undefined) merged.fontFamily = override.fontFamily;
  }
  return merged;
}

function mergeDividerStyle(
  base: ResolvedDividerStyle,
  ...overrides: Array<DividerStyleConfig | undefined>
): ResolvedDividerStyle {
  const merged: ResolvedDividerStyle = { ...base };
  for (const override of overrides) {
    if (!override) continue;
    if (override.visible !== undefined) merged.visible = override.visible;
    if (override.style !== undefined) merged.style = override.style;
    if (override.thickness !== undefined) merged.thickness = override.thickness;
    if (override.color !== undefined) merged.color = override.color;
    if (override.marginTop !== undefined) merged.marginTop = override.marginTop;
    if (override.marginBottom !== undefined) {
      merged.marginBottom = override.marginBottom;
    }
  }
  return merged;
}

/**
 * 三层样式合并引擎：
 * 优先级：模块独立覆盖 (section.styleOverride) > 模板头部默认 (若为 header) > 全局默认 (globalTheme.defaultSectionStyle)
 * 行内富文本格式由 Tiptap HTML 在更内层生效。
 */
export function resolveSectionStyle(
  globalTheme: GlobalThemeConfig,
  sectionType: SectionType,
  override?: SectionStyleOverride,
): ResolvedSectionStyle {
  const base = globalTheme.defaultSectionStyle;
  const headerBase =
    sectionType === 'header' ? globalTheme.defaultHeaderStyle : undefined;

  return {
    title: mergeTextStyle(base.title, headerBase?.title, override?.title),
    divider: mergeDividerStyle(base.divider, headerBase?.divider, override?.divider),
    itemTitle: mergeTextStyle(
      base.itemTitle,
      headerBase?.itemTitle,
      override?.itemTitle,
    ),
    itemSubtitle: mergeTextStyle(
      base.itemSubtitle,
      headerBase?.itemSubtitle,
      override?.itemSubtitle,
    ),
    body: mergeTextStyle(base.body, headerBase?.body, override?.body),
    bulletStyle:
      override?.bulletStyle ?? headerBase?.bulletStyle ?? base.bulletStyle,
    itemHeaderLayout:
      override?.itemHeaderLayout ??
      headerBase?.itemHeaderLayout ??
      base.itemHeaderLayout,
    marginTop: override?.marginTop ?? headerBase?.marginTop ?? base.marginTop,
    marginBottom:
      override?.marginBottom ?? headerBase?.marginBottom ?? base.marginBottom,
    itemGap: override?.itemGap ?? headerBase?.itemGap ?? base.itemGap,
    keepItemsTogether:
      override?.keepItemsTogether ??
      headerBase?.keepItemsTogether ??
      base.keepItemsTogether,
  };
}

function hasDefinedValues(obj?: object): boolean {
  if (!obj) return false;
  return Object.values(obj).some((value) => {
    if (value === undefined) return false;
    if (typeof value === 'object' && value !== null) {
      return hasDefinedValues(value);
    }
    return true;
  });
}

/** 判断模块是否存在任意独立样式覆盖 */
export function hasSectionOverride(override?: SectionStyleOverride): boolean {
  return hasDefinedValues(override);
}

export type InspectorStyleGroup =
  | 'header-name'
  | 'header-info'
  | 'title'
  | 'divider'
  | 'entry'
  | 'body'
  | 'title-divider'
  | 'size-spacing'
  | 'colors'
  | 'format-align';

/** 判断右侧属性面板中特定分组是否存在自定义覆盖（驱动蓝色微标） */
export function hasStyleGroupOverride(
  override: SectionStyleOverride | undefined,
  group: InspectorStyleGroup,
): boolean {
  if (!override) return false;
  switch (group) {
    case 'header-name':
      return Boolean(
        override.title?.textAlign !== undefined ||
          override.title?.fontSize !== undefined ||
          override.title?.letterSpacing !== undefined ||
          override.marginTop !== undefined,
      );
    case 'header-info':
      return Boolean(
        override.itemSubtitle?.textAlign !== undefined ||
          override.itemSubtitle?.fontSize !== undefined ||
          override.itemSubtitle?.lineHeight !== undefined ||
          override.itemSubtitle?.letterSpacing !== undefined ||
          override.marginBottom !== undefined,
      );
    case 'title':
      return Boolean(
        override.title?.textAlign !== undefined ||
          override.title?.fontSize !== undefined ||
          override.title?.letterSpacing !== undefined ||
          override.marginTop !== undefined,
      );
    case 'divider':
      return hasDefinedValues(override.divider);
    case 'entry':
      return Boolean(
        override.itemHeaderLayout !== undefined ||
          override.itemTitle?.fontSize !== undefined ||
          override.itemSubtitle?.fontSize !== undefined ||
          override.itemGap !== undefined ||
          override.keepItemsTogether !== undefined,
      );
    case 'body':
      return Boolean(
        override.body?.textAlign !== undefined ||
          override.body?.fontSize !== undefined ||
          override.body?.lineHeight !== undefined ||
          override.body?.letterSpacing !== undefined ||
          override.marginBottom !== undefined,
      );
    case 'title-divider':
      return Boolean(
        override.title?.textAlign !== undefined ||
          hasDefinedValues(override.divider),
      );
    case 'size-spacing':
      return Boolean(
        override.title?.fontSize !== undefined ||
          override.itemTitle?.fontSize !== undefined ||
          override.itemSubtitle?.fontSize !== undefined ||
          override.body?.fontSize !== undefined ||
          override.body?.lineHeight !== undefined ||
          override.marginTop !== undefined ||
          override.marginBottom !== undefined ||
          override.itemGap !== undefined,
      );
    case 'colors':
      return Boolean(
        override.title?.color !== undefined ||
          override.divider?.color !== undefined ||
          override.itemTitle?.color !== undefined ||
          override.itemSubtitle?.color !== undefined ||
          override.body?.color !== undefined,
      );
    case 'format-align':
      return Boolean(
        override.title?.fontWeight !== undefined ||
          override.title?.fontStyle !== undefined ||
          override.title?.textDecoration !== undefined ||
          override.title?.letterSpacing !== undefined ||
          override.title?.fontFamily !== undefined ||
          override.body?.fontWeight !== undefined ||
          override.body?.fontStyle !== undefined ||
          override.body?.textDecoration !== undefined ||
          override.body?.letterSpacing !== undefined ||
          override.body?.textAlign !== undefined ||
          override.body?.fontFamily !== undefined ||
          override.bulletStyle !== undefined ||
          override.itemHeaderLayout !== undefined,
      );
  }
}

/** 清理空对象，避免保留无意义的 `{}` 导致误判为“已自定义” */
export function pruneSectionOverride(
  override: SectionStyleOverride,
): SectionStyleOverride | undefined {
  const cleanObject = <T extends Record<string, unknown>>(
    input?: T,
  ): T | undefined => {
    if (!input) return undefined;
    const entries = Object.entries(input).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return undefined;
    return Object.fromEntries(entries) as T;
  };

  const next: SectionStyleOverride = {
    title: cleanObject(override.title as Record<string, unknown> | undefined),
    divider: cleanObject(override.divider as Record<string, unknown> | undefined),
    itemTitle: cleanObject(
      override.itemTitle as Record<string, unknown> | undefined,
    ),
    itemSubtitle: cleanObject(
      override.itemSubtitle as Record<string, unknown> | undefined,
    ),
    body: cleanObject(override.body as Record<string, unknown> | undefined),
    bulletStyle: override.bulletStyle,
    itemHeaderLayout: override.itemHeaderLayout,
    marginTop: override.marginTop,
    marginBottom: override.marginBottom,
    itemGap: override.itemGap,
    keepItemsTogether: override.keepItemsTogether,
  };

  const pruned = cleanObject(next as Record<string, unknown>);
  return pruned as SectionStyleOverride | undefined;
}

/** 将模块覆盖样式合并回全局默认（用于“同步到全部模块”） */
export function mergeOverrideIntoGlobalTheme(
  globalTheme: GlobalThemeConfig,
  override: SectionStyleOverride,
): GlobalThemeConfig {
  const mergedSectionStyle = resolveSectionStyle(globalTheme, 'rich-list', override);
  return {
    ...globalTheme,
    defaultSectionStyle: mergedSectionStyle,
  };
}

/** 根据紧凑度预设生成新的全局间距参数 */
export function applyCompactnessToTheme(
  globalTheme: GlobalThemeConfig,
  preset: CompactnessPreset,
): GlobalThemeConfig {
  const presets: Record<
    CompactnessPreset,
    {
      pageMarginTop: number;
      pageMarginBottom: number;
      pageMarginX: number;
      lineHeight: number;
      marginTop: number;
      itemGap: number;
    }
  > = {
    relaxed: {
      pageMarginTop: 16,
      pageMarginBottom: 16,
      pageMarginX: 18,
      lineHeight: 1.65,
      marginTop: 16,
      itemGap: 12,
    },
    standard: {
      pageMarginTop: 14,
      pageMarginBottom: 14,
      pageMarginX: 16,
      lineHeight: 1.55,
      marginTop: 14,
      itemGap: 10,
    },
    compact: {
      pageMarginTop: 10,
      pageMarginBottom: 10,
      pageMarginX: 13,
      lineHeight: 1.42,
      marginTop: 10,
      itemGap: 7,
    },
  };

  const target = presets[preset];
  return {
    ...globalTheme,
    compactness: preset,
    pageMarginTop: target.pageMarginTop,
    pageMarginBottom: target.pageMarginBottom,
    pageMarginX: target.pageMarginX,
    defaultSectionStyle: {
      ...globalTheme.defaultSectionStyle,
      marginTop: target.marginTop,
      itemGap: target.itemGap,
      body: {
        ...globalTheme.defaultSectionStyle.body,
        lineHeight: target.lineHeight,
      },
    },
  };
}

/** 将 ResolvedTextStyle 转为精准内联 CSSProperties */
export function textStyleToCss(
  style: ResolvedTextStyle,
  fallbackFontFamily?: string,
): CSSProperties {
  return {
    fontSize: `${style.fontSize}px`,
    color: style.color,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    textDecoration: style.textDecoration,
    letterSpacing: `${style.letterSpacing}px`,
    lineHeight: style.lineHeight,
    textAlign: style.textAlign,
    fontFamily: style.fontFamily || fallbackFontFamily,
  };
}

/** 将列表符号类型映射为 CSS list-style-type（dash 通过伪元素或自定义渲染） */
export function bulletStyleToCssListType(
  bulletStyle: BulletStyle,
): CSSProperties['listStyleType'] {
  switch (bulletStyle) {
    case 'disc':
      return 'disc';
    case 'circle':
      return 'circle';
    case 'decimal':
      return 'decimal';
    case 'dash':
    case 'none':
      return 'none';
  }
}

/** 内置极简克制色板（供模板层保留引用） */
export const MINIMAL_COLOR_SWATCHES = [
  { name: '印刷纯黑', hex: '#111111' },
  { name: '炭墨深灰', hex: '#262626' },
  { name: '理性石墨', hex: '#4B5563' },
  { name: '静谧浅灰', hex: '#737373' },
  { name: '深石板蓝', hex: '#1E3A5F' },
  { name: '莫兰迪蓝灰', hex: '#334E68' },
  { name: '墨松深绿', hex: '#1E463A' },
  { name: '暗雅酒红', hex: '#5C1F2B' },
] as const;

export const FONT_FAMILY_PRESETS = [
  {
    value:
      '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", "Inter", -apple-system, sans-serif',
    label: '极简无衬线（默认）',
  },
  {
    value:
      '"Microsoft YaHei", "PingFang SC", "Source Han Sans SC", Arial, sans-serif',
    label: '经典商务黑体',
  },
  {
    value:
      '"Songti SC", "Noto Serif SC", "STSong", "SimSun", Georgia, serif',
    label: '典雅极简宋体',
  },
  {
    value:
      '"JetBrains Mono", "SF Mono", "Cascadia Code", "PingFang SC", monospace',
    label: '技术等宽混排',
  },
] as const;

export const FONT_WEIGHT_OPTIONS = [
  { value: '300', label: '细体 (300)' },
  { value: '400', label: '常规 (400)' },
  { value: '500', label: '中等 (500)' },
  { value: '600', label: '半粗 (600)' },
  { value: '700', label: '加粗 (700)' },
] as const;

export const BULLET_STYLE_OPTIONS = [
  { value: 'disc', label: '实心圆点 •' },
  { value: 'circle', label: '空心圆 ◦' },
  { value: 'dash', label: '短横线 –' },
  { value: 'decimal', label: '数字编号 1.' },
  { value: 'none', label: '无符号' },
] as const;
