import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/useUIStore';

interface InspectorGroupProps {
  title: string;
  /** 传入后将展开/收起状态持久化到 UI Store 与 localStorage，切 Tab 或刷新后自动还原 */
  storageKey?: string;
  defaultOpen?: boolean;
  customized?: boolean;
  children: ReactNode;
}

/** 可折叠样式属性分组，支持记忆展开状态、蓝色自定义指示点与平滑高度过渡 */
export function InspectorGroup({
  title,
  storageKey,
  defaultOpen = true,
  customized = false,
  children,
}: InspectorGroupProps) {
  const storedOpen = useUIStore((s) =>
    storageKey ? s.inspectorGroups[storageKey] : undefined,
  );
  const setInspectorGroupOpen = useUIStore((s) => s.setInspectorGroupOpen);
  const [localOpen, setLocalOpen] = useState(defaultOpen);

  const open = storageKey ? (storedOpen ?? defaultOpen) : localOpen;

  const handleToggle = () => {
    if (storageKey) {
      setInspectorGroupOpen(storageKey, !open);
    } else {
      setLocalOpen((prev) => !prev);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={handleToggle}
        className="flex w-full cursor-pointer items-center justify-between gap-2 bg-muted/40 px-3 py-2 text-left select-none transition-colors hover:bg-muted/80"
      >
        <div className="flex items-center gap-1.5">
          <ChevronRight
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150',
              open && 'rotate-90 text-foreground',
            )}
          />
          <span className="text-[12px] font-semibold text-foreground">
            {title}
          </span>
          {customized && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-[var(--geist-blue)]"
              title="此分组存在模块独立自定义样式"
            />
          )}
        </div>
      </button>

      <div
        className="grid transition-[grid-template-rows,opacity] duration-200 ease-out"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          opacity: open ? 1 : 0,
        }}
        aria-hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className="space-y-2.5 border-t border-border px-3 pt-2.5 pb-3"
            style={{ pointerEvents: open ? 'auto' : 'none' }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
