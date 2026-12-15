'use client';

import React, { useEffect, useRef } from 'react';
import {
  attachSmoothSectionScroll,
  clamp01,
  computeSectionExit,
  speedRamp,
} from '@/lib/scrollMotion';
import styles from './DeliveryMethods.module.css';

interface DeliveryMethodsProps {
  language: 'id' | 'en';
}

export default function DeliveryMethods({ language }: DeliveryMethodsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<Array<HTMLElement | null>>([]);

  const tr = (id: string, en: string) => (language === 'id' ? id : en);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    return attachSmoothSectionScroll(
      section,
      (geo) => {
        const container = containerRef.current;
        const header = headerRef.current;
        if (!container || !header) return;

        if (geo.reducedMotion) {
          container.style.opacity = '1';
          container.style.transform = 'none';
          header.style.opacity = '1';
          header.style.transform = 'none';
          plateRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.transform = 'none';
            }
          });
          return;
        }

        const { rectTop, vh } = geo;

        // Smooth speed-ramped exit dissolve when scrolling downward past Cara Memberikan
        const exit = computeSectionExit(geo, {
          startVh: 0.46,
          endVh: 0.04,
          minAlpha: 0.04,
          driftY: 22,
          scaleDelta: 0.015,
        });
        container.style.opacity = exit.alpha.toFixed(3);
        container.style.transform = `translate3d(0, ${exit.driftY.toFixed(1)}px, 0) scale(${exit.scale.toFixed(4)})`;

        // Header glide-in
        const headP = speedRamp(clamp01((0.94 * vh - rectTop) / (0.34 * vh)));
        header.style.opacity = headP.toFixed(3);
        header.style.transform = `translate3d(0, ${((1 - headP) * (geo.isCompact ? 20 : 28)).toFixed(1)}px, 0)`;

        // Two cards: clean staggered slide-up & fade-in (element-aware when stacked on tablet/mobile)
        const stacked = geo.vw <= 960;
        for (let i = 0; i < 2; i++) {
          const plate = plateRefs.current[i];
          if (!plate) continue;
          let raw: number;
          if (stacked) {
            const pTop = plate.getBoundingClientRect().top;
            raw = clamp01((0.94 * vh - pTop) / (0.34 * vh));
          } else {
            const startAt = (0.86 - i * 0.085) * vh;
            raw = clamp01((startAt - rectTop) / (0.42 * vh));
          }
          const p = speedRamp(raw);
          const travelY = (1 - p) * (geo.isCompact ? 28 : 38 + i * 6);
          const scale = 0.976 + 0.024 * p;
          plate.style.opacity = p.toFixed(3);
          plate.style.transform = `translate3d(0, ${travelY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        }
      },
      9.2
    );
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="delivery-methods-heading"
    >
      <div ref={containerRef} className={styles.container}>
        <div ref={headerRef} className={styles.header}>
          <h2 id="delivery-methods-heading" className={styles.heading}>
            {tr('Cara Memberikan', 'Ways to Share')}
          </h2>
          <p className={styles.subline}>
            {tr(
              'Dua pilihan menyampaikan kejutan Anda.',
              'Two ways to deliver your surprise.'
            )}
          </p>
        </div>

        <div className={styles.grid}>
          {/* Card 1: Fisik — Selipkan di kado fisik. */}
          <article
            ref={(el) => {
              plateRefs.current[0] = el;
            }}
            className={`${styles.methodPlate} ${styles.toneWhite} ${styles.plateCropped}`}
          >
            <div className={styles.plateCopy}>
              <div className={styles.kindRow}>
                <span className={styles.kindIcon} aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <rect
                      x="3.5"
                      y="8.5"
                      width="17"
                      height="11.5"
                      rx="2.6"
                      stroke="currentColor"
                      strokeWidth="1.9"
                    />
                    <path
                      d="M3.5 12.2H20.5M12 8.5V20"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M12 8.5C10.1 8.5 8.5 7.3 8.5 5.8C8.5 4.5 9.6 3.6 10.8 3.6C11.7 3.6 12 4.7 12 5.8C12 4.7 12.3 3.6 13.2 3.6C14.4 3.6 15.5 4.5 15.5 5.8C15.5 7.3 13.9 8.5 12 8.5Z"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className={styles.kindLabel}>
                  {tr('Fisik', 'Physical')}
                </span>
              </div>

              <h3 className={styles.statement}>
                {tr('Selipkan di kado fisik.', 'Slip into a physical gift.')}
              </h3>
            </div>

            {/* Mockup fisik: gantungan kunci QR, rantai sedikit keluar dari frame */}
            <div
              className={`${styles.mockupFrame} ${styles.mockupShowcase}`}
              data-mockup-slot="fisik"
            >
              <img
                src="/images/delivery/keychain-fisik.png"
                alt={tr(
                  'Gantungan kunci akrilik dengan QR code kado digital',
                  'Acrylic keychain with a digital gift QR code'
                )}
                className={styles.keychainImg}
                loading="lazy"
                draggable={false}
              />
            </div>
          </article>

          {/* Card 2: Digital — Kirim secara online. */}
          <article
            ref={(el) => {
              plateRefs.current[1] = el;
            }}
            className={`${styles.methodPlate} ${styles.toneRed} ${styles.plateCropped}`}
          >
            <div className={styles.plateCopy}>
              <div className={styles.kindRow}>
                <span className={styles.kindIcon} aria-hidden="true">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <rect
                      x="3.8"
                      y="3.8"
                      width="16.4"
                      height="16.4"
                      rx="4.6"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M9 15L15 9M15 9H10.2M15 9V13.8"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <span className={styles.kindLabel}>
                  {tr('Digital', 'Digital')}
                </span>
              </div>

              <h3 className={styles.statement}>
                {tr('Kirim secara online.', 'Send it online.')}
              </h3>
            </div>

            {/* Mockup digital: rangka ponsel tajam (Retina) tanpa latar kotak, bagian bawah menyatu ke tepi kartu */}
            <div
              className={`${styles.mockupFrame} ${styles.mockupPhoneShowcase}`}
              data-mockup-slot="digital"
            >
              <div className={styles.phoneChassis}>
                <div className={styles.phoneIsland} aria-hidden="true" />
                <div className={styles.phoneScreen}>
                  <img
                    src="/images/delivery/phone-screen.png"
                    alt={tr(
                      'Tampilan ponsel hadiah digital aktif dengan tautan publik dan QR code',
                      'Phone screen displaying an active digital gift with public link and QR code'
                    )}
                    className={styles.phoneScreenImg}
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
