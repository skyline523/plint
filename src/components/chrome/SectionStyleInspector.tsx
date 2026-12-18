import { Button, Select, Slider, Stepper, Switch } from 'glisse';
import {
  Italic,
  Layers,
  RotateCcw,
  Strikethrough,
  Underline,
} from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { InspectorGroup } from '@/components/controls/InspectorGroup';
import {
  BULLET_STYLE_OPTIONS,
  FONT_FAMILY_PRESETS,
  FONT_WEIGHT_OPTIONS,
  hasSectionOverride,
  hasStyleGroupOverride,
  resolveSectionStyle,
} from '@/core/styleResolver';
import { useResumeStore } from '@/store/useResumeStore';
import type {
  BulletStyle,
  DividerStyle,
  FontWeight,
  GlobalThemeConfig,
  ItemHeaderLayout,
  ResumeSection,
  TextAlign,
} from '@/types/resume';

interface SectionStyleInspectorProps {
  section: ResumeSection;
  globalTheme: GlobalThemeConfig;
}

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

const INHERIT_FONT_VALUE = '__inherit__';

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
  const hasBullets =
    section.type === 'rich-list' ||
    section.type === 'experience' ||
    section.type === 'project';
  const hasSubtitle = isHeader || hasEntries;

  const fontOverrideItems = [
    { value: INHERIT_FONT_VALUE, label: '跟随全局字体' },
    ...FONT_FAMILY_PRESETS.map((p) => ({ value: p.value, label: p.label })),
  ];

  const currentLocalFont =
    section.styleOverride?.body?.fontFamily ??
    section.styleOverride?.title?.fontFamily ??
    INHERIT_FONT_VALUE;

  const dividerStyleValue: 'solid' | 'dashed' | 'left-bar' =
    resolved.divider.style === 'none' ? 'solid' : resolved.divider.style;

  return (
    <div className="space-y-2.5">
      {/* 顶部状态与批量效率操作栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5">
          {customized && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#007aff]" />
          )}
          <span className="studio-muted text-[11px] font-medium">
            {customized ? '已自定义独立样式' : '跟随全局默认样式'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {customized && !isHeader && (
            <Button
              size="sm"
              title="将此模块样式同步到所有正文模块"
              icon={<Layers className="h-3 w-3" />}
              onClick={() => syncSectionStyleToAll(section.id)}
            >
              同步全部
            </Button>
          )}
          {customized && (
            <Button
              size="sm"
              title="清除本模块独立覆盖，恢复全局默认"
              icon={<RotateCcw className="h-3 w-3" />}
              onClick={() => resetSectionStyle(section.id)}
            >
              重置
            </Button>
          )}
        </div>
      </div>

      {/* 分组 1：标题与分割线 */}
      <InspectorGroup
        title={isHeader ? '头部对齐方式' : '标题与分割线'}
        defaultOpen
        customized={hasStyleGroupOverride(
          section.styleOverride,
          'title-divider',
        )}
      >
        <div className="space-y-1.5">
          <div className="studio-muted text-[11px] font-medium">
            {isHeader ? '整体对齐方式' : '标题对齐方式'}
          </div>
          <FluidSegmentedControl
            size="sm"
            value={resolved.title.textAlign}
            onValueChange={(v) =>
              updateSectionStyle(section.id, {
                title: { textAlign: v as 'left' | 'center' | 'right' },
                ...(isHeader
                  ? {
                      itemSubtitle: {
                        textAlign: v as 'left' | 'center' | 'right',
                      },
                    }
                  : {}),
              })
            }
            items={[
              { value: 'left', label: '左对齐' },
              { value: 'center', label: '居中' },
              { value: 'right', label: '右对齐' },
            ]}
          />
        </div>

        {!isHeader && (
          <>
            <div className="flex items-center justify-between pt-0.5">
              <span className="text-[12px] font-medium">显示标题分割线</span>
              <span className="studio-switch-wrap">
                <Switch
                  aria-label="显示标题分割线"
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
              </span>
            </div>

            {resolved.divider.visible && (
              <div className="space-y-3 pt-0.5">
                <div className="space-y-1.5">
                  <div className="studio-muted text-[11px] font-medium">
                    分割线样式
                  </div>
                  <FluidSegmentedControl
                    size="sm"
                    value={dividerStyleValue}
                    onValueChange={(v) =>
                      updateSectionStyle(section.id, {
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
                  label="分割线粗细"
                  valueText={`${resolved.divider.thickness} px`}
                  value={resolved.divider.thickness}
                  min={0.5}
                  max={4}
                  step={0.5}
                  onChange={(thickness) =>
                    updateSectionStyle(section.id, { divider: { thickness } })
                  }
                />

                {dividerStyleValue !== 'left-bar' && (
                  <StepperRow
                    label="标题与线间距"
                    valueText={`${resolved.divider.marginTop} px`}
                    value={resolved.divider.marginTop}
                    min={0}
                    max={16}
                    step={1}
                    onChange={(marginTop) =>
                      updateSectionStyle(section.id, { divider: { marginTop } })
                    }
                  />
                )}

                <StepperRow
                  label="标题下方间距"
                  valueText={`${resolved.divider.marginBottom} px`}
                  value={resolved.divider.marginBottom}
                  min={2}
                  max={20}
                  step={1}
                  onChange={(marginBottom) =>
                    updateSectionStyle(section.id, {
                      divider: { marginBottom },
                    })
                  }
                />
              </div>
            )}
          </>
        )}
      </InspectorGroup>

      {/* 分组 2：字号与间距 */}
      <InspectorGroup
        title="字号与间距"
        defaultOpen
        customized={hasStyleGroupOverride(
          section.styleOverride,
          'size-spacing',
        )}
      >
        <StepperRow
          label={isHeader ? '姓名字号' : '模块标题字号'}
          valueText={`${resolved.title.fontSize} px`}
          value={resolved.title.fontSize}
          min={11}
          max={32}
          step={0.5}
          onChange={(fontSize) =>
            updateSectionStyle(section.id, { title: { fontSize } })
          }
        />

        {hasEntries && (
          <StepperRow
            label="条目主标题字号"
            valueText={`${resolved.itemTitle.fontSize} px`}
            value={resolved.itemTitle.fontSize}
            min={10}
            max={20}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { itemTitle: { fontSize } })
            }
          />
        )}

        {hasSubtitle && (
          <StepperRow
            label={isHeader ? '联系与标签字号' : '次级信息字号'}
            valueText={`${resolved.itemSubtitle.fontSize} px`}
            value={resolved.itemSubtitle.fontSize}
            min={9}
            max={18}
            step={0.5}
            onChange={(fontSize) =>
              updateSectionStyle(section.id, { itemSubtitle: { fontSize } })
            }
          />
        )}

        {!isHeader && (
          <>
            <StepperRow
              label="正文字号"
              valueText={`${resolved.body.fontSize} px`}
              value={resolved.body.fontSize}
              min={9.5}
              max={18}
              step={0.5}
              onChange={(fontSize) =>
                updateSectionStyle(section.id, { body: { fontSize } })
              }
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium">正文行高</span>
                <span className="studio-muted tabular-nums text-[11px]">
                  {resolved.body.lineHeight.toFixed(2)}
                </span>
              </div>
              <Slider
                aria-label="正文行高"
                min={1.2}
                max={2.1}
                step={0.05}
                value={resolved.body.lineHeight}
                onValueChange={(lineHeight) =>
                  updateSectionStyle(section.id, {
                    body: { lineHeight: Number(lineHeight.toFixed(2)) },
                  })
                }
              />
            </div>
          </>
        )}

        <StepperRow
          label="模块上间距"
          valueText={`${resolved.marginTop} px`}
          value={resolved.marginTop}
          min={0}
          max={36}
          step={1}
          onChange={(marginTop) =>
            updateSectionStyle(section.id, { marginTop })
          }
        />

        <StepperRow
          label="模块下间距"
          valueText={`${resolved.marginBottom} px`}
          value={resolved.marginBottom}
          min={0}
          max={36}
          step={1}
          onChange={(marginBottom) =>
            updateSectionStyle(section.id, { marginBottom })
          }
        />

        {hasEntries && (
          <StepperRow
            label="条目间距"
            valueText={`${resolved.itemGap} px`}
            value={resolved.itemGap}
            min={2}
            max={28}
            step={1}
            onChange={(itemGap) => updateSectionStyle(section.id, { itemGap })}
          />
        )}
      </InspectorGroup>

      {/* 分组 3：文字格式与排版对齐 */}
      <InspectorGroup
        title="文字格式与排版"
        defaultOpen={false}
        customized={hasStyleGroupOverride(
          section.styleOverride,
          'format-align',
        )}
      >
        {/* 标题字重与装饰格式 */}
        <div className="space-y-2">
          <div className="studio-muted text-[11px] font-medium">
            {isHeader ? '姓名文字格式' : '标题文字格式'}
          </div>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <Select
                size="sm"
                aria-label="标题字重"
                value={String(resolved.title.fontWeight)}
                onValueChange={(v) =>
                  updateSectionStyle(section.id, {
                    title: { fontWeight: Number(v) as FontWeight },
                  })
                }
                items={[...FONT_WEIGHT_OPTIONS]}
              />
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                title="标题斜体"
                aria-label="标题斜体"
                onClick={() =>
                  updateSectionStyle(section.id, {
                    title: {
                      fontStyle:
                        resolved.title.fontStyle === 'italic'
                          ? 'normal'
                          : 'italic',
                    },
                  })
                }
                className="tiptap-tool-btn"
                data-active={
                  resolved.title.fontStyle === 'italic' ? 'true' : 'false'
                }
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="标题下划线"
                aria-label="标题下划线"
                onClick={() =>
                  updateSectionStyle(section.id, {
                    title: {
                      textDecoration:
                        resolved.title.textDecoration === 'underline'
                          ? 'none'
                          : 'underline',
                    },
                  })
                }
                className="tiptap-tool-btn"
                data-active={
                  resolved.title.textDecoration === 'underline'
                    ? 'true'
                    : 'false'
                }
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="标题删除线"
                aria-label="标题删除线"
                onClick={() =>
                  updateSectionStyle(section.id, {
                    title: {
                      textDecoration:
                        resolved.title.textDecoration === 'line-through'
                          ? 'none'
                          : 'line-through',
                    },
                  })
                }
                className="tiptap-tool-btn"
                data-active={
                  resolved.title.textDecoration === 'line-through'
                    ? 'true'
                    : 'false'
                }
              >
                <Strikethrough className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <StepperRow
            label={isHeader ? '姓名字间距' : '标题字间距'}
            valueText={`${resolved.title.letterSpacing} px`}
            value={resolved.title.letterSpacing}
            min={0}
            max={6}
            step={0.5}
            onChange={(letterSpacing) =>
              updateSectionStyle(section.id, { title: { letterSpacing } })
            }
          />
        </div>

        {/* 正文对齐与格式 */}
        {!isHeader && (
          <div
            className="space-y-2.5 border-t pt-2.5"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          >
            <div className="space-y-1.5">
              <div className="studio-muted text-[11px] font-medium">
                正文对齐方式
              </div>
              <FluidSegmentedControl
                size="sm"
                value={resolved.body.textAlign}
                onValueChange={(v) =>
                  updateSectionStyle(section.id, {
                    body: { textAlign: v as TextAlign },
                  })
                }
                items={[
                  { value: 'left', label: '左对齐' },
                  { value: 'justify', label: '两端' },
                  { value: 'center', label: '居中' },
                  { value: 'right', label: '右对齐' },
                ]}
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <Select
                  size="sm"
                  aria-label="正文字重"
                  value={String(resolved.body.fontWeight)}
                  onValueChange={(v) =>
                    updateSectionStyle(section.id, {
                      body: { fontWeight: Number(v) as FontWeight },
                    })
                  }
                  items={[...FONT_WEIGHT_OPTIONS]}
                />
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  title="正文斜体"
                  aria-label="正文斜体"
                  onClick={() =>
                    updateSectionStyle(section.id, {
                      body: {
                        fontStyle:
                          resolved.body.fontStyle === 'italic'
                            ? 'normal'
                            : 'italic',
                      },
                    })
                  }
                  className="tiptap-tool-btn"
                  data-active={
                    resolved.body.fontStyle === 'italic' ? 'true' : 'false'
                  }
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="正文下划线"
                  aria-label="正文下划线"
                  onClick={() =>
                    updateSectionStyle(section.id, {
                      body: {
                        textDecoration:
                          resolved.body.textDecoration === 'underline'
                            ? 'none'
                            : 'underline',
                      },
                    })
                  }
                  className="tiptap-tool-btn"
                  data-active={
                    resolved.body.textDecoration === 'underline'
                      ? 'true'
                      : 'false'
                  }
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <StepperRow
              label="正文字间距"
              valueText={`${resolved.body.letterSpacing} px`}
              value={resolved.body.letterSpacing}
              min={0}
              max={3}
              step={0.5}
              onChange={(letterSpacing) =>
                updateSectionStyle(section.id, { body: { letterSpacing } })
              }
            />
          </div>
        )}

        {/* 列表符号样式 */}
        {hasBullets && (
          <div
            className="flex items-center justify-between gap-2 border-t pt-2.5"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          >
            <span className="text-[12px] font-medium">列表符号</span>
            <div className="w-[144px]">
              <Select
                size="sm"
                aria-label="列表项目符号"
                value={resolved.bulletStyle}
                onValueChange={(v) =>
                  updateSectionStyle(section.id, {
                    bulletStyle: v as BulletStyle,
                  })
                }
                items={[...BULLET_STYLE_OPTIONS]}
              />
            </div>
          </div>
        )}

        {/* 条目头部排布与跨页保护 */}
        {hasEntries && (
          <div
            className="space-y-3 border-t pt-2.5"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          >
            <div className="space-y-1.5">
              <div className="studio-muted text-[11px] font-medium">
                条目抬头排布
              </div>
              <FluidSegmentedControl
                size="sm"
                value={resolved.itemHeaderLayout}
                onValueChange={(v) =>
                  updateSectionStyle(section.id, {
                    itemHeaderLayout: v as ItemHeaderLayout,
                  })
                }
                items={[
                  { value: 'split', label: '左右两端' },
                  { value: 'inline', label: '连续行内' },
                  { value: 'stacked', label: '上下堆叠' },
                ]}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-[12px] font-medium">单条完整不跨页</div>
                <div className="studio-muted text-[10.5px]">
                  开启后单段经历/项目整体换页
                </div>
              </div>
              <span className="studio-switch-wrap">
                <Switch
                  aria-label="单条完整不跨页"
                  checked={resolved.keepItemsTogether}
                  onCheckedChange={(keepItemsTogether) =>
                    updateSectionStyle(section.id, { keepItemsTogether })
                  }
                />
              </span>
            </div>
          </div>
        )}

        {/* 局部字体族覆写 */}
        <div
          className="space-y-1.5 border-t pt-2.5"
          style={{ borderColor: 'var(--studio-border-subtle)' }}
        >
          <div className="studio-muted text-[11px] font-medium">
            模块字体覆写
          </div>
          <Select
            size="sm"
            aria-label="模块字体族"
            value={currentLocalFont}
            onValueChange={(v) => {
              const fontFamily = v === INHERIT_FONT_VALUE ? undefined : v;
              updateSectionStyle(section.id, {
                title: { fontFamily },
                itemTitle: { fontFamily },
                itemSubtitle: { fontFamily },
                body: { fontFamily },
              });
            }}
            items={fontOverrideItems}
          />
        </div>
      </InspectorGroup>
    </div>
  );
}
