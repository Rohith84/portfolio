'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ExperienceDocument } from '@/content/experience';

type Props = {
  documentItem: ExperienceDocument;
  opener: HTMLButtonElement;
  onClose: () => void;
};

type PdfDocumentProxy = {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
  destroy?: () => Promise<void>;
};

type PdfPageProxy = {
  getViewport: (params: { scale: number }) => { width: number; height: number };
  render: (params: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => {
    promise: Promise<void>;
    cancel?: () => void;
  };
};

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export default function DocumentViewer({ documentItem, opener, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const pagesHost = useRef<HTMLDivElement>(null);
  const closing = useRef<Animation | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pageCount, setPageCount] = useState<number>(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentProxy | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const modal = dialog.current!;
    const html = document.documentElement;
    const position = { top: window.scrollY, left: window.scrollX } as const;
    const overflow = html.style.overflow;
    const gutter = html.style.scrollbarGutter;
    html.style.scrollbarGutter = 'stable';
    html.style.overflow = 'hidden';
    modal.showModal();
    return () => {
      closing.current?.cancel();
      modal.close();
      html.style.overflow = overflow;
      html.style.scrollbarGutter = gutter;
      opener.focus({ preventScroll: true });
      if (opener.isConnected && (window.scrollY !== position.top || window.scrollX !== position.left)) {
        window.scrollTo({ ...position, behavior: 'instant' });
      }
    };
  }, [opener]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      setStageSize({ width: el.clientWidth, height: el.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    let loadedPdf: PdfDocumentProxy | null = null;
    setStatus('loading');
    setPageCount(0);
    setPdfDoc(null);

    async function loadPdf() {
      try {
        const pdfjs = await import('pdfjs-dist');
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const loadingTask = pdfjs.getDocument({ url: documentItem.pdfUrl });
        const pdf = (await loadingTask.promise) as unknown as PdfDocumentProxy;
        if (cancelled) {
          await pdf.destroy?.();
          return;
        }
        loadedPdf = pdf;
        setPageCount(pdf.numPages);
        setPdfDoc(pdf);
      } catch {
        if (!cancelled) setStatus('error');
      }
    }

    loadPdf();
    return () => {
      cancelled = true;
      loadedPdf?.destroy?.();
    };
  }, [documentItem.pdfUrl]);

  useEffect(() => {
    const host = pagesHost.current;
    if (!pdfDoc || !host || !stageSize.width || !stageSize.height) return;

    let cancelled = false;
    const activeTasks: Array<{ cancel?: () => void }> = [];

    async function renderPages() {
      const container = host!;
      const doc = pdfDoc!;
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const horizontalPad = stageSize.width < 640 ? 24 : 64;
      const verticalPad = stageSize.width < 640 ? 32 : 48;
      const maxFitWidth = Math.min(stageSize.width - horizontalPad, 980);
      const maxFitHeight = Math.max(240, stageSize.height - verticalPad);

      const renderedCanvases: HTMLCanvasElement[] = [];

      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber++) {
        if (cancelled) return;
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const widthFit = maxFitWidth / baseViewport.width;
        const heightFit = maxFitHeight / baseViewport.height;
        const fitScale = doc.numPages === 1 ? Math.min(widthFit, heightFit) : widthFit;

        const displayScale = Math.max(0.2, fitScale * zoom);
        const displayWidth = Math.round(baseViewport.width * displayScale);
        const displayHeight = Math.round(baseViewport.height * displayScale);

        const maxCanvasDim = 4096;
        const maxPixelScale = Math.min(
          maxCanvasDim / Math.max(1, baseViewport.width),
          maxCanvasDim / Math.max(1, baseViewport.height),
        );
        const renderScale = Math.min(displayScale * dpr, maxPixelScale);
        const renderViewport = page.getViewport({ scale: renderScale });

        const canvas = document.createElement('canvas');
        canvas.className = 'exp-doc-page';
        canvas.width = Math.max(1, Math.floor(renderViewport.width));
        canvas.height = Math.max(1, Math.floor(renderViewport.height));
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${displayHeight}px`;
        canvas.setAttribute('aria-label', `${documentItem.title}, page ${pageNumber} of ${doc.numPages}`);

        const context = canvas.getContext('2d', { alpha: false });
        if (!context) continue;

        const task = page.render({ canvasContext: context, viewport: renderViewport });
        activeTasks.push(task);
        await task.promise;
        if (cancelled) return;
        renderedCanvases.push(canvas);
      }

      if (!cancelled) {
        container.replaceChildren(...renderedCanvases);
        setStatus('ready');
      }
    }

    renderPages().catch(() => {
      if (!cancelled) setStatus('error');
    });

    return () => {
      cancelled = true;
      activeTasks.forEach(task => task.cancel?.());
    };
  }, [pdfDoc, zoom, stageSize.width, stageSize.height, documentItem.title]);

  const close = useCallback(() => {
    if (closing.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    const animation = dialog.current!.animate(
      [{ opacity: getComputedStyle(dialog.current!).opacity }, { opacity: 0 }],
      { duration: 190, easing: 'ease-out', fill: 'forwards' },
    );
    closing.current = animation;
    animation.onfinish = onClose;
  }, [onClose]);

  const adjustZoom = (delta: number) => {
    setZoom(current => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((current + delta) * 100) / 100)));
  };

  return (
    <dialog
      ref={dialog}
      className="exp-doc-viewer"
      aria-label={documentItem.title}
      onCancel={event => {
        event.preventDefault();
        close();
      }}
      onClick={event => {
        const target = event.target as HTMLElement;
        if (target === dialog.current || target === stage.current || target === pagesHost.current) {
          close();
        }
      }}
    >
      <header className="exp-doc-toolbar">
        <div className="exp-doc-toolbar-info">
          <span className="exp-doc-toolbar-title">{documentItem.title}</span>
          {pageCount > 0 && (
            <span className="exp-doc-toolbar-pages">
              {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </span>
          )}
        </div>
        <div className="exp-doc-toolbar-controls">
          <div className="exp-doc-zoom" role="group" aria-label="Document zoom controls">
            <button
              type="button"
              className="exp-doc-zoom-btn"
              onClick={() => adjustZoom(-ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
            >
              −
            </button>
            <button
              type="button"
              className="exp-doc-zoom-reset"
              onClick={() => setZoom(1)}
              aria-label={`Reset zoom, currently ${Math.round(zoom * 100)} percent`}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              className="exp-doc-zoom-btn"
              onClick={() => adjustZoom(ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
            >
              +
            </button>
          </div>
          <a
            className="exp-doc-download"
            href={documentItem.pdfUrl}
            download={documentItem.downloadFilename}
          >
            DOWNLOAD PDF <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>

      <button
        type="button"
        className="exp-doc-close"
        autoFocus
        aria-label="Close document preview"
        onClick={close}
      >
        <span aria-hidden="true">×</span>
      </button>

      <div ref={stage} className="exp-doc-stage">
        {status === 'loading' && (
          <p className="exp-doc-status" role="status">Loading document…</p>
        )}
        {status === 'error' && (
          <div className="exp-doc-error" role="alert">
            <p>Unable to render the PDF preview in this browser.</p>
            <a
              className="exp-doc-download"
              href={documentItem.pdfUrl}
              download={documentItem.downloadFilename}
            >
              DOWNLOAD PDF <span aria-hidden="true">↓</span>
            </a>
          </div>
        )}
        <div ref={pagesHost} className="exp-doc-pages" />
      </div>
    </dialog>
  );
}
