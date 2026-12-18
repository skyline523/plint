import type { SVGProps } from 'react';

/**
 * 极简 Vercel 风格几何标识（双页叠影 · 方案 D）：
 * 由两个斜切几何纸页叠影（主实色 + 45% 灰阶层次）构成，
 * 在 16px 标签栏与顶栏小尺寸下兼具极致简洁与强产品辨识度。
 */
export function BrandLogo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path fill="currentColor" d="M3 4H14.5L10.5 20H3V4Z" />
      <path fill="currentColor" opacity="0.45" d="M16.5 4H21V20H12.5L16.5 4Z" />
    </svg>
  );
}
