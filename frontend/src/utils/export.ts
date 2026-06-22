export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function getFilenameFromContentDisposition(contentDisposition: string | null): string {
  if (!contentDisposition) return `导出_${new Date().toISOString().slice(0, 10)}.xlsx`;
  const matches = /filename\*=UTF-8''([^;]+)/.exec(contentDisposition);
  if (matches && matches[1]) {
    return decodeURIComponent(matches[1]);
  }
  const fallbackMatches = /filename="([^"]+)"/.exec(contentDisposition);
  if (fallbackMatches && fallbackMatches[1]) {
    return fallbackMatches[1];
  }
  return `导出_${new Date().toISOString().slice(0, 10)}.xlsx`;
}
