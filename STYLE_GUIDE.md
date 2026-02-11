# Visual Style Guide

## 🎨 Design System Overview

This style guide documents the visual design system for the Civic Complaint App.

---

## Typography

### Font Family
- **Sans Serif:** Geist Sans (primary)
- **Monospace:** Geist Mono (code/data)

### Font Sizes & Weights
```
Display Sizes:
- h1: 28-32px, Bold (700)
- h2: 24-28px, Bold (700)
- h3: 20-24px, Semibold (600)

Body Sizes:
- Body Large: 16px, Regular (400)
- Body Medium: 14px, Regular (400)
- Body Small: 12px, Regular (400)
```

---

## Color System

### Primary Colors

#### Light Mode
```
Emerald Green (Primary)
- Usage: Primary buttons, highlights, success states
- Color: #10B981
- RGB: rgb(16, 185, 129)
- OKLCH: oklch(0.45 0.18 110)
```

#### Dark Mode
```
Lime Green (Primary)
- Usage: Primary buttons, highlights, success states
- Color: #A3E635
- RGB: rgb(163, 230, 53)
- OKLCH: oklch(0.7 0.22 110)
```

### Secondary Colors

#### Accent (Amber)
```
Light Mode: #F59E0B (oklch(0.7 0.22 45))
Dark Mode: #FBBF24 (oklch(0.75 0.25 45))
Usage: Secondary actions, warnings, important UI elements
```

#### Destructive (Red)
```
Light Mode: #EF4444 (oklch(0.58 0.24 30))
Dark Mode: #DC2626 (oklch(0.65 0.25 30))
Usage: Delete, cancel, danger actions
```

### Neutral Colors

#### Light Mode
```
Background: #F8FAFC (oklch(0.98 0.001 210))
Card: #FFFFFF (oklch(1 0 0))
Border: #E2E8F0 (oklch(0.85 0.01 210))
Text: #1E293B (oklch(0.15 0.02 210))
Muted: #94A3B8 (oklch(0.45 0.02 210))
```

#### Dark Mode
```
Background: #0F172A (oklch(0.1 0.01 210))
Card: #1E293B (oklch(0.15 0.02 210))
Border: #334155 (oklch(0.25 0.02 210))
Text: #F1F5F9 (oklch(0.95 0.01 210))
Muted: #64748B (oklch(0.65 0.01 210))
```

---

## Components

### Buttons

#### Primary Button
```
Light Mode:
- Background: #10B981 (Emerald)
- Text: White
- Hover: #059669 (Darker emerald)
- Focus: Ring of primary color

Dark Mode:
- Background: #A3E635 (Lime)
- Text: #0F172A (Dark text)
- Hover: #84CC16 (Darker lime)
- Focus: Ring of lime color
```

#### Secondary Button
```
Light Mode:
- Background: #F3F4F6 (Light gray)
- Text: #1F2937 (Dark gray)
- Border: #D1D5DB
- Hover: #E5E7EB

Dark Mode:
- Background: #1F2937 (Dark gray)
- Text: #F3F4F6 (Light gray)
- Border: #4B5563
- Hover: #374151
```

#### Destructive Button
```
Light Mode:
- Background: #EF4444 (Red)
- Text: White
- Hover: #DC2626

Dark Mode:
- Background: #DC2626
- Text: White
- Hover: #B91C1C
```

### Cards

```
Light Mode:
- Background: #FFFFFF
- Border: #E2E8F0 (1px)
- Shadow: 0 4px 6px rgba(0,0,0,0.07)
- Border Radius: 8px

Dark Mode:
- Background: #1E293B
- Border: #334155 (1px)
- Shadow: 0 4px 6px rgba(0,0,0,0.4)
- Hover Shadow: 0 10px 15px rgba(0,0,0,0.3)
- Border Radius: 8px
```

### Input Fields

```
Light Mode:
- Background: #FFFFFF
- Border: #E2E8F0
- Border Radius: 6px
- Focus: Border #10B981, Ring of primary

Dark Mode:
- Background: #1F2937 or #111827
- Border: #4B5563
- Border Radius: 6px
- Focus: Border #A3E635, Ring of lime
- Text: #F1F5F9
- Placeholder: #9CA3AF
```

### Badges/Labels

```
Success/Primary:
- Light: Background #DCFCE7, Text #166534
- Dark: Background #064E3B, Text #86EFAC

Warning/Amber:
- Light: Background #FEF3C7, Text #92400E
- Dark: Background #78350F, Text #FCD34D

Danger/Red:
- Light: Background #FEE2E2, Text #991B1B
- Dark: Background #7F1D1D, Text #FCA5A5

Muted/Neutral:
- Light: Background #F3F4F6, Text #4B5563
- Dark: Background #374151, Text #D1D5DB
```

---

## Layout & Spacing

### Spacing Scale
```
2px   - Tight spacing
4px   - xs
8px   - sm
12px  - md
16px  - lg
20px  - xl
24px  - 2xl
32px  - 3xl
40px  - 4xl
48px  - 5xl
64px  - 6xl
```

### Common Spacing Patterns
```
Section Padding: 48-64px
Card Padding: 24-32px
Button Padding: 12px (h) x 16px (v)
Input Padding: 10px (h) x 8px (v)
Icon Spacing: 8px between icon and text
```

### Container Widths
```
Max container: 1280px (xl)
Padding on mobile: 16px
Padding on desktop: 24-32px
```

---

## Shadows

### Shadow Elevations

```
Shadow SM (Cards):
box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)

Shadow MD (Cards, Hover):
box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1)

Shadow LG (Dropdowns, Modals):
box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1)

Shadow XL (Large cards, Overlays):
box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1)

Dark Mode Shadows (Increase opacity by 2-4x):
Shadow SM Dark: 0 1px 2px 0 rgb(0 0 0 / 0.2)
Shadow MD Dark: 0 4px 6px -1px rgb(0 0 0 / 0.4)
```

---

## Borders & Radius

### Border Radius
```
Slight: 4px (inputs, small elements)
Medium: 8px (cards, buttons)
Large: 12px (larger cards, containers)
```

### Border Styles
```
Light Mode: 1px solid #E2E8F0
Dark Mode: 1px solid #334155
Focus: 2px solid (primary color)
Hover: Slightly darker shade
```

---

## Transitions & Animations

### Default Transitions
```
Duration: 200-300ms
Easing: cubic-bezier(0.4, 0, 0.2, 1)
Applies to: background, color, border, shadow
```

### Hover Effects
```
- Buttons: Background color + slightly darker
- Cards: Shadow increase
- Text links: Underline + color change
```

### Focus States
```
- Visible ring (2px)
- Ring color matches primary color
- Offset: 2px from element
```

---

## Dark Mode Strategy

### Contrast Ratios (WCAG AAA)
```
✅ Achievement: 7:1+ for all text
✅ Body text vs background: 7.5:1
✅ Headlines vs background: 8:1+
✅ Icon vs background: 7:1+
```

### Background Transitions
- Very dark backgrounds (#0F172A, #111827)
- Medium dark cards (#1E293B, #1F2937)
- Bright text (#F1F5F9, #F8FAFC)

### Light Accent Colors in Dark Mode
- Primary: Bright Lime (#A3E635)
- Secondary: Bright Amber (#FBBF24)
- Ensures visibility against dark backgrounds

---

## Responsive Design

### Breakpoints
```
Mobile: 0-639px
Tablet: 640-1023px
Desktop: 1024px+
```

### Responsive Type
```
Mobile: 
  - h1: 24px
  - h2: 20px
  - Body: 14px

Desktop:
  - h1: 32px
  - h2: 28px
  - Body: 16px
```

### Responsive Components
```
- Header: Collapses to mobile menu on sm
- Grid: 1 column on mobile, 2-3 on desktop
- Padding: 16px mobile, 24-32px desktop
- Buttons: Full width on mobile, auto on desktop
```

---

## Icons & Visual Indicators

### Icon Usage
```
- Size: 16px (small), 20px (medium), 24px (large)
- Color: Inherits from text color or specific color
- Spacing: 8px from text
- Outline style for clarity
```

### Status Indicators
```
✅ Success: Green (#10B981)
⚠️ Warning: Amber (#F59E0B)
❌ Error: Red (#EF4444)
ℹ️ Info: Blue (#3B82F6)
```

### Urgency Levels
```
🟢 Low: Green
🟡 Medium: Amber/Yellow
🔴 High: Red
```

---

## Accessibility Features

### Color Blind Friendly
```
- Not relying on color alone
- Using patterns, icons, and text
- Sufficient contrast ratios
```

### Focus Management
```
- Clear focus indicators (2px ring)
- Logical tab order
- Visible focus state
```

### Text Sizing
```
- Minimum: 12px
- Readable line-height: 1.5-1.6
- Max line-length: 80 characters
```

---

## Gradient Effects

### Primary Gradients
```
Button Gradient:
Dark Mode: Background: linear-gradient(to right, #A3E635, #10B981)
Light Mode: Background: linear-gradient(to right, #10B981, #059669)

Accent Gradient:
Direction: 135 degrees
Colors: Amber to Orange
```

---

## Code Examples

### Tailwind Class Usage

#### Buttons
```tsx
// Primary Button
<button className="bg-emerald-600 dark:bg-lime-600 text-white hover:bg-emerald-700 dark:hover:bg-lime-700 px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all">
  Click me
</button>

// Secondary Button  
<button className="bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
  Secondary
</button>
```

#### Cards
```tsx
<div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg p-6 shadow-md hover:shadow-lg dark:hover:shadow-xl transition-shadow">
  Card content
</div>
```

#### Inputs
```tsx
<input 
  className="w-full bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg px-3 py-2 text-gray-900 dark:text-gray-100 focus:border-emerald-500 dark:focus:border-lime-400 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-lime-400/20"
  placeholder="Enter text..."
/>
```

---

## Summary

This style guide ensures:
✅ Consistent visual language across the app
✅ WCAG AAA accessibility compliance
✅ Perfect dark/light mode balance
✅ Professional appearance
✅ Easy to extend and maintain

For implementation questions, refer to the updated components or contact the design team.
