import { Select, Slider, Stepper, Switch } from 'glisse';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { InspectorGroup } from '@/components/controls/InspectorGroup';
import {
  BULLET_STYLE_OPTIONS,
  FONT_FAMILY_PRESETS,
  FONT_WEIGHT_OPTIONS,
} from '@/core/styleResolver';
import { useActiveResume, useResumeStore } from '@/store/useResumeStore';
import type {
  BulletStyle,
  CompactnessPreset,
  DividerStyle,
  FontWeight,
  TextAlign,
} from '@/types/resume';

interface StepperRowProps {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}

function StepperRow({
  label,
  valueText,
  value,
  min,
  max,
  step,
  onChange,
}: StepperRowProps) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[12px] font-medium">{label}</div>
        <div className="studio-muted tabular-nums text-[10.5px]">
          {valueText}
        </div>
      </div>
      <Stepper
        size="sm"
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={onChange}
      />
    </div>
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
      <InspectorGroup title="页面版式与边距" defaultOpen>
        <div className="space-y-1.5">
          <div className="studio-muted text-[11px] font-medium">
            排版紧凑度预设
          </div>
          <FluidSegmentedControl
            size="sm"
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
          <div className="studio-muted text-[11px] font-medium">全局字体</div>
          <Select
            size="sm"
            aria-label="全局字体"
            value={matchedFontValue}
            onValueChange={(fontFamily) => updateGlobalTheme({ fontFamily })}
            items={FONT_FAMILY_PRESETS.map((p) => ({
              value: p.value,
              label: p.label,
            }))}
          />
        </div>

        <StepperRow
          label="上页边距"
          valueText={`${globalTheme.pageMarginTop} mm`}
          value={globalTheme.pageMarginTop}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginTop) => updateGlobalTheme({ pageMarginTop })}
        />

        <StepperRow
          label="下页边距"
          valueText={`${globalTheme.pageMarginBottom} mm`}
          value={globalTheme.pageMarginBottom}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginBottom) =>
            updateGlobalTheme({ pageMarginBottom })
          }
        />

        <StepperRow
          label="左右页边距"
          valueText={`${globalTheme.pageMarginX} mm`}
          value={globalTheme.pageMarginX}
          min={6}
          max={28}
          step={1}
          onChange={(pageMarginX) => updateGlobalTheme({ pageMarginX })}
        />
      </InspectorGroup>

      {/* 分组 2：全局默认字号与间距 */}
      <InspectorGroup title="全局默认字号与间距" defaultOpen>
        <StepperRow
          label="默认模块标题字号"
          valueText={`${def.title.fontSize} px`}
          value={def.title.fontSize}
          min={11}
          max={26}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ title: { fontSize } })
          }
        />

        <StepperRow
          label="默认条目主标题字号"
          valueText={`${def.itemTitle.fontSize} px`}
          value={def.itemTitle.fontSize}
          min={10}
          max={20}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ itemTitle: { fontSize } })
          }
        />

        <StepperRow
          label="默认次级信息字号"
          valueText={`${def.itemSubtitle.fontSize} px`}
          value={def.itemSubtitle.fontSize}
          min={9}
          max={18}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ itemSubtitle: { fontSize } })
          }
        />

        <StepperRow
          label="默认正文字号"
          valueText={`${def.body.fontSize} px`}
          value={def.body.fontSize}
          min={9.5}
          max={18}
          step={0.5}
          onChange={(fontSize) =>
            updateGlobalDefaultSectionStyle({ body: { fontSize } })
          }
        />

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium">默认正文行高</span>
            <span className="studio-muted tabular-nums text-[11px]">
              {def.body.lineHeight.toFixed(2)}
            </span>
          </div>
          <Slider
            aria-label="默认正文行高"
            min={1.2}
            max={2.1}
            step={0.05}
            value={def.body.lineHeight}
            onValueChange={(lineHeight) =>
              updateGlobalDefaultSectionStyle({
                body: { lineHeight: Number(lineHeight.toFixed(2)) },
              })
            }
          />
        </div>

        <StepperRow
          label="默认模块上间距"
          valueText={`${def.marginTop} px`}
          value={def.marginTop}
          min={4}
          max={32}
          step={1}
          onChange={(marginTop) =>
            updateGlobalDefaultSectionStyle({ marginTop })
          }
        />

        <StepperRow
          label="默认条目间距"
          valueText={`${def.itemGap} px`}
          value={def.itemGap}
          min={2}
          max={24}
          step={1}
          onChange={(itemGap) => updateGlobalDefaultSectionStyle({ itemGap })}
        />
      </InspectorGroup>

      {/* 分组 3：全局默认格式与分割线 */}
      <InspectorGroup title="全局默认格式与分割线" defaultOpen={false}>
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium">默认显示标题分割线</span>
          <span className="studio-switch-wrap">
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
          </span>
        </div>

        {def.divider.visible && (
          <>
            <div className="space-y-1.5">
              <div className="studio-muted text-[11px] font-medium">
                默认分割线样式
              </div>
              <FluidSegmentedControl
                size="sm"
                value={dividerStyleValue}
                onValueChange={(v) =>
                  updateGlobalDefaultSectionStyle({
                    divider: { style: v as DividerStyle, visible: true },
                  })
                }
                items={[
                  { value: 'solid', label: '底部实线' },
                  { value: 'dashed', label: '底部虚线' },
                  { value: 'left-bar', label: '左侧竖条' },
                ]}
              />
            </div>

            <StepperRow
              label="默认分割线粗细"
              valueText={`${def.divider.thickness} px`}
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

        <div className="space-y-1.5">
          <div className="studio-muted text-[11px] font-medium">
            默认标题对齐
          </div>
          <FluidSegmentedControl
            size="sm"
            value={def.title.textAlign}
            onValueChange={(v) =>
              updateGlobalDefaultSectionStyle({
                title: { textAlign: v as 'left' | 'center' | 'right' },
              })
            }
            items={[
              { value: 'left', label: '左对齐' },
              { value: 'center', label: '居中' },
              { value: 'right', label: '右对齐' },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium">默认标题字重</span>
          <div className="w-[144px]">
            <Select
              size="sm"
              aria-label="默认标题字重"
              value={String(def.title.fontWeight)}
              onValueChange={(v) =>
                updateGlobalDefaultSectionStyle({
                  title: { fontWeight: Number(v) as FontWeight },
                })
              }
              items={[...FONT_WEIGHT_OPTIONS]}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="studio-muted text-[11px] font-medium">
            默认正文对齐
          </div>
          <FluidSegmentedControl
            size="sm"
            value={def.body.textAlign}
            onValueChange={(v) =>
              updateGlobalDefaultSectionStyle({
                body: { textAlign: v as TextAlign },
              })
            }
            items={[
              { value: 'left', label: '左对齐' },
              { value: 'justify', label: '两端对齐' },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-medium">默认列表符号</span>
          <div className="w-[144px]">
            <Select
              size="sm"
              aria-label="默认列表符号"
              value={def.bulletStyle}
              onValueChange={(v) =>
                updateGlobalDefaultSectionStyle({
                  bulletStyle: v as BulletStyle,
                })
              }
              items={[...BULLET_STYLE_OPTIONS]}
            />
          </div>
        </div>
      </InspectorGroup>
    </div>
  );
}
