import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowUpRight,
  HelpCircle,
  Layers,
  RotateCcw,
} from 'lucide-react';
import {
  IconSegmentedControl,
  type IconSegmentedItem,
} from '@/components/controls/FluidSegmentedControl';
import { InspectorGroup } from '@/components/controls/InspectorGroup';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/ui/stepper';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  hasSectionOverride,
  hasStyleGroupOverride,
  resolveSectionStyle,
} from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
import { useUIStore } from '@/store/useUIStore';
import type {
  DividerStyle,
  GlobalThemeConfig,
  ItemHeaderLayout,
  ResumeSection,
  TextAlign,
} from '@/types/resume';

interface SectionStyleInspectorProps {
  section: ResumeSection;
  globalTheme: GlobalThemeConfig;
}

interface NumericStepperRowProps {
  label: string;
  unit?: string;
  displayValue: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}

/** 精简单行数字步进器行：左侧标签 + 轻量化小字单位，右侧 [ − | 纯数字 | + ] 严格右对齐 */
function NumericStepperRow({
  label,
  unit,
  displayValue,
  value,
  min,
  max,
  step,
  onChange,
}: NumericStepperRowProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-baseline gap-1">
        <span className="truncate text-[12px] font-medium text-foreground">
          {label}
        </span>
        {unit && (
          <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground/80">
            {unit}
          </span>
        )}
      </div>
      <Stepper
        min={min}
        max={max}
        step={step}
        value={value}
        displayValue={displayValue}
        onValueChange={onChange}
      />
    </div>
  );
}

/** 带当前选中值回显的图标分段选择行，避免纯图标猜测成本 */
function IconControlRow({
  label,
  ariaLabel,
  value,
  onValueChange,
  items,
}: {
  label: string;
  ariaLabel: string;
  value: string;
  onValueChange: (val: string) => void;
  items: IconSegmentedItem[];
}) {
  const activeLabel = items.find((i) => i.value === value)?.label;
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-baseline gap-1.5">
        <span className="shrink-0 text-[12px] font-medium text-foreground">
          {label}
        </span>
        {activeLabel && (
          <span className="truncate text-[10.5px] text-muted-foreground">
            {activeLabel}
          </span>
        )}
      </div>
      <IconSegmentedControl
        ariaLabel={ariaLabel}
        value={value}
        onValueChange={onValueChange}
        items={items}
      />
    </div>
  );
}

/* ==================== 分割线排布示意图图标 ==================== */

function DividerSolidIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="2" y="3.5" width="7.5" height="2" rx="0.75" fill="currentColor" opacity="0.4" />
      <line x1="2" y1="11.5" x2="14" y2="11.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function DividerDashedIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="2" y="3.5" width="7.5" height="2" rx="0.75" fill="currentColor" opacity="0.4" />
      <line
        x1="2"
        y1="11.5"
        x2="14"
        y2="11.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeDasharray="2.2 2.4"
      />
    </svg>
  );
}

function DividerLeftBarIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="2.5" y="3" width="2.25" height="10" rx="0.75" fill="currentColor" />
      <rect x="7" y="6.75" width="6.5" height="2.5" rx="0.75" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

/* ==================== 条目抬头排布示意图图标 ==================== */

function HeaderLayoutSplitIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="1.5" y="6.5" width="6" height="3" rx="0.75" fill="currentColor" />
      <rect x="10.5" y="7" width="4" height="2" rx="0.75" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function HeaderLayoutInlineIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="1.5" y="6.5" width="6" height="3" rx="0.75" fill="currentColor" />
      <rect x="9" y="7" width="4.5" height="2" rx="0.75" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function HeaderLayoutStackedIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
      <rect x="2" y="4" width="9" height="2.75" rx="0.75" fill="currentColor" />
      <rect x="2" y="9.25" width="6" height="2.25" rx="0.75" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

const THREE_WAY_ALIGN_ITEMS = [
  { value: 'left', label: '左对齐', icon: <AlignLeft className="h-3.5 w-3.5" /> },
  { value: 'center', label: '居中对齐', icon: <AlignCenter className="h-3.5 w-3.5" /> },
  { value: 'right', label: '右对齐', icon: <AlignRight className="h-3.5 w-3.5" /> },
];

const FOUR_WAY_ALIGN_ITEMS = [
  { value: 'left', label: '左对齐', icon: <AlignLeft className="h-3.5 w-3.5" /> },
  { value: 'justify', label: '两端对齐', icon: <AlignJustify className="h-3.5 w-3.5" /> },
  { value: 'center', label: '居中对齐', icon: <AlignCenter className="h-3.5 w-3.5" /> },
  { value: 'right', label: '右对齐', icon: <AlignRight className="h-3.5 w-3.5" /> },
];

const DIVIDER_STYLE_ITEMS = [
  { value: 'solid', label: '底部实线', icon: <DividerSolidIcon /> },
  { value: 'dashed', label: '底部虚线', icon: <DividerDashedIcon /> },
  { value: 'left-bar', label: '左侧竖条', icon: <DividerLeftBarIcon /> },
];

const ENTRY_LAYOUT_ITEMS = [
  { value: 'split', label: '左右两端', icon: <HeaderLayoutSplitIcon /> },
  { value: 'inline', label: '连续行内', icon: <HeaderLayoutInlineIcon /> },
  { value: 'stacked', label: '上下堆叠', icon: <HeaderLayoutStackedIcon /> },
];

export function SectionStyleInspector({
  section,
  globalTheme,
}: SectionStyleInspectorProps) {
  const updateSectionStyle = useResumeStore((s) => s.updateSectionStyle);
  const resetSectionStyle = useResumeStore((s) => s.resetSectionStyle);
  const syncSectionStyleToAll = useResumeStore((s) => s.syncSectionStyleToAll);
  const setSidebarMode = useUIStore((s) => s.setSidebarMode);
  const showToast = useUIStore((s) => s.showToast);

  const resolved = resolveSectionStyle(
    globalTheme,
    section.type,
    section.styleOverride,
  );
  const customized = hasSectionOverride(section.styleOverride);

  const isHeader = section.type === 'header';
  const hasEntries =
    section.type === 'experience' ||
    section.type === 'project' ||
    section.type === 'education';

  const dividerStyleValue: 'solid' | 'dashed' | 'left-bar' =
    resolved.divider.style === 'none' ? 'solid' : resolved.divider.style;

  const headerActionsBar = (
    <div className="space-y-2 rounded-md border border-border bg-muted/45 px-2.5 py-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={
              customized
                ? 'h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--geist-blue)]'
                : 'h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/45'
            }
          />
          <span className="truncate text-[11.5px] font-medium text-foreground">
            {customized
              ? isHeader
                ? '已单独微调头部样式'
                : '已单独微调本模块'
              : isHeader
                ? '仅影响顶部个人信息'
                : '仅影响本模块 · 跟随全局'}
          </span>
        </div>

        {!customized && !isHeader && (
          <button
            type="button"
            onClick={() => setSidebarMode('global')}
            className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>改全局</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {customized ? (
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-border/70 pt-1.5">
          <span className="text-[10.5px] text-muted-foreground">
            {isHeader
              ? '可一键恢复模板默认头部样式'
              : '带蓝点的分组已独立于全局设置'}
          </span>
          <div className="flex items-center gap-1.5">
            {!isHeader && (
              <Button
                variant="outline"
                size="xs"
                title="将此模块样式同步到所有正文模块并更新全局默认"
                onClick={() => {
                  syncSectionStyleToAll(section.id);
                  showToast(
                    `已将「${section.title}」的样式应用到全部正文模块`,
                    'success',
                  );
                }}
              >
                <Layers className="h-3 w-3" />
                <span>应用到全部模块</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="xs"
              title="清除本模块单独微调，恢复跟随全局样式"
              onClick={() => {
                resetSectionStyle(section.id);
                showToast(
                  isHeader
                    ? '头部样式已恢复默认'
                    : `「${section.title}」已恢复跟随全局样式`,
                  'info',
                );
              }}
            >
              <RotateCcw className="h-3 w-3" />
              <span>{isHeader ? '恢复默认' : '恢复跟随全局'}</span>
            </Button>
          </div>
        </div>
      ) : (
        !isHeader && (
          <p className="m-0 text-[10.5px] leading-[1.45] text-muted-foreground">
            在此修改仅作用于当前模块；如需统一调整整份简历，请切换顶部「全局页面」。
          </p>
        )
      )}
    </div>
  );

  /* ==================== 个人信息头部：姓名 + 联系信息 ==================== */
  if (isHeader) {
    const infoAlign =
      section.styleOverride?.itemSubtitle?.textAlign ?? resolved.title.textAlign;

    return (
      <div className="space-y-2.5">
        {headerActionsBar}

        <InspectorGroup
          title="姓名"
          storageKey={`${section.id}:header-name`}
          defaultOpen
          customized={hasStyleGroupOverride(section.styleOverride, 'header-name')}
        >
          <IconControlRow
            label="对齐方式"
            ariaLabel="姓名对齐方式"
            value={resolved.title.textAlign}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                title: { textAlign: v as 'left' | 'center' | 'right' },
              })
            }
            items={THREE_WAY_ALIGN_ITEMS}
          />

          <NumericStepperRow
            label="字体大小"
            unit="px"
            displayValue={String(resolved.title.fontSize)}
            value={resolved.title.fontSize}
            min={14}
            max={34}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { title: { fontSize } })
            }
          />

          <NumericStepperRow
            label="上间距"
            unit="px"
            displayValue={String(resolved.marginTop)}
            value={resolved.marginTop}
            min={0}
            max={36}
            step={1}
            onChange={(marginTop) =>
              updateSectionStyle(section.id, { marginTop })
            }
          />

          <NumericStepperRow
            label="字间距"
            unit="px"
            displayValue={String(resolved.title.letterSpacing)}
            value={resolved.title.letterSpacing}
            min={0}
            max={8}
            step={0.5}
            onChange={(letterSpacing) =>
              updateSectionStyle(section.id, { title: { letterSpacing } })
            }
          />
        </InspectorGroup>

        <InspectorGroup
          title="联系信息"
          storageKey={`${section.id}:header-info`}
          defaultOpen
          customized={hasStyleGroupOverride(section.styleOverride, 'header-info')}
        >
          <IconControlRow
            label="对齐方式"
            ariaLabel="联系信息对齐方式"
            value={infoAlign}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                itemSubtitle: { textAlign: v as 'left' | 'center' | 'right' },
              })
            }
            items={THREE_WAY_ALIGN_ITEMS}
          />

          <NumericStepperRow
            label="字体大小"
            unit="px"
            displayValue={String(resolved.itemSubtitle.fontSize)}
            value={resolved.itemSubtitle.fontSize}
            min={9}
            max={18}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { itemSubtitle: { fontSize } })
            }
          />

          <NumericStepperRow
            label="行间距"
            displayValue={resolved.itemSubtitle.lineHeight.toFixed(2)}
            value={resolved.itemSubtitle.lineHeight}
            min={1.1}
            max={2.0}
            step={0.05}
            onChange={(lineHeight) =>
              updateSectionStyle(section.id, {
                itemSubtitle: { lineHeight: Number(lineHeight.toFixed(2)) },
              })
            }
          />

          <NumericStepperRow
            label="字间距"
            unit="px"
            displayValue={String(resolved.itemSubtitle.letterSpacing)}
            value={resolved.itemSubtitle.letterSpacing}
            min={0}
            max={4}
            step={0.5}
            onChange={(letterSpacing) =>
              updateSectionStyle(section.id, { itemSubtitle: { letterSpacing } })
            }
          />

          <NumericStepperRow
            label="下间距"
            unit="px"
            displayValue={String(resolved.marginBottom)}
            value={resolved.marginBottom}
            min={0}
            max={36}
            step={1}
            onChange={(marginBottom) =>
              updateSectionStyle(section.id, { marginBottom })
            }
          />
        </InspectorGroup>
      </div>
    );
  }

  /* ==================== 所有正文模块统一结构：标题 / 分割线 / (条目抬头) / 正文 ==================== */
  return (
    <div className="space-y-2.5">
      {headerActionsBar}

      {/* 模块 1：标题 */}
      <InspectorGroup
        title="标题"
        storageKey={`${section.id}:title`}
        defaultOpen
        customized={hasStyleGroupOverride(section.styleOverride, 'title')}
      >
        <IconControlRow
          label="对齐方式"
          ariaLabel="标题对齐方式"
          value={resolved.title.textAlign}
          onValueChange={(v) =>
            updateSectionStyle(section.id, {
              title: { textAlign: v as 'left' | 'center' | 'right' },
            })
          }
          items={THREE_WAY_ALIGN_ITEMS}
        />

        <NumericStepperRow
          label="字体大小"
          unit="px"
          displayValue={String(resolved.title.fontSize)}
          value={resolved.title.fontSize}
          min={11}
          max={28}
          step={0.5}
          onChange={(fontSize) =>
            updateSectionStyle(section.id, { title: { fontSize } })
          }
        />

        <NumericStepperRow
          label="上间距"
          unit="px"
          displayValue={String(resolved.marginTop)}
          value={resolved.marginTop}
          min={0}
          max={36}
          step={1}
          onChange={(marginTop) =>
            updateSectionStyle(section.id, { marginTop })
          }
        />

        <NumericStepperRow
          label="字间距"
          unit="px"
          displayValue={String(resolved.title.letterSpacing)}
          value={resolved.title.letterSpacing}
          min={0}
          max={6}
          step={0.5}
          onChange={(letterSpacing) =>
            updateSectionStyle(section.id, { title: { letterSpacing } })
          }
        />
      </InspectorGroup>

      {/* 模块 2：分割线 */}
      <InspectorGroup
        title="分割线"
        storageKey={`${section.id}:divider`}
        defaultOpen
        customized={hasStyleGroupOverride(section.styleOverride, 'divider')}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            显示分割线
          </span>
          <Switch
            aria-label="显示分割线"
            checked={resolved.divider.visible}
            onCheckedChange={(checked) =>
              updateSectionStyle(section.id, {
                divider: {
                  visible: checked,
                  style:
                    checked && resolved.divider.style === 'none'
                      ? 'solid'
                      : resolved.divider.style,
                },
              })
            }
          />
        </div>

        {resolved.divider.visible && (
          <>
            <IconControlRow
              label="线条样式"
              ariaLabel="分割线样式"
              value={dividerStyleValue}
              onValueChange={(v) =>
                updateSectionStyle(section.id, {
                  divider: { style: v as DividerStyle, visible: true },
                })
              }
              items={DIVIDER_STYLE_ITEMS}
            />

            <NumericStepperRow
              label="线条粗细"
              unit="px"
              displayValue={String(resolved.divider.thickness)}
              value={resolved.divider.thickness}
              min={0.5}
              max={4}
              step={0.5}
              onChange={(thickness) =>
                updateSectionStyle(section.id, { divider: { thickness } })
              }
            />

            {dividerStyleValue !== 'left-bar' && (
              <NumericStepperRow
                label="上间距"
                unit="px"
                displayValue={String(resolved.divider.marginTop)}
                value={resolved.divider.marginTop}
                min={0}
                max={16}
                step={1}
                onChange={(marginTop) =>
                  updateSectionStyle(section.id, { divider: { marginTop } })
                }
              />
            )}
          </>
        )}

        <NumericStepperRow
          label="下间距"
          unit="px"
          displayValue={String(resolved.divider.marginBottom)}
          value={resolved.divider.marginBottom}
          min={2}
          max={20}
          step={1}
          onChange={(marginBottom) =>
            updateSectionStyle(section.id, { divider: { marginBottom } })
          }
        />
      </InspectorGroup>

      {/* 模块 3（仅经历 / 项目 / 教育）：条目抬头 */}
      {hasEntries && (
        <InspectorGroup
          title="条目抬头"
          storageKey={`${section.id}:entry`}
          defaultOpen
          customized={hasStyleGroupOverride(section.styleOverride, 'entry')}
        >
          <IconControlRow
            label="抬头排布"
            ariaLabel="条目抬头排布"
            value={resolved.itemHeaderLayout}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                itemHeaderLayout: v as ItemHeaderLayout,
              })
            }
            items={ENTRY_LAYOUT_ITEMS}
          />

          <NumericStepperRow
            label="主标题大小"
            unit="px"
            displayValue={String(resolved.itemTitle.fontSize)}
            value={resolved.itemTitle.fontSize}
            min={10}
            max={20}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { itemTitle: { fontSize } })
            }
          />

          <NumericStepperRow
            label="次级信息大小"
            unit="px"
            displayValue={String(resolved.itemSubtitle.fontSize)}
            value={resolved.itemSubtitle.fontSize}
            min={9}
            max={18}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { itemSubtitle: { fontSize } })
            }
          />

          <NumericStepperRow
            label="条目间距"
            unit="px"
            displayValue={String(resolved.itemGap)}
            value={resolved.itemGap}
            min={2}
            max={28}
            step={1}
            onChange={(itemGap) => updateSectionStyle(section.id, { itemGap })}
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <span className="text-[12px] font-medium text-foreground">
                单条完整不跨页
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label="了解单条完整不跨页的作用"
                    className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
                  >
                    <HelpCircle className="h-3 w-3" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[220px] leading-relaxed">
                  开启后，单段工作或项目经历会在分页处整体移至下一页，避免同一段经历被拆成两半。
                </TooltipContent>
              </Tooltip>
            </div>
            <Switch
              aria-label="单条完整不跨页"
              checked={resolved.keepItemsTogether}
              onCheckedChange={(keepItemsTogether) =>
                updateSectionStyle(section.id, { keepItemsTogether })
              }
            />
          </div>
        </InspectorGroup>
      )}

      {/* 模块 4：正文 */}
      <InspectorGroup
        title="正文"
        storageKey={`${section.id}:body`}
        defaultOpen
        customized={hasStyleGroupOverride(section.styleOverride, 'body')}
      >
        <IconControlRow
          label="对齐方式"
          ariaLabel="正文对齐方式"
          value={resolved.body.textAlign}
          onValueChange={(v) =>
            updateSectionStyle(section.id, {
              body: { textAlign: v as TextAlign },
            })
          }
          items={FOUR_WAY_ALIGN_ITEMS}
        />

        <NumericStepperRow
          label="字体大小"
          unit="px"
          displayValue={String(resolved.body.fontSize)}
          value={resolved.body.fontSize}
          min={9.5}
          max={18}
          step={0.5}
          onChange={(fontSize) =>
            updateSectionStyle(section.id, { body: { fontSize } })
          }
        />

        <NumericStepperRow
          label="行间距"
          displayValue={resolved.body.lineHeight.toFixed(2)}
          value={resolved.body.lineHeight}
          min={1.2}
          max={2.1}
          step={0.05}
          onChange={(lineHeight) =>
            updateSectionStyle(section.id, {
              body: { lineHeight: Number(lineHeight.toFixed(2)) },
            })
          }
        />

        <NumericStepperRow
          label="字间距"
          unit="px"
          displayValue={String(resolved.body.letterSpacing)}
          value={resolved.body.letterSpacing}
          min={0}
          max={3}
          step={0.5}
          onChange={(letterSpacing) =>
            updateSectionStyle(section.id, { body: { letterSpacing } })
          }
        />

        <NumericStepperRow
          label="下间距"
          unit="px"
          displayValue={String(resolved.marginBottom)}
          value={resolved.marginBottom}
          min={0}
          max={36}
          step={1}
          onChange={(marginBottom) =>
            updateSectionStyle(section.id, { marginBottom })
          }
        />
      </InspectorGroup>
    </div>
  );
}
