'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  Music,
  Pencil,
  QrCode,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import styles from './page.module.css';
import { useAuth } from '@/contexts/AuthContext';
import { templates } from '@/data/templates';
import type { Template } from '@/data/templates';
import TemplateQuickPreview from '@/components/TemplateQuickPreview';

export default function Home() {
  const router = useRouter();
  const { user, language } = useAuth();
  const [quickPreview, setQuickPreview] = useState<{
    template: Template;
    schemeIndex: number;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  const handleUseTemplate = (templateId: string) => {
    if (!user) {
      router.push(`/auth/login?next=${encodeURIComponent(`/customize/${templateId}`)}`);
      return;
    }
    router.push(`/customize/${templateId}`);
  };

  const pricingClasses = [
    {
      tier: 'basic',
      name: tr('Kelas Basic', 'Basic Class'),
      price: 'Rp 39.900',
      priceHint: tr('mulai dari, sekali bayar', 'starting from, one-time'),
      summary: tr(
        'Untuk kartu ucapan digital ringkas dengan foto utama, musik pengiring, dan pesan personal.',
        'For concise digital greeting cards with featured photos, music, and personal notes.'
      ),
      highlights: [
        tr(
          'Lebih dari 3 foto kenangan yang dapat diunggah (3+ slot foto)',
          'More than 3 memory photo uploads (3+ photo slots)'
        ),
        tr(
          'Lebih dari 5 bagian teks & pesan yang dapat diedit (5+ konten editable)',
          'More than 5 editable text & message fields (5+ editable blocks)'
        ),
        tr(
          'Animasi halaman pembuka dan pilihan palet warna bawaan',
          'Animated opening scene and curated color palettes'
        ),
        tr(
          'Pemutar musik latar (format MP3, M4A, atau WAV)',
          'Background music player (MP3, M4A, or WAV)'
        ),
        tr(
          'Tautan URL kustom dan QR Code siap unduh',
          'Custom URL slug and downloadable QR code'
        ),
      ],
      cta: tr('Lihat Template Basic', 'Browse Basic Templates'),
    },
    {
      tier: 'premium',
      name: tr('Kelas Premium', 'Premium Class'),
      price: 'Rp 79.900',
      priceHint: tr('mulai dari, sekali bayar', 'starting from, one-time'),
      summary: tr(
        'Untuk hadiah digital interaktif dengan galeri polaroid, banyak bab cerita, dan animasi partikel penuh.',
        'For rich interactive digital gifts with polaroid galleries, multi-chapter stories, and full particle motion.'
      ),
      highlights: [
        tr(
          'Lebih dari 8 foto kenangan & galeri polaroid interaktif (8+ slot foto)',
          'More than 8 memory photos & interactive polaroid gallery (8+ photo slots)'
        ),
        tr(
          'Lebih dari 15 konten teks, balon ucapan & catatan editable (15+ konten editable)',
          'More than 15 editable texts, chat bubbles & hidden notes (15+ editable blocks)'
        ),
        tr(
          'Lebih dari 4 bab interaktif dengan animasi partikel & kanvas hidup',
          'More than 4 interactive chapters with live particles & canvas effects'
        ),
        tr(
          'Pemutar musik latar persisten yang terus mengalun lintas bab',
          'Persistent background audio playing continuously across chapters'
        ),
        tr(
          'QR Code bentuk kustom siap cetak (hati, bintang, berlian, bulat)',
          'Printable custom-shape QR code (heart, star, diamond, rounded)'
        ),
        tr(
          'Revisi konten kapan saja dari dasbor tanpa biaya tambahan',
          'Edit content anytime from the dashboard with zero extra fees'
        ),
      ],
      cta: tr('Lihat Template Premium', 'Browse Premium Templates'),
    },
    {
      tier: 'exclusive',
      name: tr('Kelas Exclusive', 'Exclusive Class'),
      price: 'Rp 99.900',
      priceHint: tr('mulai dari, sekali bayar', 'starting from, one-time'),
      summary: tr(
        'Pengalaman sinematik berkapasitas besar untuk perayaan spesial, anniversary, dan undangan.',
        'High-capacity cinematic experience crafted for milestone celebrations, anniversaries, and invitations.'
      ),
      highlights: [
        tr(
          'Lebih dari 15 foto, slide cerita & aset ikon kustom (15+ slot media)',
          'More than 15 photos, story slides & custom icon assets (15+ media slots)'
        ),
        tr(
          'Lebih dari 25 elemen konten, kutipan & bagian teks editable (25+ konten editable)',
          'More than 25 editable text fields, quotes & story blocks (25+ editable blocks)'
        ),
        tr(
          'Transisi multi-adegan sinematik & kustomisasi font per kolom teks',
          'Multi-scene cinematic transitions & per-field typography control'
        ),
        tr(
          'Mencakup seluruh fitur musik persisten, slug personal & QR Code cetak HD',
          'Includes persistent audio, custom slug & print-ready HD QR code'
        ),
        tr(
          'Dukungan prioritas untuk penyesuaian dan bantuan teknis',
          'Priority support for adjustments and technical assistance'
        ),
      ],
      cta: tr('Lihat Template Exclusive', 'Browse Exclusive Templates'),
    },
  ];

  const faqItems = [
    {
      q: tr('Berapa lama tautan hadiah digital saya tetap aktif?', 'How long does my digital gift link stay active?'),
      a: tr(
        'Anda cukup membayar sekali per template yang dipublikasikan tanpa biaya langganan bulanan. Halaman kado dan QR Code tetap aktif di cloud selama tidak dihapus dari dasbor Anda.',
        'You pay once per published template with zero monthly subscriptions. Your gift page and QR code remain live in the cloud unless you delete them from your dashboard.'
      ),
    },
    {
      q: tr('Apakah saya bisa mengubah foto, pesan, atau lagu setelah pembayaran?', 'Can I edit photos, messages, or audio after paying?'),
      a: tr(
        'Bisa. Buka menu Dasbor Saya lalu klik tombol Edit pada kartu situs yang sudah aktif. Perubahan teks, foto, maupun lagu langsung tersimpan ke tautan yang sama tanpa perlu membayar ulang.',
        'Yes. Open My Dashboard and select Edit on any published site. Updates to text, photos, or music apply immediately to the same link and QR code at no extra charge.'
      ),
    },
    {
      q: tr('Mengapa harga dan jumlah konten berbeda di tiap kelas template?', 'Why do pricing and editable capacity vary across template classes?'),
      a: tr(
        'Setiap template memiliki kompleksitas animasi, jumlah bab interaktif, slot foto, dan elemen kustom yang berbeda. Di katalog, Anda dapat menyaring template berdasarkan kelas Basic, Premium, atau Exclusive sesuai kebutuhan.',
        'Each template has a different animation complexity, chapter count, photo capacity, and editable element structure. In the catalog, you can filter templates by Basic, Premium, or Exclusive class.'
      ),
    },
    {
      q: tr('Bagaimana cara mencetak kartu QR Code untuk diselipkan di kado fisik?', 'How do I print the QR code card to slip into a physical gift?'),
      a: tr(
        'Setelah pembayaran terkonfirmasi, halaman sukses dan Dasbor menyediakan tombol Unduh QR Code beresolusi 600x600 PNG lengkap dengan bentuk pilihan Anda (bulat, hati, bintang, berlian, atau kotak) yang tajam untuk dicetak.',
        'Once payment is confirmed, both the success screen and your Dashboard let you download a sharp 600x600 PNG QR code in your chosen silhouette (rounded, heart, star, diamond, or square) ready for print.'
      ),
    },
  ];

  const capabilities = [
    {
      icon: <SlidersHorizontal size={19} strokeWidth={1.75} />,
      title: tr('Kompresi foto otomatis di browser', 'Automatic browser image compression'),
      desc: tr(
        'Foto beresolusi besar dari kamera ponsel dikompresi otomatis sebelum disimpan ke cloud agar halaman penerima terbuka cepat di jaringan seluler.',
        'High-resolution phone photos are resized and compressed automatically before cloud upload so recipient pages open smoothly on mobile data.'
      ),
    },
    {
      icon: <Music size={19} strokeWidth={1.75} />,
      title: tr('Pemutar musik persisten lintas bab', 'Persistent audio across chapters'),
      desc: tr(
        'Lagu latar yang Anda unggah tetap berputar tanpa terputus ketika penerima membuka kotak kado, kolase foto, hingga membaca cerita.',
        'Your uploaded track plays continuously without interruption as the recipient moves from the opening reveal to photo memories and story slides.'
      ),
    },
    {
      icon: <QrCode size={19} strokeWidth={1.75} />,
      title: tr('Kartu QR bentuk kustom siap cetak', 'Printable custom-shape QR cards'),
      desc: tr(
        'Pilih bentuk QR (kotak, bulat, hati, bintang, berlian, lingkaran) beserta warna kustom, lalu unduh ulang kapan saja dari Dasbor.',
        'Choose your QR silhouette and palette, then re-download the high-resolution PNG or copy the WhatsApp share link anytime from your Dashboard.'
      ),
    },
    {
      icon: <Pencil size={19} strokeWidth={1.75} />,
      title: tr('Revisi konten kapan saja tanpa biaya ulang', 'Edit content anytime with zero extra fee'),
      desc: tr(
        'Salah ketik nama atau ingin mengganti foto kenangan? Perbarui konten langsung dari Dasbor dan tautan publik otomatis menyesuaikan.',
        'Spotted a typo or want to swap a photo? Update your gift directly from the Dashboard and the published link updates immediately.'
      ),
    },
  ];

  const workflowSteps = [
    {
      label: tr('Langkah 1', 'Step 1'),
      title: tr('Pilih template sesuai kelas', 'Pick a template by class'),
      desc: tr(
        'Jelajahi katalog template berdasarkan kelas Basic, Premium, atau Exclusive dan lihat animasi pembukanya secara langsung.',
        'Browse templates across Basic, Premium, and Exclusive classes with live animated previews.'
      ),
    },
    {
      label: tr('Langkah 2', 'Step 2'),
      title: tr('Edit foto, pesan, lagu & slug', 'Customize photos, notes, audio & slug'),
      desc: tr(
        'Ubah skema warna, font per kolom, unggah foto kenangan dan lagu favorit, lalu tentukan alamat tautan unik Anda.',
        'Adjust color palettes, per-field typography, upload memory photos and audio, and reserve your unique link slug.'
      ),
    },
    {
      label: tr('Langkah 3', 'Step 3'),
      title: tr('Pratinjau & bayar sekali', 'Preview & pay once'),
      desc: tr(
        'Periksa tampilan di mode ponsel maupun desktop secara live, lalu selesaikan pembayaran lewat QRIS, Virtual Account, atau E-Wallet.',
        'Inspect both mobile and desktop layouts live, then complete one-time checkout via QRIS, Virtual Account, or E-Wallet.'
      ),
    },
    {
      label: tr('Langkah 4', 'Step 4'),
      title: tr('Selesai, kirim link atau cetak QR', 'Done — share link or print QR'),
      desc: tr(
        'Tautan langsung aktif. Kirim ke WhatsApp penerima atau cetak kartu QR untuk diselipkan di buket dan kotak kado.',
        'Your link goes live immediately. Send it straight via WhatsApp or print the HD QR card for a physical gift.'
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <section className={styles.heroBand}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.heroKicker}>
              {tr('Studio Hadiah & Undangan Digital', 'Digital Keepsake & Gift Studio')}
            </p>
            <h1 className={styles.heroTitle}>
              {tr(
                'Hadiah digital personal dengan foto, musik, dan kartu QR cetak.',
                'Personal digital keepsakes with photos, music, and printable QR cards.'
              )}
            </h1>
            <p className={styles.heroLead}>
              {tr(
                'Pilih template sesuai kelas dan momen Anda, edit foto, pesan, serta lagu dalam hitungan menit, pratinjau secara langsung, lalu bayar sekali agar tautan langsung aktif.',
                'Choose a template that fits your class and occasion, customize photos, notes, and music in minutes, preview it live, and publish with a single payment.'
              )}
            </p>

            <div className={styles.heroActions}>
              <Link href="/catalog" className={styles.btnPrimary}>
                <span>{tr('Jelajahi Katalog Template', 'Explore Template Catalog')}</span>
                <ChevronRight size={17} strokeWidth={2} />
              </Link>
              <a href="#pricing" className={styles.btnSecondary}>
                {tr('Lihat Daftar Harga', 'View Pricing Tiers')}
              </a>
            </div>

            <dl className={styles.heroMeta}>
              <div>
                <dt>{tr('Kelas template', 'Template classes')}</dt>
                <dd>Basic, Premium &amp; Exclusive</dd>
              </div>
              <div>
                <dt>{tr('Model harga', 'Pricing model')}</dt>
                <dd>{tr('Mulai Rp 39.900 sekali bayar', 'From Rp 39.900 one-time')}</dd>
              </div>
              <div>
                <dt>{tr('Pembayaran', 'Checkout')}</dt>
                <dd>QRIS, Virtual Account, E-Wallet</dd>
              </div>
            </dl>
          </div>

          <div className={styles.heroShowcase}>
            {templates.map((tmpl) => (
              <article key={tmpl.id} className={styles.plateCard}>
                <div
                  className={styles.plateMedia}
                  onClick={() => setQuickPreview({ template: tmpl, schemeIndex: 0 })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setQuickPreview({ template: tmpl, schemeIndex: 0 });
                    }
                  }}
                  aria-label={`${tr('Pratinjau', 'Preview')} ${tmpl.name[language]}`}
                >
                  <TemplateQuickPreview
                    template={tmpl}
                    language={language}
                    schemeIndex={0}
                    compact
                  />
                </div>
                <div className={styles.plateBody}>
                  <h2 className={styles.plateName}>{tmpl.name[language]}</h2>
                  <div className={styles.plateFooter}>
                    <button
                      type="button"
                      className={styles.linkAction}
                      onClick={() => setQuickPreview({ template: tmpl, schemeIndex: 0 })}
                    >
                      <Eye size={15} strokeWidth={1.8} />
                      <span>{tr('Pratinjau', 'Preview')}</span>
                    </button>
                    <button
                      type="button"
                      className={styles.linkActionPrimary}
                      onClick={() => handleUseTemplate(tmpl.id)}
                    >
                      <span>{tr('Edit Template', 'Customize')}</span>
                      <ChevronRight size={15} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.workflowBand}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeaderLeft}>
            <h2 className={styles.sectionTitle}>
              {tr('Pilih, edit, pratinjau, bayar — langsung selesai', 'Choose, edit, preview, pay — ready to share')}
            </h2>
          </div>

          <div className={styles.workflowGrid}>
            {workflowSteps.map((step) => (
              <div key={step.label} className={styles.workflowCell}>
                <span className={styles.workflowStepLabel}>{step.label}</span>
                <h3 className={styles.workflowStepTitle}>{step.title}</h3>
                <p className={styles.workflowStepDesc}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className={styles.pricingBand}>
        <div className={styles.sectionContainer}>
          <div className={styles.sectionHeaderLeft}>
            <h2 className={styles.sectionTitle}>
              {tr('Daftar harga sesuai kelas template', 'Pricing by template class')}
            </h2>
            <p className={styles.sectionSubtitle}>
              {tr(
                'Biaya dan kelengkapan fitur bergantung pada kelas template yang Anda pilih. Seluruh kelas dibayar sekali tanpa biaya langganan, dengan kapasitas foto dan konten editable menyesuaikan masing-masing desain.',
                'Price and feature scope depend on the template class you pick. Every class is paid once with zero subscription fees, while exact photo and editable field counts follow each template.'
              )}
            </p>
          </div>

          <div className={styles.pricingGrid}>
            {pricingClasses.map((tier) => (
              <article key={tier.tier} className={styles.pricingCard}>
                <div className={styles.pricingHead}>
                  <h3 className={styles.pricingTierName}>{tier.name}</h3>
                  <p className={styles.pricingSummary}>{tier.summary}</p>
                </div>

                <div className={styles.pricingAmountRow}>
                  <span className={styles.pricingAmount}>{tier.price}</span>
                  <span className={styles.pricingHint}>{tier.priceHint}</span>
                </div>

                <ul className={styles.pricingFeatures}>
                  {tier.highlights.map((feat, idx) => (
                    <li key={idx} className={styles.pricingFeatureItem}>
                      <span className={styles.specDash} aria-hidden="true">—</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link href={`/catalog?tier=${tier.tier}`} className={styles.btnOutlineFull}>
                  <span>{tier.cta}</span>
                  <ChevronRight size={15} strokeWidth={2} />
                </Link>
              </article>
            ))}
          </div>

          <p className={styles.pricingFootnote}>
            {tr(
              'Kapasitas foto dan jumlah bagian yang dapat diedit bersifat minimum per kelas (nilai ++). Spesifikasi pasti masing-masing template dapat dilihat langsung pada halaman Katalog.',
              'Photo slots and editable content counts represent minimums per class (++ values). Exact specifications for each template are shown directly in the Catalog.'
            )}
          </p>
        </div>
      </section>

      <section className={styles.capabilitiesBand}>
        <div className={styles.sectionContainer}>
          <div className={styles.capLayout}>
            <div className={styles.capIntro}>
              <h2 className={styles.sectionTitle}>
                {tr('Dibangun untuk keandalan di perangkat penerima', 'Engineered for reliability on the recipient’s phone')}
              </h2>
              <p className={styles.sectionSubtitle}>
                {tr(
                  'Sebagian besar penerima membuka kado langsung dari kamera QR ponsel mereka. Arsitektur Akuila mengoptimalkan ukuran media, keamanan data, dan stabilitas pemutar audio.',
                  'Most recipients scan a QR code straight from their phone camera. Akuila optimizes media payload, database security, and playback stability for mobile networks.'
                )}
              </p>
            </div>

            <div className={styles.capList}>
              {capabilities.map((cap, idx) => (
                <div key={idx} className={styles.capItem}>
                  <div className={styles.capIcon}>{cap.icon}</div>
                  <div>
                    <h3 className={styles.capTitle}>{cap.title}</h3>
                    <p className={styles.capDesc}>{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className={styles.faqBand}>
        <div className={styles.faqContainer}>
          <h2 className={styles.sectionTitle}>
            {tr('Pertanyaan yang sering diajukan', 'Frequently asked questions')}
          </h2>

          <div className={styles.faqList}>
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className={styles.faqRow}>
                  <button
                    type="button"
                    className={styles.faqTrigger}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.75}
                      className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`}
                    />
                  </button>
                  {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {quickPreview && (
        <div className={styles.modalOverlay} onClick={() => setQuickPreview(null)}>
          <div className={styles.modalDialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h3 className={styles.modalTitle}>{quickPreview.template.name[language]}</h3>
                <p className={styles.modalPrice}>
                  {tr('Pratinjau animasi halaman pembuka', 'Live opening screen preview')}
                </p>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setQuickPreview(null)}
                aria-label="Close preview"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.modalStage}>
                <TemplateQuickPreview
                  template={quickPreview.template}
                  language={language}
                  schemeIndex={quickPreview.schemeIndex}
                />
              </div>
              <div className={styles.modalSidebar}>
                <div>
                  <p className={styles.modalSidebarHeading}>
                    {tr('Coba skema warna', 'Switch color palette')}
                  </p>
                  <div className={styles.modalSwatches}>
                    {quickPreview.template.colorSchemes.map((scheme, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`${styles.swatchBtn} ${
                          quickPreview.schemeIndex === idx ? styles.swatchBtnActive : ''
                        }`}
                        style={{ background: scheme.primary, borderColor: scheme.background }}
                        onClick={() =>
                          setQuickPreview({
                            template: quickPreview.template,
                            schemeIndex: idx,
                          })
                        }
                        aria-label={`Palette ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <p className={styles.modalSidebarHeading}>
                  {tr('Fitur dalam template ini', 'Included in this template')}
                </p>
                <ul className={styles.modalSpecList}>
                  {quickPreview.template.features.map((f, i) => (
                    <li key={i}>
                      <span aria-hidden="true">—</span> {f[language]}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={styles.btnPrimaryFull}
                  onClick={() => handleUseTemplate(quickPreview.template.id)}
                >
                  {tr('Kustomisasi Template Ini', 'Customize This Template')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
