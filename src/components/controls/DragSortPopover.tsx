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
import { Button, Glass } from 'glisse';
import { ArrowUpDown, Ban, GripVertical } from 'lucide-react';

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
        backgroundColor: isDragging
          ? 'transparent'
          : 'var(--studio-surface-subtle)',
        borderColor: isDragging
          ? 'var(--studio-focus-ring)'
          : 'var(--studio-border-subtle)',
        borderStyle: isDragging ? 'dashed' : 'solid',
        opacity: isDragging ? 0.32 : item.dimmed ? 0.52 : 1,
      }}
      className="flex cursor-grab items-center gap-2 rounded-xl border px-2.5 py-2 select-none active:cursor-grabbing"
    >
      <GripVertical className="studio-muted h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-[12px] font-medium">
        {item.label}
      </span>
      <span className="studio-muted tabular-nums text-[10.5px]">
        {index + 1}
      </span>
    </div>
  );
}

/**
 * 通用 Liquid Glass 拖拽排序下拉框：
 * - 独立顶层遮罩拦截外部点击：点击任意空白/其他控件仅关闭菜单，不穿透触发底层事件
 * - 使用 DragOverlay 在顶层渲染跟随拖拽项，拖出容器绝不被 overflow 遮挡
 * - 拖出下拉列表区域时鼠标强制变为 not-allowed 禁止样式并高亮取消提示，松手自动取消排序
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
    const estimatedHeight = Math.min(360, items.length * 42 + 64);
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const top =
      spaceBelow >= estimatedHeight || spaceBelow >= 160
        ? rect.bottom + 8
        : Math.max(12, rect.top - estimatedHeight - 8);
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
        <Button
          size="sm"
          disabled={isDisabled}
          aria-label={triggerAriaLabel}
          aria-expanded={open}
          title={title}
          icon={<ArrowUpDown className="h-3.5 w-3.5" />}
          onClick={handleToggle}
        />
      ) : (
        <button
          type="button"
          disabled={isDisabled}
          aria-label={triggerAriaLabel}
          aria-expanded={open}
          title={title}
          onClick={handleToggle}
          className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors disabled:cursor-default disabled:opacity-35"
          style={{
            color: open ? '#007aff' : 'var(--lg-muted)',
            backgroundColor: open
              ? 'var(--studio-surface-active)'
              : 'var(--studio-surface-subtle)',
          }}
        >
          <ArrowUpDown className="h-3 w-3" />
          <span>{triggerLabel ?? '排序'}</span>
        </button>
      )}

      {open &&
        anchorPos &&
        createPortal(
          <>
            {/* 独立顶层拦截层：点击外部仅关闭菜单，彻底阻断事件穿透到底层元素 */}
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
              <Glass
                variant="regular"
                className="studio-glass-panel rounded-2xl p-3"
              >
                <div className="mb-2 flex items-center justify-between px-0.5">
                  <span className="text-[12px] font-semibold">{title}</span>
                  <span
                    className="text-[10.5px] font-medium transition-colors"
                    style={{
                      color: isOutOfBounds ? '#ff383c' : 'var(--lg-muted)',
                    }}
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
                    className="max-h-[300px] space-y-1.5 overflow-y-auto overflow-x-hidden rounded-xl p-1 transition-colors"
                    style={{
                      backgroundColor: isOutOfBounds
                        ? 'rgba(255, 56, 60, 0.06)'
                        : 'transparent',
                    }}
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

                  {/* 顶层 DragOverlay 必须直接 Portal 到 document.body，避开 Glass 的 backdrop-filter 包含块偏移 */}
                  {createPortal(
                    <DragOverlay dropAnimation={null} zIndex={60}>
                      {activeItem ? (
                        <div
                          className="studio-glass-panel flex items-center gap-2 rounded-xl border px-2.5 py-2 select-none"
                          style={{
                            width: `${popoverWidth - 32}px`,
                            backgroundColor: isOutOfBounds
                              ? 'color-mix(in srgb, var(--lg-destructive) 16%, var(--lg-surface))'
                              : 'var(--lg-surface)',
                            color: isOutOfBounds
                              ? 'var(--lg-destructive)'
                              : 'var(--lg-foreground)',
                            borderColor: isOutOfBounds
                              ? 'var(--lg-destructive)'
                              : 'var(--studio-focus-ring)',
                            backdropFilter: 'blur(14px) saturate(1.6)',
                            WebkitBackdropFilter: 'blur(14px) saturate(1.6)',
                            opacity: isOutOfBounds ? 0.92 : 1,
                          }}
                        >
                          {isOutOfBounds ? (
                            <Ban className="h-3.5 w-3.5 shrink-0 text-[#ff383c]" />
                          ) : (
                            <GripVertical className="studio-muted h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="min-w-0 flex-1 truncate text-[12px] font-semibold">
                            {activeItem.label}
                          </span>
                          <span className="tabular-nums text-[10.5px] opacity-75">
                            {isOutOfBounds ? '取消' : activeIndex + 1}
                          </span>
                        </div>
                      ) : null}
                    </DragOverlay>,
                    document.body,
                  )}
                </DndContext>
              </Glass>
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
