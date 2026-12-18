import { create } from 'zustand';

export type SidebarMode = 'modules' | 'global';
export type SectionPanelTab = 'content' | 'style';
export type StudioTheme = 'system' | 'light' | 'dark';
export type ActiveModal = 'none' | 'templates' | 'resumes' | 'save-template';

const THEME_STORAGE_KEY = 'resume-studio-theme';
const INSPECTOR_GROUPS_STORAGE_KEY = 'resume-studio-inspector-groups';
const SIDEBAR_WIDTH_STORAGE_KEY = 'resume-studio-sidebar-width';
const ONBOARDING_SEEN_STORAGE_KEY = 'resume-studio-onboarding-v1';

export function hasSeenOnboarding(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(ONBOARDING_SEEN_STORAGE_KEY) === '1';
  } catch {
    return true;
  }
}

function persistOnboardingSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ONBOARDING_SEEN_STORAGE_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
}

export const SIDEBAR_MIN_WIDTH = 340;
export const SIDEBAR_MAX_WIDTH = 600;
export const SIDEBAR_DEFAULT_WIDTH = 600;

function readInitialSidebarWidth(): number {
  if (typeof window === 'undefined') return SIDEBAR_DEFAULT_WIDTH;
  try {
    const raw = window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY);
    if (raw) {
      const n = Number(raw);
      if (Number.isFinite(n)) {
        return Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, Math.round(n)));
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return SIDEBAR_DEFAULT_WIDTH;
}

function persistSidebarWidth(width: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(width));
  } catch {
    // Ignore storage access errors
  }
}

function readInitialInspectorGroups(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(INSPECTOR_GROUPS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const result: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'boolean') result[k] = v;
      }
      return result;
    }
  } catch {
    // Ignore storage access or parse errors
  }
  return {};
}

function persistInspectorGroups(groups: Record<string, boolean>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      INSPECTOR_GROUPS_STORAGE_KEY,
      JSON.stringify(groups),
    );
  } catch {
    // Ignore storage access errors
  }
}

function readInitialTheme(): StudioTheme {
  if (typeof window === 'undefined') return 'system';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function persistTheme(theme: StudioTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage access errors
  }
}

export interface UIState {
  selectedSectionId: string | null;
  sidebarMode: SidebarMode;
  sectionTabs: Record<string, SectionPanelTab>;
  inspectorGroups: Record<string, boolean>;
  sidebarWidth: number;
  sidebarCollapsed: boolean;
  previewOnly: boolean;
  zoom: number;
  studioTheme: StudioTheme;
  activeModal: ActiveModal;
  onboardingOpen: boolean;
  onboardingStep: number;
  pageCount: number;
  toast: { id: number; text: string; tone: 'info' | 'success' | 'error' } | null;

  selectSection: (sectionId: string | null) => void;
  toggleSectionExpanded: (sectionId: string) => void;
  setSidebarMode: (mode: SidebarMode) => void;
  setSectionPanelTab: (sectionId: string, tab: SectionPanelTab) => void;
  setInspectorGroupOpen: (key: string, open: boolean) => void;
  setSidebarWidth: (width: number) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  togglePreviewOnly: () => void;
  setZoom: (zoom: number) => void;
  setStudioTheme: (theme: StudioTheme) => void;
  toggleStudioTheme: () => void;
  openModal: (modal: Exclude<ActiveModal, 'none'>) => void;
  closeModal: () => void;
  startOnboarding: () => void;
  setOnboardingStep: (step: number) => void;
  finishOnboarding: () => void;
  setPageCount: (count: number) => void;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  clearToast: () => void;
}

const MIN_ZOOM = 50;
const MAX_ZOOM = 150;
const THEME_CYCLE: StudioTheme[] = ['system', 'light', 'dark'];

export const useUIStore = create<UIState>((set) => ({
  selectedSectionId: null,
  sidebarMode: 'modules',
  sectionTabs: {},
  inspectorGroups: readInitialInspectorGroups(),
  sidebarWidth: readInitialSidebarWidth(),
  sidebarCollapsed: false,
  previewOnly: false,
  zoom: 95,
  studioTheme: readInitialTheme(),
  activeModal: 'none',
  onboardingOpen: false,
  onboardingStep: 0,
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
  setInspectorGroupOpen: (key, open) =>
    set((state) => {
      const next = { ...state.inspectorGroups, [key]: open };
      persistInspectorGroups(next);
      return { inspectorGroups: next };
    }),
  setSidebarWidth: (width) => {
    const clamped = Math.min(
      SIDEBAR_MAX_WIDTH,
      Math.max(SIDEBAR_MIN_WIDTH, Math.round(width)),
    );
    persistSidebarWidth(clamped);
    set({ sidebarWidth: clamped });
  },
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

  setStudioTheme: (studioTheme) => {
    persistTheme(studioTheme);
    set({ studioTheme });
  },
  toggleStudioTheme: () =>
    set((state) => {
      const next =
        THEME_CYCLE[(THEME_CYCLE.indexOf(state.studioTheme) + 1) % THEME_CYCLE.length];
      persistTheme(next);
      return { studioTheme: next };
    }),

  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: 'none' }),
  startOnboarding: () =>
    set({
      activeModal: 'none',
      previewOnly: false,
      sidebarCollapsed: false,
      sidebarMode: 'modules',
      onboardingOpen: true,
      onboardingStep: 0,
    }),
  setOnboardingStep: (onboardingStep) => set({ onboardingStep }),
  finishOnboarding: () => {
    persistOnboardingSeen();
    set({ onboardingOpen: false, onboardingStep: 0 });
  },
  setPageCount: (pageCount) => set({ pageCount: Math.max(1, pageCount) }),
  showToast: (text, tone = 'info') =>
    set({ toast: { id: Date.now(), text, tone } }),
  clearToast: () => set({ toast: null }),
}));
