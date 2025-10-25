# Student Pakistan - Mobile App Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Twitter (social feed interactions), Google Classroom (academic structure), and Discord (community channels) to create a professional yet social mobile experience tailored for Pakistani students and schools.

## Core Design Principles
1. **Mobile-First Priority**: All interfaces optimized for touch interactions and small screens
2. **Dual-Role Clarity**: Clear visual distinction between Student and School Admin experiences
3. **Academic Professionalism with Social Warmth**: Balance formal educational context with engaging social features
4. **Accessibility for Youth**: Large touch targets (minimum 48px), high contrast text, clear hierarchy

---

## Typography

**Font Family**: Poppins (rounded sans-serif for friendly, youthful feel)
- **Display/Headers**: Poppins SemiBold (600)
- **Subheadings**: Poppins Medium (500)
- **Body Text**: Poppins Regular (400)
- **Captions/Meta**: Poppins Light (300)

**Type Scale**:
- H1 (Page Titles): 28px / 1.3 line-height
- H2 (Section Headers): 22px / 1.4 line-height
- H3 (Card Headers): 18px / 1.4 line-height
- Body Large: 16px / 1.5 line-height
- Body Regular: 14px / 1.5 line-height
- Caption: 12px / 1.4 line-height

**Bilingual Support**: All text labels include English/Urdu toggle with appropriate font rendering (Noto Nastaliq Urdu for Urdu script)

---

## Layout System

**Spacing Scale**: Use Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 for consistent rhythm
- Screen padding: px-4 (16px horizontal margins on mobile)
- Card padding: p-4 (16px internal padding)
- Section spacing: mb-6 or mb-8 (24-32px vertical gaps)
- Component gaps: gap-3 or gap-4 (12-16px between elements)

**Container Strategy**:
- Full-width mobile screens with 16px side padding
- Cards and content blocks use rounded-2xl (16px border radius)
- Bottom tab navigation fixed at viewport bottom (safe area inset aware)

---

## Component Library

### Navigation
**Bottom Tab Bar** (Fixed, 64px height):
- 4-5 icons: Home 🏠 | Notes 📚 | School 🏫 | Messages 💬 | Profile 👤
- Active state: Primary color (#1976D2) fill with label
- Inactive state: Gray (#9E9E9E) outline icons
- Floating Action Button (FAB): 56px circle, elevated with shadow, positioned bottom-right for quick post/announcement creation

**Top App Bar** (56px height):
- Left: Back button or menu icon
- Center: Page title or app logo
- Right: Search icon, notification bell with badge counter

### Cards & Containers
**Feed Post Card**:
- White background with subtle shadow (shadow-sm)
- 16px rounded corners
- Padding: p-4
- User avatar (40px circle) + username + timestamp header
- Post content (text, images, or PDF preview)
- Engagement bar: Like count, Comment count, Share button (iconography with counts)

**Announcement Card** (School Admin posts):
- Distinct visual treatment with school badge/logo
- Subtle colored border-left accent (#1976D2, 4px)
- "Pinned" ribbon for important announcements

**Notes Resource Card**:
- Thumbnail preview (for PDFs/images) or subject icon
- Title, uploader name, download count
- "Verified" badge for school-uploaded content
- Download button (primary action)

**Profile Card**:
- Large avatar (120px) centered at top
- Name, school, grade, board info below
- Bio text (max 3 lines, truncated)
- Tab navigation: Posts | Notes Shared | Groups

### Forms & Inputs
**Text Input Fields**:
- Height: 48px (touch-friendly)
- Border: 1px solid #E0E0E0, rounded-lg (8px)
- Focus state: Border changes to primary color (#1976D2)
- Label above input (14px, medium weight)
- Helper text below (12px, gray)

**Buttons**:
- **Primary**: Solid #1976D2 background, white text, 48px height, rounded-full, shadow-md
- **Secondary**: Outlined #1976D2 border, blue text, 48px height, rounded-full
- **Text Button**: No background, primary color text, 40px height
- All buttons include ripple effect on touch

**Selection Components**:
- **Chips** (for subjects, boards): Pill-shaped (rounded-full), light background (#E3F2FD), primary text, 36px height
- **Radio/Checkbox**: 24px touch area, primary color when selected
- **Dropdown**: Native mobile picker sheets for role selection, board selection, grade selection

### Timetable Component
**Weekly Grid View**:
- Horizontal scroll for days (Mon-Sat)
- Vertical list of periods with time stamps
- Color-coded subject cells (use Material color palette: Blue, Green, Orange, Purple, Teal)
- Each cell: 80px height, rounded corners, subject name + teacher name
- "Join Class" button appears for online classes (opens Meet/Zoom link)

### Onboarding Screens
**Multi-Step Form Flow**:
- Progress indicator at top (step dots or progress bar)
- Single-column layout with generous spacing
- One question per screen (e.g., "Select Your Board", "Choose Your School")
- Large, tappable cards for selection options (min 72px height)
- "Next" button fixed at bottom, full width
- "Skip" option in top-right for optional steps

---

## Visual Styling

**Shadows & Elevation**:
- Cards: shadow-sm (subtle 2px blur)
- FAB and primary buttons: shadow-md (4px blur for lift)
- Modal dialogs: shadow-lg (8px blur)
- Bottom sheet: shadow-2xl (16px blur upward)

**Iconography**:
- Use Lucide or Feather icon sets (24px default size, 20px for compact areas)
- Outline style for inactive states
- Filled style for active/selected states
- Consistent stroke width (2px)

**Imagery Strategy**:
- **User Avatars**: Circular, 40px in feeds, 120px on profile pages
- **School Logos**: Circular or square with rounded corners, 48px in listings
- **Post Images**: Full-width within card, max-height 300px, rounded corners
- **Placeholder States**: Use academic-themed illustrations (books, graduation caps) in empty states

**Interactions**:
- Minimize animations - use subtle transitions (200-300ms ease)
- Ripple effects on all tappable elements
- Pull-to-refresh on feeds (standard native behavior)
- Skeleton loaders for content loading (gray shimmer effect)
- Toast notifications: 3-second duration, bottom-positioned (above tab bar)

---

## Screen-Specific Guidelines

**Login/Signup Screen**:
- App logo and tagline centered at top (40% of screen)
- Two large cards: "Join as Student" and "Join as School Admin" (stacked vertically)
- Social login buttons (Google) below role selection
- "Already have an account? Login" text link at bottom

**Home Feed**:
- Top tabs: "School" | "Public Feed" | "Trending" (horizontal scroll, pill-style)
- Infinite scroll with lazy loading
- Empty state: Friendly illustration with "No posts yet. Be the first to share!"

**Admin Dashboard**:
- Grid of action cards (2 columns on mobile): "Post Announcement", "Manage Timetable", "Upload Notes", "View Analytics"
- Each card: Icon at top, label below, 120px height, tappable

**Notes Section**:
- Subject filter chips at top (horizontal scroll)
- List or grid view toggle
- Search bar with autocomplete for keywords
- Each note card includes preview, title, uploader, download button

---

## Accessibility & Localization

- **Touch Targets**: Minimum 48x48px for all interactive elements
- **Color Contrast**: All text meets WCAG AA standards (4.5:1 for body, 3:1 for large text)
- **Language Toggle**: Persistent icon in app bar, switches all UI text and adjusts RTL layout for Urdu
- **Dark Mode**: Not required in initial version, but design tokens support future implementation

---

This design system creates a cohesive, modern mobile experience that balances academic professionalism with social engagement, optimized for Pakistani students and schools.