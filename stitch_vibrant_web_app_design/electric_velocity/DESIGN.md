---
name: Electric Velocity
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#46464f'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#777680'
  outline-variant: '#c7c5d0'
  surface-tint: '#555a90'
  primary: '#555a90'
  on-primary: '#ffffff'
  primary-container: '#bdc2ff'
  on-primary-container: '#494e83'
  inverse-primary: '#bdc2ff'
  secondary: '#4648d4'
  on-secondary: '#ffffff'
  secondary-container: '#6063ee'
  on-secondary-container: '#fffbff'
  tertiary: '#00687a'
  on-tertiary: '#ffffff'
  tertiary-container: '#4cd7f6'
  on-tertiary-container: '#005b6b'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dfe0ff'
  primary-fixed-dim: '#bdc2ff'
  on-primary-fixed: '#101549'
  on-primary-fixed-variant: '#3d4276'
  secondary-fixed: '#e1e0ff'
  secondary-fixed-dim: '#c0c1ff'
  on-secondary-fixed: '#07006c'
  on-secondary-fixed-variant: '#2f2ebe'
  tertiary-fixed: '#acedff'
  tertiary-fixed-dim: '#4cd7f6'
  on-tertiary-fixed: '#001f26'
  on-tertiary-fixed-variant: '#004e5c'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display-lg:
    fontFamily: Sora
    fontSize: 48px
    fontWeight: '800'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Sora
    fontSize: 36px
    fontWeight: '800'
    lineHeight: 42px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Sora
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 48px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 64px
---

## Brand & Style

The brand identity centers on "Electric Velocity"—a fusion of high-performance technical precision and fluid, energetic motion. The system targets a forward-thinking, tech-savvy audience that values speed, innovation, and a premium aesthetic that feels both futuristic and approachable.

The design style is a hybrid of **Glassmorphism** and **Corporate Modern**. It utilizes the #BDC2FF surface as a light-drenched foundation, layering it with semi-transparent panels, vibrant neon accents, and sharp, high-contrast typography. The emotional response is one of clarity and kinetic energy; the interface should feel "charged" and ready for immediate action.

## Colors

This design system uses a distinctive base-heavy palette. The primary color, **#BDC2FF (Periwinkle Blue)**, acts as the global surface color rather than a mere accent, creating a unique, high-end "colored light" environment.

- **Primary Surface:** #BDC2FF. Used for backgrounds and large containers.
- **Electric Accent (Secondary):** #6366F1 (Indigo). Used for primary actions and state indicators to provide depth against the light base.
- **Velocity Accent (Tertiary):** #06B6D4 (Cyan). Used for data visualization, success states, and highlights.
- **Deep Neutral:** #0F172A (Slate 950). Used for all primary text and structural borders to ensure WCAG AA compliance against the lavender-blue base.
- **White:** #FFFFFF. Reserved for "Glass" overlays and card interiors to provide a sense of lift.

## Typography

The typography strategy emphasizes the "Electric" aspect through wide, geometric headlines and the "Velocity" aspect through clean, legible body text and technical labels.

- **Headlines:** Sora provides a futuristic, wide-set geometric look that feels premium and bold.
- **Body:** Hanken Grotesk offers a sharp, contemporary feel with high legibility for long-form content.
- **Labels/Data:** JetBrains Mono is used for micro-copy and data points to reinforce the technical, "engineered" nature of the design system.

Large display type should use tighter tracking to feel more impactful, while labels use expanded tracking for clarity at small sizes.

## Layout & Spacing

The design system utilizes a **Fluid Grid** with a 12-column structure for desktop and a 4-column structure for mobile. 

- **The 8px Rhythm:** All spacing (padding, margins, gaps) must be increments of 4px or 8px.
- **Vertical Air:** Use generous `xl` spacing (48px+) between major sections to prevent the lavender-blue base from feeling claustrophobic.
- **Safe Margins:** Maintain 64px side margins on desktop to center the focal point and 16px on mobile to maximize screen real estate.
- **Reflow:** On mobile, complex dashboard grids should collapse into a single-column stack, prioritizing "Action" components at the top of the viewport.

## Elevation & Depth

Depth in this design system is achieved through **Tonal Glassmorphism** rather than traditional black shadows.

1.  **Base Layer:** #BDC2FF (Solid).
2.  **Raised Layer:** White (#FFFFFF) at 40-60% opacity with a `20px` Backdrop Blur. This creates a "frosted" effect that lets the lavender base glow through.
3.  **Accent Elevation:** Primary actions use a deep indigo shadow (#6366F1 at 30% opacity) with a large blur radius (`16px`) and a `4px` vertical offset to simulate a glowing lift.
4.  **Borders:** Instead of heavy shadows, use `1px` inner borders (strokes) in #FFFFFF at 20% opacity on glass panels to define edges against the primary background.

## Shapes

The shape language is **Rounded**, favoring an approachable but structured look. 

- **Standard Elements:** 0.5rem (8px) corner radius for buttons and input fields.
- **Large Containers:** 1.5rem (24px) corner radius for cards and modal sheets.
- **Icons:** Use a 2px stroke weight with rounded caps and joins to match the typography's softness.
- **Active States:** When an item is selected, a "capsule" or pill-shaped indicator may be used for high-contrast visual feedback.

## Components

- **Buttons:** Primary buttons are solid #6366F1 with white text. Secondary buttons are "Glass" (white at 20% opacity) with #0F172A text and a sharp 1px border.
- **Chips:** Small, pill-shaped tags using #06B6D4 (Cyan) backgrounds at 15% opacity with #0F172A text for a "tech-tag" look.
- **Input Fields:** Semi-transparent white backgrounds (80% opacity) with #0F172A text. Focus states should swap the border to a 2px solid #6366F1 stroke.
- **Cards:** Glassmorphic panels with `backdrop-filter: blur(20px)` and white background at 50% opacity. Use #0F172A for headlines within cards to ensure maximum readability.
- **Lists:** Clean rows separated by #0F172A borders at 5% opacity. Use JetBrains Mono for "metadata" or timestamps within list items.
- **Progress Indicators:** Use #06B6D4 (Cyan) for progress bars to create a vibrant "charging" visual against the lavender base.