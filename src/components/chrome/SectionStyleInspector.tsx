import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { IconSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { InspectorGroup } from '@/components/controls/InspectorGroup';
import { Button } from '@/components/ui/button';
import { Stepper } from '@/components/ui/stepper';
import { Switch } from '@/components/ui/switch';
import {
  hasSectionOverride,
  hasStyleGroupOverride,
  resolveSectionStyle,
} from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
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
    <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
      <div className="flex items-center gap-1.5">
        {customized && (
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--geist-blue)]" />
        )}
        <span className="text-[11px] font-medium text-muted-foreground">
          {customized ? '已自定义独立样式' : '跟随全局默认样式'}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {customized && !isHeader && (
          <Button
            variant="outline"
            size="xs"
            title="将此模块样式同步到所有正文模块"
            onClick={() => syncSectionStyleToAll(section.id)}
          >
            <Layers className="h-3 w-3" />
            <span>同步全部</span>
          </Button>
        )}
        {customized && (
          <Button
            variant="outline"
            size="xs"
            title="清除本模块独立覆盖，恢复全局默认"
            onClick={() => resetSectionStyle(section.id)}
          >
            <RotateCcw className="h-3 w-3" />
            <span>重置</span>
          </Button>
        )}
      </div>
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
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-foreground">
              对齐方式
            </span>
            <IconSegmentedControl
              ariaLabel="姓名对齐方式"
              value={resolved.title.textAlign}
              onValueChange={(v) =>
                updateSectionStyle(section.id, {
                  title: { textAlign: v as 'left' | 'center' | 'right' },
                })
              }
              items={THREE_WAY_ALIGN_ITEMS}
            />
          </div>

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
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-foreground">
              对齐方式
            </span>
            <IconSegmentedControl
              ariaLabel="联系信息对齐方式"
              value={infoAlign}
              onValueChange={(v) =>
                updateSectionStyle(section.id, {
                  itemSubtitle: { textAlign: v as 'left' | 'center' | 'right' },
                })
              }
              items={THREE_WAY_ALIGN_ITEMS}
            />
          </div>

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
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            对齐方式
          </span>
          <IconSegmentedControl
            ariaLabel="标题对齐方式"
            value={resolved.title.textAlign}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                title: { textAlign: v as 'left' | 'center' | 'right' },
              })
            }
            items={THREE_WAY_ALIGN_ITEMS}
          />
        </div>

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
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-foreground">
                线条样式
              </span>
              <IconSegmentedControl
                ariaLabel="分割线样式"
                value={dividerStyleValue}
                onValueChange={(v) =>
                  updateSectionStyle(section.id, {
                    divider: { style: v as DividerStyle, visible: true },
                  })
                }
                items={DIVIDER_STYLE_ITEMS}
              />
            </div>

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
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-foreground">
              抬头排布
            </span>
            <IconSegmentedControl
              ariaLabel="条目抬头排布"
              value={resolved.itemHeaderLayout}
              onValueChange={(v) =>
                updateSectionStyle(section.id, {
                  itemHeaderLayout: v as ItemHeaderLayout,
                })
              }
              items={ENTRY_LAYOUT_ITEMS}
            />
          </div>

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
            <span
              className="text-[12px] font-medium text-foreground"
              title="开启后单段经历/项目整体换页，避免跨页拆分"
            >
              单条完整不跨页
            </span>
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
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            对齐方式
          </span>
          <IconSegmentedControl
            ariaLabel="正文对齐方式"
            value={resolved.body.textAlign}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                body: { textAlign: v as TextAlign },
              })
            }
            items={FOUR_WAY_ALIGN_ITEMS}
          />
        </div>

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
