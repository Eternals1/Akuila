---
version: alpha
name: Akuila
description: Commercial digital keepsake studio where people customize interactive web gifts with photos, music, and printable QR codes.
colors:
  ground: "#FAFAFA"
  surface: "#FFFFFF"
  subtle: "#F4F4F5"
  ink: "#141416"
  muted: "#5A5A64"
  signal: "#B91C47"
  verified: "#1B5E4B"
typography:
  display:
    fontFamily: Newsreader
    fontSize: 3.5rem
    fontWeight: 500
    letterSpacing: -0.025em
  body:
    fontFamily: Gilroy
    fontSize: 1rem
    lineHeight: 1.6
rounded:
  sm: 6px
  md: 10px
  lg: 14px
spacing:
  sm: 0.75rem
  md: 1.5rem
  lg: 4rem
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.sm}"
    padding: 0.75rem 1.35rem
---

## Overview

Akuila is an Indonesian commercial web platform for creating personalized digital gifts and interactive keepsake pages across template classes (`Basic`, `Premium`, `Exclusive`), complete with live animated opening previews, custom slugs, persistent background audio, and printable QR codes. The visual language comes from boutique keepsake print studios: crisp neutral cotton paper (`#FAFAFA`), dense editorial print ink (`#141416`), wax-seal carmine crimson (`#B91C47`) reserved strictly for primary actions, and botanical pine (`#1B5E4B`) reserved strictly for published/verified status.

## Colors

- **Ground (`#FAFAFA` / dark `#1C1C1E`):** Crisp neutral paper stock — deliberately avoiding cream/parchment (`SD1`), sand/beige (`SD9`), and dark blue/slate (`SD9`).
- **Surface (`#FFFFFF` / dark `#242427`):** Clean solid cards separated by `1px` neutral borders (`#E4E4E7` / `#34343A`), never glassmorphism.
- **Ink (`#141416` / dark `#F4F4F5`):** High-contrast print ink (>15:1 contrast ratio on ground).
- **Muted (`#5A5A64` / dark `#9E9EA8`):** Secondary text maintaining >= 6.0:1 WCAG AA contrast on both light and dark grounds.
- **Signal (`#B91C47` / dark `#E0476F`):** Wax-seal carmine crimson — single job: primary interactive actions and active selection states.
- **Verified (`#1B5E4B` / dark `#3FA384`):** Botanical pine — single job: live/published status, payment confirmation, and available slug indicators (>180° hue separation from Signal).

## Typography

- **Display (`Newsreader`):** Optical editorial serif for brand wordmark, hero display headlines, and section titles. Solid ink only — never gradient-clipped text, never one accented word in a headline.
- **Interface & Body (`Gilroy`):** Locally shipped geometric sans-serif (`public/fonts/Gilroy-*.ttf`) for navigation, body copy, forms, tables, prices, and interactive controls.

## Layout

- Asymmetric studio hero anchored by live animated opening-screen template previews (no static preview images, no prices on hero examples).
- Varied container widths by section role: full-bleed alternating bands, `1160px` studio grid for catalog and class pricing (`Basic`, `Premium`, `Exclusive` with minimum `++` capacity ranges), `760px` editorial measure for FAQ and legal documents.
- Section order tailored to commercial gift buyers: Hero (with live template previews) → 4-Step Workflow → Class-Based Pricing List → Platform Capabilities → FAQ → Compact Studio Footer.

## Elevation & Depth

- Flat by default with `1px` structural borders (`#E4E4E7`).
- Subtle neutral elevation shadows only on true floating layers (modals, dropdown menus, device frames). No colored glow shadows.

## Shapes

- `6px` for buttons, inputs, and status badges.
- `10px` for editorial cards and panels.
- `14px` for modal dialogs and preview frames.
- No uniform `rounded-2xl shadow-lg` kit.

## Components

- Shared solid sticky navigation bar (`Navbar`) with crisp bottom hairline, Newsreader wordmark, direct links (`Beranda`, `Katalog`, `Dasbor`), theme toggle, language toggle, and account/profile link.
- Compact two-column studio footer with real working links (`Beranda`, `Katalog`, `Dasbor`, `Syarat & Ketentuan`, `Kebijakan Privasi`).
- Solid carmine primary button (`#B91C47`, hover `#961538`), crisp outlined secondary button, visible `:focus-visible` ring on every interactive control, and global `@media (prefers-reduced-motion: reduce)` handling.

## Do's and Don'ts

- Do reuse the exact tokens, typography roles, navbar, and footer across every page.
- Do keep interface iconography crisp with consistent 1.75px stroke SVGs (never emoji in UI chrome, never sparkle glyphs).
- Don't change: Keep the two curated gift templates (`sakura-gift` and `starlight-celebration`) intact with their own celebratory internal art.
- Don't use: Purple/indigo gradients (`C1`/`C2`), gradient headline text (`C6`), floating blurred orbs (`C11`), glassmorphism cards (`K3`), cream+terracotta (`SD1`), dark navy/slate (`SD9`), emerald fallback (`SD8`), decorative `01/02/03` (`SD6`), fake 3-tier pricing (`L7`), or arrow glyphs stapled to button labels (`CP3`).
