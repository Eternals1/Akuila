'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import type { Template } from '@/types';
import styles from './TemplateQuickPreview.module.css';

interface TemplateQuickPreviewProps {
  template: Template;
  language?: string;
  schemeIndex?: number;
  compact?: boolean;
  recipientName?: string;
  introText?: string;
}

const PETAL_SEEDS = [
  { id: 0, left: 6, size: 17, dur: 7.4, delay: -1.2, sway: 16, opacity: 0.76 },
  { id: 1, left: 14, size: 13, dur: 9.1, delay: -5.4, sway: -14, opacity: 0.62 },
  { id: 2, left: 23, size: 19, dur: 8.2, delay: -2.8, sway: 20, opacity: 0.78 },
  { id: 3, left: 32, size: 14, dur: 10.4, delay: -7.1, sway: -18, opacity: 0.58 },
  { id: 4, left: 41, size: 16, dur: 7.9, delay: -0.6, sway: 14, opacity: 0.72 },
  { id: 5, left: 50, size: 20, dur: 8.8, delay: -4.2, sway: -16, opacity: 0.8 },
  { id: 6, left: 59, size: 14, dur: 9.6, delay: -6.3, sway: 18, opacity: 0.64 },
  { id: 7, left: 68, size: 18, dur: 7.6, delay: -3.1, sway: -15, opacity: 0.75 },
  { id: 8, left: 77, size: 15, dur: 8.9, delay: -5.9, sway: 15, opacity: 0.68 },
  { id: 9, left: 85, size: 19, dur: 8.1, delay: -1.9, sway: -20, opacity: 0.76 },
  { id: 10, left: 92, size: 13, dur: 9.8, delay: -7.8, sway: 12, opacity: 0.6 },
  { id: 11, left: 19, size: 15, dur: 10.1, delay: -8.5, sway: 12, opacity: 0.56 },
  { id: 12, left: 64, size: 16, dur: 8.4, delay: -2.2, sway: -12, opacity: 0.7 },
  { id: 13, left: 46, size: 13, dur: 9.3, delay: -6.9, sway: 14, opacity: 0.58 },
];

const SAKURA_PETAL_FILTERS = [
  'none',
  'hue-rotate(255deg) brightness(1.06)',
  'hue-rotate(38deg) saturate(1.15) brightness(1.08)',
];

const STARLIGHT_SKIES = [
  'linear-gradient(to bottom, #090B14 0%, #13182B 58%, #1C1A28 100%)',
  'linear-gradient(to bottom, #140B04 0%, #24160A 58%, #322010 100%)',
  'linear-gradient(to bottom, #060B18 0%, #0E1B36 58%, #15284A 100%)',
];

function StarlightFireworksCanvas({
  colors,
  active,
}: {
  colors: string[];
  active: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = colors.length > 0 ? colors : ['#FFD700', '#FFA500', '#FF6B35', '#FFFFFF'];
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = canvas.clientWidth || 320);
    let height = (canvas.height = canvas.clientHeight || 360);
    let rafId = 0;
    let frameCount = 0;

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      decay: number;
      color: string;
    }

    interface Rocket {
      x: number;
      y: number;
      vx: number;
      vy: number;
      targetY: number;
      color: string;
    }

    interface Dust {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
    }

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];
    const dust: Dust[] = Array.from({ length: 24 }, (_, idx) => ({
      x: ((idx * 53) % 100) * 0.01 * width,
      y: ((idx * 37) % 100) * 0.01 * height,
      vx: ((idx % 5) - 2) * 0.09,
      vy: -0.18 - (idx % 4) * 0.08,
      alpha: 0.16 + (idx % 5) * 0.09,
      size: 1 + (idx % 2) * 0.7,
    }));

    const burst = (x: number, y: number, color: string) => {
      const count = 28;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.1 + Math.random() * 2.5;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          size: 1.2 + Math.random() * 1.4,
          decay: 0.018 + Math.random() * 0.014,
          color,
        });
      }
    };

    const launchRocket = () => {
      rockets.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height * 0.92,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(3.4 + Math.random() * 2.2),
        targetY: height * (0.16 + Math.random() * 0.34),
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    };

    // Draw a crisp static burst when reduced motion is preferred
    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      burst(width * 0.28, height * 0.26, palette[0]);
      burst(width * 0.74, height * 0.24, palette[1] || palette[0]);
      for (let step = 0; step < 8; step++) {
        sparks.forEach((p) => {
          p.vy += 0.035;
          p.x += p.vx;
          p.y += p.vy;
        });
      }
      sparks.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      return;
    }

    // Immediate opening fireworks so preview looks alive on frame 1
    burst(width * 0.26, height * 0.24, palette[0]);
    launchRocket();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            for (const entry of entries) {
              const nextW = Math.max(120, Math.floor(entry.contentRect.width));
              const nextH = Math.max(120, Math.floor(entry.contentRect.height));
              if (nextW !== width || nextH !== height) {
                width = canvas.width = nextW;
                height = canvas.height = nextH;
              }
            }
          })
        : null;
    resizeObserver?.observe(canvas);

    const tick = () => {
      if (!active) return;
      frameCount += 1;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'source-over';

      // Ambient drifting starlight dust
      for (const d of dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < 0) {
          d.y = height;
          d.x = Math.random() * width;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (frameCount % 52 === 0 && rockets.length < 3) {
        launchRocket();
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.025;

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.9, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.4) {
          burst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.vy += 0.036;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };

    if (active) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
    };
  }, [colors, active]);

  return <canvas ref={canvasRef} className={styles.fireworksCanvas} aria-hidden="true" />;
}

export default function TemplateQuickPreview({
  template,
  language = 'id',
  schemeIndex = 0,
  compact = false,
  recipientName,
  introText,
}: TemplateQuickPreviewProps) {
  const safeIndex =
    schemeIndex >= 0 && schemeIndex < template.colorSchemes.length ? schemeIndex : 0;
  const col = template.colorSchemes[safeIndex] || {
    primary: '#E8547A',
    secondary: '#F4A0B5',
    accent: '#FFD6E7',
    background: '#1A0A0F',
    text: '#FFE8F0',
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setInView(entries[0].isIntersecting);
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (template.id !== 'starlight-celebration' || !inView) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 3 : prev - 1));
    }, 1400);
    return () => window.clearInterval(timer);
  }, [template.id, inView]);

  const stageClass = `${styles.stage} ${compact ? styles.stageCompact : ''}`;

  if (template.id === 'sakura-gift') {
    const petalFilter = SAKURA_PETAL_FILTERS[safeIndex % SAKURA_PETAL_FILTERS.length];
    const displayRecipient =
      recipientName || (language === 'id' ? 'Nama Penerima' : 'Recipient Name');

    return (
      <div
        ref={containerRef}
        className={stageClass}
        style={{ background: col.background, color: col.text }}
      >
        <div className={styles.petalLayer} aria-hidden="true">
          {PETAL_SEEDS.map((p) => (
            <div
              key={p.id}
              className={styles.petal}
              style={
                {
                  '--petal-left': `${p.left}%`,
                  '--petal-size': `${compact ? Math.round(p.size * 0.82) : p.size}px`,
                  '--petal-dur': `${p.dur}s`,
                  '--petal-delay': `${p.delay}s`,
                  '--petal-sway': `${p.sway}px`,
                  '--petal-opacity': p.opacity,
                } as React.CSSProperties
              }
            >
              <img
                src="/pink_flower_single.png"
                alt=""
                className={styles.petalImg}
                style={{ filter: petalFilter }}
              />
            </div>
          ))}
        </div>

        <div className={styles.sakuraContent}>
          <div className={styles.sakuraJp} style={{ color: col.secondary }}>
            お誕生日おめでとう
          </div>

          <div className={styles.giftFloatWrap}>
            <div
              className={styles.giftBox}
              style={{
                background: `linear-gradient(135deg, ${col.primary}, ${col.secondary})`,
              }}
            >
              <div
                className={styles.giftLid}
                style={{
                  background: `linear-gradient(135deg, ${col.accent}, ${col.primary})`,
                }}
              />
              <div className={styles.ribbonV} style={{ background: `${col.accent}DD` }} />
              <div className={styles.ribbonH} style={{ background: `${col.accent}DD` }} />

              <svg
                className={styles.giftBow}
                width={compact ? 42 : 52}
                height={compact ? 24 : 30}
                viewBox="0 0 56 32"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M28 20 C20 6, 4 6, 6 18 C8 27, 21 25, 28 20 Z"
                  fill={col.accent}
                  stroke={col.primary}
                  strokeWidth="1.5"
                />
                <path
                  d="M28 20 C36 6, 52 6, 50 18 C48 27, 35 25, 28 20 Z"
                  fill={col.accent}
                  stroke={col.primary}
                  strokeWidth="1.5"
                />
                <circle cx="28" cy="20" r="5" fill={col.primary} stroke={col.accent} strokeWidth="2" />
              </svg>

              <svg
                className={`${styles.glint} ${styles.glintA}`}
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill={col.accent} />
              </svg>
              <svg
                className={`${styles.glint} ${styles.glintB}`}
                width="11"
                height="11"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill={col.secondary} />
              </svg>
              <svg
                className={`${styles.glint} ${styles.glintC}`}
                width="12"
                height="12"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" fill={col.accent} />
              </svg>
            </div>
          </div>

          <p className={styles.sakuraTitle} style={{ color: col.primary }}>
            Happy Birthday
          </p>
          <p className={styles.sakuraRecipient} style={{ color: col.text }}>
            {displayRecipient}
          </p>

          {!compact && (
            <p className={styles.sakuraNote} style={{ color: col.secondary }}>
              {language === 'id' ? 'Hadiah spesial untukmu' : 'This is a present for you'}
            </p>
          )}

          <div
            className={styles.sakuraBtn}
            style={{
              background: `linear-gradient(135deg, ${col.primary}, ${col.secondary})`,
            }}
          >
            <Gift size={compact ? 12 : 14} strokeWidth={2} />
            <span>{language === 'id' ? 'Buka Hadiahmu' : 'Open Your Gift'}</span>
          </div>
        </div>
      </div>
    );
  }

  if (template.id === 'starlight-celebration') {
    const skyBg = STARLIGHT_SKIES[safeIndex % STARLIGHT_SKIES.length];
    const fireworksColors = [col.primary, col.secondary, col.accent, '#FFFFFF'];
    const displayIntro =
      introText ||
      (language === 'id'
        ? 'Mari rayakan hari spesialmu'
        : "Let's celebrate your special day");

    return (
      <div
        ref={containerRef}
        className={stageClass}
        style={{ background: skyBg, color: col.text }}
      >
        <div className={styles.starField} aria-hidden="true" />
        <StarlightFireworksCanvas colors={fireworksColors} active={inView} />

        <div
          className={styles.starlightSpark}
          style={{ left: `${22 + countdown * 22}%` }}
          aria-hidden="true"
        />

        <img
          src="/city_silhouette.png"
          alt=""
          className={styles.citySilhouette}
          aria-hidden="true"
        />

        <div className={styles.heartWrap}>
          <svg viewBox="0 0 100 100" className={styles.heartSvg} aria-hidden="true">
            <path
              d="M50,88 C50,88 10,55 10,30 C10,15 25,10 38,20 C50,30 50,30 50,30 C50,30 50,30 62,20 C75,10 90,15 90,30 C90,55 50,88 50,88 Z"
              fill="none"
              stroke={col.primary}
              strokeWidth="2"
              strokeDasharray="4 4"
              strokeLinecap="round"
            />
          </svg>

          <div className={styles.heartInner}>
            <p className={styles.heartIntro}>{displayIntro}</p>
            <p className={styles.heartIn}>in</p>
            <div
              key={countdown}
              className={styles.heartCount}
              style={{
                color: col.primary,
                textShadow: `0 0 18px ${col.primary}88`,
              }}
            >
              {countdown}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (template.id === 'velvet-letter') {
    const roseImgs = [
      '/images/velvet-letter/petal-1.png',
      '/images/velvet-letter/petal-3.png',
      '/images/velvet-letter/petal-4.png',
    ];
    const shownPetals = compact ? PETAL_SEEDS.slice(0, 6) : PETAL_SEEDS.slice(0, 10);
    const sampleRecipient = recipientName || 'Nadia';

    return (
      <div
        ref={containerRef}
        className={`${stageClass} ${styles.velvetStageBg}`}
      >
        <div className={styles.velvetSunlight} aria-hidden="true" />
        <div className={styles.petalLayer} aria-hidden="true">
          {shownPetals.map((seed, idx) => (
            <div
              key={seed.id}
              className={styles.petal}
              style={
                {
                  '--petal-left': `${seed.left}%`,
                  '--petal-size': `${compact ? Math.round(seed.size * 0.8) : seed.size}px`,
                  '--petal-dur': `${seed.dur + 2}s`,
                  '--petal-delay': `${seed.delay}s`,
                  '--petal-sway': `${seed.sway}px`,
                  '--petal-opacity': seed.opacity,
                } as React.CSSProperties
              }
            >
              <img
                src={roseImgs[idx % roseImgs.length]}
                alt=""
                className={styles.petalImg}
              />
            </div>
          ))}
        </div>

        <div className={styles.velvetCardCol}>
          <p className={styles.velvetKicker}>Velvet Letter</p>
          <p className={styles.velvetName}>
            {language === 'id' ? `Untuk ${sampleRecipient}` : `For ${sampleRecipient}`}
          </p>

          <div className={styles.velvetEnvBox}>
            <img
              src="/images/velvet-letter/envelope-back.png"
              alt=""
              className={styles.velvetEnvImg}
            />
            <img
              src="/images/velvet-letter/envelope-front.png"
              alt=""
              className={styles.velvetEnvImg}
            />
            <img
              src="/images/velvet-letter/envelope-flap.png"
              alt=""
              className={styles.velvetEnvFlapImg}
            />
            <img
              src="/images/velvet-letter/ribbon-band.png"
              alt=""
              className={styles.velvetRibbonBand}
            />
            <img
              src="/images/velvet-letter/ribbon-bow.png"
              alt=""
              className={styles.velvetRibbonBow}
            />
            <img
              src="/images/velvet-letter/wax-seal.png"
              alt=""
              className={styles.velvetWaxBadge}
            />
          </div>

          <span className={styles.velvetCtaPill}>
            {language === 'id' ? 'Ketuk Segel Lilin' : 'Tap Wax Seal'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={stageClass}
      style={{ background: col.background, color: col.text }}
    >
      <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', color: col.text }}>
        {template.name[language === 'id' ? 'id' : 'en']}
      </p>
    </div>
  );
}
