"use client";

import dynamic from "next/dynamic";
import { Download, Loader2 } from "lucide-react";

import type { Order } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// @react-pdf/renderer + react-pdf (pdf.js) are browser-only and heavy, so the
// preview is loaded lazily on the client when the dialog opens — never on the
// server, and not in the initial page bundle.
const InvoicePreview = dynamic(() => import("./invoice-preview"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" /> Preparing invoice…
    </div>
  ),
});

/**
 * "Download invoice" — opens a modal that generates a real vector PDF
 * (@react-pdf/renderer), previews it with the react-pdf viewer, and offers a
 * Download PDF button.
 */
export function OrderInvoiceButton({ order }: { order: Order }) {
  const invoiceNo = order.id.slice(-8).toUpperCase();
  const fileName = `tolivera-invoice-${invoiceNo}.pdf`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full">
          <Download className="size-4" /> Download invoice
        </Button>
      </DialogTrigger>

      <DialogContent className="w-full gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="border-b border-border px-6 py-4 text-left">
          <DialogTitle className="font-display text-lg">Invoice</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Order #{invoiceNo}
          </DialogDescription>
        </DialogHeader>

        <InvoicePreview order={order} fileName={fileName} />
      </DialogContent>
    </Dialog>
  );
}
