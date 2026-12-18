import { useEffect, useRef } from 'react';
import { Glass } from 'glisse';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';

export function GlassToast() {
  const toast = useUIStore((s) => s.toast);
  const clearToast = useUIStore((s) => s.clearToast);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!toast) return;
    const el = popoverRef.current;
    if (el && typeof el.showPopover === 'function') {
      try {
        if (!el.matches(':popover-open')) {
          el.showPopover();
        }
      } catch {
        // Fallback to standard fixed positioning
      }
    }

    const timer = setTimeout(() => {
      clearToast();
    }, 3200);
    return () => {
      clearTimeout(timer);
      if (el && typeof el.hidePopover === 'function') {
        try {
          if (el.matches(':popover-open')) {
            el.hidePopover();
          }
        } catch {
          // Ignore
        }
      }
    };
  }, [toast, clearToast]);

  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  const iconColor =
    toast.tone === 'success'
      ? '#34c759'
      : toast.tone === 'error'
        ? '#ff383c'
        : '#007aff';

  return (
    <div
      ref={popoverRef}
      popover="manual"
      role="status"
      aria-live="polite"
      className="studio-chrome fixed top-[68px] left-1/2 z-50 m-0 -translate-x-1/2 overflow-visible border-0 bg-transparent p-0"
    >
      <Glass
        variant="regular"
        className="studio-glass-pill flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium"
      >
        <Icon className="h-4 w-4 shrink-0" style={{ color: iconColor }} />
        <span>{toast.text}</span>
      </Glass>
    </div>
  );
}
