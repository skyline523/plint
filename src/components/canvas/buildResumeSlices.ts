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
      /** 当来源于统一富文本的 <ul> / <ol> 时，强制遵循编辑器中的有序/无序类型 */
      forceListType?: 'ordered' | 'unordered';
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

export type ParsedRichBlock =
  | { kind: 'unordered-item'; html: string }
  | { kind: 'ordered-item'; html: string; index: number }
  | { kind: 'html-block'; html: string };

/**
 * 将统一富文本 HTML（段落、无序列表、有序列表等）拆分为原子可分页块：
 * 既支持在单个富文本编辑器内自由混排段落/无序/有序列表，又能在跨 A4 页时逐条平滑换页且不断行。
 */
export function parseRichHtmlToBlocks(html: string): ParsedRichBlock[] {
  const trimmed = html.trim();
  if (!trimmed) return [];
  if (typeof DOMParser === 'undefined') {
    return [{ kind: 'html-block', html: trimmed }];
  }

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const blocks: ParsedRichBlock[] = [];

  const isEmptyHtml = (raw: string) =>
    !raw || raw === '<p></p>' || raw === '<p><br></p>' || raw === '<br>';

  Array.from(doc.body.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) blocks.push({ kind: 'html-block', html: `<p>${text}</p>` });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'ul') {
      Array.from(el.children).forEach((child) => {
        if (child.tagName.toLowerCase() === 'li') {
          const inner = child.innerHTML.trim();
          if (!isEmptyHtml(inner)) {
            blocks.push({ kind: 'unordered-item', html: inner });
          }
        }
      });
      return;
    }

    if (tag === 'ol') {
      const startAttr = Number(el.getAttribute('start') || '1');
      let counter = Number.isFinite(startAttr) && startAttr >= 1 ? startAttr : 1;
      Array.from(el.children).forEach((child) => {
        if (child.tagName.toLowerCase() === 'li') {
          const inner = child.innerHTML.trim();
          if (!isEmptyHtml(inner)) {
            blocks.push({ kind: 'ordered-item', html: inner, index: counter });
            counter += 1;
          }
        }
      });
      return;
    }

    const outer = el.outerHTML.trim();
    if (!isEmptyHtml(outer)) {
      blocks.push({ kind: 'html-block', html: outer });
    }
  });

  return blocks;
}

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

    const pushRichHtmlBlocks = (
      idPrefix: string,
      html: string,
      firstGap: number,
      subsequentGap = BULLET_GAP_PX,
    ): number => {
      const blocks = parseRichHtmlToBlocks(html);
      blocks.forEach((block, idx) => {
        const gap = idx === 0 ? firstGap : subsequentGap;
        if (block.kind === 'unordered-item') {
          pushSlice(
            `${idPrefix}_ul_${idx}`,
            {
              kind: 'bullet',
              item: { id: `ul_${idx}`, html: block.html, visible: true },
              bulletNumber: idx + 1,
              forceListType: 'unordered',
            },
            gap,
            false,
          );
        } else if (block.kind === 'ordered-item') {
          pushSlice(
            `${idPrefix}_ol_${idx}`,
            {
              kind: 'bullet',
              item: { id: `ol_${idx}`, html: block.html, visible: true },
              bulletNumber: block.index,
              forceListType: 'ordered',
            },
            gap,
            false,
          );
        } else {
          pushSlice(
            `${idPrefix}_blk_${idx}`,
            { kind: 'custom-text', html: block.html },
            gap,
            false,
          );
        }
      });
      return blocks.length;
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
        if (section.data.html !== undefined) {
          pushRichHtmlBlocks(`${section.id}__rt`, section.data.html, firstContentGap);
          break;
        }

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

          if (item.contentHtml !== undefined) {
            const blocks = parseRichHtmlToBlocks(item.contentHtml);
            pushSlice(
              `${section.id}__exp_head_${item.id}`,
              { kind: 'experience-head', item },
              itemTopGap,
              blocks.length > 0,
            );
            pushRichHtmlBlocks(`${section.id}__exp_rt_${item.id}`, item.contentHtml, 4);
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

          if (item.contentHtml !== undefined) {
            const blocks = parseRichHtmlToBlocks(item.contentHtml);
            pushSlice(
              `${section.id}__proj_head_${item.id}`,
              { kind: 'project-head', item },
              itemTopGap,
              blocks.length > 0,
            );
            pushRichHtmlBlocks(`${section.id}__proj_rt_${item.id}`, item.contentHtml, 4);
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
        pushRichHtmlBlocks(`${section.id}__ct`, section.data.html, firstContentGap);
        break;
      }
    }

    prevSectionMarginBottom = resolvedStyle.marginBottom;
  });

  return slices;
}
