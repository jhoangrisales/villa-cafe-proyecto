---
name: ui-ux-pro-max
description: >-
  Master guide for elite UI/UX design, visual hierarchy, mobile-first ergonomics, design systems,
  micro-interactions, accessibility (WCAG), and conversion-optimized e-commerce experiences.
  Use when creating, redesigning, auditing, or polishing web interfaces, landing pages, or mobile web applications.
---

# UI/UX Pro Max: Master Design & Frontend Engineering Framework

A comprehensive, production-tested manual for crafting modern, accessible, and delightful digital experiences.

---

## 1. Visual Hierarchy & Spatial Architecture

### The 8pt / 4pt Spatial Grid
- Always use increments of **4px / 8px** for layout spacing:
  - `space-1`: 4px (micro gaps, tight tag paddings)
  - `space-2`: 8px (small element gap, inline badges)
  - `space-3`: 12px (form input inner padding, compact cards)
  - `space-4`: 16px (standard component padding, base margins)
  - `space-6`: 24px (card inner padding, section spacing mobile)
  - `space-8`: 32px (container gaps, desktop component spacing)
  - `space-12`: 48px (hero vertical paddings)
  - `space-16`: 64px (major section gutters)

### Eye-Scanning Patterns (F & Z Layouts)
- **F-Pattern (Content/Reading heavy):** Anchor key value propositions, headings, and filter triggers along the top and left margins.
- **Z-Pattern (Hero & Landing pages):** Logo top-left → Navigation top-center → Primary CTA top-right → Hero visual center → Final conversion button bottom-center/bottom-right.

### Container & Card Principles
- Maximum reading line length: **60 to 75 characters** for optimal readability (`max-width: 65ch`).
- Surface contrast: Clearly delineate background layers using subtle tints (e.g., `#ffffff` card on `#f8fafc` background) rather than heavy borders.
- Border radius consistency:
  - Tags & badges: `4px - 6px`
  - Buttons & Inputs: `8px - 12px`
  - Cards & Modals: `16px - 24px`
  - Floating pills: `9999px`

---

## 2. Color Science & Accessible Theming

### The 60-30-10 Rule
- **60% Dominant Foundation:** Background, canvas, whitespace (e.g., crisp white `#ffffff`, slate off-white `#f9fafb`).
- **30% Secondary Structure:** Cards, text hierarchy, dividers, subtle borders (slate grays `#1e293b`, `#475569`, `#e2e8f0`).
- **10% High-Contrast Accent (CTA):** Interactive triggers, primary buttons, price tags, attention magnets (e.g., brand coffee `#c26a3a`, emerald green `#25d366` for checkout).

### Contrast & Accessibility (WCAG 2.1 AA/AAA)
- Normal text: Minimum **4.5:1** contrast ratio against its background.
- Large text (18pt+ or 14pt bold): Minimum **3:1** contrast ratio.
- Non-text UI components & focus indicators: Minimum **3:1** contrast ratio.
- Avoid relying solely on color to convey state (always combine color with an icon or descriptive label, e.g., `❌ Error`, `✅ Éxito`).

---

## 3. Typography Mastery

### Fluid Font Sizing
- Use standard modular typography scales (Minor Third 1.2 or Major Second 1.125):
  - `Hero Title`: 2.2rem - 3.2rem (font-weight: 800 - 900)
  - `Section Title (H2)`: 1.5rem - 2rem (font-weight: 700 - 800)
  - `Card Title (H3)`: 1.1rem - 1.25rem (font-weight: 600 - 700)
  - `Body Text`: 0.9rem - 1rem (line-height: 1.5 - 1.6)
  - `Caption / Meta`: 0.75rem - 0.82rem (line-height: 1.4)

### Type Pairing Rules
- Pair an expressive, warm serif for branding/headings (`Playfair Display`, `Merriweather`) with a clean, geometric sans-serif for UI/body text (`Poppins`, `Inter`, `system-ui`).
- Limit font weights in production to 3 variants (e.g., Regular 400, Semi-Bold 600, Bold 800) to optimize load performance.

---

## 4. Mobile-First Ergonomics & Touch Targets

### Touch Target Sizing (The 44px Rule)
- Every tappable element (buttons, icon links, form checkboxes, dropdowns) must measure **at least 44x44px** in interactive hitbox area.
- Add touch padding (`padding: 10px 16px`) and spacing (`gap: 8px+`) between interactive siblings to prevent mis-taps.

### The Mobile Thumb Zone
- Place mission-critical actions (Cart view, Sticky Checkout Bar, Category filters) within the natural bottom third of the mobile screen (`bottom: 0` sticky bars).
- Avoid placing primary purchase CTAs exclusively at the top-right on screens wider than 380px.

---

## 5. Micro-Interactions, Feedback & Transitions

### Animation Physics
- Keep UI transitions between **150ms and 300ms** using natural easing (`cubic-bezier(0.4, 0, 0.2, 1)` or `ease-out`).
- Never animate heavy layout properties (`width`, `height`, `top`, `margin`); always animate composited GPU properties (`transform`, `opacity`, `backdrop-filter`).

### Immediate Feedback Loop
- **Hover:** Subtle elevation, background tint change, or scale shift (`transform: translateY(-2px);`).
- **Active / Press:** Tactile depression (`transform: scale(0.98);`).
- **Async Action / Success:** Toast notifications that slide in, remain readable for 2.5 - 3 seconds, and dismiss gracefully.

---

## 6. E-Commerce Conversion & Friction-Free Checkout

### Price & Cost Transparency
- Always display prices formatted to the local currency conventions (e.g., Colombian COP: `$3.000` with thousands separator).
- Zero-surprise checkout: Show breakdown of subtotal, delivery fee, and applicable discounts before asking the customer to confirm.

### Form Ergonomics
- Use contextual input types:
  - `type="tel"` for phone and WhatsApp numbers.
  - `type="number"` for quantities.
  - `autocomplete="address-line1"` for addresses.
- Auto-focus error fields and display inline validation messages.
- Provide sensible defaults (e.g., "Entrega a domicilio" pre-selected with estimated time).

---

## 7. Legal, Trust & Privacy Experience (Habeas Data & Cookies)

- **Privacy Transparency:** Present privacy policies in plain language in an easily accessible modal without navigating away from the purchase flow.
- **Explicit Consent:** A pre-checked or clearly visible checkbox adhering to local data protection laws (e.g., Ley 1581 de 2012 in Colombia).
- **Cookie & LocalStorage Banners:**
  - Float gracefully at the bottom with high contrast, rounded corners, and clear choices:
    - Primary CTA: "Aceptar todas"
    - Secondary CTA: "Solo necesarias"
    - Configuration: "Preferencias"
  - Persist consent in `localStorage` to never annoy returning visitors.
