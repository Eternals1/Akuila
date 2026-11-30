'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState, use } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Clock, Copy, Download, ExternalLink, LayoutDashboard, RefreshCw, Share2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import * as storage from '@/lib/storage';
import { getPublicSiteUrl } from '@/lib/siteUrl';
import type { Payment, Site } from '@/types';
import styles from './success.module.css';

const SHAPE_CLIP_PATHS: Record<string, string> = {
  square: 'M0,0 H220 V220 H0 Z',
  rounded: 'M22,0 H198 Q220,0 220,22 V198 Q220,220 198,220 H22 Q0,220 0,198 V22 Q0,0 22,0 Z',
  heart: 'M110,198 C66,176 0,143 0,88 C0,55 22,33 55,33 C71,33 88,42 110,60 C132,42 148,33 165,33 C198,33 220,55 220,88 C220,143 154,176 110,198 Z',
  star: 'M110,11 L134,79 L209,79 L146,121 L170,189 L110,148 L50,189 L74,121 L11,79 L86,79 Z',
  diamond: 'M110,5 L215,110 L110,215 L5,110 Z',
  circle: 'M110,0 A110,110 0 1,1 110,220 A110,110 0 1,1 110,0 Z',
};

function SuccessInner({ siteId }: { siteId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get('order_id');
  const { language } = useAuth();
  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  const [site, setSite] = useState<Site | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [paymentState, setPaymentState] = useState<'published' | 'pending' | 'failed'>('published');
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);
  const [qrReady, setQrReady] = useState(false);

  const verifyMidtransStatus = useCallback(
    async (targetSite: Site, orderId: string) => {
      setCheckingStatus(true);
      try {
        const res = await fetch(
          `/api/payments/status?orderId=${encodeURIComponent(orderId)}&siteId=${encodeURIComponent(targetSite.id)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { status?: string };

        if (data.status === 'paid') {
          const paidAt = new Date().toISOString();
          storage.updatePaymentStatus(orderId, 'paid', paidAt);
          const publishedSite: Site = { ...targetSite, status: 'published', publishedAt: paidAt };
          storage.updateSite(publishedSite);
          setSite(publishedSite);
          setPaymentState('published');
          const updatedPayment = storage.getPaymentBySiteId(targetSite.id);
          if (updatedPayment) setPayment(updatedPayment);
        } else if (data.status === 'failed') {
          storage.updatePaymentStatus(orderId, 'failed');
          setPaymentState('failed');
        } else if (data.status === 'pending') {
          setPaymentState('pending');
        }
      } catch (err) {
        console.warn('[Success] Payment status check error:', err);
      } finally {
        setCheckingStatus(false);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      let targetSite = storage.getSiteById(siteId);
      if (storage.isCloud()) {
        const cloudSite = await storage.syncSiteByIdFromCloud(siteId);
        if (cloudSite) targetSite = cloudSite;
      }
      if (cancelled || !targetSite) return;

      setSite(targetSite);
      const foundPayment = storage.getPaymentBySiteId(targetSite.id);
      if (foundPayment) setPayment(foundPayment);

      const resolvedOrderId = orderIdParam || foundPayment?.id;

      if (targetSite.status === 'published') {
        setPaymentState('published');
      } else if (resolvedOrderId) {
        setPaymentState('pending');
        await verifyMidtransStatus(targetSite, resolvedOrderId);
      } else {
        setPaymentState('pending');
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [siteId, orderIdParam, verifyMidtransStatus]);

  // Render QR code once site is published
  useEffect(() => {
    if (!site || paymentState !== 'published') return;
    let cancelled = false;

    const url = getPublicSiteUrl(site.slug);
    const qrConfig = site.qrConfig;
    const shape = qrConfig?.shape || 'rounded';
    const validDotTypes: Record<string, any> = {
      square: 'square',
      rounded: 'rounded',
      heart: 'rounded',
      star: 'rounded',
      diamond: 'square',
      circle: 'dots',
      classy: 'classy',
      'classy-rounded': 'classy-rounded',
    };

    const isDuplicated = shape !== 'square' && shape !== 'rounded';
    const tileSize = isDuplicated ? 67 : 200;

    import('qr-code-styling').then(({ default: QRCodeStyling }) => {
      if (cancelled || !qrRef.current) return;
      const qr = new QRCodeStyling({
        width: tileSize,
        height: tileSize,
        margin: 10,
        type: 'svg',
        data: url,
        dotsOptions: {
          color: qrConfig?.foreground ?? '#141416',
          type: validDotTypes[shape] ?? 'rounded',
        },
        backgroundOptions: { color: qrConfig?.background ?? '#FFFFFF' },
        cornersSquareOptions: {
          type: 'extra-rounded',
          color: qrConfig?.cornerColor ?? qrConfig?.foreground ?? '#141416',
        },
        cornersDotOptions: {
          color: qrConfig?.cornerColor ?? qrConfig?.foreground ?? '#141416',
        },
      });

      const tempDiv = document.createElement('div');
      qr.append(tempDiv);
      setTimeout(() => {
        if (cancelled || !qrRef.current) return;
        const svgEl = tempDiv.querySelector('svg');
        const svgText = svgEl ? svgEl.outerHTML : tempDiv.innerHTML;
        qrRef.current.innerHTML = '';
        if (isDuplicated) {
          const grid = document.createElement('div');
          grid.style.width = '200px';
          grid.style.height = '200px';
          grid.style.display = 'grid';
          grid.style.gridTemplateColumns = 'repeat(3, 66.66px)';
          grid.style.gridTemplateRows = 'repeat(3, 66.66px)';
          for (let i = 0; i < 9; i++) {
            const cell = document.createElement('div');
            cell.style.width = '66.66px';
            cell.style.height = '66.66px';
            cell.style.overflow = 'hidden';
            cell.innerHTML = svgText;
            const innerSvg = cell.querySelector('svg');
            if (innerSvg) {
              innerSvg.style.width = '66.66px';
              innerSvg.style.height = '66.66px';
            }
            grid.appendChild(cell);
          }
          qrRef.current.appendChild(grid);
        } else {
          if (svgEl) {
            svgEl.style.width = '200px';
            svgEl.style.height = '200px';
          }
          qrRef.current.appendChild(tempDiv);
        }
        setQrReady(true);
        (qrRef.current as any).__qr = qr;
        (qrRef.current as any).__isDuplicated = isDuplicated;
        (qrRef.current as any).__svgText = svgText;
      }, 50);
    });

    return () => {
      cancelled = true;
      if (qrRef.current) qrRef.current.innerHTML = '';
    };
  }, [site, paymentState]);

  const siteUrl = site ? getPublicSiteUrl(site.slug) : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(siteUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownloadQr = () => {
    if (!qrRef.current) return;
    const isDuplicated = (qrRef.current as any).__isDuplicated;
    const qr = (qrRef.current as any).__qr;
    const svgText = (qrRef.current as any).__svgText;

    if (isDuplicated && svgText && site?.qrConfig) {
      const shape = site.qrConfig.shape;
      const bg = site.qrConfig.background ?? '#FFFFFF';
      const clipPath = SHAPE_CLIP_PATHS[shape];
      const tile = 200 / 3;
      let gridUses = '';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          gridUses += `<g transform="translate(${(c * tile).toFixed(2)}, ${(r * tile).toFixed(2)}) scale(${(tile / 67).toFixed(4)})">${svgText}</g>`;
        }
      }
      const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600">
        <defs><clipPath id="dl-clip"><path d="${clipPath}"/></clipPath></defs>
        <rect width="200" height="200" fill="${bg}"/>
        <g clip-path="url(#dl-clip)">${gridUses}</g>
      </svg>`;

      const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 600;
        canvas.height = 600;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, 600, 600);
          const pngUrl = canvas.toDataURL('image/png');
          const a = document.createElement('a');
          a.download = `qr-${site.slug || 'akuila'}.png`;
          a.href = pngUrl;
          a.click();
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    } else if (qr) {
      qr.download({ name: `qr-${site?.slug || 'akuila'}`, extension: 'png' });
    }
  };

  if (!site) {
    return (
      <div className={styles.container}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  const activeOrderId = orderIdParam || payment?.id;

  if (paymentState !== 'published') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>
            <div
              className={styles.statusIcon}
              style={{
                background: paymentState === 'failed' ? 'var(--error-soft)' : 'var(--warning-soft)',
                color: paymentState === 'failed' ? 'var(--error)' : 'var(--warning)',
              }}
              aria-hidden="true"
            >
              <Clock size={24} strokeWidth={2} />
            </div>
            <h1 className={styles.title}>
              {paymentState === 'failed'
                ? tr('Pembayaran Belum Berhasil', 'Payment Was Not Completed')
                : tr('Menunggu Konfirmasi Pembayaran', 'Waiting for Payment Confirmation')}
            </h1>
            <p className={styles.subtitle}>
              {paymentState === 'failed'
                ? tr(
                    'Tagihan ini dibatalkan atau kedaluwarsa. Anda dapat membuat tagihan baru dari halaman pembayaran.',
                    'This invoice was cancelled or expired. You can initiate a fresh checkout from the payment page.'
                  )
                : tr(
                    'Jika Anda baru saja menyelesaikan transfer atau QRIS, klik tombol di bawah untuk memverifikasi status pembayaran secara langsung.',
                    'If you just completed your transfer or QRIS payment, click below to check settlement status immediately.'
                  )}
            </p>
            {activeOrderId && <span className={styles.invoicePill}>Invoice {activeOrderId}</span>}
          </div>

          <div className={styles.actionsRow}>
            {activeOrderId && paymentState === 'pending' && (
              <button
                type="button"
                className={styles.btnPrimary}
                disabled={checkingStatus}
                onClick={() => verifyMidtransStatus(site, activeOrderId)}
              >
                <RefreshCw size={15} strokeWidth={1.75} />
                <span>
                  {checkingStatus
                    ? tr('Memeriksa Status...', 'Checking Status...')
                    : tr('Periksa Status Pembayaran', 'Check Payment Status')}
                </span>
              </button>
            )}
            <button
              type="button"
              className={paymentState === 'failed' ? styles.btnPrimary : styles.btnOutline}
              onClick={() => router.push(`/payment/${site.id}`)}
            >
              <span>{tr('Kembali ke Pembayaran', 'Return to Payment')}</span>
            </button>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={() => router.push('/dashboard')}
            >
              <LayoutDashboard size={15} strokeWidth={1.75} />
              <span>{tr('Ke Dasbor Saya', 'Go to Dashboard')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const recipientName = String(site.customization?.recipient_name || '');
  const whatsappText = recipientName
    ? tr(
        `Halo ${recipientName}, ada hadiah digital spesial untukmu di sini: ${siteUrl}`,
        `Hi ${recipientName}, I made a special digital gift for you: ${siteUrl}`
      )
    : tr(
        `Ada hadiah digital spesial untukmu di sini: ${siteUrl}`,
        `I made a special digital gift for you: ${siteUrl}`
      );
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.statusIcon} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className={styles.title}>{tr('Hadiah Digital Anda Sudah Aktif', 'Your Digital Gift Is Now Live')}</h1>
          <p className={styles.subtitle}>
            {tr('Tautan publik dan kartu QR Code siap dibagikan atau dicetak.', 'Your public link and printable QR code are ready to share.')}
          </p>
          {activeOrderId && (
            <span className={styles.invoicePill}>
              Invoice {activeOrderId}
            </span>
          )}
        </div>

        <div>
          <p className={styles.sectionLabel}>{tr('Tautan Publik Kado', 'Public Gift URL')}</p>
          <div className={styles.urlBox}>
            <a href={siteUrl} target="_blank" rel="noreferrer" className={styles.urlLink}>
              {siteUrl}
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className={`${styles.btnCopy} ${copied ? styles.btnCopyCopied : ''}`}
            >
              <Copy size={14} strokeWidth={1.75} />
              <span>{copied ? tr('Tersalin', 'Copied') : tr('Salin', 'Copy')}</span>
            </button>
          </div>
        </div>

        <div className={styles.qrSection}>
          <p className={styles.sectionLabel}>{tr('Kartu QR Code (PNG 600x600 Siap Cetak)', 'Printable QR Code (600x600 PNG)')}</p>
          <div className={styles.qrFrame}>
            {!qrReady && (
              <div style={{ width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 28, height: 28, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              </div>
            )}
            <div
              ref={qrRef}
              style={{
                width: 220,
                height: 220,
                display: qrReady ? 'flex' : 'none',
                alignItems: 'center',
                justifyContent: 'center',
                clipPath:
                  site?.qrConfig?.shape && SHAPE_CLIP_PATHS[site.qrConfig.shape]
                    ? `path('${SHAPE_CLIP_PATHS[site.qrConfig.shape]}')`
                    : undefined,
              }}
            />
          </div>

          {qrReady && (
            <div className={styles.qrBtnRow}>
              <button type="button" onClick={handleDownloadQr} className={styles.btnPrimary}>
                <Download size={15} strokeWidth={1.75} />
                <span>{tr('Unduh QR Code', 'Download QR Code')}</span>
              </button>
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className={styles.btnWhatsApp}>
                <Share2 size={15} strokeWidth={1.75} />
                <span>{tr('Bagikan ke WhatsApp', 'Share to WhatsApp')}</span>
              </a>
            </div>
          )}
        </div>

        <div className={styles.actionsRow}>
          <a href={siteUrl} target="_blank" rel="noreferrer" className={styles.btnPrimary}>
            <ExternalLink size={15} strokeWidth={1.75} />
            <span>{tr('Buka Halaman Kado', 'Open Gift Page')}</span>
          </a>
          <button type="button" onClick={() => router.push('/dashboard')} className={styles.btnOutline}>
            <LayoutDashboard size={15} strokeWidth={1.75} />
            <span>{tr('Ke Dasbor Saya', 'Go to Dashboard')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = use(params);
  return (
    <Suspense
      fallback={
        <div className={styles.container}>
          <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      }
    >
      <SuccessInner siteId={siteId} />
    </Suspense>
  );
}
