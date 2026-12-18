import { Eye, EyeOff, Link2, Plus, Trash2 } from 'lucide-react';
import { FluidSegmentedControl } from '@/components/controls/FluidSegmentedControl';
import { Input } from '@/components/ui/input';
import { useResumeStore } from '@/store/useResumeStore';
import { createId } from '@/templates';
import type {
  HeaderSection,
  HeaderSectionData,
  HeaderSeparator,
} from '@/types/resume';

interface HeaderEditorProps {
  section: HeaderSection;
}

export function HeaderEditor({ section }: HeaderEditorProps) {
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const { data } = section;

  const patchData = (updater: (prev: HeaderSectionData) => HeaderSectionData) => {
    updateSectionData<'header'>(section.id, updater);
  };

  return (
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <label className="block text-[11.5px] font-medium text-muted-foreground">
          姓名
        </label>
        <Input
          value={data.name}
          onChange={(e) =>
            patchData((prev) => ({ ...prev, name: e.target.value }))
          }
          placeholder="输入姓名"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-[11.5px] font-medium text-muted-foreground">
          副标题 / 求职意向（可选）
        </label>
        <Input
          value={data.subtitle ?? ''}
          onChange={(e) =>
            patchData((prev) => ({
              ...prev,
              subtitle: e.target.value || undefined,
            }))
          }
          placeholder="留空则不显示，如：AI 应用开发工程师"
        />
      </div>

      <div className="space-y-1.5">
        <span className="block text-[11.5px] font-medium text-muted-foreground">
          信息分隔符
        </span>
        <FluidSegmentedControl
          value={data.separator}
          onValueChange={(v) =>
            patchData((prev) => ({ ...prev, separator: v as HeaderSeparator }))
          }
          items={[
            { value: '|', label: '竖线 |' },
            { value: '·', label: '圆点 ·' },
            { value: '/', label: '斜杠 /' },
            { value: ' ', label: '空格' },
          ]}
        />
      </div>

      {/* 动态信息行 */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-medium text-muted-foreground">
            联系与基础信息行
          </span>
          <button
            type="button"
            onClick={() =>
              patchData((prev) => ({
                ...prev,
                rows: [
                  ...prev.rows,
                  {
                    id: createId('row'),
                    visible: true,
                    items: [
                      { id: createId('item'), text: '新信息项', visible: true },
                    ],
                  },
                ],
              }))
            }
            className="flex cursor-pointer items-center gap-1 text-[11.5px] font-medium text-foreground underline-offset-4 hover:underline"
          >
            <Plus className="h-3 w-3" />
            <span>新增一行</span>
          </button>
        </div>

        {data.rows.map((row, rowIdx) => (
          <div
            key={row.id}
            className="space-y-2 rounded-lg border border-border bg-muted/40 p-2.5"
            style={{ opacity: row.visible ? 1 : 0.52 }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium text-muted-foreground">
                第 {rowIdx + 1} 行
              </span>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  title="添加字段"
                  aria-label="添加字段"
                  onClick={() =>
                    patchData((prev) => ({
                      ...prev,
                      rows: prev.rows.map((r) =>
                        r.id === row.id
                          ? {
                              ...r,
                              items: [
                                ...r.items,
                                {
                                  id: createId('item'),
                                  text: '新字段',
                                  visible: true,
                                },
                              ],
                            }
                          : r,
                      ),
                    }))
                  }
                  className="tiptap-tool-btn"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title={row.visible ? '隐藏整行' : '显示整行'}
                  aria-label="切换行显示"
                  onClick={() =>
                    patchData((prev) => ({
                      ...prev,
                      rows: prev.rows.map((r) =>
                        r.id === row.id ? { ...r, visible: !r.visible } : r,
                      ),
                    }))
                  }
                  className="tiptap-tool-btn"
                >
                  {row.visible ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  title="删除整行"
                  aria-label="删除整行"
                  onClick={() =>
                    patchData((prev) => ({
                      ...prev,
                      rows: prev.rows.filter((r) => r.id !== row.id),
                    }))
                  }
                  className="tiptap-tool-btn hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              {row.items.map((item) => (
                <div key={item.id} className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="min-w-0 flex-1">
                      <Input
                        value={item.text}
                        onChange={(e) =>
                          patchData((prev) => ({
                            ...prev,
                            rows: prev.rows.map((r) =>
                              r.id === row.id
                                ? {
                                    ...r,
                                    items: r.items.map((i) =>
                                      i.id === item.id
                                        ? { ...i, text: e.target.value }
                                        : i,
                                    ),
                                  }
                                : r,
                            ),
                          }))
                        }
                        placeholder="字段文本"
                      />
                    </div>
                    <button
                      type="button"
                      title="配置超链接"
                      aria-label="配置超链接"
                      onClick={() =>
                        patchData((prev) => ({
                          ...prev,
                          rows: prev.rows.map((r) =>
                            r.id === row.id
                              ? {
                                  ...r,
                                  items: r.items.map((i) =>
                                    i.id === item.id
                                      ? {
                                          ...i,
                                          href:
                                            i.href !== undefined
                                              ? undefined
                                              : 'https://',
                                        }
                                      : i,
                                  ),
                                }
                              : r,
                          ),
                        }))
                      }
                      className="tiptap-tool-btn shrink-0"
                      data-active={item.href !== undefined ? 'true' : 'false'}
                    >
                      <Link2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title={item.visible ? '隐藏字段' : '显示字段'}
                      aria-label="切换字段显示"
                      onClick={() =>
                        patchData((prev) => ({
                          ...prev,
                          rows: prev.rows.map((r) =>
                            r.id === row.id
                              ? {
                                  ...r,
                                  items: r.items.map((i) =>
                                    i.id === item.id
                                      ? { ...i, visible: !i.visible }
                                      : i,
                                  ),
                                }
                              : r,
                          ),
                        }))
                      }
                      className="tiptap-tool-btn shrink-0"
                    >
                      {item.visible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      title="删除字段"
                      aria-label="删除字段"
                      onClick={() =>
                        patchData((prev) => ({
                          ...prev,
                          rows: prev.rows.map((r) =>
                            r.id === row.id
                              ? {
                                  ...r,
                                  items: r.items.filter(
                                    (i) => i.id !== item.id,
                                  ),
                                }
                              : r,
                          ),
                        }))
                      }
                      className="tiptap-tool-btn shrink-0 hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>

                  {item.href !== undefined && (
                    <Input
                      value={item.href}
                      onChange={(e) =>
                        patchData((prev) => ({
                          ...prev,
                          rows: prev.rows.map((r) =>
                            r.id === row.id
                              ? {
                                  ...r,
                                  items: r.items.map((i) =>
                                    i.id === item.id
                                      ? { ...i, href: e.target.value }
                                      : i,
                                  ),
                                }
                              : r,
                          ),
                        }))
                      }
                      placeholder="链接地址（如 mailto:... 或 https://...）"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
