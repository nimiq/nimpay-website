---
name: Nimiq Pay
description: Nimiq Pay website and mini app catalog. One design taken from the Mini App Catalog in the Nimiq Pay app, with a navy hero, a light sheet over it and sky blue actions.
colors:
  catalog-navy: "#1f2348"
  brand-navy: "#20234b"
  brand-ink: "#151620"
  brand-yellow: "#ffc72c"
  brand-yellow-deep: "#f2b600"
  sky: "light-dark(#03659f, #62bdf5)"
  sky-fill: "#0478bb"
  sky-gradient: "radial-gradient(#265dd7, #0478bb)"
  heart: "#ff6b3d"
  form-error: "light-dark(#c22d1c, #ff9b8d)"
  app-bg: "light-dark(#f6f7f9, #11142d)"
  gold-gradient: "var(--colors-gold-gradient) (nimiq-css)"
  evm-gradient: "var(--colors-evm-gradient) (#3451d1 to #4d66de)"
typography:
  display:
    fontFamily: "Mulish, system-ui, sans-serif"
    fontSize: "36px / clamp(40px, 4vw, 60px) (lg)"
    fontWeight: 800
    lineHeight: 1–1.05
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Mulish, system-ui, sans-serif"
    fontSize: "20px / 28px (lg)"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Mulish, system-ui, sans-serif"
    fontSize: "15–17px"
    fontWeight: 400
    lineHeight: 1.5–1.7
  label:
    fontFamily: "Mulish, system-ui, sans-serif"
    fontSize: "11–13px"
    fontWeight: 700–800
rounded:
  control: "10px"
  icon: "16px (56px app icons), 24px (hero icons)"
  field: "16px"
  art: "18px"
  sheet: "28px"
  pill: "9999px"
spacing:
  gutter: "20px / 32px (sm) / centered 1216px column"
  section: "36px / 72px (lg)"
components:
  btn-primary:
    background: "var(--catalog-sky-gradient)"
    textColor: "#ffffff"
    rounded: "full"
    height: "52px"
  btn-quiet:
    background: "var(--surface-3)"
    textColor: "var(--catalog-sky)"
    rounded: "full"
    height: "44px"
  icon-button:
    background: "var(--surface-3)"
    textColor: "var(--heading-contrast)"
    rounded: "full"
    size: "44px"
  form-control:
    background: "var(--surface-1)"
    border: "2px var(--border-default), var(--catalog-sky) on focus"
    rounded: "16px"
    height: "52px"
---

# Design System: Nimiq Pay

## 1. Overview

Every page follows the Mini App Catalog in the Nimiq Pay app (Figma "Nimiq Pay My apps & Explore flow"): a navy hero with the page's subject, then a light sheet pulled over it that holds the content. The website should feel like the app opened in a browser.

- **Navy** is the stage. Heroes, art cards and frosted bars use `--catalog-navy` with white text in both themes.
- **Sky** is for actions. Filled for the one main action of a view, tinted everywhere else.
- **Yellow** belongs to Nimiq Pay itself: the phone stage in the landing hero, one feature tile, the download panel and small hexagons. Text on yellow is navy.
- **Artwork** from the mini apps brings the rest of the color.

## 2. Colors

All tokens live in `app.vue` and theme through CSS `light-dark()`. The theme is `data-theme` plus `color-scheme`, with no `.dark` class, so UnoCSS `dark:` utilities never apply.

- **Every color is theme-safe:** a `var(--…)` token or an inline `light-dark(light, dark)` pair. Fixed colors are fine on surfaces that look the same in both themes, such as navy and yellow.
- **Navy on yellow.** White on yellow or gold fails contrast.
- **Chain chips keep white text** on the gold (Nimiq) or indigo (EVM) gradient. This is a brand choice and stays below AA on purpose.
- **Set heading colors explicitly on colored surfaces.** The nimiq-css preflight gives headings their own color.

## 3. Typography

One family, Mulish, with hierarchy from weight and size. Fira Code only for error codes.

- **Page title:** 800, 36px, `clamp(40px, 4vw, 60px)` from 1024px. One per page, in the hero.
- **Section title:** the `section-title` shortcut. 800, 20px, 28px from 1024px. The line under it is 14px or 16px in `--text-tertiary`.
- **Values rows (landing):** the one oversized moment, 48 to 124px, filled and outlined.
- **Body:** 15 to 17px, at most 72 characters a line.

## 4. Layout

- **Gutter:** `--catalog-gutter` centers a 1216px column and falls back to 32px and 20px. The layout adds no padding, so heroes and rails reach the edges.
- **`PageHero`:** navy, one large hexagon, optional round back button, title, line of text and a slot. `centered` for the open and error pages.
- **`PageSheet`:** `--app-bg`, 28px top corners over the hero (`--catalog-sheet-overlap`), sections 36px or 72px apart.
- **Two columns from 1024px** where a page has side information (app page, submit): content and a 340px sidebar.

## 5. Components

Shared shortcuts are in `uno.config.ts`: `btn-primary`, `btn-quiet`, `icon-button`, `form-control`, `section-title`, `focus-ring`.

- **Header:** sticky, blurred, aligned to the gutter. A sky underline marks the current page. Below 640px the extra links move to a bottom sheet.
- **Buttons:** always pills. One `btn-primary` per view. Store buttons are navy, or white on navy.
- **Forms** (`components/forms/`): label above, hint and error below, 16px corners, sky border on focus. The success state replaces the form and takes focus.
- **Cards:** `--surface-1` with a small navy shadow (`--catalog-row-shadow`, `--catalog-card-shadow`, `--catalog-art-shadow`). No borders around cards.
- **Back arrow (`BackLink`):** returns to the previous page when that is where the arrow points, so the scroll position survives. Otherwise it is a normal link. App pages also return to the competition archive (`also-back-to`).
- **Dividers:** 1px `--border-subtle` between rows.

### Mini App Catalog (`components/catalog/`)

- **Hero:** full-bleed app art. From 1024px the art sits uncropped in a 16:9 frame over a blurred copy of itself, because submitted art carries its own text and comes in every ratio. Apps with art come before apps with only a logo. The landing hero uses the same frame for the phones.
- **Tab row:** Discover, Pay, Save, Earn, Other. White over the hero, frosted navy once it sticks under the header, `--app-bg` with a shadow once the hero is gone.
- **Open button:** `hero` and `bar` use `--catalog-sky-gradient`, rows use a `--surface-3` tint with `--catalog-sky` text, cards over art use white. Games say "Play".
- **Shelves (`CatalogShelf`):** heading, optional "See all", rail with arrows on hover devices. The landing page and the competition winners use it too. Ranked cards carry an outlined number behind the art.
- **App rows:** 56px icon, name, one line of text. One, two or three columns.
- **App page:** hero with icon, name and Open; then facts, screenshots, about, related apps and an Information list. An Open bar slides in once the hero is gone.

## 6. Motion

Two curves: `cubic-bezier(0.2, 0, 0, 1)` for things that move on screen and `cubic-bezier(0.16, 1, 0.3, 1)` for things that arrive. 0.2s for hover, 0.3s for page fades, 0.42s for morphs, 0.5s for arrivals.

- **Page changes** use the View Transitions API. Nuxt animates path changes; `plugins/view-transitions.client.ts` adds the direction and also animates query changes that open another view (tabs, lists, search, competition cycles).
- **Going forward,** the new sheet rises over a cross-fade. Going back only cross-fades. A language change is a plain cross-fade between the two languages.
- **Shared elements:** the art, icon and name of the card you pick morph into the app page and back. Call `select(id, surface)` on click and bind `vtStyle` (`useMiniAppViewTransition`). A `view-transition-name` must be unique on the page, so only the picked card gets one. Put the art name on the whole card when text sits over the art, so that text fades with it. Bars and buttons that float over the art have their own name and a higher `z-index` in `app.vue`.
- **Theme:** the new theme opens as a circle from the switch.
- **In-page swaps,** such as a form's success state or a category that removes the hero, go through `changeView('swap', update)`.
- **Clicks during a transition** go to `<html>` in every browser. The plugin ends the transition, and repeats the click only inside a part marked `data-still`: tabs, back arrow and header buttons. A control that was somewhere else before the change does not get the click either. Never mark content that moves, since the click could open another app.
- **reka-ui closing animations** need their own keyframes. Reversing the opening ones removes the element at once.
- **Scroll-driven animation** (`animation-timeline: view()`) moves the landing phones, values rows and steps. Always behind `@supports`.
- **Everything is visible without motion.** Animations start from the finished layout, and all of them stop under `prefers-reduced-motion`. motion-v follows the global `MotionConfig` in `app.vue`; CSS animations need their own media query.

## 7. Do's and Don'ts

### Do
- Pair every new color with `light-dark()` and look at both themes.
- Keep the `focus-ring` shortcut on every focusable element.
- Keep content inside `<main class="clear-of-bars">`, so keyboard focus never lands behind the sticky bars.
- Use `--catalog-gutter` for page edges.

### Don't
- Use `dark:` utilities, or palette names missing from the nimiq-css and wind4 themes (`bg-black`). They do nothing and give no error.
- Use empty `<span>` or `<p>` for decoration. The nimiq-css preflight hides them; use `<div>`.
- Add a second font family, gradient text or side-stripe borders.
- Add `overflow: hidden` around scroll-driven elements. It creates a scroll container and stops the timeline; use `overflow: clip`.
