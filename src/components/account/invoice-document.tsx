"use client";

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { Order } from "@/lib/types";
import { formatEGP } from "@/lib/utils";

/**
 * The invoice as a real, vector PDF (generated with @react-pdf/renderer). Uses
 * the 14 built-in PDF fonts (Helvetica / Times-Roman) — no font registration —
 * and WinAnsi-safe glyphs only, so it renders identically everywhere.
 */

const COLORS = {
  ink: "#1A1A17",
  muted: "#6B6A5E",
  faint: "#EFEAE0",
  border: "#E2DCCC",
  bg: "#FFFFFF",
};

const styles = StyleSheet.create({
  page: {
    paddingVertical: 44,
    paddingHorizontal: 46,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: COLORS.ink,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brand: { fontFamily: "Times-Roman", fontSize: 24 },
  brandSub: {
    fontSize: 7.5,
    color: COLORS.muted,
    letterSpacing: 1.6,
    marginTop: 4,
    textTransform: "uppercase",
  },
  invoiceLabel: { fontFamily: "Times-Roman", fontSize: 18, textAlign: "right" },
  metaRight: { fontSize: 9, color: COLORS.muted, marginTop: 3, textAlign: "right" },
  rule: { height: 1, backgroundColor: COLORS.border, marginVertical: 20 },
  cols: { flexDirection: "row" },
  block: { flex: 1, paddingRight: 14 },
  blockTitle: {
    fontSize: 7.5,
    color: COLORS.muted,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 5,
  },
  line: { fontSize: 9.5, marginBottom: 2, lineHeight: 1.4 },
  muted: { color: COLORS.muted },
  table: { marginTop: 28 },
  thead: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 6,
  },
  th: {
    fontSize: 7.5,
    color: COLORS.muted,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: COLORS.faint,
    paddingVertical: 9,
  },
  cItem: { flex: 1, paddingRight: 8 },
  cUnit: { width: 96, textAlign: "right" },
  cQty: { width: 48, textAlign: "right" },
  cAmt: { width: 96, textAlign: "right" },
  cell: { fontSize: 10 },
  amtCell: { fontSize: 10, fontFamily: "Helvetica-Bold" },
  totals: { marginTop: 20, alignSelf: "flex-end", width: 220 },
  tRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  tLabel: { fontSize: 9.5, color: COLORS.muted },
  tValue: { fontSize: 9.5 },
  grand: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 9,
    marginTop: 3,
  },
  grandLabel: { fontSize: 10.5 },
  grandValue: { fontFamily: "Times-Roman", fontSize: 16 },
  footer: {
    marginTop: 34,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 16,
  },
  footerText: {
    fontSize: 8.5,
    color: COLORS.muted,
    textAlign: "center",
    marginBottom: 3,
  },
  inkStrong: { color: COLORS.ink },
});

export function InvoiceDocument({ order }: { order: Order }) {
  const items = order.items ?? [];
  const invoiceNo = order.id.slice(-8).toUpperCase();
  const date = formatInvoiceDate(order.created_at);
  const addressLines = [
    order.shipping_street,
    [order.shipping_city, order.shipping_state].filter(Boolean).join(", "),
    order.shipping_postal_code,
    order.shipping_country,
  ].filter(Boolean) as string[];

  return (
    <Document title={`Tolivera invoice ${invoiceNo}`} author="Tolivera">
      <Page size="A4" style={styles.page}>
        {/* Masthead */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>Tolivera</Text>
            <Text style={styles.brandSub}>Fragrance atelier | Egypt</Text>
          </View>
          <View>
            <Text style={styles.invoiceLabel}>Invoice</Text>
            <Text style={styles.metaRight}>#{invoiceNo}</Text>
            {date ? <Text style={styles.metaRight}>{date}</Text> : null}
          </View>
        </View>

        <View style={styles.rule} />

        {/* Parties + details */}
        <View style={styles.cols}>
          <View style={styles.block}>
            <Text style={styles.blockTitle}>Billed to</Text>
            {order.shipping_name ? (
              <Text style={styles.line}>{order.shipping_name}</Text>
            ) : null}
            {order.shipping_phone ? (
              <Text style={[styles.line, styles.muted]}>{order.shipping_phone}</Text>
            ) : null}
            {!order.shipping_name && !order.shipping_phone ? (
              <Text style={[styles.line, styles.muted]}>-</Text>
            ) : null}
          </View>
          <View style={styles.block}>
            <Text style={styles.blockTitle}>Ship to</Text>
            {addressLines.length ? (
              addressLines.map((l, i) => (
                <Text key={i} style={[styles.line, styles.muted]}>
                  {l}
                </Text>
              ))
            ) : (
              <Text style={[styles.line, styles.muted]}>-</Text>
            )}
          </View>
          <View style={styles.block}>
            <Text style={styles.blockTitle}>Details</Text>
            <Text style={[styles.line, styles.muted]}>
              Order{"  "}
              <Text style={styles.inkStrong}>#{invoiceNo}</Text>
            </Text>
            <Text style={[styles.line, styles.muted]}>
              Payment{"  "}
              <Text style={styles.inkStrong}>{paymentMethodLabel(order)}</Text>
            </Text>
            <Text style={[styles.line, styles.muted]}>
              Status{"  "}
              <Text style={styles.inkStrong}>{titleCase(order.status)}</Text>
            </Text>
          </View>
        </View>

        {/* Line items */}
        <View style={styles.table}>
          <View style={styles.thead}>
            <Text style={[styles.th, styles.cItem]}>Item</Text>
            <Text style={[styles.th, styles.cUnit]}>Unit</Text>
            <Text style={[styles.th, styles.cQty]}>Qty</Text>
            <Text style={[styles.th, styles.cAmt]}>Amount</Text>
          </View>
          {items.length ? (
            items.map((it) => (
              <View key={it.id} style={styles.row}>
                <Text style={[styles.cell, styles.cItem]}>{it.name}</Text>
                <Text style={[styles.cell, styles.cUnit]}>
                  {formatEGP(it.unit_price)}
                </Text>
                <Text style={[styles.cell, styles.cQty]}>{it.quantity}</Text>
                <Text style={[styles.amtCell, styles.cAmt]}>
                  {formatEGP(it.unit_price * it.quantity)}
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.row}>
              <Text style={[styles.cell, styles.muted]}>
                No items on this order.
              </Text>
            </View>
          )}
        </View>

        {/* Totals */}
        <View style={styles.totals}>
          <View style={styles.tRow}>
            <Text style={styles.tLabel}>Subtotal</Text>
            <Text style={styles.tValue}>{formatEGP(order.items_total)}</Text>
          </View>
          {order.discount_total > 0 ? (
            <View style={styles.tRow}>
              <Text style={styles.tLabel}>Discount</Text>
              <Text style={styles.tValue}>- {formatEGP(order.discount_total)}</Text>
            </View>
          ) : null}
          <View style={styles.tRow}>
            <Text style={styles.tLabel}>Shipping</Text>
            <Text style={styles.tValue}>
              {order.shipping_fee > 0 ? formatEGP(order.shipping_fee) : "Free"}
            </Text>
          </View>
          <View style={styles.grand}>
            <Text style={styles.grandLabel}>Total</Text>
            <Text style={styles.grandValue}>{formatEGP(order.total_amount)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Thank you for shopping with Tolivera.</Text>
          <Text style={styles.footerText}>
            Authentic fragrances | Delivered across Egypt
          </Text>
        </View>
      </Page>
    </Document>
  );
}

function paymentMethodLabel(order: Order): string {
  return order.payment_method === "CASH" ? "Cash on delivery" : "Card";
}

function titleCase(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function formatInvoiceDate(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
