import type { ResumeTemplate } from '@/types/resume';
import {
  CLASSIC_MINIMAL_TEMPLATE,
  CLASSIC_MINIMAL_TEMPLATE_ID,
  createResumeFromTemplate,
} from './classicMinimal';
import {
  LEFT_ALIGNED_MODERN_TEMPLATE,
  PURE_WHITESPACE_TEMPLATE,
} from './variants';

export const BUILTIN_TEMPLATES: ResumeTemplate[] = [
  CLASSIC_MINIMAL_TEMPLATE,
  LEFT_ALIGNED_MODERN_TEMPLATE,
  PURE_WHITESPACE_TEMPLATE,
];

export function getAllTemplates(
  customTemplates: ResumeTemplate[] = [],
): ResumeTemplate[] {
  return [...BUILTIN_TEMPLATES, ...customTemplates];
}

export function getTemplateById(
  id: string,
  customTemplates: ResumeTemplate[] = [],
): ResumeTemplate | undefined {
  return getAllTemplates(customTemplates).find((tpl) => tpl.id === id);
}

export {
  CLASSIC_MINIMAL_TEMPLATE,
  CLASSIC_MINIMAL_TEMPLATE_ID,
  LEFT_ALIGNED_MODERN_TEMPLATE,
  PURE_WHITESPACE_TEMPLATE,
  createResumeFromTemplate,
};
export {
  createBlankSampleSections,
  createEmptySection,
  createId,
  createReferenceResumeSections,
  createTemplatePreviewSections,
} from './sampleData';
