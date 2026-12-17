import { create } from 'zustand';

export type LeftSidebarTab = 'outline' | 'content';
export type RightInspectorTab = 'section' | 'global';
export type StudioTheme = 'light' | 'dark';
export type ActiveModal = 'none' | 'templates' | 'resumes' | 'save-template';

export interface UIState {
  selectedSectionId: string | null;
  leftTab: LeftSidebarTab;
  rightTab: RightInspectorTab;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  previewOnly: boolean;
  zoom: number;
  studioTheme: StudioTheme;
  activeModal: ActiveModal;
  pageCount: number;

  selectSection: (sectionId: string | null, openContentTab?: boolean) => void;
  setLeftTab: (tab: LeftSidebarTab) => void;
  setRightTab: (tab: RightInspectorTab) => void;
  setLeftCollapsed: (collapsed: boolean) => void;
  setRightCollapsed: (collapsed: boolean) => void;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  togglePreviewOnly: () => void;
  setZoom: (zoom: number) => void;
  setStudioTheme: (theme: StudioTheme) => void;
  toggleStudioTheme: () => void;
  openModal: (modal: Exclude<ActiveModal, 'none'>) => void;
  closeModal: () => void;
  setPageCount: (count: number) => void;
}

const MIN_ZOOM = 50;
const MAX_ZOOM = 150;

export const useUIStore = create<UIState>((set) => ({
  selectedSectionId: null,
  leftTab: 'outline',
  rightTab: 'section',
  leftCollapsed: false,
  rightCollapsed: false,
  previewOnly: false,
  zoom: 90,
  studioTheme: 'light',
  activeModal: 'none',
  pageCount: 1,

  selectSection: (sectionId, openContentTab = false) =>
    set((state) => ({
      selectedSectionId: sectionId,
      rightTab: sectionId ? 'section' : state.rightTab,
      leftTab: sectionId && openContentTab ? 'content' : state.leftTab,
    })),

  setLeftTab: (leftTab) => set({ leftTab }),
  setRightTab: (rightTab) => set({ rightTab }),
  setLeftCollapsed: (leftCollapsed) => set({ leftCollapsed }),
  setRightCollapsed: (rightCollapsed) => set({ rightCollapsed }),
  toggleLeftSidebar: () =>
    set((state) => ({ leftCollapsed: !state.leftCollapsed, previewOnly: false })),
  toggleRightSidebar: () =>
    set((state) => ({ rightCollapsed: !state.rightCollapsed, previewOnly: false })),
  togglePreviewOnly: () =>
    set((state) => ({ previewOnly: !state.previewOnly })),

  setZoom: (zoom) =>
    set({ zoom: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom))) }),

  setStudioTheme: (studioTheme) => set({ studioTheme }),
  toggleStudioTheme: () =>
    set((state) => ({
      studioTheme: state.studioTheme === 'light' ? 'dark' : 'light',
    })),

  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: 'none' }),
  setPageCount: (pageCount) => set({ pageCount: Math.max(1, pageCount) }),
}));
