'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import Navbar from '@/components/Navbar';

function isStandalonePage(pathname: string): boolean {
  return (
    pathname.startsWith('/s/') ||
    pathname.startsWith('/preview/') ||
    pathname.startsWith('/customize/')
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const standalone = isStandalonePage(pathname);
  const { language, user } = useAuth();
  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  if (standalone) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: '72px', minHeight: 'calc(100vh - 72px)' }}>
        {children}
      </main>
      <footer
        style={{
          background: 'var(--bg-darker)',
          borderTop: '1px solid var(--divider)',
          color: 'var(--text-secondary)',
          padding: '3.5rem 1.5rem 2.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            paddingBottom: '2.5rem',
            borderBottom: '1px solid var(--divider)',
          }}
        >
          <div style={{ maxWidth: '340px' }}>
            <Link
              href="/"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.65rem',
                fontWeight: 600,
                fontStyle: 'italic',
                color: 'var(--text-primary)',
                display: 'inline-block',
                marginBottom: '0.65rem',
              }}
            >
              Akuila
            </Link>
            <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {tr(
                'Studio hadiah digital interaktif dengan foto kenangan, musik latar, tautan personal, dan kartu QR siap cetak.',
                'Interactive digital keepsake studio with photo memories, background audio, personal links, and printable QR cards.'
              )}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-sm)', marginBottom: '0.75rem' }}>
                {tr('Platform', 'Platform')}
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-caption)' }}>
                <li><Link href="/" style={{ color: 'var(--text-secondary)' }}>{tr('Beranda', 'Home')}</Link></li>
                <li><Link href="/catalog" style={{ color: 'var(--text-secondary)' }}>{tr('Katalog Template', 'Template Catalog')}</Link></li>
                <li><Link href="/#pricing" style={{ color: 'var(--text-secondary)' }}>{tr('Daftar Harga', 'Pricing')}</Link></li>
                <li><Link href={user ? '/dashboard' : '/auth/login'} style={{ color: 'var(--text-secondary)' }}>{tr('Dasbor Saya', 'My Dashboard')}</Link></li>
                {user && <li><Link href="/profile" style={{ color: 'var(--text-secondary)' }}>{tr('Akun & Tagihan', 'Account & Billing')}</Link></li>}
              </ul>
            </div>

            <div>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 'var(--text-body-sm)', marginBottom: '0.75rem' }}>
                {tr('Informasi & Legal', 'Information & Legal')}
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: 'var(--text-caption)' }}>
                <li><Link href="/#faq" style={{ color: 'var(--text-secondary)' }}>{tr('Pertanyaan Umum', 'FAQ')}</Link></li>
                <li><Link href="/legal/terms" style={{ color: 'var(--text-secondary)' }}>{tr('Syarat & Ketentuan', 'Terms of Service')}</Link></li>
                <li><Link href="/legal/privacy" style={{ color: 'var(--text-secondary)' }}>{tr('Kebijakan Privasi', 'Privacy Policy')}</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div
          style={{
            maxWidth: '1160px',
            margin: '1.5rem auto 0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            fontSize: 'var(--text-caption)',
            color: 'var(--text-muted)',
          }}
        >
          <span>© 2026 Akuila Indonesia. {tr('Hak cipta dilindungi.', 'All rights reserved.')}</span>
          <span>{tr('Bayar sekali, aktif tanpa biaya bulanan.', 'One-time payment, no monthly subscriptions.')}</span>
        </div>
      </footer>
    </>
  );
}

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Layout>{children}</Layout>
      </AuthProvider>
    </ThemeProvider>
  );
}
