'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, Search, X } from 'lucide-react';
import styles from './catalog.module.css';
import { useAuth } from '@/contexts/AuthContext';
import { templates } from '@/data/templates';
import type { PriceTier, Template, TemplateCategory } from '@/data/templates';
import TemplateQuickPreview from '@/components/TemplateQuickPreview';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(price);

const TIER_LABELS: Record<PriceTier, { id: string; en: string }> = {
  basic: { id: 'Kelas Basic', en: 'Basic Class' },
  premium: { id: 'Kelas Premium', en: 'Premium Class' },
  exclusive: { id: 'Kelas Exclusive', en: 'Exclusive Class' },
};

const CATEGORY_LABELS: Record<TemplateCategory, { id: string; en: string }> = {
  gift: { id: 'Hadiah', en: 'Gift' },
  greeting: { id: 'Kartu Ucapan', en: 'Greeting Card' },
  wedding: { id: 'Pernikahan', en: 'Wedding' },
};

function getTemplateCapacitySummary(template: Template, language: string): string {
  const photoCount = template.fields.filter((f) => f.type === 'photo').length;
  const textCount = template.fields.filter((f) => f.type === 'text' || f.type === 'textarea').length;
  const photoFloor = Math.max(1, photoCount);
  const textFloor = Math.max(1, textCount);
  return language === 'id'
    ? `Lebih dari ${photoFloor} slot foto (${photoFloor}+), ${textFloor}+ konten teks editable`
    : `More than ${photoFloor} photo slots (${photoFloor}+), ${textFloor}+ editable text blocks`;
}

function CatalogInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, language } = useAuth();

  const initialTierParam = searchParams.get('tier');
  const validInitialTier: 'all' | PriceTier =
    initialTierParam === 'basic' ||
    initialTierParam === 'premium' ||
    initialTierParam === 'exclusive'
      ? initialTierParam
      : 'all';

  const [selectedTier, setSelectedTier] = useState<'all' | PriceTier>(validInitialTier);
  const [selectedCategory, setSelectedCategory] = useState<'all' | TemplateCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [cardSchemes, setCardSchemes] = useState<Record<string, number>>({});
  const [quickPreview, setQuickPreview] = useState<{
    template: Template;
    schemeIndex: number;
  } | null>(null);

  useEffect(() => {
    const param = searchParams.get('tier');
    if (param === 'basic' || param === 'premium' || param === 'exclusive') {
      setSelectedTier(param);
    } else if (!param) {
      setSelectedTier('all');
    }
  }, [searchParams]);

  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  const filteredTemplates = templates
    .filter((tmpl) => {
      if (selectedTier !== 'all' && tmpl.tier !== selectedTier) return false;
      if (selectedCategory !== 'all' && tmpl.category !== selectedCategory) return false;
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        tmpl.name.id.toLowerCase().includes(q) ||
        tmpl.name.en.toLowerCase().includes(q) ||
        tmpl.description.id.toLowerCase().includes(q) ||
        tmpl.description.en.toLowerCase().includes(q) ||
        tmpl.features.some(
          (f) => f.id.toLowerCase().includes(q) || f.en.toLowerCase().includes(q)
        )
      );
    })
    .sort((a, b) => {
      if (sortOrder === 'price_asc') return a.price - b.price;
      if (sortOrder === 'price_desc') return b.price - a.price;
      return 0;
    });

  const handleSelectTemplate = (templateId: string) => {
    if (!user) {
      router.push(`/auth/login?next=${encodeURIComponent(`/customize/${templateId}`)}`);
      return;
    }
    router.push(`/customize/${templateId}`);
  };

  const resetFilters = () => {
    setSelectedTier('all');
    setSelectedCategory('all');
    setSearchQuery('');
    setSortOrder('default');
    router.replace('/catalog');
  };

  const tierTabs: Array<{ value: 'all' | PriceTier; label: string }> = [
    { value: 'all', label: tr('Semua Kelas', 'All Classes') },
    { value: 'basic', label: 'Basic' },
    { value: 'premium', label: 'Premium' },
    { value: 'exclusive', label: 'Exclusive' },
  ];

  const categoryTabs: Array<{ value: 'all' | TemplateCategory; label: string }> = [
    { value: 'all', label: tr('Semua Kategori', 'All Categories') },
    { value: 'gift', label: CATEGORY_LABELS.gift[language] },
    { value: 'greeting', label: CATEGORY_LABELS.greeting[language] },
    { value: 'wedding', label: CATEGORY_LABELS.wedding[language] },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.kicker}>
              {tr('Pilih Template — Edit — Pratinjau — Bayar', 'Choose Template — Edit — Preview — Pay')}
            </p>
            <h1 className={styles.title}>{tr('Katalog Template', 'Template Catalog')}</h1>
            <p className={styles.subtitle}>
              {tr(
                'Saring template berdasarkan kelas harga dan kategori, lihat animasi halaman pembuka secara langsung, lalu kustomisasi konten Anda.',
                'Filter templates by price class and category, inspect live opening animations, and customize your gift in minutes.'
              )}
            </p>
          </div>

          <div className={styles.controls}>
            <div className={styles.searchBar}>
              <Search size={17} strokeWidth={1.75} className={styles.searchIcon} />
              <input
                type="text"
                className={styles.searchInput}
                placeholder={tr('Cari fitur atau nama template...', 'Search features or template name...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              aria-label={tr('Urutkan katalog', 'Sort catalog')}
              className={styles.sortSelect}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            >
              <option value="default">{tr('Urutan Bawaan', 'Default Order')}</option>
              <option value="price_asc">{tr('Harga: Rendah ke Tinggi', 'Price: Low to High')}</option>
              <option value="price_desc">{tr('Harga: Tinggi ke Rendah', 'Price: High to Low')}</option>
            </select>
          </div>
        </header>

        <div className={styles.filterBar}>
          <div className={styles.filterGroup} role="group" aria-label={tr('Filter kelas', 'Filter by class')}>
            <span className={styles.filterLabel}>{tr('Kelas:', 'Class:')}</span>
            <div className={styles.filterPills}>
              {tierTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedTier === tab.value ? styles.filterPillActive : ''
                  }`}
                  onClick={() => setSelectedTier(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterGroup} role="group" aria-label={tr('Filter kategori', 'Filter by category')}>
            <span className={styles.filterLabel}>{tr('Kategori:', 'Category:')}</span>
            <div className={styles.filterPills}>
              {categoryTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`${styles.filterPill} ${
                    selectedCategory === tab.value ? styles.filterPillActive : ''
                  }`}
                  onClick={() => setSelectedCategory(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={styles.grid}>
          {filteredTemplates.length > 0 ? (
            filteredTemplates.map((template) => {
              const activeScheme = cardSchemes[template.id] ?? 0;
              const discountPct =
                template.discount ??
                (template.originalPrice
                  ? Math.round((1 - template.price / template.originalPrice) * 100)
                  : 0);

              return (
                <article key={template.id} className={styles.card}>
                  <div className={styles.previewStage}>
                    <TemplateQuickPreview
                      template={template}
                      language={language}
                      schemeIndex={activeScheme}
                    />
                    <button
                      type="button"
                      className={styles.previewTrigger}
                      onClick={() =>
                        setQuickPreview({ template, schemeIndex: activeScheme })
                      }
                    >
                      <Eye size={15} strokeWidth={1.75} />
                      <span>{tr('Pratinjau Penuh', 'Full Preview')}</span>
                    </button>
                  </div>

                  <div className={styles.content}>
                    <div className={styles.cardTop}>
                      <h2 className={styles.cardTitle}>{template.name[language]}</h2>
                      <span className={styles.tierBadge}>
                        {TIER_LABELS[template.tier][language]}
                      </span>
                    </div>

                    <p className={styles.capacityNote}>
                      {getTemplateCapacitySummary(template, language)}
                    </p>

                    <p className={styles.description}>{template.description[language]}</p>

                    <div className={styles.paletteRow}>
                      <span className={styles.paletteLabel}>
                        {tr('Coba skema warna:', 'Try color palette:')}
                      </span>
                      <div className={styles.swatches}>
                        {template.colorSchemes.map((s, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`${styles.swatch} ${
                              activeScheme === idx ? styles.swatchActive : ''
                            }`}
                            style={{ background: s.primary, borderColor: s.background }}
                            onClick={() =>
                              setCardSchemes((prev) => ({ ...prev, [template.id]: idx }))
                            }
                            aria-label={`Palette ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>

                    <ul className={styles.featureList}>
                      {template.features.map((f, idx) => (
                        <li key={idx} className={styles.featureItem}>
                          <span className={styles.featureDash} aria-hidden="true">—</span>
                          <span>{f[language]}</span>
                        </li>
                      ))}
                    </ul>

                    <div className={styles.priceSection}>
                      <div>
                        <span className={styles.currentPrice}>{formatPrice(template.price)}</span>
                        {(template.originalPrice ?? 0) > template.price && (
                          <span className={styles.originalPrice}>
                            {formatPrice(template.originalPrice!)}
                          </span>
                        )}
                      </div>
                      {discountPct > 0 && (
                        <span className={styles.discount}>
                          {tr(`Hemat ${discountPct}%`, `Save ${discountPct}%`)}
                        </span>
                      )}
                    </div>

                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={styles.selectBtn}
                        onClick={() => handleSelectTemplate(template.id)}
                      >
                        {tr('Pilih & Edit Template', 'Select & Customize')}
                      </button>
                      <button
                        type="button"
                        className={styles.previewOutlineBtn}
                        onClick={() =>
                          setQuickPreview({ template, schemeIndex: activeScheme })
                        }
                      >
                        {tr('Pratinjau', 'Preview')}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>
                {tr('Belum ada template untuk filter ini', 'No templates match this filter yet')}
              </p>
              <p className={styles.emptyText}>
                {tr(
                  'Template tambahan untuk kelas dan kategori lain sedang dalam tahap kurasi. Saat ini template aktif tersedia pada kelas Premium kategori Hadiah.',
                  'Additional templates for other classes and categories are being prepared. Active templates are currently available under the Premium Gift class.'
                )}
              </p>
              <button type="button" className={styles.clearBtn} onClick={resetFilters}>
                {tr('Tampilkan Semua Template', 'Show All Templates')}
              </button>
            </div>
          )}
        </div>
      </div>

      {quickPreview && (
        <div className={styles.modalOverlay} onClick={() => setQuickPreview(null)}>
          <div className={styles.modalDialog} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>{quickPreview.template.name[language]}</h2>
                <p className={styles.modalMeta}>
                  {TIER_LABELS[quickPreview.template.tier][language]} —{' '}
                  {formatPrice(quickPreview.template.price)} (
                  {tr('bayar sekali, tanpa langganan', 'one-time payment')})
                </p>
              </div>
              <button
                type="button"
                className={styles.modalClose}
                onClick={() => setQuickPreview(null)}
                aria-label="Close modal"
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
                  <p className={styles.sidebarHeading}>
                    {tr('Pilih Skema Warna', 'Color Palette')}
                  </p>
                  <div className={styles.swatches} style={{ marginTop: '0.45rem' }}>
                    {quickPreview.template.colorSchemes.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`${styles.swatch} ${
                          quickPreview.schemeIndex === idx ? styles.swatchActive : ''
                        }`}
                        style={{ background: s.primary, borderColor: s.background }}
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

                <p className={styles.sidebarHeading}>
                  {tr('Fitur Termasuk', 'Included Features')}
                </p>
                <ul className={styles.sidebarFeatures}>
                  {quickPreview.template.features.map((f, i) => (
                    <li key={i}>
                      <span aria-hidden="true">—</span> {f[language]}
                    </li>
                  ))}
                </ul>

                <div className={styles.modalFooter}>
                  <div className={styles.modalPriceRow}>
                    <span className={styles.modalPrice}>
                      {formatPrice(quickPreview.template.price)}
                    </span>
                    {quickPreview.template.originalPrice && (
                      <span className={styles.originalPrice}>
                        {formatPrice(quickPreview.template.originalPrice)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className={styles.selectBtn}
                    onClick={() => handleSelectTemplate(quickPreview.template.id)}
                  >
                    {tr('Gunakan Template Ini', 'Use This Template')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: 'calc(100vh - 72px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-dark)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              border: '3px solid var(--border)',
              borderTopColor: 'var(--primary)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
        </div>
      }
    >
      <CatalogInner />
    </Suspense>
  );
}
