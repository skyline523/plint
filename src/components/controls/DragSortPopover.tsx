import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  closestCenter,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowUpDown, Ban, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface SortablePopoverItem {
  id: string;
  label: string;
  dimmed?: boolean;
}

export interface DragSortPopoverProps {
  items: SortablePopoverItem[];
  onReorder: (fromIndex: number, toIndex: number) => void;
  title?: string;
  triggerAriaLabel: string;
  triggerVariant?: 'glass' | 'subtle';
  triggerLabel?: string;
  popoverWidth?: number;
  disabled?: boolean;
}

interface SortableRowProps {
  item: SortablePopoverItem;
  index: number;
}

function SortableRow({ item, index }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.35 : item.dimmed ? 0.5 : 1,
      }}
      className={cn(
        'flex cursor-grab items-center gap-2 rounded-md border px-2.5 py-1.5 select-none active:cursor-grabbing',
        isDragging
          ? 'border-dashed border-foreground/50 bg-transparent'
          : 'border-border bg-muted/50 hover:border-[var(--border-strong)] hover:bg-muted',
      )}
    >
      <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-foreground">
        {item.label}
      </span>
      <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
        {index + 1}
      </span>
    </div>
  );
}

/**
 * 通用 Vercel Geist 拖拽排序下拉框：
 * - 独立顶层遮罩拦截外部点击，不穿透触发底层事件
 * - 使用 DragOverlay 在顶层渲染跟随拖拽项，拖出容器绝不被 overflow 遮挡
 * - 拖出下拉列表区域时鼠标变为 not-allowed 并高亮取消提示，松手自动取消排序
 */
export function DragSortPopover({
  items,
  onReorder,
  title = '调整顺序',
  triggerAriaLabel,
  triggerVariant = 'glass',
  triggerLabel,
  popoverWidth = 264,
  disabled = false,
}: DragSortPopoverProps) {
  const [open, setOpen] = useState(false);
  const [anchorPos, setAnchorPos] = useState<{ top: number; left: number } | null>(
    null,
  );
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [isOutOfBounds, setIsOutOfBounds] = useState(false);

  const triggerWrapRef = useRef<HTMLDivElement | null>(null);
  const listBoundsRef = useRef<HTMLDivElement | null>(null);
  const outOfBoundsRef = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 3 },
    }),
  );

  const updatePosition = () => {
    const el = triggerWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const left = Math.max(
      12,
      Math.min(window.innerWidth - popoverWidth - 12, rect.right - popoverWidth),
    );
    const estimatedHeight = Math.min(360, items.length * 40 + 64);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const top =
      spaceBelow >= estimatedHeight || spaceBelow >= 160
        ? rect.bottom + 6
        : Math.max(12, rect.top - estimatedHeight - 6);
    setAnchorPos({ top, left });
  };

  const handleToggle = () => {
    if (disabled || items.length < 2) return;
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeDragId) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };

    const handleResize = () => updatePosition();

    window.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, activeDragId]);

  useEffect(() => {
    if (!activeDragId) {
      document.body.classList.remove('sort-drag-forbidden', 'sort-drag-grabbing');
      outOfBoundsRef.current = false;
      setIsOutOfBounds(false);
      return;
    }

    document.body.classList.add('sort-drag-grabbing');

    const handlePointerMove = (e: PointerEvent) => {
      const box = listBoundsRef.current?.getBoundingClientRect();
      if (!box) return;
      const outside =
        e.clientX < box.left ||
        e.clientX > box.right ||
        e.clientY < box.top ||
        e.clientY > box.bottom;

      if (outside !== outOfBoundsRef.current) {
        outOfBoundsRef.current = outside;
        setIsOutOfBounds(outside);
        document.body.classList.toggle('sort-drag-forbidden', outside);
        document.body.classList.toggle('sort-drag-grabbing', !outside);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.body.classList.remove('sort-drag-forbidden', 'sort-drag-grabbing');
    };
  }, [activeDragId]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const wasOutOfBounds = outOfBoundsRef.current;
    setActiveDragId(null);
    if (wasOutOfBounds) return;

    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = items.findIndex((i) => i.id === active.id);
    const toIndex = items.findIndex((i) => i.id === over.id);
    if (fromIndex >= 0 && toIndex >= 0) {
      onReorder(fromIndex, toIndex);
    }
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
  };

  const activeIndex = activeDragId
    ? items.findIndex((i) => i.id === activeDragId)
    : -1;
  const activeItem = activeIndex >= 0 ? items[activeIndex] : null;
  const isDisabled = disabled || items.length < 2;

  return (
    <div ref={triggerWrapRef} className="relative inline-flex">
      {triggerVariant === 'glass' ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant={open ? 'secondary' : 'outline'}
              size="icon-sm"
              disabled={isDisabled}
              aria-label={triggerAriaLabel}
              aria-expanded={open}
              onClick={handleToggle}
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{title}</TooltipContent>
        </Tooltip>
      ) : (
        <button
          type="button"
          disabled={isDisabled}
          aria-label={triggerAriaLabel}
          aria-expanded={open}
          title={title}
          onClick={handleToggle}
          className={cn(
            'inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-35',
            open
              ? 'border-foreground bg-accent text-foreground'
              : 'border-border bg-background text-muted-foreground hover:border-[var(--border-strong)] hover:text-foreground',
          )}
        >
          <ArrowUpDown className="h-3 w-3" />
          <span>{triggerLabel ?? '排序'}</span>
        </button>
      )}

      {open &&
        anchorPos &&
        createPortal(
          <>
            <div
              className="studio-chrome fixed inset-0 z-40 bg-transparent"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!activeDragId) {
                  setOpen(false);
                }
              }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!activeDragId) {
                  setOpen(false);
                }
              }}
            />

            <div
              className="studio-chrome fixed z-50"
              style={{
                top: `${anchorPos.top}px`,
                left: `${anchorPos.left}px`,
                width: `${popoverWidth}px`,
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-geist-md">
                <div className="mb-2 flex items-center justify-between px-0.5">
                  <span className="text-[12px] font-semibold text-foreground">
                    {title}
                  </span>
                  <span
                    className={cn(
                      'text-[10.5px] font-medium transition-colors',
                      isOutOfBounds ? 'text-destructive' : 'text-muted-foreground',
                    )}
                  >
                    {isOutOfBounds ? '超出范围，松手取消' : '拖拽调整顺序'}
                  </span>
                </div>

                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragCancel={handleDragCancel}
                >
                  <div
                    ref={listBoundsRef}
                    className={cn(
                      'max-h-[300px] space-y-1.5 overflow-x-hidden overflow-y-auto rounded-md p-1 transition-colors',
                      isOutOfBounds && 'bg-destructive/5',
                    )}
                  >
                    <SortableContext
                      items={items.map((i) => i.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {items.map((item, idx) => (
                        <SortableRow key={item.id} item={item} index={idx} />
                      ))}
                    </SortableContext>
                  </div>

                  {createPortal(
                    <DragOverlay dropAnimation={null} zIndex={60}>
                      {activeItem ? (
                        <div
                          style={{ width: `${popoverWidth - 32}px` }}
                          className={cn(
                            'flex items-center gap-2 rounded-md border px-2.5 py-1.5 shadow-geist-md select-none',
                            isOutOfBounds
                              ? 'border-destructive bg-background text-destructive'
                              : 'border-foreground bg-background text-foreground',
                          )}
                        >
                          {isOutOfBounds ? (
                            <Ban className="h-3.5 w-3.5 shrink-0 text-destructive" />
                          ) : (
                            <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                          )}
                          <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">
                            {activeItem.label}
                          </span>
                          <span className="font-mono text-[10.5px] tabular-nums opacity-75">
                            {isOutOfBounds ? '取消' : activeIndex + 1}
                          </span>
                        </div>
                      ) : null}
                    </DragOverlay>,
                    document.body,
                  )}
                </DndContext>
              </div>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}

/** 从富文本 HTML 中提取纯文本预览，供排序下拉项展示 */
export function htmlToPlainPreview(html: string, fallback: string): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text || fallback;
}
