# StudySphere — UI Design System

## 1. Design Philosophy
StudySphere is a modern, calm, academic SaaS workspace inspired by the precision of **Linear**, the clarity of **Notion**, the typographic polish of **Stripe**, and the responsiveness of **Raycast** — tailored for university students without copying any of their branding.

- **Light theme by default**, with an optional **Dark theme** toggle persisted in `localStorage` and synced to `document.documentElement.classList`.
- **Restraint over decoration**: No neon colors, no overused purple AI gradients, no heavy glassmorphism, no decorative non-functional buttons.
- **Clarity & Hierarchy**: Generous whitespace, crisp 1px borders, subtle surface elevation, and clear typographic scale.

---

## 2. Color Palette (HEX & CSS Variables)

### Light Theme (Default)
| Token | HEX | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#FAF9F6` | Warm white application background |
| `--bg-surface` | `#FFFFFF` | Primary cards, modals, reader surface |
| `--bg-subtle` | `#F3F1EC` | Soft ivory sidebar, secondary panels, table headers |
| `--bg-hover` | `#ECEAE3` | Interactive row/nav hover states |
| `--border-default` | `#E4E2DC` | Hairline 1px borders and dividers |
| `--border-strong` | `#CFCBC2` | Focus rings, active input borders |
| `--text-primary` | `#18181B` | Charcoal headings and primary body copy |
| `--text-secondary` | `#52525B` | Descriptions, metadata, timestamps |
| `--text-muted` | `#71717A` | Placeholders, disabled labels |
| `--brand-primary` | `#0F172A` | Deep navy primary CTAs and active brand mark |
| `--brand-accent` | `#3B5B8C` | Muted academic blue links, active tabs, badges |
| `--accent-lavender` | `#5B5BD6` | Subtle lavender-indigo for AI assistant & focus highlights |
| `--accent-lavender-soft` | `#EEF0FF` | Soft tint for AI chips and active tags |
| `--status-success` | `#15803D` | Verified, accepted answer, high quiz score |
| `--status-warning` | `#B45309` | Pending moderation, streak reminder |
| `--status-danger` | `#B91C1C` | Destructive actions, errors, reports |

### Dark Theme (Optional)
| Token | HEX | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0F17` | Deep obsidian canvas |
| `--bg-surface` | `#131A26` | Elevated card & modal surfaces |
| `--bg-subtle` | `#182130` | Sidebar and secondary panels |
| `--bg-hover` | `#1F2B3E` | Hover states |
| `--border-default` | `#273244` | Hairline borders |
| `--border-strong` | `#3B4A62` | Active input borders |
| `--text-primary` | `#F4F4F5` | Primary copy |
| `--text-secondary` | `#A1A1AA` | Secondary metadata |
| `--brand-primary` | `#F4F4F5` | High-contrast primary action |
| `--brand-accent` | `#60A5FA` | Accessible muted blue accent |
| `--accent-lavender` | `#818CF8` | Subtle AI & focus highlight |

---

## 3. Typography
- **Primary Sans**: `'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif`
- **Monospace**: `'JetBrains Mono', ui-monospace, monospace` (for Pomodoro timers, quiz countdowns, code snippets, XP counters)
- **Scale**:
  - Display / Hero: `2.5rem` – `3.25rem`, `font-weight: 700`, `tracking: -0.025em`
  - Page Title (`h1`): `1.5rem` – `1.75rem`, `font-weight: 700`, `tracking: -0.02em`
  - Section Title (`h2`): `1.125rem`, `font-weight: 600`
  - Card Title (`h3`): `0.95rem`, `font-weight: 600`
  - Body: `0.9375rem` (`15px`), `line-height: 1.6`
  - Caption / Meta: `0.75rem` (`12px`), `font-weight: 500`

---

## 4. Layout & Spacing System
- **Radius**:
  - Inputs / Buttons / Badges: `8px` (`rounded-lg`)
  - Cards / Panels: `12px` (`rounded-xl`)
  - Modals / Drawers: `16px` (`rounded-2xl`)
- **Shadows**: Minimal hairline borders preferred; subtle elevation `0 1px 2px rgba(15, 23, 42, 0.04)` for cards and `0 12px 32px rgba(15, 23, 42, 0.08)` for popovers/modals.
- **Page Layouts (Distinct per Surface)**:
  1. **Public Landing Page**: Editorial top nav, focused hero with live interactive preview card, 3-column capability grid, workflow showcase, footer.
  2. **App Shell (Student)**: Collapsible `248px` left sidebar + `60px` top utility bar (global search `Cmd/Ctrl+K`, notifications, theme toggle, user menu) + responsive fluid content area.
  3. **PDF Reader**: Distraction-free full-height split view — top reader toolbar (zoom, page nav, search, bookmark, download) + main PDF canvas + collapsible right panel for annotations & AI document chat.
  4. **Real-Time Chat**: 3-pane Slack/Linear-inspired messaging layout — conversation list, active message stream with typing/read receipts, optional thread/info drawer.
  5. **Admin Console**: High-density operational layout with KPI summary strip, moderation queue tabs, audit log table, and entity management drawers.

---

## 5. Accessibility & Interaction Standards
- Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`).
- Visible `:focus-visible` outline (`2px solid var(--brand-accent)`).
- Every button, tab, filter, and form control triggers real state/API behavior.
- Loading skeletons (`Skeleton`) for async lists/cards, structured `EmptyState` components with clear primary actions, and `ErrorState` with retry triggers.
