import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 72px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '2.5rem 1.5rem',
        background: 'var(--bg-dark)',
        color: 'var(--text-primary)',
      }}
    >
      <p
        style={{
          fontSize: 'var(--text-caption)',
          fontWeight: 700,
          color: 'var(--primary)',
          marginBottom: '0.5rem',
        }}
      >
        404
      </p>
      <h1
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
          fontWeight: 500,
          marginBottom: '0.65rem',
        }}
      >
        Halaman tidak ditemukan
      </h1>
      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: 'var(--text-body-sm)',
          maxWidth: '440px',
          marginBottom: '1.75rem',
        }}
      >
        Tautan yang Anda buka mungkin telah dipindahkan atau belum tersedia. Silakan kembali ke beranda atau jelajahi katalog template kami.
      </p>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link href="/" className="btn-primary">
          Kembali ke Beranda
        </Link>
        <Link href="/catalog" className="btn-secondary">
          Buka Katalog Template
        </Link>
      </div>
    </div>
  );
}
