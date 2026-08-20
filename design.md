# Design Plan: AI-Optimized Rural Last-Mile Network — RuralConnect v2

## 1. Design Philosophy
**Calm, Rural, Trustworthy.** The interface should feel like a well-kept government service kiosk — not a flashy startup dashboard. Every decision favours legibility at 14px, tap targets ≥44px, and zero layout shift.

**Principles:**
- Stillness over motion — no flicker, no looping fetches, no card jiggle
- Whitespace is a feature — let content breathe
- Colour means something — every hue maps to a domain concept

---

## 2. Colour System (v2)

### Base tokens
| Token | Hex | Used for |
|-------|-----|----------|
| `--primary` | `#0F766E` | Primary CTA, active nav, priority dots |
| `--primary-soft` | `#CCFBF1` | Soft fills (icon tiles, badges) |
| `--primary-dark` | `#115E59` | Hover for primary |
| `--accent` | `#6366F1` | Fairness, small-producer tags |
| `--amber` | `#D97706` | In-transit, spoilage risk |
| `--success` | `#059669` | Delivered, available |
| `--danger` | `#DC2626` | Critical, spoiled, impassable |
| `--bg` | `#F8FAFC` | Page background |
| `--surface` | `#FFFFFF` | Cards, modals, sidebar |
| `--text-900` | `#0F172A` | Headings, values |
| `--text-600` | `#475569` | Body |
| `--text-500` | `#64748B` | Secondary, captions |
| `--border` | `#E2E8F0` | Card & input borders |
| `--border-soft` | `#F1F5F9` | Inner dividers, subtle fills |

Each urgency maps deterministically to a tint so the palette never looks random:
- `low` → blue `EFF6FF` / `#2563EB`
- `medium` → amber `FFFBEB` / `#D97706`
- `high` → orange `FFF7ED` / `#EA580C`
- `critical` → red `FEF2F2` / `#DC2626`

---

## 3. Typography
- Display (`h1`): `Plus Jakarta Sans` 700, 26px, tracking -0.02em
- Body: `Inter` 400/500/600, 13–14px, line-height 1.5
- Labels: 11px, 600, uppercase, tracking 0.08em, colour `#94A3B8`
- Mono for scores: `JetBrains Mono` where tabular numbers matter
- All headings tight, body relaxed.

---

## 4. Spacing & Radius
- Page: `max-w 1280`, `px-8 py-8`, `space-y-8` between sections
- Card gap in grids: `gap-6` (24px)
- Card padding: `p-6` (24px)
- Inner elements: `gap-3` / `gap-4`
- Radius: cards `rounded-2xl` (16px), pills `rounded-full`, buttons `rounded-xl`
- Shadow: `--shadow-card` is the only shadow; hover does **not** change layout or elevation.
- Border: 1px solid `E2E8F0` on every card — shadow is supplemental, not structural.

---

## 5. Why flicker was happening
`src/hooks.js:6` used `useApi(endpoint, deps)` with `useEffect(() => refetch(), [deps, refetch])`. Because `deps` was passed as an array literal (`[JSON.stringify(params)]`), its identity changed every render → effect fired every render → `setLoading(true)` every frame → skeleton flash. Fixed by removing the array-in-deps pattern, using a stable endpoint string as the sole dependency and a cancellable fetch.

Also removed `* { margin:0; padding:0 }` (conflicted with Tailwind preflight) and per-card `animate-fade-in` / `transition-all` which amplified re-render jitter.

---

## 6. Layout
```
[272px Sidebar]  [max-1280 content, px-8 py-8]
Sidebar fixed, z-40, bg-white, border-r E2E8F0
Main ml-[272px], bg F8FAFC
All sections use page-enter (single mount animation only)
```

Sidebar anatomy:
- Brand: 40px leaf badge in `#0F766E`
- Nav: section label "MENU" 11px muted, items `rounded-xl`, active is solid teal with white text
- Status card at bottom: `F8FAFC` fill, rounded-2xl, explains online/queued

---

## 7. Components

### Stat card
`bg-white rounded-2xl border E2E8F0 p-6 flex justify-between` — left holds label/value/sub, right holds 44px icon tile with coloured border fill.

### Request / Vehicle / Pickup card
`rounded-2xl border E2E8F0 p-6 gap-4` — 11px icon tile, then title row, then interior stat tiles (`F8FAFC` + `F1F5F9` border) and bottom bar with `border-t F1F5F9 pt-4`.

### Filters bar
Single `bg-white rounded-2xl border E2E8F0 p-4 flex gap-3` wrapping the bar — search input uses `bg-F8FAFC` resting, white on focus.

### Map
Outer card `bg-white rounded-2xl border E2E8F0 p-2` inner map `rounded-xl overflow-hidden h-520`. Legend and side panels use same card language.

### Charts
All charts sit in `bg-white rounded-2xl border E2E8F0 p-6`. Axes `#64748B` 12px, grid `#F1F5F9`, tooltip `rounded-xl border E2E8F0`.

---

## 8. Motion
- Only `page-enter` (softAppear 0.35s) on page mount
- `dot-pulse` on the live dot
- `skeleton` shimmer for loading placeholders (does not flash)
- No hover lift, no `transition-all` on cards, no per-item fade that re-triggers on data change.

---

## 9. Accessibility
- All interactive targets ≥44px
- Focus ring `2px solid #0F766E`
- Contrast ≥4.5:1 for body text
- Icons have text companions, never colour-alone

---

*Design v2 · 2026-08-20 — flicker fix + spacing/colour overhaul*
