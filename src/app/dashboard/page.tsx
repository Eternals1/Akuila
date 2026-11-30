'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  Pencil,
  Plus,
  QrCode,
  Receipt,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import * as storage from '@/lib/storage';
import { getTemplateById } from '@/data/templates';
import { getDisplaySitePath, getPublicSiteUrl } from '@/lib/siteUrl';
import type { Site } from '@/types';
import styles from './dashboard.module.css';

const SHAPE_CLIP_PATHS: Record<string, string> = {
  square: 'M0,0 H220 V220 H0 Z',
  rounded: 'M22,0 H198 Q220,0 220,22 V198 Q220,220 198,220 H22 Q0,220 0,198 V22 Q0,0 22,0 Z',
  heart: 'M110,198 C66,176 0,143 0,88 C0,55 22,33 55,33 C71,33 88,42 110,60 C132,42 148,33 165,33 C198,33 220,55 220,88 C220,143 154,176 110,198 Z',
  star: 'M110,11 L134,79 L209,79 L146,121 L170,189 L110,148 L50,189 L74,121 L11,79 L86,79 Z',
  diamond: 'M110,5 L215,110 L110,215 L5,110 Z',
  circle: 'M110,0 A110,110 0 1,1 110,220 A110,110 0 1,1 110,0 Z',
};

function QrModal({ site, onClose, tr }: { site: Site; onClose: () => void; tr: (id: string, en: string) => string }) {
  const qrRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const url = getPublicSiteUrl(site.slug);

  useEffect(() => {
    let cancelled = false;
    const qrConfig = site.qrConfig;
    const shape = qrConfig?.shape || 'rounded';

    import('qr-code-styling').then(({ default: QRCodeStyling }) => {
      if (cancelled || !qrRef.current) return;
      const qr = new QRCodeStyling({
        width: 210,
        height: 210,
        margin: 10,
        type: 'svg',
        data: url,
        dotsOptions: {
          color: qrConfig?.foreground ?? '#141416',
          type: shape === 'circle' ? 'dots' : shape === 'square' || shape === 'diamond' ? 'square' : 'rounded',
        },
        backgroundOptions: { color: qrConfig?.background ?? '#FFFFFF' },
        cornersSquareOptions: { type: 'extra-rounded', color: qrConfig?.cornerColor ?? qrConfig?.foreground ?? '#141416' },
        cornersDotOptions: { color: qrConfig?.cornerColor ?? qrConfig?.foreground ?? '#141416' },
      });
      qrRef.current.innerHTML = '';
      qr.append(qrRef.current);
      (qrRef.current as any).__qr = qr;
    });

    return () => {
      cancelled = true;
      if (qrRef.current) qrRef.current.innerHTML = '';
    };
  }, [site, url]);

  const handleDownload = () => {
    const qr = (qrRef.current as any)?.__qr;
    if (qr) {
      qr.download({ name: `qr-${site.slug}`, extension: 'png' });
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    tr(`Ada hadiah digital spesial untukmu di sini: ${url}`, `I made a digital gift for you: ${url}`)
  )}`;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>{tr('QR Code & Tautan', 'QR Code & Share Link')}</h3>
          <button type="button" className={styles.modalClose} onClick={onClose} aria-label="Close">
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        <div className={styles.qrBox}>
          <div
            ref={qrRef}
            style={{
              width: 220,
              height: 220,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              clipPath:
                site.qrConfig?.shape && SHAPE_CLIP_PATHS[site.qrConfig.shape]
                  ? `path('${SHAPE_CLIP_PATHS[site.qrConfig.shape]}')`
                  : undefined,
            }}
          />
        </div>

        <p style={{ fontSize: 'var(--text-caption)', color: 'var(--text-secondary)', wordBreak: 'break-all', textAlign: 'center', marginBottom: '1rem' }}>
          {url}
        </p>

        <div className={styles.modalBtnStack}>
          <button type="button" onClick={handleDownload} className={`${styles.btnAction} ${styles.btnPayAction}`} style={{ padding: '0.68rem' }}>
            <Download size={15} strokeWidth={1.75} />
            <span>{tr('Unduh QR Code (PNG)', 'Download QR Code (PNG)')}</span>
          </button>
          <button type="button" onClick={handleCopy} className={styles.btnAction} style={{ padding: '0.68rem' }}>
            <Copy size={15} strokeWidth={1.75} />
            <span>{copied ? tr('Tautan Tersalin', 'Link Copied') : tr('Salin Tautan Kado', 'Copy Gift Link')}</span>
          </button>
          <a href={whatsappHref} target="_blank" rel="noreferrer" className={styles.btnAction} style={{ padding: '0.68rem' }}>
            <Share2 size={15} strokeWidth={1.75} />
            <span>{tr('Bagikan via WhatsApp', 'Share via WhatsApp')}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, language } = useAuth();
  const [sites, setSites] = useState<Site[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [qrSite, setQrSite] = useState<Site | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login?next=/dashboard');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    setSites(storage.getUserSites(user.id));

    if (storage.isCloud()) {
      storage.syncUserSitesFromCloud(user.id).then((cloudSites) => {
        if (cloudSites) setSites(cloudSites);
      });
    }
  }, [user]);

  if (loading || !user) {
    return (
      <div style={{ minHeight: 'calc(100vh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
        <div style={{ width: 38, height: 38, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  const handleDelete = (id: string) => {
    storage.deleteSite(id);
    setSites((prev) => prev.filter((s) => s.id !== id));
    setDeleteConfirm(null);
  };

  const handleCopySlug = (site: Site) => {
    navigator.clipboard.writeText(getPublicSiteUrl(site.slug)).then(() => {
      setCopiedId(site.id);
      setTimeout(() => setCopiedId(null), 1800);
    });
  };

  const publishedCount = sites.filter((s) => s.status === 'published').length;
  const totalViews = sites.reduce((acc, site) => acc + (site.views || 0), 0);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>{tr('Dasbor Saya', 'My Dashboard')}</h1>
            <p className={styles.subtitle}>
              {tr('Kelola, edit ulang, dan unduh QR Code untuk semua hadiah digital Anda.', 'Manage, edit anytime, and re-download QR codes for all your digital gifts.')}
            </p>
          </div>
          <div className={styles.headerActions}>
            <Link href="/profile" className={styles.btnSecondary}>
              <Receipt size={15} strokeWidth={1.75} />
              <span>{tr('Riwayat Tagihan', 'Billing History')}</span>
            </Link>
            <Link href="/catalog" className={styles.btnCreate}>
              <Plus size={16} strokeWidth={2} />
              <span>{tr('Buat Hadiah Baru', 'Create New Gift')}</span>
            </Link>
          </div>
        </header>

        <section className={styles.stats} aria-label="Dashboard summary">
          <div className={styles.statCard}>
            <div className={styles.statLabel}>{tr('Total Situs', 'Total Sites')}</div>
            <div className={styles.statValue}>{sites.length}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>{tr('Sudah Aktif', 'Published')}</div>
            <div className={styles.statValue}>{publishedCount}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>{tr('Total Kunjungan', 'Total Views')}</div>
            <div className={styles.statValue}>{totalViews}</div>
          </div>
        </section>

        {sites.length === 0 ? (
          <div className={styles.emptyState}>
            <h2 className={styles.emptyTitle}>{tr('Belum ada hadiah digital', 'No digital gifts yet')}</h2>
            <p className={styles.emptyText}>
              {tr('Mulai dengan memilih template sesuai kelas yang Anda inginkan di katalog kami.', 'Start by choosing a template from the catalog that fits your occasion.')}
            </p>
            <Link href="/catalog" className={styles.btnCreate}>
              {tr('Jelajahi Katalog', 'Browse Catalog')}
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {sites.map((site) => {
              const template = getTemplateById(site.templateId);
              const isPublished = site.status === 'published';
              const isPending = site.status === 'pending_payment';

              return (
                <article key={site.id} className={styles.siteCard}>
                  <div
                    className={styles.previewBanner}
                    style={{
                      background: `linear-gradient(135deg, ${site.colorScheme?.primary ?? '#B91C47'}, ${site.colorScheme?.background ?? '#1A0A0F'})`,
                    }}
                  >
                    <span
                      className={`${styles.statusBadge} ${
                        isPublished
                          ? styles.statusPublished
                          : isPending
                          ? styles.statusPending
                          : styles.statusDraft
                      }`}
                    >
                      {isPublished
                        ? tr('Aktif', 'Published')
                        : isPending
                        ? tr('Menunggu Bayar', 'Pending Payment')
                        : tr('Draf', 'Draft')}
                    </span>
                  </div>

                  <div className={styles.siteInfo}>
                    <h3 className={styles.siteName}>{getDisplaySitePath(site.slug)}</h3>
                    <p className={styles.templateName}>
                      {template?.name[language] ?? site.templateId}
                      {site.customization?.recipient_name ? ` — ${String(site.customization.recipient_name)}` : ''}
                    </p>
                    <div className={styles.meta}>
                      <span>{new Date(site.createdAt).toLocaleDateString('id-ID')}</span>
                      <span>
                        {site.views ?? 0} {tr('kunjungan', 'views')}
                      </span>
                    </div>

                    <div className={styles.actionsGrid}>
                      {isPublished ? (
                        <a
                          href={`/s/${site.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.btnAction}
                        >
                          <ExternalLink size={14} strokeWidth={1.75} />
                          <span>{tr('Buka', 'Open')}</span>
                        </a>
                      ) : (
                        <Link href={`/preview/${site.id}`} className={styles.btnAction}>
                          <Eye size={14} strokeWidth={1.75} />
                          <span>{tr('Pratinjau', 'Preview')}</span>
                        </Link>
                      )}

                      <Link
                        href={`/customize/${site.templateId}?siteId=${site.id}`}
                        className={styles.btnAction}
                      >
                        <Pencil size={14} strokeWidth={1.75} />
                        <span>{tr('Edit', 'Edit')}</span>
                      </Link>

                      {isPublished ? (
                        <>
                          <button
                            type="button"
                            className={styles.btnAction}
                            onClick={() => setQrSite(site)}
                          >
                            <QrCode size={14} strokeWidth={1.75} />
                            <span>{tr('QR Code', 'QR Code')}</span>
                          </button>
                          <button
                            type="button"
                            className={styles.btnAction}
                            onClick={() => handleCopySlug(site)}
                          >
                            <Copy size={14} strokeWidth={1.75} />
                            <span>{copiedId === site.id ? tr('Tersalin', 'Copied') : tr('Salin Link', 'Copy Link')}</span>
                          </button>
                        </>
                      ) : (
                        <Link
                          href={`/payment/${site.id}`}
                          className={`${styles.btnAction} ${styles.btnPayAction}`}
                        >
                          <CreditCard size={14} strokeWidth={1.75} />
                          <span>{tr('Bayar & Aktifkan', 'Pay & Publish')}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        className={`${styles.btnAction} ${styles.btnDelete}`}
                        style={{ gridColumn: isPublished ? '1 / -1' : undefined }}
                        onClick={() => setDeleteConfirm(site.id)}
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                        <span>{tr('Hapus Situs', 'Delete')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className={styles.modalOverlay} onClick={() => setDeleteConfirm(null)}>
          <div className={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 className={styles.modalTitle} style={{ marginBottom: '0.5rem' }}>
              {tr('Hapus hadiah digital ini?', 'Delete this digital gift?')}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)', marginBottom: '1.5rem' }}>
              {tr('Tautan publik dan QR Code terkait tidak akan dapat diakses lagi setelah dihapus.', 'The public link and QR code will stop working permanently after deletion.')}
            </p>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirm)}
                className="btn-danger"
                style={{ flex: 1, fontSize: 'var(--text-caption)', padding: '0.65rem' }}
              >
                {tr('Ya, Hapus', 'Yes, Delete')}
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="btn-secondary"
                style={{ flex: 1, fontSize: 'var(--text-caption)', padding: '0.65rem' }}
              >
                {tr('Batal', 'Cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {qrSite && <QrModal site={qrSite} onClose={() => setQrSite(null)} tr={tr} />}
    </div>
  );
}
