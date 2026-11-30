'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import styles from '../legal.module.css';

export default function PrivacyPage() {
  const { language } = useAuth();
  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <p className={styles.meta}>{tr('Pembaruan terakhir: November 2026', 'Last updated: November 2026')}</p>
        <h1 className={styles.title}>{tr('Kebijakan Privasi', 'Privacy Policy')}</h1>

        <section className={styles.section}>
          <h2>{tr('1. Data yang Kami Kumpulkan', '1. Information We Collect')}</h2>
          <p>
            {tr(
              'Kami mengumpulkan informasi akun dasar (nama dan alamat email), konten media yang Anda unggah untuk hadiah digital Anda, serta catatan transaksi pembayaran untuk keperluan aktivasi situs dan penerbitan invoice.',
              'We collect basic account information (name and email address), media assets you upload for your digital gift, and payment transaction records required to activate sites and issue invoices.'
            )}
          </p>
        </section>

        <section className={styles.section}>
          <h2>{tr('2. Penyimpanan & Keamanan Data', '2. Data Storage & Security')}</h2>
          <p>
            {tr(
              'Data akun, halaman hadiah, dan media disimpan menggunakan infrastruktur Supabase dengan kebijakan Row Level Security (RLS) berbasis kepemilikan akun, sehingga hanya pemilik akun yang dapat mengubah atau menghapus datanya.',
              'Account records, gift sites, and media are stored on Supabase infrastructure protected by owner-scoped Row Level Security (RLS) policies so only the account owner can modify or delete their data.'
            )}
          </p>
        </section>

        <section className={styles.section}>
          <h2>{tr('3. Akses Publik Halaman Kado', '3. Public Gift Page Visibility')}</h2>
          <p>
            {tr(
              'Halaman kado yang berstatus Terpublikasi dapat diakses oleh siapa saja yang memiliki tautan unik atau memindai QR Code Anda. Halaman berstatus Draf hanya dapat dilihat oleh pemilik akun yang sedang masuk.',
              'Published gift pages are accessible to anyone holding your unique slug URL or scanning your QR code. Draft pages remain private and can only be previewed by the signed-in owner.'
            )}
          </p>
        </section>

        <section className={styles.section}>
          <h2>{tr('4. Hak Penghapusan Data', '4. Data Deletion Rights')}</h2>
          <p>
            {tr(
              'Anda dapat menghapus halaman hadiah digital Anda secara mandiri kapan saja melalui Dasbor Saya. Penghapusan tersebut akan menonaktifkan tautan publik secara langsung.',
              'You may delete any of your digital gift sites at any time from My Dashboard, immediately disabling the public link.'
            )}
          </p>
        </section>

        <Link href="/" className={styles.backLink}>
          {tr('Kembali ke Beranda', 'Back to Home')}
        </Link>
      </article>
    </div>
  );
}
