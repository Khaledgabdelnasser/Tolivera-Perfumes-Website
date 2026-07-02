"use client";

import { useCallback, useRef, useState } from "react";
import { BlobProvider } from "@react-pdf/renderer";
import { Document as PdfDocument, Page as PdfPage, pdfjs } from "react-pdf";
import { Download, Loader2 } from "lucide-react";

import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { InvoiceDocument } from "./invoice-document";

// pdf.js needs a worker. Pull the one matching the bundled version from a CDN so
// there's no bundler worker plumbing. This module is only ever loaded in the
// browser (imported via next/dynamic { ssr: false }), so touching pdfjs here is
// safe.
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

/**
 * Generates the invoice PDF (@react-pdf/renderer → blob) and previews it with
 * the react-pdf viewer, plus a Download button. Text/annotation layers are off
 * — this is a read-only visual preview of our own document.
 */
export default function InvoicePreview({
  order,
  fileName,
}: {
  order: Order;
  fileName: string;
}) {
  const [pages, setPages] = useState(0);
  // Render PDF pages at the container's available width (capped for desktop) so
  // the invoice never overflows the dialog on mobile. A callback ref wires up a
  // ResizeObserver as soon as the preview mounts (and on rotate/resize).
  const [pageWidth, setPageWidth] = useState(680);
  const observerRef = useRef<ResizeObserver | null>(null);

  const setScrollEl = useCallback((el: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    if (!el) return;
    const measure = () => {
      // Container has p-4 (16px) padding on each side.
      const available = el.clientWidth - 32;
      if (available > 0) setPageWidth(Math.min(680, available));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    observerRef.current = ro;
  }, []);

  return (
    <BlobProvider document={<InvoiceDocument order={order} />}>
      {({ url, loading, error }) => {
        if (error) {
          return (
            <div className="flex h-64 items-center justify-center px-6 text-center text-sm text-muted-foreground">
              Couldn&apos;t generate the invoice. Please try again.
            </div>
          );
        }
        if (loading || !url) return <PreviewLoading />;

        return (
          <div className="flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-6">
              <p className="text-sm text-muted-foreground">
                {pages > 0 ? `${pages} page${pages > 1 ? "s" : ""}` : "Invoice"}
              </p>
              <Button asChild size="sm" className="rounded-full">
                <a href={url} download={fileName}>
                  <Download className="size-4" /> Download PDF
                </a>
              </Button>
            </div>

            <div
              ref={setScrollEl}
              className="max-h-[62vh] overflow-y-auto bg-secondary/40 p-4"
            >
              <PdfDocument
                file={url}
                onLoadSuccess={({ numPages }) => setPages(numPages)}
                loading={<PreviewLoading />}
                error={
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    Unable to display the preview. Use Download PDF instead.
                  </div>
                }
                className="flex flex-col items-center gap-4"
              >
                {Array.from({ length: pages }, (_, i) => (
                  <PdfPage
                    key={i}
                    pageNumber={i + 1}
                    width={pageWidth}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    className="overflow-hidden rounded-lg shadow-sm ring-1 ring-border/60"
                  />
                ))}
              </PdfDocument>
            </div>
          </div>
        );
      }}
    </BlobProvider>
  );
}

function PreviewLoading() {
  return (
    <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" /> Preparing invoice…
    </div>
  );
}
