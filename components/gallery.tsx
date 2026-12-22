"use client";

import { useEffect, useRef, useState } from "react";

export function Gallery({ src, alt, zoomLabel, closeLabel }: { src: string; alt: string; zoomLabel: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" className="block w-full" onClick={() => setOpen(true)} aria-label={zoomLabel}>
        <img src={src} alt={alt} width={800} height={1000} className="aspect-[4/5] w-full rounded-[1.4rem] border-2 border-ink object-cover" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <div ref={ref} role="dialog" aria-modal="true" aria-label={zoomLabel} tabIndex={-1} className="max-h-[90vh] max-w-3xl overflow-auto">
            <img
              src={src}
              alt={alt}
              width={800}
              height={1000}
              className="max-h-[80vh] w-full origin-center scale-110 object-contain"
              style={{ transformOrigin: origin }}
              onMouseMove={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                setOrigin(`${x}% ${y}%`);
              }}
            />
            <button type="button" className="btn btn-gold mt-3" onClick={() => setOpen(false)}>
              {closeLabel}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
