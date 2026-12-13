import { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AlertCircle, Download, ExternalLink, Loader2 } from 'lucide-react';

// Configure local bundled worker once so PDFs render reliably inside sandboxed iframes & mobile browsers
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfCanvasViewerProps {
  url: string;
  zoom?: number;
  title?: string;
  fileName?: string;
}

export function PdfCanvasViewer({
  url,
  zoom = 100,
  title = 'PDF Document',
  fileName = 'document.pdf',
}: PdfCanvasViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pagesHostRef = useRef<HTMLDivElement | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);

  const [containerWidth, setContainerWidth] = useState<number>(0);
  const [numPages, setNumPages] = useState<number>(0);
  const [docVersion, setDocVersion] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [rendering, setRendering] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Observe available viewport width for responsive 100%-fit scaling
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(260, Math.floor(el.clientWidth - 24));
      // Ignore small width changes (such as vertical scrollbars appearing/disappearing)
      setContainerWidth((prev) => (prev === 0 || Math.abs(prev - next) > 32 ? next : prev));
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Load PDF document bytes whenever URL changes
  useEffect(() => {
    let cancelled = false;
    const abortController = new AbortController();

    async function loadDocument() {
      setLoading(true);
      setError('');
      setNumPages(0);

      // Clean up any previously loaded document
      if (pdfDocRef.current) {
        try {
          await pdfDocRef.current.cleanup();
        } catch {
          // Ignore cleanup errors
        }
        pdfDocRef.current = null;
      }
      if (loadingTaskRef.current) {
        try {
          await loadingTaskRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        loadingTaskRef.current = null;
      }

      try {
        const response = await fetch(url, {
          credentials: 'same-origin',
          signal: abortController.signal,
        });
        if (!response.ok) {
          throw new Error(`Unable to fetch PDF document (HTTP ${response.status}).`);
        }

        const arrayBuffer = await response.arrayBuffer();
        if (cancelled) return;

        const data = new Uint8Array(arrayBuffer);
        const origin = window.location.origin;
        const task = pdfjsLib.getDocument({
          data,
          wasmUrl: `${origin}/pdfjs/wasm/`,
          cMapUrl: `${origin}/pdfjs/cmaps/`,
          cMapPacked: true,
          standardFontDataUrl: `${origin}/pdfjs/standard_fonts/`,
          iccUrl: `${origin}/pdfjs/iccs/`,
        });
        loadingTaskRef.current = task;
        const pdfDoc = await task.promise;

        if (cancelled) {
          await pdfDoc.cleanup().catch(() => undefined);
          await task.destroy().catch(() => undefined);
          return;
        }

        pdfDocRef.current = pdfDoc;
        setNumPages(pdfDoc.numPages);
        setDocVersion((v) => v + 1);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to render this PDF document in the viewer.';
        setError(message);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDocument();

    return () => {
      cancelled = true;
      abortController.abort();
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup().catch(() => undefined);
        pdfDocRef.current = null;
      }
      if (loadingTaskRef.current) {
        loadingTaskRef.current.destroy().catch(() => undefined);
        loadingTaskRef.current = null;
      }
    };
  }, [url]);

  // Render all pages onto high-DPI canvases whenever the loaded doc, width, or zoom changes
  useEffect(() => {
    const pdfDoc = pdfDocRef.current;
    const host = pagesHostRef.current;
    if (!pdfDoc || !host || numPages === 0 || containerWidth === 0) return;

    let cancelled = false;
    const activeTasks: pdfjsLib.RenderTask[] = [];

    async function renderAllPages() {
      if (!pdfDoc || !host) return;
      setRendering(true);

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const fragment = document.createDocumentFragment();
      const pageCanvases: Array<{
        page: pdfjsLib.PDFPageProxy;
        canvas: HTMLCanvasElement;
        viewport: pdfjsLib.PageViewport;
      }> = [];

      try {
        for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
          if (cancelled) return;
          const page = await pdfDoc.getPage(pageNumber);
          if (cancelled) return;

          const unscaledViewport = page.getViewport({ scale: 1 });
          // Fit page comfortably to container width (capped at 960px at 100% zoom), then apply user zoom
          const baseWidth = Math.min(containerWidth, 960);
          const fitScale = baseWidth / unscaledViewport.width;
          const displayScale = Math.max(0.35, fitScale * (zoom / 100));
          const displayViewport = page.getViewport({ scale: displayScale });

          const wrapper = document.createElement('div');
          wrapper.className =
            'relative mx-auto overflow-hidden rounded-xl border border-[#D7E2EA]/20 bg-white shadow-2xl';
          wrapper.style.width = `${Math.floor(displayViewport.width)}px`;
          wrapper.style.maxWidth = zoom <= 100 ? '100%' : 'none';

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(displayViewport.width * dpr);
          canvas.height = Math.floor(displayViewport.height * dpr);
          canvas.style.width = `${Math.floor(displayViewport.width)}px`;
          canvas.style.height = `${Math.floor(displayViewport.height)}px`;
          canvas.style.display = 'block';
          canvas.setAttribute('aria-label', `${title} — Page ${pageNumber}`);

          wrapper.appendChild(canvas);
          fragment.appendChild(wrapper);

          pageCanvases.push({
            page,
            canvas,
            viewport: page.getViewport({ scale: displayScale * dpr }),
          });
        }

        if (cancelled) return;

        host.innerHTML = '';
        host.appendChild(fragment);

        for (const item of pageCanvases) {
          if (cancelled) return;
          const context = item.canvas.getContext('2d');
          if (!context) continue;

          const renderTask = item.page.render({
            canvasContext: context,
            canvas: item.canvas,
            viewport: item.viewport,
          });
          activeTasks.push(renderTask);
          await renderTask.promise;
        }
      } catch (err) {
        if (cancelled) return;
        const errName = err instanceof Error ? err.name : '';
        if (errName !== 'RenderingCancelledException') {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to render PDF pages.',
          );
        }
      } finally {
        if (!cancelled) {
          setRendering(false);
        }
      }
    }

    renderAllPages();

    return () => {
      cancelled = true;
      for (const task of activeTasks) {
        try {
          task.cancel();
        } catch {
          // Ignore cancel errors
        }
      }
    };
  }, [docVersion, numPages, containerWidth, zoom, title]);

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[380px] w-full flex-col items-center"
      data-pdf-viewer="canvas"
      data-pdf-rendered={!loading && !rendering && !error && numPages > 0 ? 'true' : 'false'}
    >
      {loading && (
        <div className="flex flex-1 flex-col items-center justify-center py-20 text-center text-[#BBCCD7]">
          <Loader2 className="h-8 w-8 animate-spin text-[#E879F9]" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-white">
            Rendering certificate document...
          </p>
          <p className="mt-1 text-xs text-[#BBCCD7]/70">
            Loading crisp high-resolution PDF preview
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="my-auto max-w-md rounded-2xl border border-red-400/35 bg-red-950/25 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-300" aria-hidden="true" />
          <h4 className="mt-3 text-base font-semibold text-white">
            Preview Unavailable
          </h4>
          <p className="mt-1.5 text-xs leading-relaxed text-red-200/90">
            {error}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D7E2EA]/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Original</span>
            </a>
            <a
              href={url}
              download={fileName}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0C0C0C] hover:bg-[#D7E2EA]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>
      )}

      {!loading && !error && numPages > 0 && (
        <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-mono-tabular uppercase tracking-widest text-[#BBCCD7]/75">
          <span>
            {numPages} {numPages === 1 ? 'Page' : 'Pages'} · {zoom}%
          </span>
          {rendering && (
            <Loader2 className="h-3 w-3 animate-spin text-[#E879F9]" aria-hidden="true" />
          )}
        </div>
      )}

      <div
        ref={pagesHostRef}
        className={`flex w-full flex-col items-center gap-5 pb-4 ${
          loading || error ? 'hidden' : ''
        }`}
      />
    </div>
  );
}
