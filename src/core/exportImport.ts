import type { ResumeDocument } from '@/types/resume';
import { parseResumeDocument } from '@/types/schema';

function sanitizeFileName(raw: string): string {
  return (
    raw
      .trim()
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, '_') || 'resume'
  );
}

function getDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/** 触发高保真矢量 PDF 导出，自动将简历名称同步为默认保存文件名 */
export function exportResumeToPdf(resumeName: string): void {
  const prevTitle = document.title;
  document.title = resumeName.trim() || 'Minimalist Resume';

  const restoreTitle = () => {
    document.title = prevTitle;
    window.removeEventListener('afterprint', restoreTitle);
  };

  window.addEventListener('afterprint', restoreTitle);
  window.print();
}

/** 导出单份简历为格式化 JSON 文件 */
export function exportResumeToJson(doc: ResumeDocument): string {
  const filename = `${sanitizeFileName(doc.name)}_${getDateStamp()}.json`;
  const jsonText = JSON.stringify(doc, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  return filename;
}

/** 读取并执行 Zod 严格校验的 JSON 简历导入 */
export async function readAndParseResumeJson(
  file: File,
): Promise<{ ok: true; data: ResumeDocument } | { ok: false; error: string }> {
  try {
    const text = await file.text();
    const raw: unknown = JSON.parse(text);
    return parseResumeDocument(raw);
  } catch {
    return {
      ok: false,
      error: '文件解析失败：请确认选择的是合法的 .json 简历备份文件。',
    };
  }
}
