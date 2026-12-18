import { useEffect } from 'react';
import { exportResumeToPdf } from '@/core/exportImport';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/**
 * 全局快捷键：
 * - Ctrl/Cmd + Z: 撤销（输入框/富文本内让位原生文本撤销）
 * - Ctrl/Cmd + Shift + Z / Ctrl + Y: 重做
 * - Ctrl/Cmd + \: 切换纯净预览模式
 * - Ctrl/Cmd + P: 触发带简历文件名的 1:1 矢量 PDF 导出
 * - Ctrl/Cmd + S: 拦截浏览器保存网页，提示已本地自动保存
 */
export function useGlobalShortcuts() {
  const resume = useActiveResume();
  const togglePreviewOnly = useUIStore((s) => s.togglePreviewOnly);
  const showToast = useUIStore((s) => s.showToast);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      const key = e.key.toLowerCase();

      if (key === '\\') {
        e.preventDefault();
        togglePreviewOnly();
        return;
      }

      if (key === 'p') {
        e.preventDefault();
        exportResumeToPdf(resume.name);
        return;
      }

      if (key === 's') {
        e.preventDefault();
        showToast('所有修改已实时自动保存至本地浏览器', 'info');
        return;
      }

      if (isEditableElement(e.target)) return;

      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useResumeStore.temporal.getState().undo();
        return;
      }

      if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        useResumeStore.temporal.getState().redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resume.name, togglePreviewOnly, showToast]);
}
