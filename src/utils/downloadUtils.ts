/**
 * Download Utilities - Faculty Summary Widget
 * 
 * Helper functions for generating PDF and PNG downloads from DOM elements.
 * Uses html2canvas for canvas capture and jspdf for PDF generation.
 * Falls back to a text download if capture fails.
 */

import type { jsPDF } from 'jspdf';

/**
 * Download result interface
 */
export interface DownloadResult {
  success: boolean;
  method: 'pdf' | 'png' | 'txt';
  error?: string;
}

/**
 * Status callback for progress updates
 */
export type StatusCallback = (message: string) => void;

// Color functions html2canvas cannot read. Tailwind v4 writes oklch(), which the
// production build turns into lab().
const modernColor = /\b(?:oklch|oklab|lch|lab|color)\([^)]*\)/g;

/**
 * Rewrite modern colors as rgba on the cloned nodes before html2canvas parses them
 */
function convertColorsToRgb(root: HTMLElement): void {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const toRgba = (color: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgba(${r}, ${g}, ${b}, ${a / 255})`;
  };
  const view = root.ownerDocument.defaultView!;

  [root, ...root.querySelectorAll<HTMLElement>('*')].forEach((el) => {
    const computed = view.getComputedStyle(el);
    Array.from(computed).forEach((prop) => {
      const value = computed.getPropertyValue(prop);
      if (prop.startsWith('--')) return;
      const readable = value.replace(modernColor, toRgba);
      if (readable !== value) el.style.setProperty(prop, readable);
    });
  });
}

/**
 * Capture a DOM element as a canvas, including any part scrolled out of view
 */
async function captureToCanvas(
  element: HTMLElement,
  onStatus?: StatusCallback
): Promise<HTMLCanvasElement | null> {
  onStatus?.('Capturing content...');

  try {
    const { default: html2canvas } = await import('html2canvas');
    return await html2canvas(element, {
      scale: 2, // Higher resolution
      useCORS: true, // Allow cross-origin images
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (_doc, clone) => {
        clone.style.maxHeight = 'none';
        clone.style.overflow = 'visible';
        clone.style.boxShadow = 'none';
        convertColorsToRgb(clone);
      },
    });
  } catch (error) {
    console.error('Canvas capture failed:', error);
    onStatus?.('Failed to capture content');
    return null;
  }
}

/**
 * Lay a tall canvas out over as many PDF pages as it needs. A page ends at the
 * next of `breaks` (pixel rows), or failing that in a gap between lines of text.
 */
export function addCanvasPages(
  pdf: jsPDF,
  canvas: HTMLCanvasElement,
  { margin = 0, firstPageTop = margin, breaks = [] }: { margin?: number; firstPageTop?: number; breaks?: number[] } = {}
): void {
  const width = pdf.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = pdf.internal.pageSize.getHeight();
  const pxPerMm = canvas.width / width;
  const source = canvas.getContext('2d')!;

  // A gap looks the same for several rows running (side borders may cross it)
  const isGap = (y: number) => {
    const rows = new Uint32Array(source.getImageData(0, y - 8, canvas.width, 8).data.buffer);
    return rows.every((pixel, i) => pixel === rows[i % canvas.width]);
  };

  let y = 0;
  let top = firstPageTop;
  while (y < canvas.height) {
    const full = Math.floor((pageHeight - top - margin) * pxPerMm);
    let height = Math.min(full, canvas.height - y);
    const nextBreak = breaks.find((row) => row > y);
    // The book cover comes out a few pixels taller than A4, so allow for that
    if (nextBreak && nextBreak <= y + full + 10) {
      height = nextBreak - y;
    } else if (y + height < canvas.height) {
      const lowest = Math.floor(full * 0.8);
      let cut = height;
      while (cut > lowest && !isGap(y + cut)) cut--;
      if (cut > lowest) height = cut;
    }

    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = height;
    slice.getContext('2d')!.drawImage(canvas, 0, -y);

    if (y > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL('image/jpeg', 0.95), 'JPEG', margin, top, width, height / pxPerMm);
    y += height;
    top = margin;
  }
}

/**
 * Download element as PNG image
 * Falls back to text download if capture fails
 */
export async function downloadAsPng(
  element: HTMLElement,
  filename: string,
  fallbackText?: string,
  onStatus?: StatusCallback
): Promise<DownloadResult> {
  onStatus?.('Generating PNG...');
  
  const canvas = await captureToCanvas(element, onStatus);
  
  if (canvas) {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${filename}.png`;
      link.href = dataUrl;
      link.click();
      
      onStatus?.('PNG downloaded successfully!');
      return { success: true, method: 'png' };
    } catch (error) {
      console.error('PNG generation failed:', error);
      onStatus?.('PNG generation failed, trying fallback...');
    }
  }
  
  // Fallback to text download
  if (fallbackText) {
    downloadAsText(fallbackText, filename);
    onStatus?.('Downloaded as text file (PNG unavailable)');
    return { success: true, method: 'txt', error: 'PNG generation failed' };
  }
  
  onStatus?.('Download failed');
  return { success: false, method: 'png', error: 'PNG generation failed and no fallback provided' };
}

/**
 * Download element as PDF document
 * Falls back to text download if capture fails
 */
export async function downloadAsPdf(
  element: HTMLElement,
  filename: string,
  title?: string,
  fallbackText?: string,
  onStatus?: StatusCallback
): Promise<DownloadResult> {
  onStatus?.('Generating PDF...');
  
  const canvas = await captureToCanvas(element, onStatus);
  
  if (canvas) {
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      
      let top = 10;
      if (title) {
        pdf.setFontSize(16);
        const lines: string[] = pdf.splitTextToSize(title, pdf.internal.pageSize.getWidth() - 20);
        pdf.text(lines, 10, 15);
        top = 18 + lines.length * 7;
      }
      addCanvasPages(pdf, canvas, { margin: 10, firstPageTop: top });
      
      pdf.save(`${filename}.pdf`);
      
      onStatus?.('PDF downloaded successfully!');
      return { success: true, method: 'pdf' };
    } catch (error) {
      console.error('PDF generation failed:', error);
      onStatus?.('PDF generation failed, trying fallback...');
    }
  }
  
  // Fallback to text download
  if (fallbackText) {
    downloadAsText(fallbackText, filename);
    onStatus?.('Downloaded as text file (PDF unavailable)');
    return { success: true, method: 'txt', error: 'PDF generation failed' };
  }
  
  onStatus?.('Download failed');
  return { success: false, method: 'pdf', error: 'PDF generation failed and no fallback provided' };
}

/**
 * Download text content as a .txt file
 */
export function downloadAsText(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${filename}.txt`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 * Returns true if successful
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch (fallbackError) {
      console.error('Copy to clipboard failed:', fallbackError);
      return false;
    }
  }
}

/**
 * Format a date string for display
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
