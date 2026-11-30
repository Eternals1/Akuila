'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef, Suspense } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import {
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Circle,
  Diamond,
  Eye,
  Heart,
  Image as ImageIcon,
  Link2,
  Monitor,
  Music,
  Palette,
  PenLine,
  QrCode,
  Save,
  Smartphone,
  Square,
  X,
} from 'lucide-react';
import styles from './customize.module.css';
import { useAuth } from '@/contexts/AuthContext';
import { getTemplateById } from '@/data/templates';
import type { TemplateField } from '@/data/templates';
import SakuraGift from '@/app/s/[slug]/templates/SakuraGift';
import StarlightCelebration from '@/app/s/[slug]/templates/StarlightCelebration';
import * as storage from '@/lib/storage';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { compressImageFile } from '@/lib/imageCompression';
import { getDisplayHost } from '@/lib/siteUrl';
import type { Site } from '@/types';

const QR_SHAPES = [
  { id: 'square', label: 'Kotak' },
  { id: 'rounded', label: 'Bulat' },
  { id: 'heart', label: 'Hati' },
  { id: 'star', label: 'Bintang' },
  { id: 'diamond', label: 'Berlian' },
  { id: 'circle', label: 'Lingkaran' },
] as const;

type QrShapeId = (typeof QR_SHAPES)[number]['id'];

const SHAPE_CLIP_PATHS: Record<QrShapeId, string> = {
  square: 'M0,0 H200 V200 H0 Z',
  rounded: 'M20,0 H180 Q200,0 200,20 V180 Q200,200 180,200 H20 Q0,200 0,180 V20 Q0,0 20,0 Z',
  heart: 'M100,180 C60,160 0,130 0,80 C0,50 20,30 50,30 C65,30 80,38 100,55 C120,38 135,30 150,30 C180,30 200,50 200,80 C200,130 140,160 100,180 Z',
  star: 'M100,10 L122,72 L190,72 L133,110 L155,172 L100,135 L45,172 L67,110 L10,72 L78,72 Z',
  diamond: 'M100,5 L195,100 L100,195 L5,100 Z',
  circle: 'M100,0 A100,100 0 1,1 100,200 A100,100 0 1,1 100,0 Z',
};

function ShapeIcon({ id }: { id: QrShapeId }) {
  if (id === 'heart') return <Heart size={16} strokeWidth={1.75} />;
  if (id === 'diamond') return <Diamond size={16} strokeWidth={1.75} />;
  if (id === 'circle') return <Circle size={16} strokeWidth={1.75} />;
  if (id === 'star') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }
  return <Square size={16} strokeWidth={1.75} rx={id === 'rounded' ? 4 : 0} />;
}

function QrPreview({ text, shape, fg, bg }: { text: string; shape: QrShapeId; fg: string; bg: string }) {
  const [svgDataUrl, setSvgDataUrl] = useState<string>('');

  useEffect(() => {
    const size = 200;
    const modules = 21;
    const cell = size / modules;
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;

    let rects = '';
    for (let r = 0; r < modules; r++) {
      for (let c = 0; c < modules; c++) {
        const isFinderTL = r < 7 && c < 7;
        const isFinderTR = r < 7 && c >= modules - 7;
        const isFinderBL = r >= modules - 7 && c < 7;
        const isFinderInner =
          (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
          (r >= 2 && r <= 4 && c >= modules - 5 && c <= modules - 3) ||
          (r >= modules - 5 && r <= modules - 3 && c >= 2 && c <= 4);
        const isBorderOuter = isFinderTL || isFinderTR || isFinderBL;
        const filled =
          isFinderInner || isBorderOuter
            ? !(r >= 1 && r <= 5 && c >= 1 && c <= 5 && !isFinderInner && !(r === 0 || r === 6 || c === 0 || c === 6))
            : Math.abs(hash + r * 31 + c * 17) % 3 !== 0;

        if (filled) {
          const x = c * cell;
          const y = r * cell;
          const rx = shape === 'square' ? 0 : cell * 0.25;
          rects += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="${rx.toFixed(1)}" fill="${fg}"/>`;
        }
      }
    }

    const clipId = `qr-clip-${shape}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
      <defs><clipPath id="${clipId}"><path d="${SHAPE_CLIP_PATHS[shape]}"/></clipPath></defs>
      <rect width="200" height="200" fill="${bg}" rx="4"/>
      <g clip-path="url(#${clipId})">${rects}</g>
    </svg>`;

    setSvgDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  }, [text, shape, fg, bg]);

  if (!svgDataUrl) {
    return <div style={{ width: 190, height: 190, background: 'var(--bg-section-alt)', borderRadius: 8 }} />;
  }
  return <img src={svgDataUrl} alt="QR Preview" style={{ width: 190, height: 190, borderRadius: 8 }} />;
}

function buildMockSite(templateId: string, formData: Record<string, any>, fieldFonts: Record<string, string>): Site {
  const template = getTemplateById(templateId);
  const schemeIdx = typeof formData.colorScheme === 'number' ? formData.colorScheme : 0;
  const scheme = template?.colorSchemes[schemeIdx] ?? {
    primary: '#E8547A',
    secondary: '#F4A0B5',
    accent: '#FFD6E7',
    background: '#1A0A0F',
    text: '#FFE8F0',
  };
  return {
    id: 'preview-mock',
    userId: 'preview',
    templateId,
    slug: 'preview',
    customization: { ...formData, fieldFonts },
    colorScheme: scheme,
    font: formData.fontFamily ?? 'Gilroy',
    qrConfig: {
      shape: formData.qrShape ?? 'rounded',
      foreground: formData.qrFg ?? '#141416',
      background: formData.qrBg ?? '#FFFFFF',
      cornerColor: formData.qrFg ?? '#141416',
    },
    status: 'published',
    views: 0,
    createdAt: new Date().toISOString(),
  };
}

function LiveTemplatePreview({ templateId, site }: { templateId: string; site: Site }) {
  if (templateId === 'sakura-gift') return <SakuraGift site={site} />;
  if (templateId === 'starlight-celebration') return <StarlightCelebration site={site} />;
  const col = site.colorScheme;
  const c = site.customization;
  return (
    <div
      style={{
        minHeight: '100vh',
        background: col.background,
        color: col.text,
        fontFamily: `'${site.font}', sans-serif`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: '2.25rem', fontWeight: 700, color: col.primary }}>
        {String(c.recipient_name || c.title || 'Akuila Preview')}
      </p>
    </div>
  );
}

const isUploadedMedia = (val: any): boolean =>
  typeof val === 'string' &&
  val.length > 0 &&
  (val.startsWith('data:') || val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/'));

const FONT_OPTIONS = [
  { label: 'Gilroy (Default)', value: 'Gilroy' },
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { label: 'DM Sans', value: 'DM Sans' },
  { label: 'Poppins', value: 'Poppins' },
  { label: 'Montserrat', value: 'Montserrat' },
  { label: 'Playfair Display', value: 'Playfair Display' },
  { label: 'Cormorant Garamond', value: 'Cormorant Garamond' },
  { label: 'Lora', value: 'Lora' },
  { label: 'Cinzel', value: 'Cinzel' },
  { label: 'Great Vibes', value: 'Great Vibes' },
  { label: 'Dancing Script', value: 'Dancing Script' },
  { label: 'Pacifico', value: 'Pacifico' },
  { label: 'Sacramento', value: 'Sacramento' },
  { label: 'Caveat', value: 'Caveat' },
  { label: 'Allura', value: 'Allura' },
  { label: 'Bebas Neue', value: 'Bebas Neue' },
  { label: 'Comfortaa', value: 'Comfortaa' },
];

function FontDropdown({ value, onChange, label }: { value: string; onChange: (v: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  useEffect(() => {
    const toLoad = FONT_OPTIONS.map((f) => f.value).filter((f) => f !== 'Gilroy');
    const params = toLoad.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@400`).join('&');
    const id = 'akuila-fontdropdown-preview';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = `https://fonts.googleapis.com/css2?${params}&display=swap`;
      document.head.appendChild(link);
    }
  }, []);

  const current = FONT_OPTIONS.find((f) => f.value === value) ?? FONT_OPTIONS[0];

  return (
    <div style={{ marginBottom: label ? '1.25rem' : '0', position: 'relative' }} ref={ref}>
      {label && <label className={styles.label}>{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-input)',
          border: '1px solid var(--border-strong)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.55rem 0.85rem',
          color: 'var(--text-primary)',
          fontFamily: `'${current.value}', var(--font-primary)`,
          fontSize: '0.9rem',
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{current.label}</span>
        {open ? <ChevronUp size={15} strokeWidth={1.75} /> : <ChevronDown size={15} strokeWidth={1.75} />}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 999,
            background: 'var(--bg-card)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-sm)',
            overflowY: 'auto',
            maxHeight: 260,
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {FONT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
              style={{
                width: '100%',
                display: 'block',
                padding: '0.55rem 0.85rem',
                background: opt.value === value ? 'var(--primary-soft)' : 'transparent',
                border: 'none',
                borderBottom: '1px solid var(--divider)',
                color: opt.value === value ? 'var(--primary)' : 'var(--text-primary)',
                textAlign: 'left',
                fontFamily: `'${opt.value}', var(--font-primary)`,
                fontSize: '0.9rem',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SlugInput({
  value,
  onChange,
  userId,
  editingSiteId,
}: {
  value: string;
  onChange: (v: string) => void;
  userId: string;
  editingSiteId: string | null;
}) {
  const [status, setStatus] = useState<'idle' | 'ok' | 'taken' | 'invalid'>('idle');
  const displayHost = getDisplayHost();

  useEffect(() => {
    let mounted = true;
    const v = value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (v !== value) {
      onChange(v);
      return;
    }
    if (!v) {
      setStatus('idle');
      return;
    }
    if (v.length < 3) {
      setStatus('invalid');
      return;
    }

    const timer = setTimeout(async () => {
      let existing = storage.getSiteBySlug(v);
      if (!existing && storage.isCloud()) {
        existing = await storage.syncSiteBySlugFromCloud(v);
      }
      if (!mounted) return;
      if (existing && existing.userId !== userId && existing.id !== editingSiteId) {
        setStatus('taken');
      } else {
        setStatus('ok');
      }
    }, 350);

    return () => {
      mounted = false;
      clearTimeout(timer);
    };
  }, [value, userId, editingSiteId, onChange]);

  const statusText: Record<string, { text: string; color: string }> = {
    idle: { text: '', color: 'var(--text-muted)' },
    ok: { text: 'Tautan tersedia', color: 'var(--success)' },
    taken: { text: 'Tautan sudah dipakai pengguna lain', color: 'var(--error)' },
    invalid: { text: 'Minimal 3 karakter (huruf kecil, angka, atau strip)', color: 'var(--warning)' },
  };

  return (
    <div className={styles.fieldBlock}>
      <label className={styles.label} htmlFor="custom-slug-input">
        URL Hadiah Anda <span className={styles.requiredMark}>*</span>
      </label>
      <div
        className={`${styles.slugBox} ${
          status === 'ok' ? styles.slugBoxOk : status === 'taken' ? styles.slugBoxTaken : ''
        }`}
      >
        <span className={styles.slugPrefix}>{displayHost}/s/</span>
        <input
          id="custom-slug-input"
          type="text"
          className={styles.slugInput}
          value={value}
          onChange={(e) => onChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          placeholder="nama-tautan-anda"
          maxLength={40}
        />
      </div>
      {statusText[status].text && (
        <p style={{ margin: '0.35rem 0 0', fontSize: 'var(--text-tag)', color: statusText[status].color, fontWeight: 600 }}>
          {statusText[status].text}
        </p>
      )}
    </div>
  );
}

function CustomizeInner() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const templateId = params.templateId as string;
  const editSiteId = searchParams.get('siteId');
  const { user, loading, language } = useAuth();

  const template = getTemplateById(templateId);
  const fields: TemplateField[] = template?.fields ?? [];

  const [existingSiteRecord, setExistingSiteRecord] = useState<Site | null>(null);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [fieldFonts, setFieldFonts] = useState<Record<string, string>>({});
  const [slug, setSlug] = useState('');
  const [qrShape, setQrShape] = useState<QrShapeId>('rounded');
  const [qrFg, setQrFg] = useState('#141416');
  const [qrBg, setQrBg] = useState('#FFFFFF');
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'desktop'>('mobile');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'content' | 'design' | 'link'>('content');

  // Dynamic Google Fonts loader for user-selected typography
  useEffect(() => {
    const fontsInUse = new Set<string>();
    const globalFont = formData.fontFamily ?? 'Gilroy';
    fontsInUse.add(globalFont);
    Object.values(fieldFonts).forEach((f) => fontsInUse.add(f));

    const familyParams = Array.from(fontsInUse)
      .filter((f) => !['serif', 'sans-serif', 'monospace', 'Gilroy', 'Outfit'].includes(f))
      .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, '+')}:ital,wght@0,300;0,400;0,600;0,700;1,400`)
      .join('&');

    if (!familyParams) return;

    const linkId = 'akuila-dynamic-fonts';
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    link.href = `https://fonts.googleapis.com/css2?${familyParams}&display=swap`;
  }, [formData.fontFamily, fieldFonts]);

  // Auth guard
  useEffect(() => {
    if (!loading && !user) {
      const target = editSiteId ? `/customize/${templateId}?siteId=${editSiteId}` : `/customize/${templateId}`;
      router.push(`/auth/login?next=${encodeURIComponent(target)}`);
    }
  }, [user, loading, router, templateId, editSiteId]);

  // Initialize form from existing site (edit mode) or localStorage draft
  useEffect(() => {
    if (!user) return;
    let active = true;

    const initForm = async () => {
      const initial: Record<string, any> = { colorScheme: 0, fontFamily: 'Gilroy' };
      fields.forEach((f) => {
        initial[f.id] = '';
      });

      if (editSiteId) {
        let found = storage.getSiteById(editSiteId);
        if (!found && storage.isCloud()) {
          found = await storage.syncSiteByIdFromCloud(editSiteId);
        }
        if (active && found && found.userId === user.id) {
          setExistingSiteRecord(found);
          const custom = (found.customization || {}) as Record<string, any>;
          const matchedSchemeIdx = template?.colorSchemes.findIndex(
            (s) => s.primary.toLowerCase() === found!.colorScheme?.primary?.toLowerCase()
          );
          Object.assign(initial, custom, {
            colorScheme: matchedSchemeIdx !== undefined && matchedSchemeIdx >= 0 ? matchedSchemeIdx : 0,
            fontFamily: found.font || 'Gilroy',
          });
          setFormData(initial);
          setSlug(found.slug);
          setFieldFonts((custom.fieldFonts as Record<string, string>) || {});
          if (found.qrConfig?.shape && QR_SHAPES.some((s) => s.id === found!.qrConfig.shape)) {
            setQrShape(found.qrConfig.shape as QrShapeId);
          }
          if (found.qrConfig?.foreground) setQrFg(found.qrConfig.foreground);
          if (found.qrConfig?.background) setQrBg(found.qrConfig.background);
          return;
        }
      }

      try {
        const raw = localStorage.getItem(`draft_${templateId}`);
        if (raw) {
          const saved = JSON.parse(raw);
          if (saved.userId && saved.userId !== user.id) {
            localStorage.removeItem(`draft_${templateId}`);
            sessionStorage.removeItem(`media_${templateId}`);
          } else {
            Object.keys(saved).forEach((k) => {
              if (saved[k] === '__base64_photo__' || saved[k] === '__base64_audio__') delete saved[k];
            });
            Object.assign(initial, saved);
            if (saved.slug) setSlug(saved.slug);
            if (saved.qrShape) setQrShape(saved.qrShape as QrShapeId);
            if (saved.qrFg) setQrFg(saved.qrFg);
            if (saved.qrBg) setQrBg(saved.qrBg);
            if (saved.fieldFonts) setFieldFonts(saved.fieldFonts);
          }
        }
      } catch {}

      if (active) setFormData(initial);
    };

    initForm();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templateId, editSiteId, user?.id]);

  // Auto-save local draft (only for new drafts, never overwrites draft when editing existing site)
  useEffect(() => {
    if (editSiteId || Object.keys(formData).length === 0) return;
    const timer = setTimeout(() => {
      const toSave: Record<string, any> = { ...formData, slug, qrShape, qrFg, qrBg, fieldFonts, userId: user?.id };
      for (const f of storage.MEDIA_FIELDS) {
        if (String(toSave[f] ?? '').startsWith('data:')) {
          toSave[f] = f === 'song' || f === 'audio' ? '__base64_audio__' : '__base64_photo__';
        }
      }
      try {
        localStorage.setItem(`draft_${templateId}`, JSON.stringify(toSave));
      } catch {}
    }, 800);
    return () => clearTimeout(timer);
  }, [formData, slug, qrShape, qrFg, qrBg, fieldFonts, templateId, editSiteId, user?.id]);

  const mockSite = useMemo(
    () => buildMockSite(templateId, formData, fieldFonts),
    [templateId, formData, fieldFonts]
  );

  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  const handleChange = (fieldId: string, value: any) =>
    setFormData((prev) => ({ ...prev, [fieldId]: value }));

  const handleFile = useCallback(
    async (fieldId: string, rawFile: File | null) => {
      if (!rawFile) return;
      if (rawFile.size > 10 * 1024 * 1024) {
        alert(tr('Ukuran file maksimal 10MB.', 'Maximum file size is 10MB.'));
        return;
      }

      setUploadingField(fieldId);
      const file = rawFile.type.startsWith('image/')
        ? await compressImageFile(rawFile, 1400, 0.82)
        : rawFile;

      if (isSupabaseConfigured && user) {
        try {
          const fileExt = file.name.split('.').pop() || 'jpg';
          const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
          const filePath = `${user.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('site-media')
            .upload(filePath, file, { cacheControl: '3600', upsert: false });

          if (!uploadError) {
            const { data } = supabase.storage.from('site-media').getPublicUrl(filePath);
            handleChange(fieldId, data.publicUrl);
            setUploadingField(null);
            return;
          }
          console.warn('[Storage] Supabase upload fallback to local base64:', uploadError.message);
        } catch (err) {
          console.warn('[Storage] Supabase upload error:', err);
        }
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        handleChange(fieldId, e.target?.result);
        setUploadingField(null);
      };
      reader.onerror = () => setUploadingField(null);
      reader.readAsDataURL(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, user]
  );

  const setFieldFont = (fieldId: string, font: string) =>
    setFieldFonts((prev) => ({ ...prev, [fieldId]: font }));

  if (loading || !user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-dark)' }}>
        <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  if (!template) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '2rem', background: 'var(--bg-dark)', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
          {tr('Template tidak ditemukan', 'Template not found')}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-body-sm)', maxWidth: 420 }}>
          {tr('Template yang Anda cari tidak tersedia. Pilih template aktif dari katalog kami.', 'The requested template is unavailable. Choose an active template from our catalog.')}
        </p>
        <button
          type="button"
          onClick={() => router.push('/catalog')}
          className="btn btn-primary"
        >
          {tr('Kembali ke Katalog', 'Back to Catalog')}
        </button>
      </div>
    );
  }

  const handleSave = async () => {
    if (!slug || slug.length < 3) {
      alert(tr('Isi nama tautan terlebih dahulu (minimal 3 karakter).', 'Please enter a URL slug first (minimum 3 characters).'));
      setActiveSection('link');
      return;
    }

    let existingBySlug = storage.getSiteBySlug(slug);
    if (!existingBySlug && storage.isCloud()) {
      existingBySlug = await storage.syncSiteBySlugFromCloud(slug);
    }

    if (
      existingBySlug &&
      existingBySlug.userId !== user.id &&
      existingBySlug.id !== existingSiteRecord?.id
    ) {
      alert(tr('Nama tautan sudah digunakan orang lain.', 'This URL slug is already taken.'));
      setActiveSection('link');
      return;
    }

    setSaving(true);

    const customizationPayload: Record<string, any> = { ...formData, fieldFonts };
    const schemeIdx = typeof formData.colorScheme === 'number' ? formData.colorScheme : 0;
    const scheme = template?.colorSchemes[schemeIdx] ?? {
      primary: '#E8547A',
      secondary: '#F4A0B5',
      accent: '#FFD6E7',
      background: '#1A0A0F',
      text: '#FFE8F0',
    };

    const ownedTarget =
      existingSiteRecord ?? (existingBySlug?.userId === user.id ? existingBySlug : null);
    const siteId = ownedTarget?.id ?? storage.generateId();
    const isAlreadyPublished = ownedTarget?.status === 'published';

    const nextSite: Site = {
      id: siteId,
      userId: user.id,
      templateId,
      slug,
      customization: customizationPayload,
      colorScheme: scheme,
      font: formData.fontFamily ?? 'Gilroy',
      qrConfig: { shape: qrShape, foreground: qrFg, background: qrBg, cornerColor: qrFg },
      status: isAlreadyPublished ? 'published' : ownedTarget?.status ?? 'draft',
      views: ownedTarget?.views ?? 0,
      createdAt: ownedTarget?.createdAt ?? new Date().toISOString(),
      publishedAt: ownedTarget?.publishedAt,
    };

    try {
      if (ownedTarget) storage.updateSite(nextSite);
      else storage.saveSite(nextSite);

      if (!editSiteId) {
        localStorage.removeItem(`draft_${templateId}`);
        sessionStorage.removeItem(`media_${templateId}`);
      }

      if (isAlreadyPublished) {
        router.push('/dashboard');
      } else {
        router.push(`/preview/${siteId}`);
      }
    } catch {
      alert(tr('Gagal menyimpan perubahan. Silakan coba lagi.', 'Failed to save changes. Please try again.'));
      setSaving(false);
    }
  };

  const colorSchemes = template?.colorSchemes ?? [];
  const isMobile = previewDevice === 'mobile';
  const displayHost = getDisplayHost();

  const renderField = (field: TemplateField) => {
    const val = formData[field.id] ?? '';
    const label = language === 'id' ? field.label.id : field.label.en;
    const ph = field.placeholder ? (language === 'id' ? field.placeholder.id : field.placeholder.en) : '';
    const font = fieldFonts[field.id] ?? (formData.fontFamily ?? 'Gilroy');
    const isUploading = uploadingField === field.id;

    if (field.type === 'photo') {
      return (
        <div key={field.id} className={styles.fieldBlock}>
          <label className={styles.label}>{label}</label>
          <label className={styles.uploadDrop}>
            <input type="file" accept="image/*" hidden onChange={(e) => handleFile(field.id, e.target.files?.[0] ?? null)} />
            {val && isUploadedMedia(val) ? (
              <>
                <img src={val} alt={label} className={styles.uploadThumb} />
                <div>
                  <p className={styles.uploadSuccess}>
                    {isUploading ? tr('Mengompresi & mengunggah...', 'Compressing & uploading...') : tr('Foto siap digunakan', 'Photo ready')}
                  </p>
                  <p className={styles.uploadMeta}>{tr('Klik untuk mengganti foto', 'Click to replace photo')}</p>
                </div>
              </>
            ) : (
              <>
                <div className={styles.uploadPlaceholder}>
                  <ImageIcon size={22} strokeWidth={1.75} />
                </div>
                <div>
                  <p className={styles.uploadTitle}>
                    {isUploading ? tr('Mengompresi & mengunggah...', 'Compressing & uploading...') : tr('Unggah Foto', 'Upload Photo')}
                  </p>
                  <p className={styles.uploadMeta}>JPG, PNG, WebP (kompresi otomatis)</p>
                </div>
              </>
            )}
          </label>
        </div>
      );
    }

    if (field.type === 'audio') {
      return (
        <div key={field.id} className={styles.fieldBlock}>
          <label className={styles.label}>{label}</label>
          <label className={styles.uploadDrop}>
            <input type="file" accept="audio/*" hidden onChange={(e) => handleFile(field.id, e.target.files?.[0] ?? null)} />
            <div className={styles.uploadPlaceholder}>
              <Music size={22} strokeWidth={1.75} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              {val && isUploadedMedia(val) ? (
                <>
                  <p className={styles.uploadSuccess}>
                    {isUploading ? tr('Mengunggah lagu...', 'Uploading audio...') : tr('Lagu terunggah', 'Audio uploaded')}
                  </p>
                  <audio controls src={val} style={{ width: '100%', height: 30, marginTop: '0.35rem' }} />
                </>
              ) : (
                <>
                  <p className={styles.uploadTitle}>
                    {isUploading ? tr('Mengunggah lagu...', 'Uploading audio...') : tr('Unggah Lagu Latar', 'Upload Background Song')}
                  </p>
                  <p className={styles.uploadMeta}>MP3, M4A, WAV (maks. 10MB)</p>
                </>
              )}
            </div>
          </label>
        </div>
      );
    }

    if (field.type === 'textarea') {
      return (
        <div key={field.id} className={styles.fieldBlock}>
          <div className={styles.fieldHeader}>
            <label className={styles.label} style={{ margin: 0 }}>{label}</label>
            <div style={{ width: 155 }}>
              <FontDropdown
                value={fieldFonts[field.id] ?? String(formData.fontFamily ?? 'Gilroy')}
                onChange={(v) => setFieldFont(field.id, v)}
              />
            </div>
          </div>
          <textarea
            className={styles.textarea}
            value={val}
            placeholder={ph}
            onChange={(e) => handleChange(field.id, e.target.value)}
            maxLength={field.maxLength ?? 500}
            rows={3}
            style={{ fontFamily: `'${font}', var(--font-primary)` }}
          />
          <span className={styles.charCount}>
            {String(val).length}/{field.maxLength ?? 500}
          </span>
        </div>
      );
    }

    return (
      <div key={field.id} className={styles.fieldBlock}>
        <div className={styles.fieldHeader}>
          <label className={styles.label} style={{ margin: 0 }}>
            {label}
            {field.required && <span className={styles.requiredMark}>*</span>}
          </label>
          {field.type === 'text' && (
            <div style={{ width: 155 }}>
              <FontDropdown
                value={fieldFonts[field.id] ?? String(formData.fontFamily ?? 'Gilroy')}
                onChange={(v) => setFieldFont(field.id, v)}
              />
            </div>
          )}
        </div>
        {field.type === 'color' ? (
          <input
            type="color"
            value={val || '#B91C47'}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={styles.colorInput}
          />
        ) : (
          <input
            type={field.type === 'date' ? 'date' : 'text'}
            className={styles.input}
            value={val}
            placeholder={ph}
            onChange={(e) => handleChange(field.id, e.target.value)}
            maxLength={field.maxLength ?? 100}
            style={{ fontFamily: field.type === 'text' ? `'${font}', var(--font-primary)` : undefined }}
          />
        )}
      </div>
    );
  };

  const SECTIONS = [
    { id: 'content', label: tr('Konten', 'Content'), icon: <PenLine size={15} strokeWidth={1.75} /> },
    { id: 'design', label: tr('Desain & QR', 'Design & QR'), icon: <Palette size={15} strokeWidth={1.75} /> },
    { id: 'link', label: tr('Tautan & Simpan', 'Link & Save'), icon: <Link2 size={15} strokeWidth={1.75} /> },
  ] as const;

  return (
    <div className={styles.workspace}>
      <div className={styles.formColumn}>
        <div className={styles.panelHeader}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={() => router.push(editSiteId ? '/dashboard' : '/catalog')}
          >
            <ChevronLeft size={15} strokeWidth={1.75} />
            <span>{editSiteId ? tr('Kembali ke Dasbor', 'Back to Dashboard') : tr('Kembali ke Katalog', 'Back to Catalog')}</span>
          </button>
          <h1 className={styles.panelTitle}>{template?.name[language] ?? templateId}</h1>
          {existingSiteRecord?.status === 'published' && (
            <span className={styles.editModeTag}>
              {tr('Mode Revisi Situs Aktif (Gratis)', 'Editing Live Published Site (Free)')}
            </span>
          )}
        </div>

        <div className={styles.tabsBar}>
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSection(s.id)}
              className={`${styles.tabBtn} ${activeSection === s.id ? styles.tabBtnActive : ''}`}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>

        <div className={styles.scrollBody}>
          {activeSection === 'content' && (
            <div>
              {colorSchemes.length > 0 && (
                <div className={styles.fieldBlock}>
                  <label className={styles.label}>{tr('Skema Warna Template', 'Template Color Scheme')}</label>
                  <div className={styles.schemeGrid}>
                    {colorSchemes.map((s, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleChange('colorScheme', i)}
                        aria-label={`Color scheme ${i + 1}`}
                        className={`${styles.schemeBtn} ${formData.colorScheme === i ? styles.schemeBtnActive : ''}`}
                        style={{ background: `linear-gradient(135deg, ${s.primary}, ${s.secondary}, ${s.background})` }}
                      >
                        {formData.colorScheme === i && (
                          <span style={{ color: '#FFFFFF', fontSize: '0.8rem', fontWeight: 700, textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}>
                            Aktif
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className={styles.fieldBlock}>
                <FontDropdown
                  value={String(formData.fontFamily ?? 'Gilroy')}
                  onChange={(v) => handleChange('fontFamily', v)}
                  label={tr('Font Global (default semua teks)', 'Global Font (default for all fields)')}
                />
                <p className={styles.helperText}>
                  {tr(
                    'Setiap kolom teks juga bisa diberi gaya huruf tersendiri melalui pilihan di sebelah kanan label.',
                    'Each individual text field can also override the font using the selector next to its label.'
                  )}
                </p>
              </div>

              {fields.map(renderField)}
            </div>
          )}

          {activeSection === 'design' && (
            <div>
              <label className={styles.label}>{tr('Bentuk Siluet QR Code', 'QR Code Silhouette Shape')}</label>
              <div className={styles.qrShapeGrid}>
                {QR_SHAPES.map((shape) => (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => setQrShape(shape.id)}
                    className={`${styles.qrShapeBtn} ${qrShape === shape.id ? styles.qrShapeBtnActive : ''}`}
                  >
                    <ShapeIcon id={shape.id} />
                    <span>{shape.label}</span>
                  </button>
                ))}
              </div>

              <div className={styles.qrColorRow}>
                <div>
                  <label className={styles.label} htmlFor="qr-fg">{tr('Warna Pola QR', 'QR Foreground')}</label>
                  <input id="qr-fg" type="color" value={qrFg} onChange={(e) => setQrFg(e.target.value)} className={styles.colorInput} />
                </div>
                <div>
                  <label className={styles.label} htmlFor="qr-bg">{tr('Latar Belakang QR', 'QR Background')}</label>
                  <input id="qr-bg" type="color" value={qrBg} onChange={(e) => setQrBg(e.target.value)} className={styles.colorInput} />
                </div>
              </div>

              <div className={styles.qrPreviewCard}>
                <QrPreview text={`${displayHost}/s/${slug || 'preview'}`} shape={qrShape} fg={qrFg} bg={qrBg} />
                <p className={styles.helperText} style={{ margin: 0 }}>
                  {tr('Pratinjau bentuk QR Code siap cetak (PNG 600px)', 'Printable QR code preview (600px PNG)')}
                </p>
              </div>
            </div>
          )}

          {activeSection === 'link' && (
            <div>
              <p className={styles.helperText} style={{ marginTop: 0, marginBottom: '1.25rem', fontSize: 'var(--text-body-sm)' }}>
                {existingSiteRecord?.status === 'published'
                  ? tr(
                      'Situs ini sudah aktif. Menyimpan perubahan akan langsung memperbarui tautan publik tanpa perlu membayar ulang.',
                      'This site is already live. Saving updates your public page immediately at no extra cost.'
                    )
                  : tr(
                      'Tentukan alamat tautan unik Anda. Anda dapat meninjau hasilnya terlebih dahulu sebelum membayar.',
                      'Choose a unique URL slug. You can review the full preview before completing checkout.'
                    )}
              </p>

              <SlugInput
                value={slug}
                onChange={setSlug}
                userId={user.id}
                editingSiteId={existingSiteRecord?.id ?? null}
              />

              <div className={styles.summaryCard}>
                <p className={styles.summaryHeading}>{tr('Ringkasan Konfigurasi', 'Configuration Summary')}</p>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryKey}>{tr('Template', 'Template')}</span>
                  <span className={styles.summaryVal}>{template?.name[language] ?? templateId}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryKey}>{tr('Tautan', 'Link')}</span>
                  <span className={styles.summaryVal}>{slug ? `${displayHost}/s/${slug}` : '—'}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryKey}>{tr('Bentuk QR', 'QR Shape')}</span>
                  <span className={styles.summaryVal}>{QR_SHAPES.find((s) => s.id === qrShape)?.label ?? qrShape}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.summaryKey}>{tr('Biaya', 'Price')}</span>
                  <span className={styles.summaryVal}>
                    {existingSiteRecord?.status === 'published'
                      ? tr('Sudah Lunas (Rp 0)', 'Already Paid (Rp 0)')
                      : template
                      ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(template.price)
                      : '—'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !slug || slug.length < 3}
                className={styles.btnPrimaryFull}
              >
                {existingSiteRecord?.status === 'published' ? (
                  <>
                    <Save size={16} strokeWidth={1.75} />
                    <span>{saving ? tr('Menyimpan...', 'Saving...') : tr('Simpan Perubahan Situs', 'Save Site Updates')}</span>
                  </>
                ) : (
                  <>
                    <Eye size={16} strokeWidth={1.75} />
                    <span>{saving ? tr('Menyimpan...', 'Saving...') : tr('Simpan & Lihat Pratinjau', 'Save & Open Preview')}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={`${styles.previewColumn} ${mobilePreviewOpen ? styles.previewColumnOpen : ''}`}>
        <div className={styles.previewTopBar}>
          <p className={styles.previewHint}>
            {tr('Pratinjau langsung diperbarui otomatis saat Anda mengetik', 'Live preview updates as you type')}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div className={styles.deviceSwitch}>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`${styles.deviceBtn} ${isMobile ? styles.deviceBtnActive : ''}`}
              >
                <Smartphone size={14} strokeWidth={1.75} />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`${styles.deviceBtn} ${!isMobile ? styles.deviceBtnActive : ''}`}
              >
                <Monitor size={14} strokeWidth={1.75} />
                <span>Desktop</span>
              </button>
            </div>
            {mobilePreviewOpen && (
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                aria-label="Close mobile preview"
                style={{ padding: '0.35rem', color: 'var(--text-primary)' }}
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        <div className={`${styles.previewStage} ${!isMobile ? styles.previewStageDesktop : ''}`}>
          {isMobile ? (
            <div className={styles.mobileFrame}>
              <div className={styles.mobileNotch}>
                <div className={styles.mobileNotchBar} />
              </div>
              <div className={styles.frameScroll}>
                <LiveTemplatePreview templateId={templateId} site={mockSite} />
              </div>
            </div>
          ) : (
            <div className={styles.desktopFrame}>
              <div className={styles.frameScroll}>
                <LiveTemplatePreview templateId={templateId} site={mockSite} />
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        className={styles.mobilePreviewToggle}
        onClick={() => setMobilePreviewOpen((prev) => !prev)}
      >
        {mobilePreviewOpen ? <X size={16} strokeWidth={1.75} /> : <QrCode size={16} strokeWidth={1.75} />}
        <span>{mobilePreviewOpen ? tr('Tutup Pratinjau', 'Close Preview') : tr('Lihat Pratinjau', 'Live Preview')}</span>
      </button>
    </div>
  );
}

export default function CustomizePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg-dark)' }} />}>
      <CustomizeInner />
    </Suspense>
  );
}
