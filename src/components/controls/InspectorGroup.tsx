import { useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

interface InspectorGroupProps {
  title: string;
  defaultOpen?: boolean;
  customized?: boolean;
  children: ReactNode;
}

/** 可折叠样式属性分组，支持显示“已自定义”蓝色指示点与平滑高度过渡 */
export function InspectorGroup({
  title,
  defaultOpen = true,
  customized = false,
  children,
}: InspectorGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className="overflow-hidden rounded-xl border"
      style={{
        borderColor: 'var(--studio-border-subtle)',
        backgroundColor: 'var(--studio-editor-bg)',
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left select-none transition-colors hover:bg-black/4 dark:hover:bg-white/5"
      >
        <div className="flex items-center gap-1.5">
          <ChevronRight
            className={`studio-muted h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
              open ? 'rotate-90' : ''
            }`}
          />
          <span className="text-[12px] font-semibold">{title}</span>
          {customized && (
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#007aff]"
              title="此分组存在模块独立自定义样式"
            />
          )}
        </div>
      </button>

      <div
        className="grid transition-[grid-template-rows,opacity] duration-220 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
        style={{
          gridTemplateRows: open ? '1fr' : '0fr',
          opacity: open ? 1 : 0,
        }}
        aria-hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className="space-y-3 border-t px-3 pt-2.5 pb-3"
            style={{
              borderColor: 'var(--studio-border-subtle)',
              pointerEvents: open ? 'auto' : 'none',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
