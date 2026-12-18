export type FontWeight = 300 | 400 | 500 | 600 | 700;
export type TextAlign = 'left' | 'center' | 'right' | 'justify';
export type DividerStyle = 'solid' | 'dashed' | 'left-bar' | 'none';
export type BulletStyle = 'disc' | 'circle' | 'dash' | 'decimal' | 'none';
export type ItemHeaderLayout = 'split' | 'inline' | 'stacked';
export type HeaderSeparator = '|' | '·' | '/' | ' ';
export type CompactnessPreset = 'relaxed' | 'standard' | 'compact';

export type SectionType =
  | 'header'
  | 'rich-list'
  | 'experience'
  | 'project'
  | 'education'
  | 'custom-text';

/** 单个文本层级的样式配置（可选，用于模块覆盖） */
export interface TextStyleConfig {
  fontSize?: number;
  color?: string;
  fontWeight?: FontWeight;
  fontStyle?: 'normal' | 'italic';
  textDecoration?: 'none' | 'underline' | 'line-through';
  letterSpacing?: number;
  lineHeight?: number;
  textAlign?: TextAlign;
  fontFamily?: string;
}

/** 合并完成后的完整文本样式 */
export interface ResolvedTextStyle {
  fontSize: number;
  color: string;
  fontWeight: FontWeight;
  fontStyle: 'normal' | 'italic';
  textDecoration: 'none' | 'underline' | 'line-through';
  letterSpacing: number;
  lineHeight: number;
  textAlign: TextAlign;
  fontFamily?: string;
}

/** 模块分割线样式配置（可选，用于模块覆盖） */
export interface DividerStyleConfig {
  visible?: boolean;
  style?: DividerStyle;
  thickness?: number;
  color?: string;
  marginTop?: number;
  marginBottom?: number;
}

/** 合并完成后的完整分割线样式 */
export interface ResolvedDividerStyle {
  visible: boolean;
  style: DividerStyle;
  thickness: number;
  color: string;
  marginTop: number;
  marginBottom: number;
}

/** 单个模块的样式覆盖配置（未设置项自动继承全局） */
export interface SectionStyleOverride {
  title?: TextStyleConfig;
  divider?: DividerStyleConfig;
  itemTitle?: TextStyleConfig;
  itemSubtitle?: TextStyleConfig;
  body?: TextStyleConfig;
  bulletStyle?: BulletStyle;
  itemHeaderLayout?: ItemHeaderLayout;
  marginTop?: number;
  marginBottom?: number;
  itemGap?: number;
  keepItemsTogether?: boolean;
}

/** 解析合并后的模块完整样式 */
export interface ResolvedSectionStyle {
  title: ResolvedTextStyle;
  divider: ResolvedDividerStyle;
  itemTitle: ResolvedTextStyle;
  itemSubtitle: ResolvedTextStyle;
  body: ResolvedTextStyle;
  bulletStyle: BulletStyle;
  itemHeaderLayout: ItemHeaderLayout;
  marginTop: number;
  marginBottom: number;
  itemGap: number;
  keepItemsTogether: boolean;
}

/* ==================== 6 类模块结构化数据 ==================== */

export interface HeaderInfoItem {
  id: string;
  text: string;
  visible: boolean;
  href?: string;
}

export interface HeaderInfoRow {
  id: string;
  visible: boolean;
  items: HeaderInfoItem[];
}

export interface HeaderSectionData {
  name: string;
  subtitle?: string;
  separator: HeaderSeparator;
  rows: HeaderInfoRow[];
}

export interface RichListItem {
  id: string;
  html: string;
  visible: boolean;
}

export interface RichListSectionData {
  items: RichListItem[];
  /** 统一富文本内容（存在时优先于 items 渲染与编辑，兼容旧版 JSON/IndexedDB 数据） */
  html?: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  dateRange: string;
  role: string;
  location?: string;
  visible: boolean;
  bullets: RichListItem[];
  /** 统一富文本内容（优先于 bullets 渲染与编辑，兼容旧版数据） */
  contentHtml?: string;
}

export interface ExperienceSectionData {
  items: ExperienceItem[];
}

export interface ProjectMetaField {
  id: string;
  label: string;
  valueHtml: string;
  visible: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  dateRange: string;
  role: string;
  visible: boolean;
  metaFields: ProjectMetaField[];
  bullets: RichListItem[];
  /** 统一富文本内容（涵盖项目简介、技术栈与成果要点，优先于 metaFields/bullets） */
  contentHtml?: string;
}

export interface ProjectSectionData {
  items: ProjectItem[];
}

export interface EducationItem {
  id: string;
  school: string;
  dateRange: string;
  major: string;
  location: string;
  extraHtml?: string;
  visible: boolean;
}

export interface EducationSectionData {
  items: EducationItem[];
}

export interface CustomTextSectionData {
  html: string;
}

export interface SectionDataMap {
  header: HeaderSectionData;
  'rich-list': RichListSectionData;
  experience: ExperienceSectionData;
  project: ProjectSectionData;
  education: EducationSectionData;
  'custom-text': CustomTextSectionData;
}

interface BaseResumeSection<T extends SectionType> {
  id: string;
  type: T;
  title: string;
  showTitle: boolean;
  visible: boolean;
  styleOverride?: SectionStyleOverride;
  data: SectionDataMap[T];
}

export type HeaderSection = BaseResumeSection<'header'>;
export type RichListSection = BaseResumeSection<'rich-list'>;
export type ExperienceSection = BaseResumeSection<'experience'>;
export type ProjectSection = BaseResumeSection<'project'>;
export type EducationSection = BaseResumeSection<'education'>;
export type CustomTextSection = BaseResumeSection<'custom-text'>;

export type ResumeSection =
  | HeaderSection
  | RichListSection
  | ExperienceSection
  | ProjectSection
  | EducationSection
  | CustomTextSection;

/* ==================== 全局主题、简历文档与模板 ==================== */

export interface GlobalThemeConfig {
  fontFamily: string;
  pageMarginTop: number;
  pageMarginBottom: number;
  pageMarginX: number;
  primaryColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  compactness: CompactnessPreset;
  defaultSectionStyle: ResolvedSectionStyle;
  defaultHeaderStyle: SectionStyleOverride;
}

export interface ResumeDocument {
  id: string;
  name: string;
  templateId: string;
  createdAt: number;
  updatedAt: number;
  globalTheme: GlobalThemeConfig;
  sections: ResumeSection[];
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  isBuiltin: boolean;
  tags: string[];
  createdAt: number;
  defaultTheme: GlobalThemeConfig;
  defaultSections: ResumeSection[];
}

export interface PersistedAppState {
  schemaVersion: 1;
  activeResumeId: string;
  resumes: Record<string, ResumeDocument>;
  customTemplates: ResumeTemplate[];
}
