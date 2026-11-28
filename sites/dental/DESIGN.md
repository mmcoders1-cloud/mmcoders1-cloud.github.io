---
name: Aseman Dental
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1a1c1c'
  on-surface-variant: '#3d4947'
  inverse-surface: '#2f3131'
  inverse-on-surface: '#f1f1f1'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a60'
  primary: '#00685e'
  on-primary: '#ffffff'
  primary-container: '#008377'
  on-primary-container: '#f4fffb'
  inverse-primary: '#67d9c9'
  secondary: '#136964'
  on-secondary: '#ffffff'
  secondary-container: '#a4f0e9'
  on-secondary-container: '#1d706a'
  tertiary: '#4f5f5f'
  on-tertiary: '#ffffff'
  tertiary-container: '#677877'
  on-tertiary-container: '#f3fffe'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#85f6e5'
  primary-fixed-dim: '#67d9c9'
  on-primary-fixed: '#00201c'
  on-primary-fixed-variant: '#005048'
  secondary-fixed: '#a4f0e9'
  secondary-fixed-dim: '#89d4cd'
  on-secondary-fixed: '#00201e'
  on-secondary-fixed-variant: '#00504b'
  tertiary-fixed: '#d4e6e5'
  tertiary-fixed-dim: '#b8cac9'
  on-tertiary-fixed: '#0e1e1e'
  on-tertiary-fixed-variant: '#3a4a49'
  background: '#f9f9f9'
  on-background: '#1a1c1c'
  surface-variant: '#e2e2e2'
typography:
  headline-xl:
    fontFamily: beVietnamPro
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 56px
  headline-lg:
    fontFamily: beVietnamPro
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg-mobile:
    fontFamily: beVietnamPro
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 38px
  headline-md:
    fontFamily: beVietnamPro
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 34px
  body-lg:
    fontFamily: beVietnamPro
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 32px
  body-md:
    fontFamily: beVietnamPro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 28px
  label-md:
    fontFamily: beVietnamPro
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  caption:
    fontFamily: beVietnamPro
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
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
  lg: 48px
  xl: 80px
  container-max: 1200px
  gutter: 24px
---

## Brand & Style

The design system is centered on the intersection of medical precision and serene comfort. It caters to a premium dental clinic audience in an RTL (Right-to-Left) context, prioritizing trust, cleanliness, and a high-end patient experience.

The design style follows **Modern Minimalism** with a **Tactile** edge. It utilizes expansive white space to reduce "dental anxiety" and employs soft, layered surfaces to create a sense of approachability. Every interaction should feel intentional and calm, utilizing subtle transitions and a light, airy aesthetic that mirrors a sterile yet welcoming clinical environment.

## Colors

The palette is rooted in medical professionality.
- **Primary (#009688):** Used for key actions, primary buttons, and critical branding elements. It represents health and hygiene.
- **Secondary & Tertiary:** Used for background accents, subtle highlights, and softening the UI. These colors create the "Mint" atmosphere that defines the clinic's calm character.
- **Neutrals:** Soft grays are used for structural dividers and background layering to prevent the starkness of pure white while maintaining high legibility.
- **Success/Error:** Use standard green and red only for functional feedback, keeping them desaturated to match the overall soft tone.

## Typography

This design system uses **beVietnamPro** as the Latin equivalent for UI tokens, while the implementation must prioritize a high-quality Persian font like **Vazirmatn** for all Farsi text.

- **RTL Alignment:** All text must be right-aligned by default. 
- **Hierarchy:** Use heavy weights for headlines to establish clear information architecture.
- **Legibility:** Line heights are slightly increased (1.6x - 1.8x for body text) to accommodate the visual complexity of the Persian script and ensure a relaxed reading experience.
- **Numeric Display:** Prices and times should use standard Persian numerals where appropriate to maintain stylistic consistency.

## Layout & Spacing

The layout utilizes a **12-column Fluid Grid** for desktop and a **4-column Fluid Grid** for mobile devices. 

- **Horizontal Rhythm:** Standard margins are 24px on mobile and 48px+ on desktop to ensure content breathes.
- **RTL Flow:** The grid logic is flipped; Column 1 begins on the right. Sidebars, navigation icons, and back buttons must reflect the right-to-left directional flow.
- **Vertical Spacing:** Significant vertical padding (`xl`) is used between major sections (e.g., Services to Testimonials) to maintain the premium, uncluttered feel.

## Elevation & Depth

This design system uses **Ambient Shadows** to create a sense of physical layering without harshness. 

- **Surface Levels:** 
  - Level 0: The background (#FFFFFF or #F5F5F5).
  - Level 1: Service cards and input fields. Use a very soft, diffused shadow (0px 10px 30px rgba(0, 0, 0, 0.04)).
  - Level 2: Modals and floating action buttons. Use a deeper shadow (0px 20px 40px rgba(0, 150, 136, 0.08)) to pull the element forward.
- **Interaction:** On hover, cards should subtly lift (increased shadow spread) or shift slightly upward to provide tactile feedback.

## Shapes

The shape language is extremely soft and organic.
- **Components:** Standard buttons and inputs use `rounded-lg` (16px).
- **Cards & Containers:** Primary containers like service cards and booking sections use `rounded-xl` (24px).
- **Imagery:** Medical photos and portraits should always feature a soft radius or be contained within organic, rounded masks to avoid a "sharp/clinical" feel.

## Components

### Buttons
Primary buttons are high-contrast (#009688) with white text. Secondary buttons use a light mint background (#E0F2F1) with primary-colored text. All buttons feature 24px horizontal padding to maintain a substantial, premium feel.

### Service Cards
Cards use a Level 1 elevation with a white background. They include an icon or small image at the top-right (RTL), followed by a bold headline and a brief description. The transition on hover should be a soft scale-up (1.02x).

### Booking Inputs
Inputs use a light gray stroke or a soft #F5F5F5 fill. The focus state is defined by a 2px primary color border and a soft teal outer glow. Error states must include a clear icon to assist with accessibility.

### Trust Badges & Interactive Map
- **Trust Badges:** Minimalist icons (e.g., ISO certifications, doctor credentials) placed in a horizontal row, utilizing the secondary color for icons.
- **Map Component:** A custom-styled map with desaturated colors and primary-colored custom pins. The map container should follow the `rounded-xl` corner rule.

### Navigation
The navigation bar is sticky with a backdrop-blur effect (glassmorphism). Logo sits on the right, and navigation links/CTA sit on the left (RTL).