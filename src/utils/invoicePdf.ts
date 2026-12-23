import { jsPDF } from 'jspdf';
import { LOCKED_BRAND_CONFIG } from '@/src/config/brand';
import type { InvoiceRecord } from '@/src/services/firestoreService';

export function downloadInvoicePdf(invoice: InvoiceRecord, memberName: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const symbol = invoice.currency === 'USD' ? '$' : 'Rs. ';

  doc.setFillColor(9, 9, 11);
  doc.rect(0, 0, 595, 112, 'F');

  doc.setTextColor(249, 115, 22);
  doc.setFontSize(10);
  doc.text('OFFICIAL MEMBERSHIP INVOICE', 44, 46);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(26);
  doc.text(LOCKED_BRAND_CONFIG.wordmark, 44, 78);

  doc.setFontSize(11);
  doc.setTextColor(212, 212, 216);
  doc.text(invoice.invoiceNumber, 551, 74, { align: 'right' });

  doc.setTextColor(24, 24, 27);
  doc.setFontSize(11);
  doc.text('Billed To:', 44, 160);
  doc.setFontSize(14);
  doc.text(memberName, 44, 180);

  doc.setFontSize(11);
  doc.text(`Plan: ${invoice.planName}`, 44, 226);
  doc.text(`Billing Cycle: ${invoice.billingCycle.toUpperCase()}`, 44, 248);
  doc.text(`Status: ${invoice.status.toUpperCase()}`, 44, 270);
  doc.text(`Payment Provider: ${invoice.provider.toUpperCase()}`, 44, 292);

  doc.setDrawColor(228, 228, 231);
  doc.line(44, 326, 551, 326);

  doc.setFontSize(14);
  doc.text('Total Amount', 44, 358);
  doc.setFontSize(20);
  doc.setTextColor(234, 88, 12);
  doc.text(`${symbol}${invoice.amount.toFixed(2)}`, 551, 358, { align: 'right' });

  doc.setTextColor(113, 113, 122);
  doc.setFontSize(10);
  doc.text(LOCKED_BRAND_CONFIG.legalEntity, 44, 760);
  doc.text(LOCKED_BRAND_CONFIG.address, 44, 776);

  doc.save(`${invoice.invoiceNumber}.pdf`);
}
