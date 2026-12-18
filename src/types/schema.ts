import { z } from 'zod';
import type { PersistedAppState, ResumeDocument } from './resume';

const fontWeightSchema = z.union([
  z.literal(300),
  z.literal(400),
  z.literal(500),
  z.literal(600),
  z.literal(700),
]);

const textAlignSchema = z.enum(['left', 'center', 'right', 'justify']);
const dividerStyleSchema = z.enum(['solid', 'dashed', 'left-bar', 'none']);
const bulletStyleSchema = z.enum(['disc', 'circle', 'dash', 'decimal', 'none']);
const itemHeaderLayoutSchema = z.enum(['split', 'inline', 'stacked']);
const headerSeparatorSchema = z.enum(['|', '·', '/', ' ']);
const compactnessSchema = z.enum(['relaxed', 'standard', 'compact']);

const textStyleConfigSchema = z.object({
  fontSize: z.number().min(8).max(48).optional(),
  color: z.string().min(1).max(32).optional(),
  fontWeight: fontWeightSchema.optional(),
  fontStyle: z.enum(['normal', 'italic']).optional(),
  textDecoration: z.enum(['none', 'underline', 'line-through']).optional(),
  letterSpacing: z.number().min(-2).max(12).optional(),
  lineHeight: z.number().min(1).max(3).optional(),
  textAlign: textAlignSchema.optional(),
  fontFamily: z.string().max(200).optional(),
});

const resolvedTextStyleSchema = z.object({
  fontSize: z.number().min(8).max(48),
  color: z.string().min(1).max(32),
  fontWeight: fontWeightSchema,
  fontStyle: z.enum(['normal', 'italic']),
  textDecoration: z.enum(['none', 'underline', 'line-through']),
  letterSpacing: z.number().min(-2).max(12),
  lineHeight: z.number().min(1).max(3),
  textAlign: textAlignSchema,
  fontFamily: z.string().max(200).optional(),
});

const dividerStyleConfigSchema = z.object({
  visible: z.boolean().optional(),
  style: dividerStyleSchema.optional(),
  thickness: z.number().min(0.5).max(8).optional(),
  color: z.string().min(1).max(32).optional(),
  marginTop: z.number().min(0).max(40).optional(),
  marginBottom: z.number().min(0).max(40).optional(),
});

const resolvedDividerStyleSchema = z.object({
  visible: z.boolean(),
  style: dividerStyleSchema,
  thickness: z.number().min(0.5).max(8),
  color: z.string().min(1).max(32),
  marginTop: z.number().min(0).max(40),
  marginBottom: z.number().min(0).max(40),
});

export const sectionStyleOverrideSchema = z.object({
  title: textStyleConfigSchema.optional(),
  divider: dividerStyleConfigSchema.optional(),
  itemTitle: textStyleConfigSchema.optional(),
  itemSubtitle: textStyleConfigSchema.optional(),
  body: textStyleConfigSchema.optional(),
  bulletStyle: bulletStyleSchema.optional(),
  itemHeaderLayout: itemHeaderLayoutSchema.optional(),
  marginTop: z.number().min(0).max(60).optional(),
  marginBottom: z.number().min(0).max(60).optional(),
  itemGap: z.number().min(0).max(48).optional(),
  keepItemsTogether: z.boolean().optional(),
});

const resolvedSectionStyleSchema = z.object({
  title: resolvedTextStyleSchema,
  divider: resolvedDividerStyleSchema,
  itemTitle: resolvedTextStyleSchema,
  itemSubtitle: resolvedTextStyleSchema,
  body: resolvedTextStyleSchema,
  bulletStyle: bulletStyleSchema,
  itemHeaderLayout: itemHeaderLayoutSchema,
  marginTop: z.number().min(0).max(60),
  marginBottom: z.number().min(0).max(60),
  itemGap: z.number().min(0).max(48),
  keepItemsTogether: z.boolean(),
});

const richListItemSchema = z.object({
  id: z.string().min(1),
  html: z.string(),
  visible: z.boolean(),
});

const headerSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('header'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    name: z.string(),
    subtitle: z.string().optional(),
    separator: headerSeparatorSchema,
    rows: z.array(
      z.object({
        id: z.string().min(1),
        visible: z.boolean(),
        items: z.array(
          z.object({
            id: z.string().min(1),
            text: z.string(),
            visible: z.boolean(),
            href: z.string().optional(),
          }),
        ),
      }),
    ),
  }),
});

const richListSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('rich-list'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    items: z.array(richListItemSchema),
    html: z.string().optional(),
  }),
});

const experienceSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('experience'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    items: z.array(
      z.object({
        id: z.string().min(1),
        organization: z.string(),
        dateRange: z.string(),
        role: z.string(),
        location: z.string().optional(),
        visible: z.boolean(),
        bullets: z.array(richListItemSchema),
        contentHtml: z.string().optional(),
      }),
    ),
  }),
});

const projectSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('project'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    items: z.array(
      z.object({
        id: z.string().min(1),
        name: z.string(),
        dateRange: z.string(),
        role: z.string(),
        visible: z.boolean(),
        metaFields: z.array(
          z.object({
            id: z.string().min(1),
            label: z.string(),
            valueHtml: z.string(),
            visible: z.boolean(),
          }),
        ),
        bullets: z.array(richListItemSchema),
        contentHtml: z.string().optional(),
      }),
    ),
  }),
});

const educationSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('education'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    items: z.array(
      z.object({
        id: z.string().min(1),
        school: z.string(),
        dateRange: z.string(),
        major: z.string(),
        location: z.string(),
        extraHtml: z.string().optional(),
        visible: z.boolean(),
      }),
    ),
  }),
});

const customTextSectionSchema = z.object({
  id: z.string().min(1),
  type: z.literal('custom-text'),
  title: z.string(),
  showTitle: z.boolean(),
  visible: z.boolean(),
  styleOverride: sectionStyleOverrideSchema.optional(),
  data: z.object({
    html: z.string(),
  }),
});

export const resumeSectionSchema = z.discriminatedUnion('type', [
  headerSectionSchema,
  richListSectionSchema,
  experienceSectionSchema,
  projectSectionSchema,
  educationSectionSchema,
  customTextSectionSchema,
]);

export const globalThemeSchema = z.object({
  fontFamily: z.string().min(1),
  pageMarginTop: z.number().min(4).max(40),
  pageMarginBottom: z.number().min(4).max(40),
  pageMarginX: z.number().min(4).max(40),
  primaryColor: z.string().min(1),
  textColor: z.string().min(1),
  mutedColor: z.string().min(1),
  accentColor: z.string().min(1),
  compactness: compactnessSchema,
  defaultSectionStyle: resolvedSectionStyleSchema,
  defaultHeaderStyle: sectionStyleOverrideSchema,
});

export const resumeDocumentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  templateId: z.string().min(1),
  createdAt: z.number(),
  updatedAt: z.number(),
  globalTheme: globalThemeSchema,
  sections: z.array(resumeSectionSchema),
});

export const resumeTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  isBuiltin: z.boolean(),
  tags: z.array(z.string()),
  createdAt: z.number(),
  defaultTheme: globalThemeSchema,
  defaultSections: z.array(resumeSectionSchema),
});

export const persistedAppStateSchema = z.object({
  schemaVersion: z.literal(1),
  activeResumeId: z.string().min(1),
  resumes: z.record(z.string(), resumeDocumentSchema),
  customTemplates: z.array(resumeTemplateSchema),
});

export function parseResumeDocument(
  raw: unknown,
): { ok: true; data: ResumeDocument } | { ok: false; error: string } {
  const result = resumeDocumentSchema.safeParse(raw);
  if (result.success) {
    return { ok: true, data: result.data };
  }
  const firstIssue = result.error.issues[0];
  const path = firstIssue?.path.join('.') || 'root';
  return {
    ok: false,
    error: `简历 JSON 格式校验失败（${path}）：${firstIssue?.message ?? '未知错误'}`,
  };
}

export function parsePersistedState(
  raw: unknown,
): PersistedAppState | null {
  const result = persistedAppStateSchema.safeParse(raw);
  return result.success ? result.data : null;
}
