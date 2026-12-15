// PHASE 4: TAILWIND TRANSFORMATION PATTERNS
// Template mappings for common SCSS patterns → Tailwind utilities

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 1: FLEX LAYOUT (Most Common)
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .container {
//   display: flex;
//   flex-direction: column;
//   gap: 16px;
//   padding: 24px;
// }

// TAILWIND:
// class="flex flex-col gap-6 p-6"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 2: CARD STYLING
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .card {
//   background: var(--bapp-bg-card);
//   border: 1px solid var(--bapp-border);
//   border-radius: 12px;
//   padding: 16px;
//   box-shadow: 0 2px 8px rgba(...);
// }

// TAILWIND:
// class="bg-bapp-card border border-bapp-text-tertiary/20 rounded-bapp-md p-4 shadow-md"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 3: BUTTON VARIANTS
// ═══════════════════════════════════════════════════════════════════════════

// PRIMARY BUTTON:
// class="px-6 py-3 bg-bapp-primary text-white font-semibold rounded-bapp-md hover:bg-bapp-dark transition-colors active:scale-95"

// SECONDARY BUTTON:
// class="px-6 py-3 bg-bapp-bg-card text-bapp-text-primary border border-bapp-text-secondary rounded-bapp-md hover:bg-bapp-bg-card-raised transition-colors"

// TEXT BUTTON:
// class="p-2 text-bapp-primary font-medium hover:bg-bapp-primary/10 rounded-bapp-md transition-colors"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 4: FORM INPUT
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .input-wrap {
//   display: flex;
//   align-items: center;
//   background: var(--bapp-bg-input);
//   border: 1px solid var(--bapp-border);
//   border-radius: 8px;
//   padding: 0 12px;
//   transition: border-color 100ms;
//
//   &:focus-within {
//     border-color: var(--bapp-color-primary);
//   }
// }

// TAILWIND:
// class="flex items-center gap-3 bg-bapp-bg-card-raised border border-bapp-text-tertiary/30 rounded-bapp-md px-4 py-3 focus-within:border-bapp-primary focus-within:ring-2 focus-within:ring-bapp-primary/20 transition-all"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 5: ALERTS / STATUS MESSAGES
// ═══════════════════════════════════════════════════════════════════════════

// ERROR ALERT:
// class="flex gap-3 items-start p-4 bg-red-500/10 border border-red-500 rounded-bapp-md text-red-500"

// SUCCESS ALERT:
// class="flex gap-3 items-start p-4 bg-green-500/10 border border-green-500 rounded-bapp-md text-green-500"

// INFO ALERT:
// class="flex gap-3 items-start p-4 bg-blue-500/10 border border-blue-500 rounded-bapp-md text-blue-500"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 6: SECTION HEADER
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .section-header {
//   font-size: 18px;
//   font-weight: 600;
//   color: var(--bapp-text-primary);
//   margin-bottom: 16px;
// }

// TAILWIND:
// class="text-lg font-semibold text-bapp-text-primary mb-4"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 7: RESPONSIVE GRID
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .grid-container {
//   display: grid;
//   grid-template-columns: 1fr;
//   gap: 16px;
//
//   @media (min-width: 640px) {
//     grid-template-columns: repeat(2, 1fr);
//   }
// }

// TAILWIND:
// class="grid grid-cols-1 sm:grid-cols-2 gap-4"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 8: MODAL / DIALOG
// ═══════════════════════════════════════════════════════════════════════════

// BACKDROP:
// class="fixed inset-0 bg-black/60 flex items-end justify-center z-50"

// MODAL CONTENT:
// class="bg-bapp-card rounded-t-bapp-lg w-full max-w-md p-6 shadow-2xl"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 9: LIST ITEMS
// ═══════════════════════════════════════════════════════════════════════════

// SCSS:
// .list-item {
//   padding: 16px;
//   border-bottom: 1px solid var(--bapp-border);
//   display: flex;
//   align-items: center;
//   gap: 12px;
// }

// TAILWIND:
// class="py-4 px-6 border-b border-bapp-text-tertiary/20 flex items-center gap-4"

// ═══════════════════════════════════════════════════════════════════════════
// PATTERN 10: BADGE
// ═══════════════════════════════════════════════════════════════════════════

// PRIMARY BADGE:
// class="inline-flex items-center px-3 py-1 rounded-bapp-pill bg-bapp-primary/20 text-bapp-primary text-xs font-semibold"

// SUCCESS BADGE:
// class="inline-flex items-center px-3 py-1 rounded-bapp-pill bg-green-500/20 text-green-500 text-xs font-semibold"

// ═══════════════════════════════════════════════════════════════════════════
// CSS VARIABLE MAPPING (Use in Tailwind classes)
// ═══════════════════════════════════════════════════════════════════════════

/*
Colors:
  bg-bapp-primary         → --bapp-color-primary (#FFA05C)
  bg-bapp-dark            → --bapp-color-dark (#F06500)
  bg-bapp-bg              → --bapp-bg-page (#161512)
  bg-bapp-card            → --bapp-bg-card (#1F1E1A)
  bg-bapp-card-raised     → --bapp-bg-card-raised (#2A2925)
  text-bapp-text-primary  → --bapp-text-primary (#FFFFFF)
  text-bapp-text-secondary → --bapp-text-secondary (#A1A1AA)
  text-bapp-text-tertiary → --bapp-text-tertiary (#71717A)
  border-bapp-* (colors + opacity)

Spacing (Tailwind multiplier 4px):
  p-1  = 4px    (--bapp-space-xs)
  p-2  = 8px    (--bapp-space-sm)
  p-3  = 12px   (--bapp-space-md)
  p-4  = 16px   (--bapp-space-lg)
  p-6  = 24px   (--bapp-space-xl)
  p-8  = 32px   (--bapp-space-2xl)
  gap-1 / gap-2 / gap-3 / gap-4 / gap-6 / gap-8

Border Radius:
  rounded-bapp-sm    = 8px
  rounded-bapp-md    = 12px
  rounded-bapp-lg    = 16px
  rounded-bapp-pill  = 9999px

Responsive Breakpoints:
  xs (320px) - no prefix (default)
  sm (375px) - sm:
  md (768px) - md:
  lg (1024px) - lg:

Shadows:
  shadow-sm   = small
  shadow-md   = medium
  shadow-lg   = large
  shadow-xl   = extra large
*/

// ═══════════════════════════════════════════════════════════════════════════
// QUICK CONVERSION CHECKLIST
// ═══════════════════════════════════════════════════════════════════════════

/*
SCSS Property → Tailwind Utility

display: flex  → flex
display: grid  → grid
flex-direction: column  → flex-col
flex-direction: row     → flex-row
justify-content: center → justify-center
justify-content: space-between → justify-between
justify-content: flex-end → justify-end
align-items: center → items-center
align-items: flex-start → items-start
gap: 16px → gap-4
gap: 12px → gap-3
gap: 8px  → gap-2

width: 100% → w-full
height: 100% → h-full
min-height: 100vh → min-h-screen
width: auto → w-auto
max-width: 420px → max-w-sm (or custom)

padding: 24px → p-6
padding-left: 24px → pl-6
padding-top: 24px → pt-6
padding-right: 24px → pr-6
padding-bottom: 24px → pb-6

margin: 16px → m-4
margin-top: 16px → mt-4
margin-bottom: 16px → mb-4

border-radius: 12px → rounded-bapp-md
border: 1px solid var(--bapp-border) → border border-bapp-text-tertiary/20

background: var(--bapp-bg-card) → bg-bapp-card
color: var(--bapp-text-primary) → text-bapp-text-primary

font-size: 16px → text-base
font-size: 14px → text-sm
font-size: 12px → text-xs
font-weight: 600 → font-semibold
font-weight: 500 → font-medium

transition: 300ms ease → transition-all duration-300
opacity: 0.5 → opacity-50
opacity: 0.8 → opacity-80

:hover → hover:
:focus → focus:
:active → active:

@media (min-width: 768px) → md:
@media (min-width: 1024px) → lg:
@media (min-width: 375px) → sm:
*/
