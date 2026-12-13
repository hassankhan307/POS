import React from 'react';

export default function ProductSwatch({ product, size = 'md' }) {
  const code = product.sku?.split('-')[1] || product.category?.slice(0, 3) || 'ITM';
  const num = product.sku?.split('-')[2] || '01';
  const bg = product.swatch || '#191919';
  const isLight = ['#F2F0E9', '#E5E2D8', '#D8D4C7', '#FFFFFF'].includes(bg.toUpperCase());

  const dims =
    size === 'sm'
      ? 'w-10 h-10 text-[9px]'
      : size === 'lg'
      ? 'w-14 h-14 text-[11px]'
      : 'w-11 h-11 text-[10px]';

  return (
    <div
      className={`${dims} relative shrink-0 border border-[#191919] flex flex-col items-center justify-center font-mono-num leading-none select-none overflow-hidden`}
      style={{
        backgroundColor: bg,
        color: isLight ? '#191919' : '#F2F0E9',
      }}
      aria-hidden="true"
    >
      {/* Top-right technical corner notch */}
      <span
        className="absolute top-0 right-0 w-1.5 h-1.5"
        style={{ backgroundColor: bg === '#FF5A1F' ? '#191919' : '#FF5A1F' }}
      />
      <span className="font-bold tracking-wider">{code}</span>
      <span className="opacity-70 text-[8px] mt-0.5">{num}</span>
    </div>
  );
}
