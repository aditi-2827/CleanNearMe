# Quick Reference Guide

## 🎨 Using the New Theme & Language Features

### For Developers

#### 1. Using Translations in Components:
```tsx
import { useLanguage } from '@/contexts/language-context'

export function MyComponent() {
  const { t, language } = useLanguage()
  
  return (
    <div>
      <h1>{t('newComplaint')}</h1>
      <p>{t('title')}</p>
      <button>{t('submit')}</button>
    </div>
  )
}
```

#### 2. Adding New Translations:
- Edit `lib/i18n.ts`
- Add key-value pairs for each language
- Use `t('newKey')` in components

#### 3. Customizing Colors:
- Edit `app/globals.css`
- Modify OKLCH color values in `:root` (light) and `.dark` (dark)
- Format: `oklch(L% C H°)`

### For Users

#### Theme Toggle:
- Click the **☀️/🌙** icon in top header
- Select "Light", "Dark", or "System"
- Choice is saved automatically

#### Language Switcher:
- Click the **🌐** icon with dropdown in top header
- Select language from list
- Page updates instantly
- Choice is saved automatically

---

## 🌈 Color Reference

### Light Mode
| Element | Color | OKLCH | Use |
|---------|-------|-------|-----|
| Background | White | `oklch(0.98 0.001 210)` | Page background |
| Text | Dark Slate | `oklch(0.15 0.02 210)` | Primary text |
| Primary | Emerald | `oklch(0.45 0.18 110)` | Buttons, highlights |
| Accent | Amber | `oklch(0.7 0.22 45)` | Secondary actions |

### Dark Mode
| Element | Color | OKLCH | Use |
|---------|-------|-------|-----|
| Background | Near-Black | `oklch(0.1 0.01 210)` | Page background |
| Text | Light | `oklch(0.95 0.01 210)` | Primary text |
| Primary | Lime | `oklch(0.7 0.22 110)` | Buttons, highlights |
| Accent | Golden | `oklch(0.75 0.25 45)` | Secondary actions |

---

## 📚 Translation Keys Available

### Navigation
- `home` - Home page link
- `dashboard` - Dashboard link
- `admin` - Admin panel link
- `logout` / `login` / `register` - Auth buttons
- `profile` / `settings` / `language` / `theme` - User menu items

### Forms
- `title` - Title field
- `description` - Description field
- `location` - Location field
- `urgency` - Urgency level selector
- `status` - Status field
- `date` - Date field
- `reporter` - Reporter name
- `image` / `uploadImage` - Image upload

### Messages
- `newComplaint` - Submit new complaint header
- `submitComplaint` - Submit button
- `pleaseSignIn` - Sign in prompt
- `complaintSubmitted` - Success message
- `fillAllFields` - Validation error
- `loadingComplaints` - Loading indicator
- `noComplaints` - Empty state

### Leaderboard
- `leaderboard` - Leaderboard title
- `reports` / `reportsCount` - Report counts
- `resolvedCount` - Resolved count
- `points` / `rank` - Points and ranking

---

## 🎯 Component Locations

### New Components:
- `components/theme-toggle.tsx` - Theme switcher
- `components/language-switcher.tsx` - Language selector

### New Contexts:
- `contexts/language-context.tsx` - Language state management

### New Utilities:
- `lib/i18n.ts` - All translations and language config

### Modified Components:
- `app/page.tsx` - Updated with i18n + dark mode
- `app/layout.tsx` - Added providers
- `app/globals.css` - Dark contrast theme

---

## 🔍 Debugging Tips

### Theme not changing?
1. Check browser DevTools → Application → Storage
2. Look for `theme` setting
3. Clear cache and reload

### Translation showing key instead of text?
1. Check key exactly matches in `lib/i18n.ts`
2. Verify language is actually set (check console)
3. Make sure using `t('keyName')` correctly

### Dark mode not applying?
1. Verify dark class is on `<html>` element
2. Check Tailwind config includes `darkMode: 'class'`
3. Restart dev server

### Language switcher not visible?
1. Check `LanguageSwitcher` is imported in layout
2. Verify `LanguageProvider` wraps the app
3. Check browser console for errors

---

## 📱 Responsive Breakpoints

The app uses Tailwind's standard breakpoints:
- `sm:` - 640px (small phones)
- `md:` - 768px (tablets)
- `lg:` - 1024px (laptops)
- `xl:` - 1280px (large screens)

### Mobile-First Approach:
- Base styles apply to mobile
- Add `md:` prefix for desktop changes
- Language names hidden on mobile (icons only)

---

## 🎬 Presentation Demo

### Quick Demo Flow (5 minutes):

1. **Theme Toggle** (1 min)
   - Show light mode
   - Click theme toggle
   - Show dark mode
   - Explain contrast benefits

2. **Language Support** (2 min)
   - Click language dropdown
   - Change to Spanish, French, etc.
   - Show instant translation
   - Mention 8 languages available

3. **Responsive Design** (1 min)
   - Resize browser window
   - Show mobile layout
   - Show tablet/desktop layout
   - Explain touch friendly design

4. **Accessibility** (1 min)
   - Explain WCAG AAA compliance
   - Show keyboard navigation
   - Demonstrate screen reader support
   - Mention color contrast ratios

---

## 📦 Installation & Setup

The enhancements are already fully integrated! Just run:

```bash
npm install        # All deps already added
npm run dev        # Start development server
# Open http://localhost:3001 in browser
```

No additional configuration needed - everything is set up and ready to go! ✨

---

## 🚀 Ready to Present!

Your app now has:
- ✅ Professional dark theme
- ✅ 8-language support
- ✅ High accessibility
- ✅ Responsive design
- ✅ Production quality

**Go impress them! 🎉**
