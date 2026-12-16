'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  attachSmoothSectionScroll,
  clamp01,
  computeSectionExit,
  speedRamp,
} from '@/lib/scrollMotion';
import styles from './WorkflowScrollDeck.module.css';

interface WorkflowScrollDeckProps {
  language: 'id' | 'en';
}

interface ActionCardItem {
  number: string;
  title: { id: string; en: string };
  summary: { id: string; en: string };
  mockupSrc: string;
  mockupAlt: { id: string; en: string };
  tone: 'white' | 'red';
  openRot: number;
  openY: number;
  stackRot: number;
  stackX: number;
  stackY: number;
  cursorX: number;
  cursorY: number;
}

const ACTION_CARDS: ActionCardItem[] = [
  {
    number: '01',
    title: { id: 'Pilih Template', en: 'Pick Template' },
    summary: {
      id: 'Pilih template yang Anda inginkan',
      en: 'Pick the template you love',
    },
    mockupSrc: '/images/workflow/select.png',
    mockupAlt: {
      id: 'Tombol pilih dan kustomisasi template seharga Rp 38.000',
      en: 'Select and customize template button priced at Rp 38,000',
    },
    tone: 'white',
    openRot: 5.5,
    openY: 16,
    stackRot: -2.2,
    stackX: 0,
    stackY: 0,
    cursorX: 13.5,
    cursorY: 58,
  },
  {
    number: '02',
    title: { id: 'Isi Foto & Lagu', en: 'Add Media & Song' },
    summary: {
      id: 'Unggah foto, pesan, dan musik favorit',
      en: 'Upload photos, notes, and music',
    },
    mockupSrc: '/images/workflow/edit.png',
    mockupAlt: {
      id: 'Tampilan editor kustomisasi nama, pesan, skema warna, dan lagu',
      en: 'Customization editor for names, messages, color scheme, and song',
    },
    tone: 'red',
    openRot: -0.5,
    openY: -18,
    stackRot: 1.6,
    stackX: 14,
    stackY: 6,
    cursorX: 38.5,
    cursorY: 48,
  },
  {
    number: '03',
    title: { id: 'Pratinjau & Bayar', en: 'Preview & Pay' },
    summary: {
      id: 'Cek tampilan live lalu bayar sekali',
      en: 'Check live preview and pay once',
    },
    mockupSrc: '/images/workflow/preview.png',
    mockupAlt: {
      id: 'Pratinjau langsung halaman hadiah digital interaktif',
      en: 'Live preview of the interactive digital gift page',
    },
    tone: 'white',
    openRot: -5.8,
    openY: 20,
    stackRot: 4.4,
    stackX: 28,
    stackY: 12,
    cursorX: 63.5,
    cursorY: 59,
  },
  {
    number: '04',
    title: { id: 'Kirim Link & QR', en: 'Share Link & QR' },
    summary: {
      id: 'Bagikan tautan atau cetak kartu QR',
      en: 'Send the link or print QR card',
    },
    mockupSrc: '/images/workflow/share.png',
    mockupAlt: {
      id: 'Kartu QR Code dan tombol bagikan ke WhatsApp',
      en: 'QR code card and Share to WhatsApp button',
    },
    tone: 'red',
    openRot: 5.2,
    openY: -10,
    stackRot: 7.2,
    stackX: 42,
    stackY: 18,
    cursorX: 87.5,
    cursorY: 50,
  },
];

export default function WorkflowScrollDeck({ language }: WorkflowScrollDeckProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const fadeWrapRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [scrollActiveIdx, setScrollActiveIdx] = useState<number>(-1);
  const [idleTourIdx, setIdleTourIdx] = useState<number | null>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isPointerInside, setIsPointerInside] = useState(false);

  const activeIdxRef = useRef<number>(-1);
  const inSweetSpotRef = useRef<boolean>(false);
  const idleTimerRef = useRef<number>(0);

  const tr = (id: string, en: string) => (language === 'id' ? id : en);
  const cards = useMemo(() => ACTION_CARDS, []);

  // Gentle auto-hover continuation if the visitor pauses scrolling while cards are fully open
  useEffect(() => {
    if (idleTourIdx === null || isPointerInside) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      if (!inSweetSpotRef.current) return;
      setIdleTourIdx((prev) => (prev === null ? 0 : (prev + 1) % cards.length));
    }, 1900);
    return () => window.clearInterval(interval);
  }, [idleTourIdx, isPointerInside, cards.length]);

  // Update cursor position when idle tour advances while scroll is stationary
  useEffect(() => {
    if (idleTourIdx === null || isPointerInside) return;
    const cursor = cursorRef.current;
    if (!cursor) return;
    const c = cards[idleTourIdx];
    cursor.style.transition =
      'left 760ms var(--ease-ramp), top 760ms var(--ease-ramp), opacity 220ms ease-out';
    cursor.style.left = `${c.cursorX}%`;
    cursor.style.top = `${c.cursorY}%`;
    cursor.style.opacity = '1';
  }, [idleTourIdx, isPointerInside, cards]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const desktopQuery = window.matchMedia('(min-width: 960px)');

    const onScrollResetIdle = () => {
      setIdleTourIdx(null);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (inSweetSpotRef.current) {
          setIdleTourIdx(activeIdxRef.current >= 0 ? activeIdxRef.current : 0);
        }
      }, 1100);
    };

    window.addEventListener('scroll', onScrollResetIdle, { passive: true });

    const detach = attachSmoothSectionScroll(
      section,
      (geo) => {
        const fadeWrap = fadeWrapRef.current;
        const cursor = cursorRef.current;
        if (!fadeWrap) return;

        if (geo.reducedMotion) {
          fadeWrap.style.opacity = '1';
          fadeWrap.style.transform = 'none';
          for (let i = 0; i < cards.length; i++) {
            const el = slotRefs.current[i];
            if (el) {
              el.style.opacity = '1';
              el.style.setProperty('--m-y', '0px');
              el.style.setProperty('--open', '1');
              el.style.setProperty('--stack', '0');
            }
          }
          if (cursor) cursor.style.opacity = '0';
          inSweetSpotRef.current = false;
          if (activeIdxRef.current !== -1) {
            activeIdxRef.current = -1;
            setScrollActiveIdx(-1);
          }
          return;
        }

        const { rectTop, vh } = geo;

        // 1. Unified speed-ramped Fade-In (entering from Hero) and Height-Aware Fade-Out (into Pricing)
        const fadeInSpan = geo.isCompact ? 0.28 * vh : 0.42 * vh;
        const fadeIn = speedRamp(clamp01((0.92 * vh - rectTop) / fadeInSpan));
        const exit = computeSectionExit(geo, {
          startVh: 0.50,
          endVh: 0.06,
          minAlpha: 0.04,
          driftY: 20,
          scaleDelta: 0.015,
        });
        const sectionAlpha = Math.min(fadeIn, exit.alpha);
        const liftDrift = (1 - fadeIn) * (geo.isCompact ? 18 : 28) + exit.driftY;
        const enterScale = (geo.isCompact ? 0.992 : 0.986) + (geo.isCompact ? 0.008 : 0.014) * fadeIn;
        const sectionScale = Math.min(enterScale, exit.scale);

        fadeWrap.style.opacity = sectionAlpha.toFixed(3);
        fadeWrap.style.transform = `translate3d(0, ${liftDrift.toFixed(1)}px, 0) scale(${sectionScale.toFixed(4)})`;

        if (!desktopQuery.matches) {
          // Tablet & mobile: each card fades & glides in naturally as it enters viewport
          for (let i = 0; i < cards.length; i++) {
            const el = slotRefs.current[i];
            if (!el) continue;
            el.style.setProperty('--open', '1');
            el.style.setProperty('--stack', '0');
            const cardTop = el.getBoundingClientRect().top;
            const cardP = speedRamp(clamp01((0.94 * vh - cardTop) / (0.34 * vh)));
            el.style.opacity = cardP.toFixed(3);
            el.style.setProperty('--m-y', `${((1 - cardP) * 26).toFixed(1)}px`);
          }
          if (cursor) cursor.style.opacity = '0';
          inSweetSpotRef.current = false;
          if (activeIdxRef.current !== -1) {
            activeIdxRef.current = -1;
            setScrollActiveIdx(-1);
          }
          return;
        }

        // 2. Desktop: Simultaneous Unstuck Card Unfolding and Re-Stacking
        for (let i = 0; i < cards.length; i++) {
          const el = slotRefs.current[i];
          if (!el) continue;

          el.style.opacity = '1';
          el.style.setProperty('--m-y', '0px');

          const staggerIn = i * 0.042 * vh;
          const staggerOut = (cards.length - 1 - i) * 0.036 * vh;

          const openIn = speedRamp(clamp01(((0.85 * vh - staggerIn) - rectTop) / (0.52 * vh)));
          const openOut = 1 - speedRamp(clamp01((-0.2 * vh - staggerOut - rectTop) / (0.44 * vh)));
          const cardOpen = Math.min(openIn, openOut);

          el.style.setProperty('--open', cardOpen.toFixed(4));
          el.style.setProperty('--stack', (1 - cardOpen).toFixed(4));
        }

        // 3. Cursor Hover Sweep across 01 -> 02 -> 03 -> 04 while cards are fully open
        const tourTopStart = 0.25 * vh;
        const tourTopEnd = -0.21 * vh;
        const inTour = rectTop <= tourTopStart && rectTop >= tourTopEnd;
        inSweetSpotRef.current = inTour;

        if (inTour) {
          const tourP = clamp01((tourTopStart - rectTop) / (tourTopStart - tourTopEnd));
          const idx = Math.min(cards.length - 1, Math.floor(tourP * cards.length));

          if (activeIdxRef.current !== idx) {
            activeIdxRef.current = idx;
            setScrollActiveIdx(idx);
          }

          if (cursor) {
            cursor.style.transition = 'opacity 200ms ease-out';
            const scaled = tourP * cards.length;
            const segIndex = Math.min(cards.length - 1, Math.floor(scaled));
            const segFrac = scaled - segIndex;
            const moveT =
              segIndex < cards.length - 1 ? speedRamp(clamp01((segFrac - 0.58) / 0.42)) : 0;
            const nextIdx = Math.min(cards.length - 1, segIndex + 1);
            const cx =
              cards[segIndex].cursorX + (cards[nextIdx].cursorX - cards[segIndex].cursorX) * moveT;
            const cy =
              cards[segIndex].cursorY + (cards[nextIdx].cursorY - cards[segIndex].cursorY) * moveT;

            const enterAlpha = speedRamp(clamp01((tourTopStart - rectTop) / (0.07 * vh)));
            const exitAlpha = speedRamp(clamp01((rectTop - tourTopEnd) / (0.07 * vh)));
            const cursorAlpha = Math.min(enterAlpha, exitAlpha);

            cursor.style.left = `${cx}%`;
            cursor.style.top = `${cy}%`;
            cursor.style.opacity = cursorAlpha.toFixed(3);
          }
        } else {
          if (activeIdxRef.current !== -1) {
            activeIdxRef.current = -1;
            setScrollActiveIdx(-1);
          }
          if (cursor) {
            cursor.style.opacity = '0';
          }
        }
      },
      9.2
    );

    return () => {
      detach();
      window.removeEventListener('scroll', onScrollResetIdle);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [cards]);

  const effectiveActive =
    hoveredIdx !== null ? hoveredIdx : idleTourIdx !== null ? idleTourIdx : scrollActiveIdx;

  return (
    <section
      ref={sectionRef}
      id="workflow"
      className={styles.section}
      aria-label={tr('Cara kerja pembuatan hadiah digital', 'How creating a digital gift works')}
    >
      <div ref={fadeWrapRef} className={styles.fadeContainer}>
        <header className={styles.headerCenter}>
          <h2 className={styles.heading}>
            {tr('Cara Kerja', 'How It Works')}
          </h2>
          <p className={styles.subline}>
            {tr(
              'Empat langkah singkat merangkai kejutan digital Anda, siap dibagikan dalam hitungan menit.',
              'Four simple steps to craft your digital surprise, ready to share in minutes.'
            )}
          </p>
        </header>

        <div
          className={styles.deckStage}
          onMouseEnter={() => setIsPointerInside(true)}
          onMouseLeave={() => {
            setIsPointerInside(false);
            setHoveredIdx(null);
          }}
        >
          <div className={styles.deckGrid} role="list">
            {cards.map((card, i) => {
              const isLifted = effectiveActive === i;
              const toneClass = card.tone === 'red' ? styles.toneRed : styles.toneWhite;

              return (
                <div
                  key={card.number}
                  ref={(el) => {
                    slotRefs.current[i] = el;
                  }}
                  role="listitem"
                  className={`${styles.deckSlot} ${isLifted ? styles.deckSlotActive : ''}`}
                  style={
                    {
                      '--idx': i,
                      '--z': cards.length - i,
                      '--open-rot': `${card.openRot}deg`,
                      '--open-y': `${card.openY}px`,
                      '--stack-rot': `${card.stackRot}deg`,
                      '--stack-x': `${card.stackX}px`,
                      '--stack-y': `${card.stackY}px`,
                    } as React.CSSProperties
                  }
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <article className={`${styles.stepPlate} ${toneClass}`}>
                    <div className={styles.plateHead}>
                      <span className={styles.stepNum}>{card.number}</span>
                      <h3 className={styles.stepTitle}>{card.title[language]}</h3>
                      <p className={styles.stepThinDesc}>{card.summary[language]}</p>
                    </div>

                    {/* Mockup langkah kerja dengan sudut konsentris */}
                    <div className={styles.mockupSlot}>
                      <img
                        src={card.mockupSrc}
                        alt={card.mockupAlt[language]}
                        className={styles.mockupImg}
                        loading="lazy"
                        draggable={false}
                      />
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          <div
            ref={cursorRef}
            className={`${styles.scrollCursor} ${isPointerInside ? styles.scrollCursorHidden : ''}`}
            aria-hidden="true"
          >
            <svg width="28" height="28" viewBox="0 0 26 26" fill="none" className={styles.cursorSvg}>
              <path
                d="M5.2 3.4L21.4 11.7C22.4 12.2 22.2 13.7 21.1 14.0L14.4 15.8L11.5 22.1C11.0 23.1 9.5 22.9 9.2 21.8L4.0 4.7C3.7 3.7 4.4 3.0 5.2 3.4Z"
                fill="#111113"
                stroke="#FFFFFF"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
