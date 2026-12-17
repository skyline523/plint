import type { CSSProperties } from 'react';
import { SegmentedControl, type SegmentedControlProps } from 'glisse';

/**
 * 自适应容器宽度的 Glisse SegmentedControl 包装器。
 * Glisse 默认以 --lg-tab-width: 84px 固定每个选项宽度，直接加 w-full 会导致
 * JS 控制器按 bar.clientWidth / N 算出的滑块位移与 84px 按钮位置错位。
 * 通过 CSS Container Query 注入 --lg-tab-width: calc(100cqi / N) 让按钮、
 * 容器与滑块三者在任意弹性宽度下保持 0 误差对齐。
 */
export function FluidSegmentedControl({
  items,
  style,
  className,
  ...rest
}: SegmentedControlProps) {
  const count = Math.max(1, items.length);
  const fluidStyle = {
    ...style,
    '--lg-tab-width': `calc(100cqi / ${count})`,
  } as CSSProperties;

  return (
    <div className="w-full [container-type:inline-size]">
      <SegmentedControl
        items={items}
        className={className}
        style={fluidStyle}
        {...rest}
      />
    </div>
  );
}
