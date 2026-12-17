import { useEffect, useRef, useState } from 'react';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Unlink,
} from 'lucide-react';

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  multiline?: boolean;
  minHeight?: number;
}

const INLINE_COLOR_PRESETS = [
  { label: '纯黑', hex: '#111111' },
  { label: '深蓝', hex: '#1E3A5F' },
  { label: '墨绿', hex: '#1E463A' },
  { label: '酒红', hex: '#5C1F2B' },
] as const;

/** 单条要点输出时去掉最外层单个 <p>...</p>，避免 <li> 内产生多余段落边距 */
function serializeHtml(rawHtml: string, multiline: boolean): string {
  const trimmed = rawHtml.trim();
  if (multiline) return trimmed;
  const singleParagraphMatch = trimmed.match(/^<p>([\s\S]*)<\/p>$/);
  if (singleParagraphMatch && !singleParagraphMatch[1].includes('</p>')) {
    return singleParagraphMatch[1];
  }
  return trimmed;
}

function hydrateHtml(value: string, multiline: boolean): string {
  const trimmed = value.trim();
  if (!trimmed) return '<p></p>';
  if (multiline || /^<(p|ul|ol|div)/i.test(trimmed)) return trimmed;
  return `<p>${trimmed}</p>`;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = '输入内容，支持 **加粗** 等 Markdown 快捷键...',
  multiline = false,
  minHeight = 52,
}: RichTextEditorProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [linkDraftOpen, setLinkDraftOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const lastEmittedRef = useRef<string>(value);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        blockquote: false,
        codeBlock: false,
        heading: false,
        horizontalRule: false,
        bulletList: multiline ? {} : false,
        orderedList: multiline ? {} : false,
        listItem: multiline ? {} : false,
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      TextStyle,
      Color,
    ],
    content: hydrateHtml(value, multiline),
    editorProps: {
      attributes: {
        class: 'tiptap-prose outline-none',
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor: current }) => {
      const next = serializeHtml(current.getHTML(), multiline);
      lastEmittedRef.current = next;
      onChange(next);
    },
  });

  /* 外部状态变化（如 Undo/Redo 或切换模板）时同步编辑器内容 */
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedRef.current) return;
    lastEmittedRef.current = value;
    const target = hydrateHtml(value, multiline);
    if (editor.getHTML() !== target) {
      editor.commands.setContent(target, { emitUpdate: false });
    }
  }, [editor, value, multiline]);

  const handleOpenLinkInput = () => {
    if (!editor) return;
    const existing = (editor.getAttributes('link').href as string) ?? '';
    setLinkUrl(existing);
    setLinkDraftOpen((prev) => !prev);
  };

  const handleApplyLink = () => {
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
    } else {
      const normalized = /^(https?:\/\/|mailto:|tel:)/i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: normalized })
        .run();
    }
    setLinkDraftOpen(false);
  };

  const handleBlurCapture = () => {
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (containerRef.current && active && containerRef.current.contains(active)) {
        return;
      }
      setIsFocused(false);
      setLinkDraftOpen(false);
    });
  };

  return (
    <div
      ref={containerRef}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={handleBlurCapture}
      className="tiptap-editor-shell rounded-xl border transition-colors"
      style={{
        backgroundColor: 'var(--studio-editor-bg)',
        borderColor: isFocused
          ? 'var(--studio-focus-ring)'
          : 'var(--studio-border-subtle)',
      }}
    >
      {/* 紧凑行内富文本格式栏（聚焦时高亮激活，保持低干扰） */}
      {editor && (
        <div
          className="flex flex-wrap items-center gap-0.5 border-b px-1.5 py-1 transition-opacity"
          style={{
            borderColor: 'var(--studio-border-subtle)',
            opacity: isFocused ? 1 : 0.72,
          }}
        >
          <button
            type="button"
            title="加粗 (Ctrl+B)"
            aria-label="加粗"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().toggleBold().run()}
            className="tiptap-tool-btn"
            data-active={editor.isActive('bold') ? 'true' : 'false'}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="斜体 (Ctrl+I)"
            aria-label="斜体"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className="tiptap-tool-btn"
            data-active={editor.isActive('italic') ? 'true' : 'false'}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="下划线 (Ctrl+U)"
            aria-label="下划线"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className="tiptap-tool-btn"
            data-active={editor.isActive('underline') ? 'true' : 'false'}
          >
            <Underline className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="删除线"
            aria-label="删除线"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className="tiptap-tool-btn"
            data-active={editor.isActive('strike') ? 'true' : 'false'}
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </button>

          <span
            className="mx-0.5 h-3.5 w-px"
            style={{ backgroundColor: 'var(--studio-border-subtle)' }}
          />

          {/* 行内局部强调色 */}
          {INLINE_COLOR_PRESETS.map((preset) => (
            <button
              key={preset.hex}
              type="button"
              title={`文字颜色：${preset.label}`}
              aria-label={`文字颜色：${preset.label}`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().setColor(preset.hex).run()}
              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110"
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: preset.hex,
                  boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.35)',
                }}
              />
            </button>
          ))}

          <span
            className="mx-0.5 h-3.5 w-px"
            style={{ backgroundColor: 'var(--studio-border-subtle)' }}
          />

          <button
            type="button"
            title="插入或编辑链接"
            aria-label="插入链接"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleOpenLinkInput}
            className="tiptap-tool-btn"
            data-active={editor.isActive('link') ? 'true' : 'false'}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>

          {editor.isActive('link') && (
            <button
              type="button"
              title="取消链接"
              aria-label="取消链接"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().unsetLink().run()}
              className="tiptap-tool-btn"
            >
              <Unlink className="h-3.5 w-3.5" />
            </button>
          )}

          {multiline && (
            <>
              <button
                type="button"
                title="无序列表"
                aria-label="无序列表"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className="tiptap-tool-btn"
                data-active={editor.isActive('bulletList') ? 'true' : 'false'}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="有序列表"
                aria-label="有序列表"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className="tiptap-tool-btn"
                data-active={editor.isActive('orderedList') ? 'true' : 'false'}
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            type="button"
            title="清除格式"
            aria-label="清除格式"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() =>
              editor.chain().focus().unsetAllMarks().unsetColor().run()
            }
            className="tiptap-tool-btn ml-auto"
          >
            <RemoveFormatting className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 轻量行内链接输入条 */}
      {linkDraftOpen && (
        <div
          className="flex items-center gap-1.5 border-b px-2 py-1.5"
          style={{ borderColor: 'var(--studio-border-subtle)' }}
        >
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyLink();
              } else if (e.key === 'Escape') {
                setLinkDraftOpen(false);
              }
            }}
            placeholder="输入网址（如 https://github.com/...）"
            className="min-w-0 flex-1 rounded-md border bg-transparent px-2 py-1 text-[11.5px] outline-none"
            style={{ borderColor: 'var(--studio-border-subtle)' }}
          />
          <button
            type="button"
            onClick={handleApplyLink}
            className="cursor-pointer rounded-md bg-[#007aff] px-2 py-1 text-[11px] font-medium text-white"
          >
            应用
          </button>
        </div>
      )}

      {/* 编辑主体 */}
      <div
        className="px-2.5 py-2 text-[12px] leading-[1.55]"
        style={{ minHeight: `${minHeight}px` }}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
