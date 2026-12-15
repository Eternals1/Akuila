'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import {
  attachSmoothSectionScroll,
  clamp01,
  computeSectionExit,
  smoothS,
  speedRamp,
} from '@/lib/scrollMotion';
import styles from './WhenToShare.module.css';

interface WhenToShareProps {
  language: 'id' | 'en';
}

interface MomentEntry {
  key: string;
  imageSrc: string;
  label: { id: string; en: string };
  alt: { id: string; en: string };
  staggerDown: boolean;
  posClass: string;
}

export default function WhenToShare({ language }: WhenToShareProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const copyColRef = useRef<HTMLDivElement>(null);
  const figureRefs = useRef<Array<HTMLElement | null>>([]);
  const stickerRefs = useRef<Array<HTMLElement | null>>([]);

  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  const moments: MomentEntry[] = useMemo(
    () => [
      {
        key: 'birthday',
        imageSrc: '/images/moments/birthday.jpg',
        label: { id: 'Ulang Tahun', en: 'Birthday' },
        alt: {
          id: 'Kue ulang tahun dengan lilin menyala',
          en: 'Birthday cake with glowing candles',
        },
        staggerDown: true,
        posClass: styles.posTopLeft,
      },
      {
        key: 'anniversary',
        imageSrc: '/images/moments/anniversary.jpg',
        label: { id: 'Anniversary', en: 'Anniversary' },
        alt: {
          id: 'Momen pasangan saat matahari terbenam',
          en: 'Couple moment at golden sunset',
        },
        staggerDown: false,
        posClass: styles.posTopRight,
      },
      {
        key: 'graduation',
        imageSrc: '/images/moments/graduation.jpg',
        label: { id: 'Hari Wisuda', en: 'Graduation' },
        alt: {
          id: 'Perayaan kelulusan wisuda bersama teman',
          en: 'Graduation day celebration with classmates',
        },
        staggerDown: true,
        posClass: styles.posBottomLeft,
      },
      {
        key: 'appreciation',
        imageSrc: '/images/moments/appreciation.jpg',
        label: { id: 'Terima Kasih', en: 'Thank You' },
        alt: {
          id: 'Sahabat berkumpul menikmati sore bersama',
          en: 'Close friends gathered together at sunset',
        },
        staggerDown: false,
        posClass: styles.posBottomRight,
      },
    ],
    []
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return attachSmoothSectionScroll(
      section,
      (geo) => {
        const container = containerRef.current;
        const copyCol = copyColRef.current;
        if (!container || !copyCol) return;

        if (geo.reducedMotion) {
          container.style.opacity = '1';
          container.style.transform = 'none';
          copyCol.style.opacity = '1';
          copyCol.style.transform = 'none';
          figureRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.transform = 'none';
            }
          });
          stickerRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.setProperty('--st-y', '0px');
              el.style.setProperty('--st-scale', '1');
            }
          });
          return;
        }

        const { rectTop, height, vh, vw, isCompact } = geo;
        const isSplitDesktop = vw > 860;

        // Smooth speed-ramped exit dissolve when scrolling downward into FAQ
        const exit = computeSectionExit(geo, {
          startVh: 0.46,
          endVh: 0.04,
          minAlpha: 0.04,
          driftY: 24,
          scaleDelta: 0.015,
        });
        container.style.opacity = exit.alpha.toFixed(3);
        container.style.transform = `translate3d(0, ${exit.driftY.toFixed(1)}px, 0) scale(${exit.scale.toFixed(4)})`;

        // Left copy column glide-in
        const copyP = speedRamp(clamp01((0.92 * vh - rectTop) / (0.36 * vh)));
        copyCol.style.opacity = copyP.toFixed(3);
        copyCol.style.transform = `translate3d(0, ${((1 - copyP) * (isCompact ? 22 : 30)).toFixed(1)}px, 0)`;

        // Gentle opposing column parallax depth as user scrolls through section
        const travelFrac = smoothS((0.95 * vh - rectTop) / (height + 0.9 * vh));
        const centered = travelFrac * 2 - 1;

        for (let i = 0; i < moments.length; i++) {
          const fig = figureRefs.current[i];
          const sticker = stickerRefs.current[i];
          const m = moments[i];

          let figRaw: number;
          let stickerRaw: number;

          if (isSplitDesktop) {
            const startAt = (0.90 - i * 0.075) * vh;
            figRaw = clamp01((startAt - rectTop) / (0.40 * vh));
            const stickerStart = (0.83 - i * 0.075) * vh;
            stickerRaw = clamp01((stickerStart - rectTop) / (0.34 * vh));
          } else {
            const figTop = fig ? fig.getBoundingClientRect().top : rectTop;
            const colOffset = (i % 2) * 0.055;
            figRaw = clamp01(((0.95 - colOffset) * vh - figTop) / (0.34 * vh));
            stickerRaw = clamp01(((0.88 - colOffset) * vh - figTop) / (0.28 * vh));
          }

          if (fig) {
            const p = speedRamp(figRaw);
            const parallaxPx = isSplitDesktop ? (m.staggerDown ? -8 : -16) * centered : 0;
            const y = (1 - p) * (isCompact ? 28 : 42) + parallaxPx;
            const scale = 0.964 + 0.036 * p;
            fig.style.opacity = p.toFixed(3);
            fig.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
          }

          if (sticker) {
            const sp = speedRamp(stickerRaw);
            sticker.style.opacity = sp.toFixed(3);
            sticker.style.setProperty('--st-y', `${((1 - sp) * 12).toFixed(1)}px`);
            sticker.style.setProperty('--st-scale', (0.88 + 0.12 * sp).toFixed(4));
          }
        }
      },
      9.0
    );
  }, [moments]);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="when-to-share-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <div ref={copyColRef} className={styles.copyCol}>
          <h2 id="when-to-share-heading" className={styles.heading}>
            When to Share
          </h2>
          <p className={styles.description}>
            {tr(
              'Tidak perlu menunggu acara besar. Pas dikirim tengah malam saat ulang tahun, diselipkan di buket wisuda, hari jadian, atau sekadar ucapan terima kasih di hari biasa.',
              'No need to wait for a grand occasion. Send it at midnight on a birthday, tuck it into a graduation bouquet, mark an anniversary, or say thanks on an ordinary day.'
            )}
          </p>
        </div>

        <div className={styles.collageGrid}>
          {moments.map((m, idx) => (
            <figure
              key={m.key}
              ref={(el) => {
                figureRefs.current[idx] = el;
              }}
              className={`${styles.momentFigure} ${
                m.staggerDown ? styles.staggerDown : ''
              }`}
            >
              <div className={styles.photoFrame}>
                <img
                  src={m.imageSrc}
                  alt={m.alt[language]}
                  loading="lazy"
                  className={styles.photo}
                />
              </div>
              <figcaption
                ref={(el) => {
                  stickerRefs.current[idx] = el;
                }}
                className={`${styles.stickerTag} ${m.posClass}`}
              >
                {m.label[language]}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
