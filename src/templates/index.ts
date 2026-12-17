import type { ResumeTemplate } from '@/types/resume';
import {
  CLASSIC_MINIMAL_TEMPLATE,
  CLASSIC_MINIMAL_TEMPLATE_ID,
  createResumeFromTemplate,
} from './classicMinimal';

export const BUILTIN_TEMPLATES: ResumeTemplate[] = [CLASSIC_MINIMAL_TEMPLATE];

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
  createResumeFromTemplate,
};
export {
  createBlankSampleSections,
  createEmptySection,
  createId,
  createReferenceResumeSections,
} from './sampleData';
