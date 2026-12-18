import type { MeasurableSliceMeta } from '@/core/pagination';
import { resolveSectionStyle } from '@/core/styleResolver';
import type {
  EducationItem,
  ExperienceItem,
  GlobalThemeConfig,
  HeaderSection,
  ProjectItem,
  ProjectMetaField,
  ResolvedSectionStyle,
  ResumeSection,
  RichListItem,
} from '@/types/resume';

export type ResumeSlicePayload =
  | {
      kind: 'header';
      section: HeaderSection;
    }
  | {
      kind: 'section-title';
      title: string;
    }
  | {
      kind: 'bullet';
      item: RichListItem;
      bulletNumber: number;
    }
  | {
      kind: 'experience-head';
      item: ExperienceItem;
    }
  | {
      kind: 'experience-whole';
      item: ExperienceItem;
    }
  | {
      kind: 'project-head';
      item: ProjectItem;
    }
  | {
      kind: 'project-meta';
      meta: ProjectMetaField;
    }
  | {
      kind: 'project-whole';
      item: ProjectItem;
    }
  | {
      kind: 'education-item';
      item: EducationItem;
    }
  | {
      kind: 'custom-text';
      html: string;
    };

export interface ResumeSlice extends MeasurableSliceMeta {
  section: ResumeSection;
  sectionIndex: number;
  resolvedStyle: ResolvedSectionStyle;
  payload: ResumeSlicePayload;
}

const BULLET_GAP_PX = 4;

/**
 * 将当前简历的所有可见模块拆解为原子可分页切片序列。
 * 每个切片携带精确的段前间距（spaceBefore）和防孤立标记（keepWithNext），
 * 让长项目/长经历自然跨页且永不截断文字行，同时保证每页具备完整上下左右页边距。
 */
export function buildResumeSlices(
  sections: ResumeSection[],
  globalTheme: GlobalThemeConfig,
): ResumeSlice[] {
  const slices: ResumeSlice[] = [];
  let prevSectionMarginBottom = 0;

  sections.forEach((section, sectionIndex) => {
    if (!section.visible) return;

    const resolvedStyle = resolveSectionStyle(
      globalTheme,
      section.type,
      section.styleOverride,
    );

    const sectionStartGap =
      slices.length === 0
        ? 0
        : Math.max(prevSectionMarginBottom, resolvedStyle.marginTop);

    const pushSlice = (
      id: string,
      payload: ResumeSlicePayload,
      spaceBefore: number,
      keepWithNext = false,
    ) => {
      slices.push({
        id,
        sectionId: section.id,
        section,
        sectionIndex,
        resolvedStyle,
        payload,
        spaceBefore,
        keepWithNext,
      });
    };

    const hasTitleHeader = section.type !== 'header' && section.showTitle;
    let usedSectionTopGap = false;

    const consumeSectionTopGap = (fallbackGap: number): number => {
      if (!usedSectionTopGap) {
        usedSectionTopGap = true;
        return sectionStartGap;
      }
      return fallbackGap;
    };

    if (hasTitleHeader) {
      pushSlice(
        `${section.id}__title`,
        { kind: 'section-title', title: section.title },
        consumeSectionTopGap(0),
        true,
      );
    }

    const firstContentGap = hasTitleHeader
      ? resolvedStyle.divider.marginBottom
      : consumeSectionTopGap(0);

    switch (section.type) {
      case 'header': {
        pushSlice(
          `${section.id}__header`,
          { kind: 'header', section },
          consumeSectionTopGap(0),
          false,
        );
        break;
      }

      case 'rich-list': {
        const visibleItems = section.data.items.filter((item) => item.visible);
        visibleItems.forEach((item, idx) => {
          pushSlice(
            `${section.id}__li_${item.id}`,
            { kind: 'bullet', item, bulletNumber: idx + 1 },
            idx === 0 ? firstContentGap : BULLET_GAP_PX,
            false,
          );
        });
        break;
      }

      case 'experience': {
        const visibleItems = section.data.items.filter((item) => item.visible);
        visibleItems.forEach((item, itemIdx) => {
          const itemTopGap = itemIdx === 0 ? firstContentGap : resolvedStyle.itemGap;

          if (resolvedStyle.keepItemsTogether) {
            pushSlice(
              `${section.id}__exp_${item.id}`,
              { kind: 'experience-whole', item },
              itemTopGap,
              false,
            );
            return;
          }

          const visibleBullets = item.bullets.filter((b) => b.visible);
          pushSlice(
            `${section.id}__exp_head_${item.id}`,
            { kind: 'experience-head', item },
            itemTopGap,
            visibleBullets.length > 0,
          );

          visibleBullets.forEach((bullet, bIdx) => {
            pushSlice(
              `${section.id}__exp_b_${item.id}_${bullet.id}`,
              { kind: 'bullet', item: bullet, bulletNumber: bIdx + 1 },
              bIdx === 0 ? 4 : BULLET_GAP_PX,
              false,
            );
          });
        });
        break;
      }

      case 'project': {
        const visibleItems = section.data.items.filter((item) => item.visible);
        visibleItems.forEach((item, itemIdx) => {
          const itemTopGap = itemIdx === 0 ? firstContentGap : resolvedStyle.itemGap;

          if (resolvedStyle.keepItemsTogether) {
            pushSlice(
              `${section.id}__proj_${item.id}`,
              { kind: 'project-whole', item },
              itemTopGap,
              false,
            );
            return;
          }

          const visibleMetas = item.metaFields.filter((m) => m.visible);
          const visibleBullets = item.bullets.filter((b) => b.visible);

          pushSlice(
            `${section.id}__proj_head_${item.id}`,
            { kind: 'project-head', item },
            itemTopGap,
            visibleMetas.length > 0 || visibleBullets.length > 0,
          );

          visibleMetas.forEach((meta, mIdx) => {
            const isLastMeta = mIdx === visibleMetas.length - 1;
            pushSlice(
              `${section.id}__proj_meta_${item.id}_${meta.id}`,
              { kind: 'project-meta', meta },
              mIdx === 0 ? 4 : 3,
              isLastMeta && visibleBullets.length > 0,
            );
          });

          visibleBullets.forEach((bullet, bIdx) => {
            pushSlice(
              `${section.id}__proj_b_${item.id}_${bullet.id}`,
              { kind: 'bullet', item: bullet, bulletNumber: bIdx + 1 },
              bIdx === 0 ? 4 : BULLET_GAP_PX,
              false,
            );
          });
        });
        break;
      }

      case 'education': {
        const visibleItems = section.data.items.filter((item) => item.visible);
        visibleItems.forEach((item, itemIdx) => {
          pushSlice(
            `${section.id}__edu_${item.id}`,
            { kind: 'education-item', item },
            itemIdx === 0 ? firstContentGap : resolvedStyle.itemGap,
            false,
          );
        });
        break;
      }

      case 'custom-text': {
        pushSlice(
          `${section.id}__custom`,
          { kind: 'custom-text', html: section.data.html },
          firstContentGap,
          false,
        );
        break;
      }
    }

    prevSectionMarginBottom = resolvedStyle.marginBottom;
  });

  return slices;
}
