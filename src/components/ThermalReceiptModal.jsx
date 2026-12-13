import React from 'react';
import { Printer, Download, X } from 'lucide-react';
import { STORE_INFO } from '../data/seedData';
import { formatPKR, formatDateTime } from '../utils/format';

// Deterministic 21x21 QR-style matrix generated from transaction ID
function ReceiptQRCode({ value }) {
  const size = 21;
  const cells = [];

  // Helper to check finder patterns (top-left, top-right, bottom-left 7x7)
  const isFinder = (r, c) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = r >= size - 7 ? r - (size - 7) : r;
    const lc = c >= size - 7 ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finder = isFinder(r, c);
      let filled = false;
      if (finder !== null) {
        filled = finder;
      } else if (r === 7 || c === 7) {
        filled = false;
      } else {
        const seed = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        filled = (seed & 3) === 0 || (seed & 7) === 1;
      }
      if (filled) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#000000" />);
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-24 h-24 mx-auto bg-white p-1 border border-black"
      shapeRendering="crispEdges"
      aria-label={`QR Code for ${value}`}
    >
      {cells}
    </svg>
  );
}

export default function ThermalReceiptModal({ transaction, onClose }) {
  if (!transaction) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadText = () => {
    const lines = [
      '========================================',
      `           ${STORE_INFO.brand}`,
      `       ${STORE_INFO.branch}`,
      `  ${STORE_INFO.address}`,
      `  TEL: ${STORE_INFO.phone} | NTN: ${STORE_INFO.ntn}`,
      '========================================',
      `TXN ID   : ${transaction.id}`,
      `DATE     : ${formatDateTime(transaction.createdAt)}`,
      `CASHIER  : ${transaction.cashierName}`,
      `CUSTOMER : ${transaction.customerName}`,
      '----------------------------------------',
      'ITEM                     QTY       TOTAL',
      '----------------------------------------',
      ...transaction.items.map((item) => {
        const name = item.name.slice(0, 22).padEnd(22, ' ');
        const qty = String(item.qty).padStart(3, ' ');
        const lineTotal = formatPKR(item.qty * item.unitPrice).padStart(13, ' ');
        return `${name} ${qty} ${lineTotal}`;
      }),
      '----------------------------------------',
      `SUBTOTAL : ${formatPKR(transaction.subtotal).padStart(29, ' ')}`,
      `DISCOUNT : ${('-' + formatPKR(transaction.discountAmount)).padStart(29, ' ')}`,
      `TAX (${Math.round(transaction.taxRate * 100)}%) : ${formatPKR(transaction.taxAmount).padStart(29, ' ')}`,
      '========================================',
      `TOTAL    : ${formatPKR(transaction.total).padStart(29, ' ')}`,
      `METHOD   : ${transaction.paymentMethod.padStart(29, ' ')}`,
      `PAID     : ${formatPKR(transaction.amountPaid).padStart(29, ' ')}`,
      `CHANGE   : ${formatPKR(transaction.changeDue).padStart(29, ' ')}`,
      '========================================',
      '     THANK YOU FOR SHOPPING WITH US',
      '    EXCHANGE WITHIN 7 DAYS WITH RECEIPT',
      '',
      '              HS RETAIL',
      '         BUILT FOR BUSINESS.',
      '          BY HS WEB STUDIO.',
      '========================================',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${transaction.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#191919]/70 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#F2F0E9] border border-[#191919] w-full max-w-md flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#191919] bg-[#191919] text-[#F2F0E9] no-print">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#FF5A1F]" />
            <span className="font-mono-num text-xs tracking-widest uppercase">
              THERMAL OUTPUT // {transaction.id}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-[#96958E] hover:text-white p-1 cursor-pointer"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thermal Paper Preview */}
        <div className="p-6 overflow-y-auto flex justify-center bg-[#E7E4DA]">
          <div
            id="thermal-receipt-print-area"
            className="w-[330px] bg-white text-black font-mono-num text-[11px] leading-snug p-5 border border-[#191919]/30"
          >
            {/* Store Logo & Header */}
            <div className="text-center border-b border-dashed border-black pb-3 mb-3">
              <div className="inline-block border-2 border-black px-3 py-1 mb-2">
                <span className="font-bold text-base tracking-[0.22em]">HS RETAIL</span>
              </div>
              <div className="text-[10px] font-semibold tracking-wider">{STORE_INFO.branch}</div>
              <div className="text-[9px] text-neutral-700 mt-0.5">{STORE_INFO.address}</div>
              <div className="text-[9px] text-neutral-700">
                TEL: {STORE_INFO.phone} · NTN: {STORE_INFO.ntn}
              </div>
            </div>

            {/* Metadata */}
            <div className="space-y-0.5 border-b border-dashed border-black pb-3 mb-3 text-[10px]">
              <div className="flex justify-between">
                <span className="text-neutral-600">TXN ID:</span>
                <span className="font-bold">{transaction.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">DATE:</span>
                <span>{formatDateTime(transaction.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">CASHIER:</span>
                <span className="uppercase">{transaction.cashierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">CUSTOMER:</span>
                <span className="uppercase">{transaction.customerName}</span>
              </div>
              {transaction.status === 'REFUNDED' && (
                <div className="mt-1 text-center font-bold border border-black py-0.5 uppercase">
                  *** REFUNDED TRANSACTION ***
                </div>
              )}
            </div>

            {/* Items */}
            <div className="border-b border-dashed border-black pb-3 mb-3">
              <div className="flex justify-between font-bold text-[10px] border-b border-black pb-1 mb-1.5">
                <span>ITEM / SKU</span>
                <span>AMOUNT</span>
              </div>
              <div className="space-y-2">
                {transaction.items.map((item, idx) => (
                  <div key={idx}>
                    <div className="font-medium leading-tight uppercase">{item.name}</div>
                    <div className="flex justify-between text-[10px] text-neutral-700 mt-0.5">
                      <span>
                        {item.qty} x {formatPKR(item.unitPrice)} ({item.sku})
                      </span>
                      <span className="font-semibold text-black">
                        {formatPKR(item.qty * item.unitPrice)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1 border-b border-dashed border-black pb-3 mb-3 text-[10px]">
              <div className="flex justify-between">
                <span>SUBTOTAL</span>
                <span>{formatPKR(transaction.subtotal)}</span>
              </div>
              {transaction.discountAmount > 0 && (
                <div className="flex justify-between">
                  <span>DISCOUNT</span>
                  <span>-{formatPKR(transaction.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST ({Math.round(transaction.taxRate * 100)}%)</span>
                <span>{formatPKR(transaction.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-black pt-1.5 mt-1.5">
                <span>TOTAL</span>
                <span>{formatPKR(transaction.total)}</span>
              </div>
            </div>

            {/* Payment */}
            <div className="space-y-1 border-b border-dashed border-black pb-3 mb-4 text-[10px]">
              <div className="flex justify-between">
                <span>PAYMENT METHOD</span>
                <span className="font-bold">{transaction.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>AMOUNT TENDERED</span>
                <span>{formatPKR(transaction.amountPaid)}</span>
              </div>
              <div className="flex justify-between">
                <span>CHANGE DUE</span>
                <span className="font-bold">{formatPKR(transaction.changeDue)}</span>
              </div>
            </div>

            {/* QR Code & Footer */}
            <div className="text-center space-y-2">
              <ReceiptQRCode value={`HS-RETAIL|${transaction.id}|${transaction.total}`} />
              <div className="text-[9px] text-neutral-600 tracking-wider">
                SCAN TO VERIFY FBR / DIGITAL RECEIPT
              </div>
              <div className="pt-2 border-t border-dashed border-black">
                <div className="font-bold text-[10px]">THANK YOU FOR YOUR BUSINESS</div>
                <div className="text-[9px] text-neutral-600 mt-0.5">
                  EXCHANGE WITHIN 7 DAYS WITH ORIGINAL RECEIPT
                </div>
                <div className="mt-3 text-[9px] font-bold tracking-[0.18em]">
                  HS RETAIL · BY HS WEB STUDIO
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 border-t border-[#191919] no-print">
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-2 py-3.5 bg-[#FF5A1F] text-white font-mono-num text-xs font-semibold tracking-wider uppercase hover:bg-[#e14b14] transition-colors cursor-pointer border-r border-[#191919]"
          >
            <Printer className="w-4 h-4" />
            PRINT / SAVE PDF
          </button>
          <button
            onClick={handleDownloadText}
            className="flex items-center justify-center gap-2 py-3.5 bg-[#F2F0E9] text-[#191919] font-mono-num text-xs font-semibold tracking-wider uppercase hover:bg-[#191919] hover:text-[#F2F0E9] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            EXPORT TXT
          </button>
        </div>
      </div>
    </div>
  );
}
