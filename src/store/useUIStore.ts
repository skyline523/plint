import { create } from 'zustand';

export type SidebarMode = 'modules' | 'global';
export type SectionPanelTab = 'content' | 'style';
export type StudioTheme = 'light' | 'dark';
export type ActiveModal = 'none' | 'templates' | 'resumes' | 'save-template';

export interface UIState {
  selectedSectionId: string | null;
  sidebarMode: SidebarMode;
  sectionTabs: Record<string, SectionPanelTab>;
  sidebarCollapsed: boolean;
  previewOnly: boolean;
  zoom: number;
  studioTheme: StudioTheme;
  activeModal: ActiveModal;
  pageCount: number;
  toast: { id: number; text: string; tone: 'info' | 'success' | 'error' } | null;

  selectSection: (sectionId: string | null) => void;
  toggleSectionExpanded: (sectionId: string) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  setSectionPanelTab: (sectionId: string, tab: SectionPanelTab) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  togglePreviewOnly: () => void;
  setZoom: (zoom: number) => void;
  setStudioTheme: (theme: StudioTheme) => void;
  toggleStudioTheme: () => void;
  openModal: (modal: Exclude<ActiveModal, 'none'>) => void;
  closeModal: () => void;
  setPageCount: (count: number) => void;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  clearToast: () => void;
}

const MIN_ZOOM = 50;
const MAX_ZOOM = 150;

export const useUIStore = create<UIState>((set) => ({
  selectedSectionId: null,
  sidebarMode: 'modules',
  sectionTabs: {},
  sidebarCollapsed: false,
  previewOnly: false,
  zoom: 95,
  studioTheme: 'light',
  activeModal: 'none',
  pageCount: 1,
  toast: null,

  selectSection: (sectionId) =>
    set((state) => ({
      selectedSectionId: sectionId,
      sidebarMode: sectionId ? 'modules' : state.sidebarMode,
    })),

  toggleSectionExpanded: (sectionId) =>
    set((state) => ({
      selectedSectionId:
        state.selectedSectionId === sectionId ? null : sectionId,
      sidebarMode: 'modules',
    })),

  setSidebarMode: (sidebarMode) => set({ sidebarMode }),
  setSectionPanelTab: (sectionId, tab) =>
    set((state) => ({
      sectionTabs: { ...state.sectionTabs, [sectionId]: tab },
    })),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  toggleSidebar: () =>
    set((state) => ({
      sidebarCollapsed: !state.sidebarCollapsed,
      previewOnly: false,
    })),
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
  showToast: (text, tone = 'info') =>
    set({ toast: { id: Date.now(), text, tone } }),
  clearToast: () => set({ toast: null }),
}));
