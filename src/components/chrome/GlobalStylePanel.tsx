import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
} from 'lucide-react';
import {
  FluidSegmentedControl,
  IconSegmentedControl,
} from '@/components/controls/FluidSegmentedControl';
import { InspectorGroup } from '@/components/controls/InspectorGroup';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Stepper } from '@/components/ui/stepper';
import { Switch } from '@/components/ui/switch';
import {
  BULLET_STYLE_OPTIONS,
  FONT_FAMILY_PRESETS,
} from '@/core/styleResolver';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import type {
  BulletStyle,
  CompactnessPreset,
  DividerStyle,
  TextAlign,
} from '@/types/resume';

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

export function GlobalStylePanel() {
  const resume = useActiveResume();
  const updateGlobalTheme = useResumeStore((s) => s.updateGlobalTheme);
  const updateGlobalDefaultSectionStyle = useResumeStore(
    (s) => s.updateGlobalDefaultSectionStyle,
  );
  const setCompactnessPreset = useResumeStore((s) => s.setCompactnessPreset);

  const { globalTheme } = resume;
  const def = globalTheme.defaultSectionStyle;
  const dividerStyleValue: 'solid' | 'dashed' | 'left-bar' =
    def.divider.style === 'none' ? 'solid' : def.divider.style;

  const matchedFontValue =
    FONT_FAMILY_PRESETS.find((p) => p.value === globalTheme.fontFamily)?.value ??
    FONT_FAMILY_PRESETS[0].value;

  return (
    <div className="space-y-2.5 pb-2">
      {/* 分组 1：A4 页面版式与边距 */}
      <InspectorGroup
        title="页面版式与边距"
        storageKey="global:page-margins"
        defaultOpen
      >
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-muted-foreground">
            排版紧凑度预设
          </div>
          <FluidSegmentedControl
            value={globalTheme.compactness}
            onValueChange={(v) =>
              setCompactnessPreset(v as CompactnessPreset)
            }
            items={[
              { value: 'relaxed', label: '宽松' },
              { value: 'standard', label: '标准' },
              { value: 'compact', label: '紧凑' },
            ]}
          />
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-muted-foreground">
            全局字体
          </div>
          <Select
            value={matchedFontValue}
            onValueChange={(fontFamily) => updateGlobalTheme({ fontFamily })}
          >
            <SelectTrigger aria-label="全局字体">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FONT_FAMILY_PRESETS.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <NumericStepperRow
          label="上页边距"
          unit="mm"
          displayValue={String(globalTheme.pageMarginTop)}
          value={globalTheme.pageMarginTop}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginTop) => updateGlobalTheme({ pageMarginTop })}
        />

        <NumericStepperRow
          label="下页边距"
          unit="mm"
          displayValue={String(globalTheme.pageMarginBottom)}
          value={globalTheme.pageMarginBottom}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginBottom) =>
            updateGlobalTheme({ pageMarginBottom })
          }
        />

        <NumericStepperRow
          label="左右页边距"
          unit="mm"
          displayValue={String(globalTheme.pageMarginX)}
          value={globalTheme.pageMarginX}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginX) => updateGlobalTheme({ pageMarginX })}
        />
      </InspectorGroup>

      {/* 分组 2：全局默认字号与间距 */}
      <InspectorGroup
        title="全局默认字号与间距"
        storageKey="global:size-spacing"
        defaultOpen
      >
        <NumericStepperRow
          label="模块标题大小"
          unit="px"
          displayValue={String(def.title.fontSize)}
          value={def.title.fontSize}
          min={11}
          max={26}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ title: { fontSize } })
          }
        />

        <NumericStepperRow
          label="条目主标题大小"
          unit="px"
          displayValue={String(def.itemTitle.fontSize)}
          value={def.itemTitle.fontSize}
          min={10}
          max={20}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ itemTitle: { fontSize } })
          }
        />

        <NumericStepperRow
          label="次级信息大小"
          unit="px"
          displayValue={String(def.itemSubtitle.fontSize)}
          value={def.itemSubtitle.fontSize}
          min={9}
          max={18}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ itemSubtitle: { fontSize } })
          }
        />

        <NumericStepperRow
          label="正文大小"
          unit="px"
          displayValue={String(def.body.fontSize)}
          value={def.body.fontSize}
          min={9.5}
          max={18}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ body: { fontSize } })
          }
        />

        <NumericStepperRow
          label="正文行间距"
          displayValue={def.body.lineHeight.toFixed(2)}
          value={def.body.lineHeight}
          min={1.2}
          max={2.1}
          step={0.05}
          onChange={(lineHeight) =>
            updateGlobalDefaultSectionStyle({
              body: { lineHeight: Number(lineHeight.toFixed(2)) },
            })
          }
        />

        <NumericStepperRow
          label="模块上间距"
          unit="px"
          displayValue={String(def.marginTop)}
          value={def.marginTop}
          min={4}
          max={32}
          step={1}
          onChange={(marginTop) =>
            updateGlobalDefaultSectionStyle({ marginTop })
          }
        />

        <NumericStepperRow
          label="条目间距"
          unit="px"
          displayValue={String(def.itemGap)}
          value={def.itemGap}
          min={2}
          max={24}
          step={1}
          onChange={(itemGap) => updateGlobalDefaultSectionStyle({ itemGap })}
        />
      </InspectorGroup>

      {/* 分组 3：全局默认对齐与分割线 */}
      <InspectorGroup
        title="全局默认对齐与分割线"
        storageKey="global:format-divider"
        defaultOpen
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            显示分割线
          </span>
          <Switch
            aria-label="默认显示标题分割线"
            checked={def.divider.visible}
            onCheckedChange={(visible) =>
              updateGlobalDefaultSectionStyle({
                divider: {
                  visible,
                  style:
                    visible && def.divider.style === 'none'
                      ? 'solid'
                      : def.divider.style,
                },
              })
            }
          />
        </div>

        {def.divider.visible && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-foreground">
                线条样式
              </span>
              <IconSegmentedControl
                ariaLabel="默认分割线样式"
                value={dividerStyleValue}
                onValueChange={(v) =>
                  updateGlobalDefaultSectionStyle({
                    divider: { style: v as DividerStyle, visible: true },
                  })
                }
                items={[
                  { value: 'solid', label: '底部实线', icon: <DividerSolidIcon /> },
                  { value: 'dashed', label: '底部虚线', icon: <DividerDashedIcon /> },
                  { value: 'left-bar', label: '左侧竖条', icon: <DividerLeftBarIcon /> },
                ]}
              />
            </div>

            <NumericStepperRow
              label="线条粗细"
              unit="px"
              displayValue={String(def.divider.thickness)}
              value={def.divider.thickness}
              min={0.5}
              max={4}
              step={0.5}
              onChange={(thickness) =>
                updateGlobalDefaultSectionStyle({ divider: { thickness } })
              }
            />
          </>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            标题对齐
          </span>
          <IconSegmentedControl
            ariaLabel="默认标题对齐"
            value={def.title.textAlign}
            onValueChange={(v) =>
              updateGlobalDefaultSectionStyle({
                title: { textAlign: v as 'left' | 'center' | 'right' },
              })
            }
            items={[
              { value: 'left', label: '左对齐', icon: <AlignLeft className="h-3.5 w-3.5" /> },
              { value: 'center', label: '居中对齐', icon: <AlignCenter className="h-3.5 w-3.5" /> },
              { value: 'right', label: '右对齐', icon: <AlignRight className="h-3.5 w-3.5" /> },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            正文对齐
          </span>
          <IconSegmentedControl
            ariaLabel="默认正文对齐"
            value={def.body.textAlign}
            onValueChange={(v) =>
              updateGlobalDefaultSectionStyle({
                body: { textAlign: v as TextAlign },
              })
            }
            items={[
              { value: 'left', label: '左对齐', icon: <AlignLeft className="h-3.5 w-3.5" /> },
              { value: 'justify', label: '两端对齐', icon: <AlignJustify className="h-3.5 w-3.5" /> },
              { value: 'center', label: '居中对齐', icon: <AlignCenter className="h-3.5 w-3.5" /> },
              { value: 'right', label: '右对齐', icon: <AlignRight className="h-3.5 w-3.5" /> },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-foreground">
            默认列表符号
          </span>
          <div className="w-[120px]">
            <Select
              value={def.bulletStyle}
              onValueChange={(v) =>
                updateGlobalDefaultSectionStyle({
                  bulletStyle: v as BulletStyle,
                })
              }
            >
              <SelectTrigger aria-label="默认列表符号">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BULLET_STYLE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </InspectorGroup>
    </div>
  );
}
