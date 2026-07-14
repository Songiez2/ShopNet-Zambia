## Vibe
- Editorial Magazine × African Modernism — bold typographic hierarchy, deep Zambian green primary, warm amber accent, clean editorial whitespace with rich card depth

## Color
- Primary: #1B6B3A
- On Primary: #FFFFFF
- Accent: #F57C00
- On Accent: #FFFFFF
- Background: #F7F8FA
- Foreground: #1A1A2E
- Muted: #EDEEF2
- Border: #D6D8E0
- Secondary: #2E7D52

## Typography
- Heading: Inter (family: 'Inter', sans-serif, weight: 700, url: https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap)
- Body: Inter (family: 'Inter', sans-serif, weight: 400, url: https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap)

## Visual Language
- Core visual signature: Bold left-aligned editorial typographic hierarchy — page section headings use large weight-800 Inter at strong contrast against Background, creating magazine-like rhythm across the feed
- Material & depth: Cards use white fill on Background with a single-side bottom shadow (low spread, warm gray); elevated modals use stronger shadow; hero banners use full-bleed imagery with gradient overlays
- Containers & buttons: Rounded-lg cards (12px) with white bg and border; Primary fill for CTAs; Accent for sale/discount badges; ghost outline for secondary actions; verified badges use Primary green pill
- Layout rhythm: Alternating dense product grid and spacious story/banner strips; Primary appears on nav, CTAs, verified badges only; Accent on price tags, flash sale timers, and notification dots

## Animation
- Entrance: Product cards and feed items fade-in + slide-up 300ms ease-out on viewport entry (Framer Motion whileInView)
- Interaction: Buttons scale 0.97 on press, 150ms spring; story ring pulses with a 2s ease-in-out glow loop
- Scroll / transition: Page route transitions use Framer Motion AnimatePresence with 200ms opacity fade; hero banner auto-advances with 600ms ease-in-out slide

## Forbidden
- No large saturated Primary/Accent color fills for hero backgrounds or section headers — use imagery with gradient overlays instead
- No generic frosted-glass cards or blurred-background panels
- No decorative emoji in navigation, headings, or buttons

## Additional Notes
- Dark mode: Background #0F1117, Foreground #E8EAF0, cards #1A1D2E, border #2A2D3E; Primary slightly desaturated to #1D7A42
- Web login page: full-bleed background with Zambia landscape imagery + right-side auth card with white fill
- Verified badge tiers: green (Verified), blue (Premium), gold (Gold), purple (Platinum) — pill shape with checkmark icon