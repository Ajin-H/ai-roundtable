---
name: Luminous Glassmorphism
colors:
  surface: '#fcf8ff'
  surface-dim: '#dad6ff'
  surface-bright: '#fcf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f2ff'
  surface-container: '#efebff'
  surface-container-high: '#e9e5ff'
  surface-container-highest: '#e3dfff'
  on-surface: '#181445'
  on-surface-variant: '#494454'
  inverse-surface: '#2d2a5b'
  inverse-on-surface: '#f3eeff'
  outline: '#7b7486'
  outline-variant: '#cbc3d7'
  surface-tint: '#6d3bd7'
  primary: '#6b38d4'
  on-primary: '#ffffff'
  primary-container: '#8455ef'
  on-primary-container: '#fffbff'
  inverse-primary: '#d0bcff'
  secondary: '#b4136d'
  on-secondary: '#ffffff'
  secondary-container: '#fd56a7'
  on-secondary-container: '#600037'
  tertiary: '#994100'
  on-tertiary: '#ffffff'
  tertiary-container: '#c05400'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e9ddff'
  primary-fixed-dim: '#d0bcff'
  on-primary-fixed: '#23005c'
  on-primary-fixed-variant: '#5516be'
  secondary-fixed: '#ffd9e4'
  secondary-fixed-dim: '#ffb0cd'
  on-secondary-fixed: '#3e0022'
  on-secondary-fixed-variant: '#8c0053'
  tertiary-fixed: '#ffdbca'
  tertiary-fixed-dim: '#ffb690'
  on-tertiary-fixed: '#341100'
  on-tertiary-fixed-variant: '#783200'
  background: '#fcf8ff'
  on-background: '#181445'
  surface-variant: '#e3dfff'
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  h1:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  h2:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.02em
  caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 24px
  lg: 40px
  xl: 64px
  container-padding: 24px
  gutter: 16px
---

## Brand & Style

The design system is centered on a "Luminous Glassmorphism" aesthetic, blending the clarity of modern minimalism with the depth of multi-layered translucent surfaces. It is designed to evoke a sense of weightlessness, optimism, and technological sophistication. 

The visual narrative relies on the interaction between vibrant, fluid background gradients and frosted foreground panels. By utilizing high-diffusion backdrop blurs and subtle inner borders, the UI achieves a "physical light" quality that feels both premium and approachable. This system is tailored for high-end consumer applications, creative tools, or forward-thinking SaaS platforms that prioritize emotional resonance alongside functional clarity.

## Colors

The palette is anchored by a sophisticated trio of pastel-inspired hues: a vibrant Violet (Primary), a soft Rose (Secondary), and a warm Apricot (Tertiary). These colors should primarily appear in accents, active states, and as part of the dynamic mesh gradients that sit behind the UI layers.

The functional background is not a solid color but a soft, luminous gradient. Neutral tones are pushed toward deep indigo and charcoal rather than pure black to maintain the "airy" professional feel. Transparency is a core functional color; the "Glass Surface" token must always be paired with a heavy backdrop blur to ensure text legibility and depth.

## Typography

This design system utilizes **Plus Jakarta Sans** across all levels to maintain a friendly yet geometric and modern tone. The typography strategy relies on clear scale transitions and generous line heights to enhance the "airy" feel.

Headlines should use tighter letter spacing and heavier weights to anchor the composition against the soft, blurred backgrounds. Body text is kept clean and legible with a standard weight, while labels and captions use slightly increased tracking and medium-to-semibold weights to ensure they don't get lost in the glass textures.

## Layout & Spacing

The layout follows a fluid grid system with an emphasis on "breathing room." Elements are spaced using an 8pt rhythmic scale. A 12-column grid is standard for desktop, but the defining characteristic of the layout is the use of oversized margins (Container Padding) which allow the background gradients to frame the content.

Components should rarely touch the edges of the viewport. Use wide gutters to maintain the distinction between individual glass panels. In mobile views, prioritize vertical stacking with 16px to 24px of horizontal padding to ensure the "floating" effect remains intact.

## Elevation & Depth

Depth is the cornerstone of this design system. It is achieved through three specific layers:

1.  **The Canvas:** A vibrant mesh gradient with slow, organic movement (if animated).
2.  **The Glass Layer:** Semi-transparent white surfaces (`rgba(255, 255, 255, 0.65)`) with a `backdrop-filter: blur(30px)`. These layers must have a 1px solid or semi-transparent white inner border to simulate the edge of a glass sheet.
3.  **The Shadow:** Soft, highly diffused drop shadows. Use a "tinted shadow" approach—instead of pure black, use a low-opacity version of the primary or neutral color (e.g., `rgba(30, 27, 75, 0.08)`) with a high blur radius (40px+) and a moderate Y-offset (20px+).

Higher elevation levels are represented by increasing the backdrop blur intensity and increasing the shadow spread, rather than changing the background color.

## Shapes

The shape language is consistently soft and organic. A base radius of 16px (`rounded-lg`) is the standard for cards and primary containers. Smaller elements like chips or tags should use pill-shaped (fully rounded) geometry. 

Avoid sharp corners entirely, as they conflict with the fluid, luminous nature of the design. The generous rounding helps the glass panels feel like polished, physical objects. For oversized hero cards or bottom sheets, radii may be increased to 32px to emphasize the "soft" brand personality.

## Components

**Buttons**
Primary buttons use a solid-to-vibrant gradient or the primary violet color with a slight outer glow. Secondary buttons use the glass style (translucent white with blur) and a subtle border. All buttons should have a minimum height of 48px and fully rounded (pill) corners.

**Cards**
The standard container for all content. Cards must feature the backdrop blur and the subtle inner white stroke. Shadows should be extra-diffused to make cards appear as if they are floating in a luminous space.

**Inputs**
Fields are translucent with a 1px border that becomes more opaque or changes to the primary color on focus. Labels sit outside the field in a semibold weight for maximum clarity.

**Chips & Tags**
Small, pill-shaped elements with semi-transparent fills. Use these for categories or status indicators, often with a small icon to provide visual weight.

**Navigation**
The navigation bar should be a "floating" glass element rather than pinned to the top of the screen, reinforcing the multi-layered depth of the system.