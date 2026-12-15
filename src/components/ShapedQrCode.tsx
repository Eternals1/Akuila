'use client';

import React, { useMemo } from 'react';
import { generateShapedQrDataUrl } from '@/lib/shapedQr';

interface ShapedQrCodeProps {
  data: string;
  shape?: string;
  foreground?: string;
  background?: string;
  size?: number;
  alt?: string;
  className?: string;
}

export default function ShapedQrCode({
  data,
  shape = 'rounded',
  foreground = '#141416',
  background = '#FFFFFF',
  size = 210,
  alt = 'QR Code',
  className,
}: ShapedQrCodeProps) {
  const dataUrl = useMemo(
    () =>
      generateShapedQrDataUrl({
        data,
        shape,
        foreground,
        background,
        viewBoxSize: 600,
      }),
    [data, shape, foreground, background]
  );

  return (
    <img
      src={dataUrl}
      alt={alt}
      width={size}
      height={size}
      className={className}
      style={{
        width: size,
        height: size,
        display: 'block',
        borderRadius: shape === 'square' ? 8 : 14,
      }}
      draggable={false}
    />
  );
}
