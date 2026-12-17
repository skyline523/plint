import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  closestCenter,
  DndContext,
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
import { ArrowUpDown, GripVertical } from 'lucide-react';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import type { ResumeSection } from '@/types/resume';

interface SortableRowProps {
  section: ResumeSection;
  index: number;
  isOutOfBounds: boolean;
}

function SortableRow({ section, index, isOutOfBounds }: SortableRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        backgroundColor: isDragging
          ? isOutOfBounds
            ? 'rgba(255, 56, 60, 0.14)'
            : 'var(--studio-surface-active)'
          : 'var(--studio-surface-subtle)',
        borderColor: isDragging
          ? isOutOfBounds
            ? 'rgba(255, 56, 60, 0.65)'
            : 'var(--studio-focus-ring)'
          : 'var(--studio-border-subtle)',
        zIndex: isDragging ? 20 : undefined,
        opacity: section.visible ? 1 : 0.55,
      }}
      className="flex cursor-grab items-center gap-2 rounded-xl border px-2.5 py-2 select-none active:cursor-grabbing"
    >
      <GripVertical className="studio-muted h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">
        {section.title}
      </span>
      <span className="studio-muted tabular-nums text-[11px]">
        {index + 1}
      </span>
    </div>
  );
}

export function SectionSortPopover() {
  const resume = useActiveResume();
  const reorderSections = useResumeStore((s) => s.reorderSections);

  const [open, setOpen] = useState(false);
  const [anchorPos, setAnchorPos] = useState<{ top: number; left: number } | null>(
    null,
  );
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [isOutOfBounds, setIsOutOfBounds] = useState(false);

  const triggerWrapRef = useRef<HTMLDivElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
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
    const popoverWidth = 260;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - popoverWidth - 12, rect.right - popoverWidth),
    );
    setAnchorPos({ top: rect.bottom + 8, left });
  };

  const handleToggle = () => {
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  /* 点击外部或按 Escape 关闭下拉框（拖拽中不触发误关闭） */
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (activeDragId) return;
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerWrapRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeDragId) {
        setOpen(false);
      }
    };

    const handleResize = () => updatePosition();

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, activeDragId]);

  /* 拖拽期间监测鼠标是否超出下拉列表范围：超出则强制显示禁止光标 not-allowed */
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
    const fromIndex = resume.sections.findIndex((s) => s.id === active.id);
    const toIndex = resume.sections.findIndex((s) => s.id === over.id);
    if (fromIndex >= 0 && toIndex >= 0) {
      reorderSections(fromIndex, toIndex);
    }
  };

  const handleDragCancel = () => {
    setActiveDragId(null);
  };

  return (
    <div ref={triggerWrapRef} className="relative inline-flex">
      <Button
        size="sm"
        aria-label="调整大纲顺序"
        aria-expanded={open}
        title="调整模块顺序"
        icon={<ArrowUpDown className="h-3.5 w-3.5" />}
        onClick={handleToggle}
      />

      {open &&
        anchorPos &&
        createPortal(
          <div
            ref={popoverRef}
            className="studio-chrome fixed z-50 w-[260px]"
            style={{ top: `${anchorPos.top}px`, left: `${anchorPos.left}px` }}
          >
            <Glass
              variant="regular"
              className="studio-glass-panel rounded-2xl p-3"
            >
              <div className="mb-2 flex items-center justify-between px-0.5">
                <span className="text-[12px] font-semibold">调整大纲顺序</span>
                <span
                  className="text-[10.5px] font-medium transition-colors"
                  style={{
                    color: isOutOfBounds ? '#ff383c' : 'var(--lg-muted)',
                  }}
                >
                  {isOutOfBounds ? '超出范围，松手取消' : '拖拽调整顺序'}
                </span>
              </div>

              <div
                ref={listBoundsRef}
                className="space-y-1.5 rounded-xl p-1 transition-colors"
                style={{
                  backgroundColor: isOutOfBounds
                    ? 'rgba(255, 56, 60, 0.06)'
                    : 'transparent',
                }}
              >
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragCancel={handleDragCancel}
                >
                  <SortableContext
                    items={resume.sections.map((s) => s.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {resume.sections.map((section, idx) => (
                      <SortableRow
                        key={section.id}
                        section={section}
                        index={idx}
                        isOutOfBounds={isOutOfBounds}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            </Glass>
          </div>,
          document.body,
        )}
    </div>
  );
}
