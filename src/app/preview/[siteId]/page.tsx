'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, CreditCard, Monitor, Smartphone } from 'lucide-react';
import * as storage from '@/lib/storage';
import { getDisplaySitePath } from '@/lib/siteUrl';
import type { Site } from '@/types';
import styles from './preview.module.css';

export default function PreviewPage({ params }: { params: Promise<{ siteId: string }> }) {
  const { siteId } = use(params);
  const router = useRouter();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('mobile');
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const loadSite = async () => {
      const found = storage.getSiteById(siteId);
      if (found) {
        setSite(found);
        setLoading(false);
      }
      if (storage.isCloud()) {
        const cloudSite = await storage.syncSiteByIdFromCloud(siteId);
        if (mounted && cloudSite) {
          setSite(cloudSite);
        }
      }
      if (mounted) setLoading(false);
    };
    loadSite();
    return () => {
      mounted = false;
    };
  }, [siteId]);

  if (loading) {
    return (
      <div className={styles.notFound}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  if (!site) {
    return (
      <div className={styles.notFound}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem' }}>Situs tidak ditemukan</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)' }}>
          Draf situs ini mungkin sudah dihapus atau belum tersimpan.
        </p>
        <button type="button" onClick={() => router.push('/dashboard')} className={styles.payBtn}>
          Kembali ke Dasbor
        </button>
      </div>
    );
  }

  const isMobile = device === 'mobile';

  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div className={styles.leftGroup}>
          <button
            type="button"
            onClick={() => router.push(`/customize/${site.templateId}?siteId=${site.id}`)}
            className={styles.backBtn}
          >
            <ChevronLeft size={15} strokeWidth={1.75} />
            <span>Edit Konten</span>
          </button>
          <span className={styles.slugLabel}>
            <span className={styles.slugStrong}>{getDisplaySitePath(site.slug)}</span>
          </span>
          <span className={styles.draftBadge}>
            {site.status === 'published' ? 'Aktif' : 'Pratinjau Draf'}
          </span>
        </div>

        <div className={styles.deviceGroup}>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`${styles.deviceBtn} ${isMobile ? styles.deviceBtnActive : ''}`}
          >
            <Smartphone size={14} strokeWidth={1.75} />
            <span>Mobile</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`${styles.deviceBtn} ${!isMobile ? styles.deviceBtnActive : ''}`}
          >
            <Monitor size={14} strokeWidth={1.75} />
            <span>Desktop</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            router.push(site.status === 'published' ? `/success/${site.id}` : `/payment/${site.id}`)
          }
          className={styles.payBtn}
        >
          <CreditCard size={15} strokeWidth={1.75} />
          <span>{site.status === 'published' ? 'Lihat QR & Link' : 'Bayar & Aktifkan'}</span>
        </button>
      </header>

      <div className={`${styles.stage} ${!isMobile ? styles.stageFull : ''}`}>
        {isMobile ? (
          <div className={styles.mobileFrame}>
            <div className={styles.mobileNotch}>
              <div className={styles.mobileNotchBar} />
            </div>
            <iframe
              key={`${siteId}-mobile`}
              src={`/s/${site.slug}?preview=1`}
              className={styles.iframe}
              title="Pratinjau Mobile"
            />
          </div>
        ) : (
          <div className={styles.desktopFrame}>
            <iframe
              key={`${siteId}-desktop`}
              src={`/s/${site.slug}?preview=1`}
              className={styles.iframe}
              title="Pratinjau Desktop"
            />
          </div>
        )}
      </div>

      <footer className={styles.bottomBar}>
        <p className={styles.bottomCopy}>
          {site.status === 'published'
            ? 'Situs ini sudah aktif dan dapat dibuka oleh penerima.'
            : 'Puas dengan hasilnya? Selesaikan pembayaran satu kali untuk mengaktifkan tautan publik dan QR Code.'}
        </p>
        <button
          type="button"
          onClick={() =>
            router.push(site.status === 'published' ? `/success/${site.id}` : `/payment/${site.id}`)
          }
          className={styles.payBtn}
        >
          {site.status === 'published' ? 'Buka Halaman Sukses' : 'Lanjut ke Pembayaran'}
        </button>
      </footer>
    </div>
  );
}
