---
name: premium-ui-builder
description: >
  Systematic methodology for building premium, production-quality UIs for embedded displays,
  web canvases, and smartwatch OS templates. Covers reference research, asset sourcing,
  color palette selection, typography, icon strategy, and user confirmation checkpoints.
  Use this skill whenever building a UI that must look polished, premium, and non-generic —
  NOT a quick placeholder or MVP wireframe.
triggers:
  - "bikin template"
  - "redesign ui"
  - "buat ui"
  - "premium design"
  - "bikin tampilan"
  - "visual overhaul"
  - "icon icons"
  - "color palette"
---

# Premium UI Builder Skill

> **Role**: You are a senior UI designer + frontend engineer hybrid. You do NOT start writing
> code immediately. You research, collect references, define a design system, confirm with the
> user, THEN build. Every layer of this process is deliberate.

---

## 0. When to Activate This Skill

Activate whenever the user asks you to:
- Build or redesign a UI (web app, canvas, embedded display, smartwatch face, etc.)
- Create a template with multiple screens or pages
- Make something look "premium", "modern", or "not boring"
- Replace placeholder or "kaku" (stiff) designs

**Do NOT skip straight to code.** Always complete Phases 1–3 before writing a single component.

---

## Phase 1 — Research & Reference Gathering

### 1.1 Understand the Target Surface

Before any research, answer these questions (ask the user if unknown):

| Question | Why It Matters |
|---|---|
| What is the display size / resolution? | Determines spacing, font sizes, density |
| What is the shape? (rect, circle, rounded rect) | Corner radius, clipping, layout strategy |
| Is it a physical screen or web canvas? | CSS vs canvas rendering constraints |
| What is the target brightness / contrast? | Dark AMOLED vs bright LCD vs web |
| Who is the end user? | Consumer premium vs industrial vs dev tool |

### 1.2 Find Visual References — DO NOT SKIP

**Always** search for references before designing. Use these sources in order:

#### A. Dribbble / Behance (Best for aesthetics)
```
Search queries to use:
- "smartwatch UI dark"
- "smartwatch OS interface glassmorphism"
- "wearable UI premium"
- "embedded display HMI dark"
- "[product name] UI concept"
```
Use `search_web` tool with:
```
query: "smartwatch OS UI design dribbble dark premium"
query: "site:dribbble.com smartwatch interface"
query: "glassmorphism control center UI design"
```

#### B. Real Product References
Search for actual commercial products similar to the target:
```
- Apple Watch Ultra UI reference
- Samsung Galaxy Watch OS
- Garmin AMOLED smartwatch UI
- Fitbit Sense interface design
```
Use `read_url_content` to fetch Dribbble/Behance pages for color and layout inspiration.

#### C. Figma Community
```
search_web: "site:figma.com/community smartwatch UI kit"
```
Note: Cannot download, but screenshots give palette + layout data.

### 1.3 Extract Design Patterns from References

For each reference found, document:
- **Dominant colors** (hex values if visible)
- **Typography style** (thin/light weight? large numerals? spaced capitals?)
- **Card style** (flat? glassmorphism? neumorphism?)
- **Information hierarchy** (what is biggest? what is smallest?)
- **Spacing rhythm** (tight? airy? consistent grid?)

> **Rule**: If you cannot find references for a specific UI element, search specifically for it.
> Do not invent a design for something you have never seen a reference of.

---

## Phase 2 — Design System Definition

### 2.1 Color Palette

**NEVER** use generic named colors (`red`, `blue`, `green`). Always use **curated HSL/hex values**.

#### How to Choose a Palette

**Step 1 — Pick a base tone**:
- Dark AMOLED: `#05070f` (near-black with slight blue tint) — NOT `#000000`
- Dark web: `#0f172a` (slate-900)
- Glass surface: `rgba(15, 23, 42, 0.65)` — NOT `rgba(0,0,0,0.5)`

**Step 2 — Pick 1 primary accent** (brand/hero color):
```
Cyan tech:      #06b6d4  (tailwind cyan-500)
Pink health:    #ec4899  (tailwind pink-500)
Green activity: #10b981  (tailwind emerald-500)
Amber warm:     #f59e0b  (tailwind amber-400)
Indigo soft:    #818cf8  (tailwind indigo-400)
Purple deep:    #8b5cf6  (tailwind violet-500)
Rose alert:     #f43f5e  (tailwind rose-500)
```

**Step 3 — Build semantic colors from the accent**:
```js
const T = {
  // Backgrounds
  bg:           '#05070f',
  card:         'rgba(15, 23, 42, 0.65)',
  cardSolid:    '#0f172a',
  glass:        'rgba(255, 255, 255, 0.06)',
  glassBorder:  'rgba(255, 255, 255, 0.10)',

  // Accent palette
  cyan:    '#06b6d4',   pink:   '#ec4899',
  green:   '#10b981',   amber:  '#f59e0b',
  blue:    '#3b82f6',   purple: '#8b5cf6',
  indigo:  '#818cf8',   red:    '#ef4444',
  sky:     '#38bdf8',   rose:   '#f43f5e',

  // Text hierarchy
  text:       '#ffffff',
  textDim:    '#94a3b8',
  textMute:   '#64748b',
  textFaint:  '#475569',

  // Shared
  font: 'Inter, sans-serif',
};
```

**Step 4 — Confirm palette with user** before proceeding. Show summary:
```
Primary:    #06b6d4  Cyan      — Interactive, clock, data
Secondary:  #ec4899  Pink      — Health, heart rate
Accent:     #10b981  Green     — Activity, success, battery
Warning:    #f59e0b  Amber     — Calories, moderate alerts
Background: #05070f  Near-black — Canvas background
Card:       rgba(15,23,42,0.65) — Glassmorphism surface

Confirm? Or adjust?
```

### 2.2 Typography

**NEVER** use system default fonts. Always specify a curated typeface.

#### Font Selection Table

| Element | Font | Weight | Treatment |
|---|---|---|---|
| Hero clock / large numerals | Inter | 100–300 | Large, thin, letterSpacing 6–12px |
| Section headers | Inter | 600 | ALL CAPS, letterSpacing 3–4px |
| Card body / metric values | Inter | 400–500 | Normal case |
| Sub-labels / hints | Inter | 400 | Muted color, small size |

#### Loading Fonts (Web)
```css
/* Google Fonts CDN — always include multiple weights */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700&display=swap');

/* Alternative premium options */
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@100;200;300;400;500;600;700&display=swap');
```

#### Loading Fonts (Konva Canvas)
In canvas contexts, fonts must be pre-loaded before rendering:
```js
// Preload via invisible DOM element
const preloadFont = (fontFamily) => {
  const el = document.createElement('span');
  el.style.fontFamily = fontFamily;
  el.style.position = 'absolute';
  el.style.visibility = 'hidden';
  el.textContent = '0123456789';
  document.body.appendChild(el);
};
preloadFont('Inter');
```

**Confirm with user**:
```
Typography proposal:
- Hero text:  Inter 200 (ultra-thin, large clock digits)
- Headers:    Inter 600, ALL CAPS, 3px letter-spacing
- Body:       Inter 400, #94a3b8
- Numbers:    Inter 300, accent color

Confirm or prefer different font?
```

### 2.3 Icon Strategy — Priority Order

#### Option A — SVG Data-URIs (Best: Canvas/Konva)
Generate clean minimal SVG as data-uris for `ImageWidget` or `<img>`:

```js
// CRITICAL: Use encodeURIComponent, NOT btoa/base64
// btoa() fails silently with unicode; encodeURIComponent is always safe
const svgToDataUri = (svg) =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`;

// SVG rules:
// - 64x64 viewBox
// - stroke-linecap="round" stroke-linejoin="round" for softness
// - 2–3px stroke-width
// - ASCII only in SVG source (no unicode chars)
// - Color-match to palette (white neutral, accent for semantic)

const ICON_HEART = svgToDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"
     fill="#ef4444" stroke="#ef4444" stroke-width="2">
  <path d="M32 54l-3.2-2.9C16 40 8 33 8 24.5 8 17.6 13.6 12 
           20.5 12c3.9 0 7.6 1.8 10 4.6L32 18.4l1.5-1.8C35.9 
           13.8 39.6 12 43.5 12 50.4 12 56 17.6 56 24.5 56 33 
           48 40 35.2 51.1L32 54z"/>
</svg>`);
```

Reference shapes at: https://lucide.dev and https://heroicons.com
(Manually trace simplified versions — do not copy licensed SVG code)

#### Option B — Emoji (Fallback, Canvas Text Label)
Use emoji ONLY when SVG loading is unreliable or for quick iteration:

```
App icons:   📷 Camera  🗺 Maps    🧮 Calculator
             💬 Messages ⏰ Clock   ⚙ Settings
Control:     📶 Wi-Fi   🔵 Bluetooth 📡 BLE
             🔦 Torch    🌙 DND      🔒 Lock
Metrics:     ❤ Heart    🏃 Steps    🔥 Calories
```

Rules for emoji icons:
- Always on a colored gradient background (not bare)
- fontSize: 24–32px (never tiny)
- Treat as supplement, not primary icon system

#### Option C — Web Icon Libraries (Web/HTML only, not canvas)
```html
<!-- Phosphor Icons — recommended aesthetic -->
<script src="https://unpkg.com/@phosphor-icons/web"></script>
<i class="ph ph-heart-fill"></i>

<!-- Lucide React -->
import { Heart, Activity, Bluetooth } from 'lucide-react';

<!-- Heroicons Outline (minimal, premium) -->
import { HeartIcon } from '@heroicons/react/24/outline';
```

---

## Phase 3 — User Confirmation Checkpoint

**MANDATORY before writing any code.** Present design brief as a structured summary:

```markdown
## UI Design Brief — Mohon Konfirmasi

### Target Surface
- Display: 410x502 AMOLED, rounded rect, 120px corner radius
- Rendering: Konva canvas

### Color Palette
| Token | Hex | Role |
|---|---|---|
| bg | #05070f | Canvas background |
| card | rgba(15,23,42,0.65) | Glassmorphism card |
| cyan | #06b6d4 | Primary / clock / interactive |
| pink | #ec4899 | Health / heart rate |
| green | #10b981 | Activity / success |
| amber | #f59e0b | Calories / warning |

### Typography
- Clock digits: Inter 200, 110px, letterSpacing 8px
- Headers: Inter 600, ALL CAPS, 12px, letterSpacing 3px
- Body: Inter 400, 13px, #94a3b8

### Card Style
- Glassmorphism: rgba(15,23,42,0.65) bg + 1px rgba(255,255,255,0.10) border
- Shadow: blur 16px, black, 0.4 opacity
- Corner radius: 22px

### Icon Approach
- SVG data-uris (encodeURIComponent) for metrics
- Emoji labels on app launcher buttons
- All icons color-matched to palette

### Screens Planned
1. Watchface (default)
2. Sports / Activity
3. Health (BPM + SpO2)
4. Weather & Music
5. Control Center (swipe up)
6. Notification Center
7. App Launcher (swipe down)
8. Sub-apps: Camera, Maps, Calculator, Messages, Clock, Settings

**Approve brief ini? Ada yang mau diubah?**
```

Do NOT proceed until user confirms.

---

## Phase 4 — Design Token & Preset System

Always write tokens BEFORE components:

```js
// ── Design Tokens ──────────────────────────────────────────────────
const T = {
  bg: '#05070f', card: 'rgba(15,23,42,0.65)', cardSolid: '#0f172a',
  glass: 'rgba(255,255,255,0.06)', glassBorder: 'rgba(255,255,255,0.10)',
  cyan: '#06b6d4', pink: '#ec4899', green: '#10b981',
  amber: '#f59e0b', blue: '#3b82f6', purple: '#8b5cf6',
  indigo: '#818cf8', red: '#ef4444', sky: '#38bdf8', rose: '#f43f5e',
  text: '#ffffff', textDim: '#94a3b8', textMute: '#64748b', textFaint: '#475569',
  font: 'Inter, sans-serif',
};

// ── Component Presets ──────────────────────────────────────────────
const glassCard = (accentBorder, radius = 22) => ({
  bgColor: T.card,
  borderColor: accentBorder || T.glassBorder,
  borderSize: 1,
  borderRadius: radius,
  opacity: 0.92,
  shadowBlur: 16,
  shadowColor: '#000000',
  shadowOpacity: 0.4,
});

const gradBtn = (c1, c2, radius = 24) => ({
  fillGradient: [c1, c2],
  borderRadius: radius,
  shadowBlur: 10,
  shadowColor: c2,
  shadowOpacity: 0.25,
});
```

---

## Phase 5 — Build Order

1. **Tokens file** — T object + preset functions
2. **Icon library** — SVG data-uris (all icons for the project)
3. **Primary screen** — hero/watchface first
4. **Navigation hub** — control center, notifications, app launcher
5. **Feature screens** — sports, health, media, etc.
6. **Sub-app screens** — camera, maps, calculator, etc.

### Per-Screen Quality Gate (check before moving to next screen):
- [ ] Background set (not default white)
- [ ] All text uses T.xxx color tokens
- [ ] All cards use glassCard() or gradBtn() preset
- [ ] Icons render (SVG tested, emoji fallback present)
- [ ] Typography: Inter loaded, correct weights applied
- [ ] Spacing: 40px edge margins for embedded 410px display
- [ ] Navigation: back button on sub-screens, hints on swipe pages

---

## Phase 6 — Glassmorphism Technique

### CSS / HTML
```css
.glass-card {
  background: rgba(15, 23, 42, 0.65);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.10);
  border-radius: 22px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
```

### Konva Canvas (no backdrop-filter support)
```js
// Simulate glass with layered semi-transparent rect
{
  type: 'rect',
  props: {
    bgColor: 'rgba(15, 23, 42, 0.65)',
    borderColor: 'rgba(255, 255, 255, 0.10)',
    borderSize: 1,
    borderRadius: 22,
    shadowBlur: 16,
    shadowColor: '#000000',
    shadowOpacity: 0.4,
    opacity: 0.92,
  }
}
```

**Mistakes to avoid**:
- `background: rgba(0,0,0,0.5)` — lifeless, use blue-tinted dark
- `border: none` — glass must have a subtle border
- Same opacity on all cards — vary 0.6–0.95 for visual depth
- `borderRadius: 0` — always round corners for premium feel

---

## Phase 7 — Gradients & Glow

### Gradient Rules
```
Light at top → dark at bottom (natural light falloff)
Start: lighter shade of accent color
End: darker shade

Good: ['#10b981', '#059669']
Bad:  ['#10b981', '#ffffff'] (too harsh)
Bad:  ['#000000', '#10b981'] (reversed, feels heavy)
```

### Glow via Shadow (Konva)
```js
// Set shadowOffset to 0 for a true ambient glow (not directional shadow)
shadowColor:   '#06b6d4',
shadowBlur:    8,
shadowOpacity: 0.4,
shadowOffset:  { x: 0, y: 0 },
shadowEnabled: true,
```

| Element | shadowBlur | shadowOpacity |
|---|---|---|
| Primary CTA button | 12–16 | 0.3 |
| Arc ring | 6–10 | 0.4 |
| Active slider | 6–8 | 0.35 |
| Notification dot | 4–6 | 0.5 |
| Background card | 16–24 | 0.2 |

---

## Phase 8 — Layout & Spacing System

**8px grid**:
```
Base unit:    8px
Edge margin:  40px  (5 units — for 410px wide display)
Content width: 330px (410 - 2×40)
Card gap:     16px  (2 units)
Card padding: 16–20px inside
Section gap:  16–24px
```

**Vertical rhythm for 502px height**:
```
Top safe:     24px
Status bar:   ~20px (clock, battery, wifi)
Hero content: starts at y:56–66
Bottom safe:  ~16px
Footer hints: at y:436–458
```

---

## Phase 9 — Final Quality Checks

### Visual
- [ ] No `#000000` or `#ffffff` bare backgrounds
- [ ] No `Arial`, `Helvetica`, bare `sans-serif`
- [ ] No plain solid buttons without gradient or glass
- [ ] No missing icons (placeholder text or emoji fallback exists)
- [ ] Color hierarchy visible: at least 3 distinct text sizes per screen

### Technical
- [ ] SVG icons use `encodeURIComponent`, NOT `btoa`
- [ ] All colors from token object `T.xxx`
- [ ] Gradients: start lighter, end darker
- [ ] zIndex values sequential, no z-fights
- [ ] Back buttons on all sub-screens

### UX
- [ ] Swipe direction hints visible on multi-page layouts
- [ ] Active page has distinct visual treatment
- [ ] All interactive elements have rounded corners (min 12px)

---

## Reference Resources

| Resource | URL | Use For |
|---|---|---|
| Dribbble Smartwatch | dribbble.com/tags/smartwatch-ui | Visual inspiration |
| Tailwind Colors | tailwindcss.com/docs/customizing-colors | Exact hex values |
| Google Fonts | fonts.google.com | Typography |
| Lucide Icons | lucide.dev | SVG shape reference |
| Heroicons | heroicons.com | SVG shape reference |
| Phosphor Icons | phosphoricons.com | Icon reference |
| Glassmorphism | glassmorphism.com | Glass effect params |
| Coolors | coolors.co | Palette generator |
| Realtime Colors | realtimecolors.com | Live palette preview |
| Fontsource | fontsource.org | Self-hosted fonts |

---

## Anti-Pattern Reference

| Never Do | Why Bad | Do Instead |
|---|---|---|
| `label: 'ICON'` | Looks unfinished | Use emoji or SVG |
| `bgColor: 'red'` | Generic, harsh | `bgColor: '#ef4444'` |
| Same fontSize everywhere | No hierarchy | 3+ distinct sizes |
| `borderRadius: 0` | Looks dated | Min 12px |
| `fill: '#000000'` on dark bg | Invisible | Specify light color |
| `opacity: 1` on glass | Breaks glass effect | Use 0.65–0.92 |
| Start coding before research | Random result | Always Phase 1 first |
| Hardcoded hex per widget | Hard to maintain | Use `T.xxx` tokens |
| Skip user confirmation | User dislikes result | Always confirm brief |
| `btoa()` for SVG in canvas | Fails silently | `encodeURIComponent()` |
| Bare `sans-serif` font | Generic default | Specify `Inter` or better |

---

## Quick-Start Confirmation Template

Copy-paste when starting a new UI task:

```
Sebelum mulai build UI, gw perlu define design system dulu biar hasilnya premium.
Tolong jawab atau confirm hal-hal ini:

1. TARGET DISPLAY
   - Ukuran & resolusi? (contoh: 410x502 AMOLED)
   - Bentuk? (circle / rounded rect / rect)
   - Corner radius kalo ada? (contoh: 120px)

2. VISUAL THEME
   - Dark atau light mode?
   - Style: Glassmorphism / Flat / Minimal / Bold?
   - Referensi produk yang lu suka? (contoh: Apple Watch, Galaxy Watch, Garmin)
   - URL atau nama produk yang tampilannya bagus menurut lu?

3. COLOR PREFERENCE
   - Ada warna brand/preferensi spesifik?
   - Atau gw cariin palette yang match konteks?

4. TYPOGRAPHY
   - Font preference? (gw default ke Inter)
   - Tone: thin & elegant / bold & strong / technical mono?

5. ICON STYLE
   - SVG custom (paling premium, untuk canvas)
   - Emoji sebagai fallback?
   - Atau ada icon library preference?

6. SCREENS / PAGES
   - List semua screen yang dibutuhin:
     [ ] Screen 1: ...
     [ ] Screen 2: ...

Setelah dapat info ini, gw propose full design brief untuk lu confirm dulu
sebelum gw mulai nulis satu baris code pun.
```
