'use client';

import { useLayoutEffect, useRef } from 'react';
import type { Certification } from '@/content/certifications';

type Props = {
  certificate: Certification;
  opener: HTMLButtonElement;
  paused: boolean;
  onClose: () => void;
};

export default function CertificationViewer({ certificate, opener, paused, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef<Animation | null>(null);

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
      if (opener.isConnected && (scrollY !== position.top || scrollX !== position.left)) {
        window.scrollTo({ ...position, behavior: 'instant' });
      }
    };
  }, [opener]);

  function close() {
    if (closing.current) return;
    if (paused || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onClose();
      return;
    }
    const animation = dialog.current!.animate(
      [{ opacity: getComputedStyle(dialog.current!).opacity }, { opacity: 0 }],
      { duration: 190, easing: 'ease-out', fill: 'forwards' },
    );
    closing.current = animation;
    animation.onfinish = onClose;
  }

  return (
    <dialog ref={dialog} className="cert-viewer" aria-label={certificate.title}
      data-paused={paused} onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === dialog.current) close(); }}>
      <button type="button" className="cert-close" autoFocus aria-label="Close certificate" onClick={close}>
        <span aria-hidden="true">×</span>
      </button>
      <img src={certificate.fullImage} width={certificate.width} height={certificate.height}
        style={{ width: `min(calc(100% - 32px), calc((100dvh - 136px) * ${certificate.aspectRatio}))` }}
        alt={`${certificate.title}, ${certificate.issuer}`} />
    </dialog>
  );
}
