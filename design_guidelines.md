# Design Guidelines: Educational Knowledge Connector App

## Design Approach
**Ultra-Minimalist Approach:** Content-first with breathing room
- Open layouts with generous whitespace
- Minimal use of containers/cards - information flows naturally
- Clean typography hierarchy creates structure
- Inspired by Ambie's clarity and Recall AI's conversational flow

## Core Design Principles
1. **Content Breathes:** Whitespace is intentional, not wasted
2. **Natural Flow:** Information organized by visual hierarchy, not boxes
3. **Question-Driven Learning:** Every concept addresses What, How, Why, Where, Who, When
4. **Problem-Solution Framework:** Connect academic concepts to real-world problems they solve

## Layout System
**Spacing Units:** Tailwind units of 2, 4, 6, and 8 (p-2, m-4, gap-6, h-8)
- Consistent rhythm creates predictability without rigidity
- Generous spacing around content blocks (p-6, p-8)
- Tight spacing within related elements (gap-2, gap-4)

**Grid Structure:**
- Persistent left sidebar: Fixed 280px width (w-[280px])
- Main content area: flex-1 with max-w-4xl container for optimal reading
- Right panel (when needed): 320px for contextual AI suggestions

## Typography Hierarchy
**Font Families:** (via Google Fonts CDN)
- Primary: Inter (body text, UI elements) - weights 400, 500, 600
- Code/Technical: JetBrains Mono (pseudocode, technical content) - weights 400, 500

**Type Scale:**
- Page titles: text-3xl font-semibold
- Section headers: text-xl font-semibold
- Body content: text-base font-normal leading-relaxed
- Captions/metadata: text-sm
- Code blocks: text-sm font-mono

## Component Library

### Navigation (Left Sidebar - Persistent)
- Full-height fixed sidebar with subtle elevation
- Navigation items with clear iconography (Heroicons)
- Active state with left border indicator (border-l-4)
- Grouped sections: Dashboard, Knowledge Base, AI Chat, History, Settings
- User profile at bottom with avatar and name

### Main Content Layouts

**Knowledge Input View:**
- Clean text area with subtle border-bottom only
- Minimal chrome, focus on content
- Inline actions that appear on focus

**AI Chat Interface (Recall AI-inspired):**
- Clean message layout with minimal styling
- Simple text blocks with subtle dividers
- Natural conversation flow without heavy bubbles
- Inline metadata (timestamp, role) in muted text

**Knowledge Display (5W+H Framework):**
- Open layout with section headings
- Each concept addresses: What, How, Why, Where, Who, When
- Visual dividers using borders and spacing, not containers
- Progressive disclosure through subtle expandable sections
- Problem-first approach: "What problem does this solve?"

**Code Display Blocks:**
- Full-width containers with subtle background
- Line numbers in left gutter
- Copy button in top-right corner (Heroicons: ClipboardDocumentIcon)
- Syntax highlighting through appropriate library (highlight.js via CDN)

### Interactive Elements

**Buttons:**
- Primary action: px-6 py-2.5 rounded-lg font-medium
- Secondary: px-4 py-2 rounded-md with border
- Icon buttons: p-2 rounded-lg (for toolbar actions)

**Search Bar:**
- Prominent search in header/sidebar top
- Icon prefix (Heroicons: MagnifyingGlassIcon)
- Full-width with rounded corners (rounded-full)
- Dropdown results with recent searches + suggestions

**Timeline/History View:**
- Vertical timeline with connection lines
- Date headers (text-sm font-semibold)
- Concept nodes showing relationships (connected with subtle lines)
- Filter chips at top (All, Recent, Favorites, By Subject)

### Data Display

**Concept Metadata:**
- Pills/badges for categories (rounded-full, px-3, py-1, text-xs)
- Timestamp and last modified date
- Connection count indicator

**Flowchart Containers:**
- Full-width canvas area with pan/zoom controls
- Node elements with consistent sizing (min-w-32, p-4)
- Connection arrows with labels

## Icons
**Library:** Heroicons (via CDN)
- Outline style for navigation and secondary actions
- Solid style for active states and primary actions
- Consistent 20px or 24px sizing

## Animations
**Minimal & Purposeful:**
- Sidebar navigation transitions (transition-all duration-200)
- Message bubble appearance (slide-in from appropriate side)
- Accordion expansions (transition-height duration-300)
- Loading states: Subtle pulse on AI processing

## Accessibility
- Focus states with visible outline (focus:ring-2)
- Keyboard navigation throughout
- ARIA labels on icon-only buttons
- Sufficient contrast ratios
- Screen reader announcements for AI responses

## Images
**No hero images needed** - this is a productivity application focused on information density.

**Supporting imagery:**
- Small avatar images for user profile (40px × 40px, rounded-full)
- Concept thumbnails if user adds visual references (64px × 64px, rounded-lg)
- Empty state illustrations when no knowledge entries exist (max-w-sm, centered)

This design creates a focused, distraction-free environment where learners can efficiently input knowledge and explore connections without overwhelming visual complexity.