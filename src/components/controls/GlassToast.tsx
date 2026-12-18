import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';

/** Vercel Sonner 风格轻量提示条 */
export function GlassToast() {
  const toast = useUIStore((s) => s.toast);
  const clearToast = useUIStore((s) => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      clearToast();
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast, clearToast]);

  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  const iconClass =
    toast.tone === 'success'
      ? 'text-emerald-600 dark:text-emerald-400'
      : toast.tone === 'error'
        ? 'text-destructive'
        : 'text-foreground';

  return (
    <div
      role="status"
      aria-live="polite"
      className="studio-chrome pointer-events-none fixed top-[64px] left-1/2 z-50 -translate-x-1/2"
    >
      <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-border bg-background px-3.5 py-2 text-[12.5px] font-medium text-foreground shadow-geist-md whitespace-nowrap">
        <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
