"use client";

import { jsPDF } from "jspdf";
import { formatCurrency, formatDate } from "./utils";

export function downloadOrderReceipt(order) {
  if (!order) return;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const navy = [16, 43, 123];
  const slate = [71, 85, 105];

  // Header band
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 96, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("DealJunction", 48, 46);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Community Buy & Sell Marketplace", 48, 66);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("RECEIPT", pageWidth - 48, 52, { align: "right" });

  // Meta
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("Receipt No.", 48, 128);
  doc.text("Order Date", 300, 128);
  doc.text("Order Status", 430, 128);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate);
  doc.text(`DJ-${String(order.id || "").slice(-10).toUpperCase()}`, 48, 144);
  doc.text(formatDate(order.createdAt), 300, 144);
  doc.text(String(order.status || "").toUpperCase(), 430, 144);

  // Billed to / Seller
  let y = 184;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text("Buyer", 48, y);
  doc.text("Seller", 300, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate);
  y += 16;
  doc.text(order.buyer?.name || "Buyer", 48, y);
  if (order.buyer?.email) doc.text(order.buyer.email, 48, y + 14);
  doc.text(order.seller?.businessName || order.seller?.name || "Seller", 300, y);
  if (order.seller?.email) doc.text(order.seller.email, 300, y + 14);

  // Shipping address
  y += 52;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text("Shipping Address", 48, y);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate);
  y += 16;
  const addr = order.shippingAddress;
  const addressLines =
    typeof addr === "string"
      ? doc.splitTextToSize(addr, 480)
      : addr && typeof addr === "object"
        ? [
            addr.fullName,
            addr.phone,
            addr.address || addr.street,
            [addr.city, addr.state, addr.postalCode].filter(Boolean).join(", "),
            addr.country,
          ].filter(Boolean)
        : ["—"];
  for (const line of addressLines) {
    doc.text(String(line), 48, y);
    y += 14;
  }

  // Item table
  y += 26;
  doc.setFillColor(241, 245, 249);
  doc.rect(48, y - 14, pageWidth - 96, 26, "F");
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.text("Item", 58, y + 3);
  doc.text("Condition", 330, y + 3);
  doc.text("Amount", pageWidth - 58, y + 3, { align: "right" });
  y += 34;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...slate);
  const title = doc.splitTextToSize(order.listing?.title || "Marketplace item", 250);
  doc.text(title, 58, y);
  doc.text(String(order.listing?.condition || "—"), 330, y);
  doc.text(formatCurrency(order.amount), pageWidth - 58, y, { align: "right" });
  y += Math.max(28, title.length * 14 + 12);

  // Totals
  doc.setDrawColor(226, 232, 240);
  doc.line(48, y, pageWidth - 48, y);
  y += 24;
  doc.setTextColor(15, 23, 42);
  doc.text("Payment status", 330, y);
  doc.text(String(order.paymentStatus || "unpaid").toUpperCase(), pageWidth - 58, y, {
    align: "right",
  });
  y += 20;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Total Paid", 330, y);
  doc.text(formatCurrency(order.amount), pageWidth - 58, y, { align: "right" });

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...slate);
  doc.text(
    "Thank you for shopping on DealJunction. This receipt was generated electronically and is valid without a signature.",
    48,
    doc.internal.pageSize.getHeight() - 56,
    { maxWidth: pageWidth - 96 }
  );
  doc.text(
    "deal-junction.com  ·  support@deal-junction.com",
    48,
    doc.internal.pageSize.getHeight() - 34
  );

  doc.save(`DealJunction-Receipt-${String(order.id || "order").slice(-8)}.pdf`);
}
