import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/useUIStore';

interface TourStep {
  id: string;
  targetSelector: string;
  preferredPlacement: 'right' | 'bottom';
  title: string;
  description: string;
  tip: string;
  padding?: number;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'outline',
    targetSelector: '[data-tour="sidebar-outline"]',
    preferredPlacement: 'right',
    title: '模块大纲：改内容、排顺序、增删模块',
    description:
      '点击任意模块卡片即可展开修改文字内容；顶部图标可拖拽调整模块顺序或新增模块。首次进入已为你预置脱敏示范简历，直接替换改写即可。',
    tip: '点击右侧 A4 简历上的任意板块，左侧也会自动展开定位。',
    padding: 4,
  },
  {
    id: 'style-hierarchy',
    targetSelector: '[data-tour="sidebar-mode-switch"]',
    preferredPlacement: 'right',
    title: '全局页面 vs 本模块样式',
    description:
      '想统一调整整份简历的紧凑度、页边距、字体与默认字号，请切到「全局页面」；如果只想微调某一个模块，在模块卡片内切到「本模块样式」即可。',
    tip: '单独改过的模块会带蓝点标记，可随时一键「应用到全部模块」或「恢复跟随全局」。',
    padding: 6,
  },
  {
    id: 'templates-and-resumes',
    targetSelector: '[data-tour="toolbar-manage-group"]',
    preferredPlacement: 'bottom',
    title: '模板库换排版 & 我的简历管多版本',
    description:
      '在「模板库」切换排版风格时，已填文字内容会完整保留，也可以把调好的排版存为自定义模板；在「我的简历」可为不同投递岗位复制维护多个版本。',
    tip: '所有简历均自动保存在当前浏览器本地，不会上传到任何服务器。',
    padding: 6,
  },
  {
    id: 'export-and-backup',
    targetSelector: '[data-tour="toolbar-export-group"]',
    preferredPlacement: 'bottom',
    title: '导出矢量 PDF 与 JSON 本地备份',
    description:
      '排版满意后点击「导出 PDF」，在打印弹窗中选择「另存为 PDF」并将边距设为「无」即可获得高保真矢量简历；旁边的 JSON 图标可随时导出备份或跨设备导入。',
    tip: '之后随时可点击顶栏「?」图标重新查看本引导。',
    padding: 6,
  },
];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const CARD_WIDTH = 348;
const VIEWPORT_MARGIN = 16;
const CARD_GAP = 14;

export function OnboardingTour() {
  const open = useUIStore((s) => s.onboardingOpen);
  const stepIndex = useUIStore((s) => s.onboardingStep);
  const setStep = useUIStore((s) => s.setOnboardingStep);
  const finish = useUIStore((s) => s.finishOnboarding);
  const setSidebarMode = useUIStore((s) => s.setSidebarMode);
  const setSidebarCollapsed = useUIStore((s) => s.setSidebarCollapsed);

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const currentStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const measureTarget = useCallback(() => {
    if (!open || !currentStep) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ width: vw, height: vh });

    const el = document.querySelector(currentStep.targetSelector);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setTargetRect(null);
      return;
    }

    const pad = currentStep.padding ?? 6;
    const clampedTop = Math.max(4, rect.top - pad);
    const clampedLeft = Math.max(4, rect.left - pad);
    const clampedRight = Math.min(vw - 4, rect.right + pad);
    const clampedBottom = Math.min(vh - 4, rect.bottom + pad);

    setTargetRect({
      top: clampedTop,
      left: clampedLeft,
      width: Math.max(0, clampedRight - clampedLeft),
      height: Math.max(0, clampedBottom - clampedTop),
    });
  }, [open, currentStep]);

  /* 确保第 1、2 步指向左侧操作栏时侧栏处于展开且模块视图可见状态 */
  useEffect(() => {
    if (!open) return;
    if (stepIndex === 0) {
      setSidebarCollapsed(false);
      setSidebarMode('modules');
    } else if (stepIndex === 1) {
      setSidebarCollapsed(false);
    }
  }, [open, stepIndex, setSidebarCollapsed, setSidebarMode]);

  useLayoutEffect(() => {
    if (!open) return;
    measureTarget();
    const raf1 = requestAnimationFrame(measureTarget);
    const timer = window.setTimeout(measureTarget, 280);

    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      cancelAnimationFrame(raf1);
      window.clearTimeout(timer);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [open, stepIndex, measureTarget]);

  /* 键盘导航：Esc 跳过、左右方向键切换、Enter 下一步 */
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        finish();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (isLast) finish();
        else setStep(stepIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (!isFirst) setStep(stepIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, stepIndex, isFirst, isLast, setStep, finish]);

  if (!open || !currentStep) return null;

  const cardWidth = Math.min(CARD_WIDTH, viewport.width - VIEWPORT_MARGIN * 2);
  const estimatedCardHeight = 250;

  let cardTop = Math.max(
    VIEWPORT_MARGIN,
    Math.round((viewport.height - estimatedCardHeight) / 2),
  );
  let cardLeft = Math.round((viewport.width - cardWidth) / 2);

  if (targetRect) {
    if (
      currentStep.preferredPlacement === 'right' &&
      targetRect.left + targetRect.width + CARD_GAP + cardWidth + VIEWPORT_MARGIN <=
        viewport.width
    ) {
      cardLeft = targetRect.left + targetRect.width + CARD_GAP;
      const preferredTop = Math.max(targetRect.top + 12, 72);
      cardTop = Math.min(
        Math.max(VIEWPORT_MARGIN, preferredTop),
        Math.max(VIEWPORT_MARGIN, viewport.height - estimatedCardHeight - VIEWPORT_MARGIN),
      );
    } else {
      const belowTop = targetRect.top + targetRect.height + CARD_GAP;
      const fitsBelow =
        belowTop + estimatedCardHeight + VIEWPORT_MARGIN <= viewport.height;
      cardTop = fitsBelow
        ? belowTop
        : Math.max(
            VIEWPORT_MARGIN,
            Math.min(
              targetRect.top - estimatedCardHeight - CARD_GAP,
              viewport.height - estimatedCardHeight - VIEWPORT_MARGIN,
            ),
          );
      const centeredLeft =
        targetRect.left + targetRect.width / 2 - cardWidth / 2;
      cardLeft = Math.min(
        Math.max(VIEWPORT_MARGIN, Math.round(centeredLeft)),
        Math.max(VIEWPORT_MARGIN, viewport.width - cardWidth - VIEWPORT_MARGIN),
      );
    }
  }

  return (
    <div
      className="studio-chrome fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={`新手引导 ${stepIndex + 1}/${TOUR_STEPS.length}：${currentStep.title}`}
    >
      {/* 拦截误操作透明底幕（无高亮目标时提供均匀半透明遮罩） */}
      <div
        className={cn(
          'fixed inset-0 transition-colors duration-200',
          targetRect ? 'bg-transparent' : 'bg-black/50',
        )}
        onClick={finish}
      />

      {/* 聚光灯挖孔高亮框 */}
      {targetRect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[10px] ring-2 ring-[var(--geist-blue)] transition-all duration-250 ease-out"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.52)',
          }}
        />
      )}

      {/* 引导说明卡片 */}
      <div
        className="fixed z-10 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-geist-md transition-all duration-250 ease-out"
        style={{
          top: `${cardTop}px`,
          left: `${cardLeft}px`,
          width: `${cardWidth}px`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部进度与关闭 */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground">
            <Sparkles className="h-3 w-3 text-[var(--geist-blue)]" />
            <span>Plint 快速上手</span>
            <span className="font-mono text-muted-foreground tabular-nums">
              {stepIndex + 1}/{TOUR_STEPS.length}
            </span>
          </div>

          <button
            type="button"
            aria-label="关闭使用引导"
            onClick={finish}
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* 正文说明 */}
        <div className="mt-3 space-y-2">
          <h3 className="m-0 text-[14px] leading-snug font-semibold tracking-tight text-foreground">
            {currentStep.title}
          </h3>
          <p className="m-0 text-[12.5px] leading-[1.6] text-muted-foreground">
            {currentStep.description}
          </p>
          <div className="rounded-md border border-border/80 bg-muted/60 px-2.5 py-1.5 text-[11.5px] leading-[1.5] text-foreground/85">
            {currentStep.tip}
          </div>
        </div>

        {/* 底部步骤点与按钮 */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                aria-label={`跳转到第 ${idx + 1} 步`}
                onClick={() => setStep(idx)}
                className={cn(
                  'h-1.5 cursor-pointer rounded-full transition-all duration-150',
                  idx === stepIndex
                    ? 'w-4 bg-foreground'
                    : 'w-1.5 bg-foreground/20 hover:bg-foreground/45',
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {isFirst ? (
              <Button variant="ghost" size="xs" onClick={finish}>
                跳过引导
              </Button>
            ) : (
              <Button
                variant="outline"
                size="xs"
                onClick={() => setStep(stepIndex - 1)}
              >
                <ArrowLeft className="h-3 w-3" />
                <span>上一步</span>
              </Button>
            )}

            {isLast ? (
              <Button variant="default" size="xs" onClick={finish}>
                <Check className="h-3 w-3" />
                <span>开始制作简历</span>
              </Button>
            ) : (
              <Button
                variant="default"
                size="xs"
                onClick={() => setStep(stepIndex + 1)}
              >
                <span>下一步</span>
                <ArrowRight className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
