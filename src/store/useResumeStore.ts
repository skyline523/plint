import { create, useStore } from 'zustand';
import { temporal, type TemporalState } from 'zundo';
import type {
  CompactnessPreset,
  GlobalThemeConfig,
  PersistedAppState,
  ResumeDocument,
  ResumeSection,
  ResumeTemplate,
  SectionDataMap,
  SectionStyleOverride,
  SectionType,
} from '@/types/resume';
import {
  applyCompactnessToTheme,
  mergeOverrideIntoGlobalTheme,
  pruneSectionOverride,
} from '@/core/styleResolver';
import { createDebouncedSaver, loadPersistedState } from '@/core/storage';
import {
  CLASSIC_MINIMAL_TEMPLATE,
  createEmptySection,
  createId,
  createResumeFromTemplate,
  getTemplateById,
} from '@/templates';

function createInitialState(): {
  activeResumeId: string;
  resumes: Record<string, ResumeDocument>;
  customTemplates: ResumeTemplate[];
} {
  const initialResume = createResumeFromTemplate(CLASSIC_MINIMAL_TEMPLATE, {
    name: '我的简历（示范）',
    preset: 'sample',
  });
  return {
    activeResumeId: initialResume.id,
    resumes: { [initialResume.id]: initialResume },
    customTemplates: [],
  };
}

function updateActiveResume(
  resumes: Record<string, ResumeDocument>,
  activeResumeId: string,
  updater: (doc: ResumeDocument) => ResumeDocument,
): Record<string, ResumeDocument> {
  const current = resumes[activeResumeId];
  if (!current) return resumes;
  const updated = updater(current);
  return {
    ...resumes,
    [activeResumeId]: {
      ...updated,
      updatedAt: Date.now(),
    },
  };
}

function mergeStyleOverride(
  current: SectionStyleOverride | undefined,
  patch: SectionStyleOverride,
): SectionStyleOverride | undefined {
  const merged: SectionStyleOverride = {
    ...current,
    ...patch,
    title: patch.title ? { ...current?.title, ...patch.title } : current?.title,
    divider: patch.divider
      ? { ...current?.divider, ...patch.divider }
      : current?.divider,
    itemTitle: patch.itemTitle
      ? { ...current?.itemTitle, ...patch.itemTitle }
      : current?.itemTitle,
    itemSubtitle: patch.itemSubtitle
      ? { ...current?.itemSubtitle, ...patch.itemSubtitle }
      : current?.itemSubtitle,
    body: patch.body ? { ...current?.body, ...patch.body } : current?.body,
  };
  return pruneSectionOverride(merged);
}

export interface ResumeStoreState {
  isHydrated: boolean;
  activeResumeId: string;
  resumes: Record<string, ResumeDocument>;
  customTemplates: ResumeTemplate[];

  /* 生命周期与持久化 */
  hydrate: () => Promise<void>;

  /* 多简历管理 */
  setActiveResume: (resumeId: string) => void;
  createResume: (options?: {
    templateId?: string;
    name?: string;
    preset?: 'sample' | 'blank' | 'template-default';
  }) => string;
  duplicateResume: (resumeId: string) => string | null;
  renameResume: (resumeId: string, name: string) => void;
  deleteResume: (resumeId: string) => void;
  importResume: (doc: ResumeDocument) => string;

  /* 全局主题与页面样式 */
  updateGlobalTheme: (patch: Partial<GlobalThemeConfig>) => void;
  updateGlobalDefaultSectionStyle: (patch: SectionStyleOverride) => void;
  setCompactnessPreset: (preset: CompactnessPreset) => void;

  /* 模块增删改查与排序 */
  addSection: (type: SectionType, insertAfterId?: string) => string;
  updateSectionMeta: (
    sectionId: string,
    patch: Partial<Pick<ResumeSection, 'title' | 'showTitle' | 'visible'>>,
  ) => void;
  updateSectionData: <T extends SectionType>(
    sectionId: string,
    updater: (prev: SectionDataMap[T]) => SectionDataMap[T],
  ) => void;
  toggleSectionVisibility: (sectionId: string) => void;
  duplicateSection: (sectionId: string) => string | null;
  removeSection: (sectionId: string) => void;
  reorderSections: (fromIndex: number, toIndex: number) => void;

  /* 模块级精细样式自定义 */
  updateSectionStyle: (sectionId: string, patch: SectionStyleOverride) => void;
  resetSectionStyle: (sectionId: string) => void;
  resetAllBodySectionStyles: () => void;
  syncSectionStyleToAll: (sectionId: string) => void;

  /* 模板库操作 */
  applyTemplate: (
    templateId: string,
    options?: { resetSectionOverrides?: boolean },
  ) => void;
  saveCurrentAsTemplate: (name: string, description: string) => string | null;
  renameCustomTemplate: (templateId: string, name: string) => void;
  deleteCustomTemplate: (templateId: string) => void;
}

type UndoableSlice = Pick<ResumeStoreState, 'resumes'>;

const initial = createInitialState();

export const useResumeStore = create<ResumeStoreState>()(
  temporal(
    (set, get) => ({
      isHydrated: false,
      activeResumeId: initial.activeResumeId,
      resumes: initial.resumes,
      customTemplates: initial.customTemplates,

      hydrate: async () => {
        const persisted = await loadPersistedState();
        if (persisted && persisted.resumes[persisted.activeResumeId]) {
          set({
            activeResumeId: persisted.activeResumeId,
            resumes: persisted.resumes,
            customTemplates: persisted.customTemplates,
            isHydrated: true,
          });
        } else {
          set({ isHydrated: true });
        }
        useResumeStore.temporal.getState().clear();
      },

      setActiveResume: (resumeId) => {
        if (!get().resumes[resumeId]) return;
        set({ activeResumeId: resumeId });
        useResumeStore.temporal.getState().clear();
      },

      createResume: (options) => {
        const { customTemplates } = get();
        const template =
          (options?.templateId
            ? getTemplateById(options.templateId, customTemplates)
            : undefined) ?? CLASSIC_MINIMAL_TEMPLATE;
        const doc = createResumeFromTemplate(template, {
          name: options?.name,
          preset: options?.preset,
        });
        set((state) => ({
          activeResumeId: doc.id,
          resumes: { ...state.resumes, [doc.id]: doc },
        }));
        useResumeStore.temporal.getState().clear();
        return doc.id;
      },

      duplicateResume: (resumeId) => {
        const source = get().resumes[resumeId];
        if (!source) return null;
        const now = Date.now();
        const copy: ResumeDocument = {
          ...structuredClone(source),
          id: createId('resume'),
          name: `${source.name}（副本）`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          activeResumeId: copy.id,
          resumes: { ...state.resumes, [copy.id]: copy },
        }));
        return copy.id;
      },

      renameResume: (resumeId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => {
          const target = state.resumes[resumeId];
          if (!target) return state;
          return {
            resumes: {
              ...state.resumes,
              [resumeId]: { ...target, name: trimmed, updatedAt: Date.now() },
            },
          };
        });
      },

      deleteResume: (resumeId) => {
        set((state) => {
          const ids = Object.keys(state.resumes);
          if (ids.length <= 1 || !state.resumes[resumeId]) return state;
          const nextResumes = { ...state.resumes };
          delete nextResumes[resumeId];
          const nextActiveId =
            state.activeResumeId === resumeId
              ? Object.keys(nextResumes)[0]
              : state.activeResumeId;
          return {
            resumes: nextResumes,
            activeResumeId: nextActiveId,
          };
        });
      },

      importResume: (doc) => {
        const now = Date.now();
        const imported: ResumeDocument = {
          ...structuredClone(doc),
          id: createId('resume'),
          updatedAt: now,
        };
        set((state) => ({
          activeResumeId: imported.id,
          resumes: { ...state.resumes, [imported.id]: imported },
        }));
        useResumeStore.temporal.getState().clear();
        return imported.id;
      },

      updateGlobalTheme: (patch) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              globalTheme: { ...doc.globalTheme, ...patch },
            }),
          ),
        }));
      },

      updateGlobalDefaultSectionStyle: (patch) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              globalTheme: mergeOverrideIntoGlobalTheme(doc.globalTheme, patch),
            }),
          ),
        }));
      },

      setCompactnessPreset: (preset) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              globalTheme: applyCompactnessToTheme(doc.globalTheme, preset),
            }),
          ),
        }));
      },

      addSection: (type, insertAfterId) => {
        const newSection = createEmptySection(type);
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => {
              const sections = [...doc.sections];
              if (insertAfterId) {
                const idx = sections.findIndex((s) => s.id === insertAfterId);
                if (idx >= 0) {
                  sections.splice(idx + 1, 0, newSection);
                  return { ...doc, sections };
                }
              }
              sections.push(newSection);
              return { ...doc, sections };
            },
          ),
        }));
        return newSection.id;
      },

      updateSectionMeta: (sectionId, patch) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) =>
                section.id === sectionId ? { ...section, ...patch } : section,
              ),
            }),
          ),
        }));
      },

      updateSectionData: (sectionId, updater) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) => {
                if (section.id !== sectionId) return section;
                const nextData = updater(section.data as never);
                return { ...section, data: nextData } as ResumeSection;
              }),
            }),
          ),
        }));
      },

      toggleSectionVisibility: (sectionId) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) =>
                section.id === sectionId
                  ? { ...section, visible: !section.visible }
                  : section,
              ),
            }),
          ),
        }));
      },

      duplicateSection: (sectionId) => {
        const active = get().resumes[get().activeResumeId];
        if (!active) return null;
        const idx = active.sections.findIndex((s) => s.id === sectionId);
        if (idx < 0) return null;
        const copy: ResumeSection = {
          ...structuredClone(active.sections[idx]),
          id: createId('sec'),
          title: `${active.sections[idx].title}（副本）`,
        };
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => {
              const sections = [...doc.sections];
              sections.splice(idx + 1, 0, copy);
              return { ...doc, sections };
            },
          ),
        }));
        return copy.id;
      },

      removeSection: (sectionId) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.filter((s) => s.id !== sectionId),
            }),
          ),
        }));
      },

      reorderSections: (fromIndex, toIndex) => {
        if (fromIndex === toIndex) return;
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => {
              if (
                fromIndex < 0 ||
                toIndex < 0 ||
                fromIndex >= doc.sections.length ||
                toIndex >= doc.sections.length
              ) {
                return doc;
              }
              const sections = [...doc.sections];
              const [moved] = sections.splice(fromIndex, 1);
              sections.splice(toIndex, 0, moved);
              return { ...doc, sections };
            },
          ),
        }));
      },

      updateSectionStyle: (sectionId, patch) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) => {
                if (section.id !== sectionId) return section;
                return {
                  ...section,
                  styleOverride: mergeStyleOverride(section.styleOverride, patch),
                };
              }),
            }),
          ),
        }));
      },

      resetSectionStyle: (sectionId) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) =>
                section.id === sectionId
                  ? { ...section, styleOverride: undefined }
                  : section,
              ),
            }),
          ),
        }));
      },

      resetAllBodySectionStyles: () => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              sections: doc.sections.map((section) =>
                section.type === 'header'
                  ? section
                  : { ...section, styleOverride: undefined },
              ),
            }),
          ),
        }));
      },

      syncSectionStyleToAll: (sectionId) => {
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => {
              const source = doc.sections.find((s) => s.id === sectionId);
              if (!source?.styleOverride) return doc;
              const nextTheme = mergeOverrideIntoGlobalTheme(
                doc.globalTheme,
                source.styleOverride,
              );
              return {
                ...doc,
                globalTheme: nextTheme,
                sections: doc.sections.map((s) =>
                  s.type === 'header' ? s : { ...s, styleOverride: undefined },
                ),
              };
            },
          ),
        }));
      },

      applyTemplate: (templateId, options) => {
        const target = getTemplateById(templateId, get().customTemplates);
        if (!target) return;
        const resetOverrides = options?.resetSectionOverrides ?? true;
        set((state) => ({
          resumes: updateActiveResume(
            state.resumes,
            state.activeResumeId,
            (doc) => ({
              ...doc,
              templateId: target.id,
              globalTheme: structuredClone(target.defaultTheme),
              sections: resetOverrides
                ? doc.sections.map((s) => ({ ...s, styleOverride: undefined }))
                : doc.sections,
            }),
          ),
        }));
      },

      saveCurrentAsTemplate: (name, description) => {
        const active = get().resumes[get().activeResumeId];
        if (!active || !name.trim()) return null;
        const tpl: ResumeTemplate = {
          id: createId('tpl'),
          name: name.trim(),
          description: description.trim() || '自定义简历模板',
          isBuiltin: false,
          tags: ['我的模板'],
          createdAt: Date.now(),
          defaultTheme: structuredClone(active.globalTheme),
          defaultSections: structuredClone(active.sections),
        };
        set((state) => ({
          customTemplates: [tpl, ...state.customTemplates],
        }));
        return tpl.id;
      },

      renameCustomTemplate: (templateId, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((state) => ({
          customTemplates: state.customTemplates.map((tpl) =>
            tpl.id === templateId ? { ...tpl, name: trimmed } : tpl,
          ),
        }));
      },

      deleteCustomTemplate: (templateId) => {
        set((state) => ({
          customTemplates: state.customTemplates.filter(
            (tpl) => tpl.id !== templateId,
          ),
        }));
      },
    }),
    {
      limit: 60,
      partialize: (state): UndoableSlice => ({
        resumes: state.resumes,
      }),
      equality: (past, current) => past.resumes === current.resumes,
    },
  ),
);

/** 便捷选择器：获取当前编辑中的简历文档 */
export function useActiveResume(): ResumeDocument {
  return useResumeStore(
    (state) =>
      state.resumes[state.activeResumeId] ?? Object.values(state.resumes)[0],
  );
}

/** 响应式订阅 Undo / Redo 历史状态 */
export function useResumeHistory<T>(
  selector: (state: TemporalState<UndoableSlice>) => T,
): T {
  return useStore(useResumeStore.temporal, selector);
}

/* 自动防抖持久化：仅在完成 hydrate 之后激活，避免覆盖已有本地数据 */
const debouncedSave = createDebouncedSaver(400);

useResumeStore.subscribe((state, prevState) => {
  if (!state.isHydrated) return;
  if (
    state.resumes === prevState.resumes &&
    state.activeResumeId === prevState.activeResumeId &&
    state.customTemplates === prevState.customTemplates
  ) {
    return;
  }
  const payload: PersistedAppState = {
    schemaVersion: 1,
    activeResumeId: state.activeResumeId,
    resumes: state.resumes,
    customTemplates: state.customTemplates,
  };
  debouncedSave(payload);
});
