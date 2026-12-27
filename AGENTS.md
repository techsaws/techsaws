# Techsaws® — project conventions

## Scope and brand

- Premium technology agency. Exact English tagline: “We Build. We Brand. We Break Boundaries.”
- Capabilities: AI, cybersecurity, web/apps, software engineering, marketing, brand and design.
- Build only the requested scope. Current scope: shared foundation, header, home hero placeholder. No invented case studies, customer logos, ROI figures, testimonials, contact details, or unbuilt navigation destinations.
- Copy must be short, scan-friendly, outcome-focused and credible. Prioritize conversion, clarity, performance and ROI over decoration.
- Header logos: `/favicons/logo.png` for light theme and `/favicons/logo-dark.png` for dark theme, before the Techsaws® wordmark. Use the root theme class to switch without hydration flashes. The home hero currently contains the three original PNG models, synchronized theme-aware lighting, data-driven portfolio cards on a CSS-perspective GSAP orbit behind the models, and a soft bottom fade into the page background; the user explicitly removed the on-hero playback control; do not add hero copy without instructions.

## Architecture and coding

- Next.js App Router, TypeScript strict mode, React, Tailwind CSS v4 and centralized CSS variables.
- `app/layout.tsx` owns shared providers, header and main landmark. `components/layouts/header.tsx` stays separate.
- Pages compose sections. Each section has one descriptive file under `components/<page>/`. Do not place a whole multi-section page in one component.
- Shared primitives live in `components/ui/`; shared context in `components/`, shared shell components (header, future footer and sidebars) in `components/layouts/`; small utilities in `lib/`. Add folders only when they hold needed code.
- Prefer Server Components. Use client boundaries only for interaction, context or browser APIs. No speculative CMS, backend, admin dashboard, state framework or service abstraction.
- shadcn is configured in `components.json`; Button and Skeleton use the local editable component pattern. Reuse primitives instead of making lookalike page-specific controls.
- Keep functions focused, imports explicit and markup readable. Use `@/` imports. No `any`, silent translation fallbacks, unused packages or decorative dead links.

## Consistency and styling

- `styles/globals.css` contains only root initialization, light/dark theme tokens, Tailwind mappings and global base defaults. Import it once from `app/layout.tsx`; it loads the other stylesheets in order. `lib/motion.ts` owns JS timing and reveal presets; keep equivalent CSS durations aligned.
- Theme-token surfaces, the existing primary blue, restrained borders and expressive typography. Both themes must remain intentional and readable.
- Tailwind first for routine component/page styling, responsive variants and simple interaction states. Reuse semantic tokens and shared UI primitives; do not create a custom class when a clear utility handles it.
- `styles/includes.css` holds only complex component/page CSS that is clearer than Tailwind (layered surfaces, masks, compound transforms or targeting). Group it with comments such as `HOME CSS`. Use the components cascade layer so utilities can override it.
- `styles/animations.css` holds custom keyframes, compound motion timing and view-transition rules. JS animations remain in components and `lib/motion.ts`.
- `styles/responsive.css` holds hand-written media-query exceptions, including global reduced motion. Ordinary responsive styling stays in Tailwind breakpoint variants. Do not add empty CSS sections for unbuilt features.
- Keep shadcn `components.json` pointed at `styles/globals.css`. No duplicate global stylesheet in `app/`.
- Use semantic tokens, never per-page palettes. Illustration colors may be art-specific; never use those raw colors for interface text or controls.
- Reuse Button variants and size contracts everywhere. New shared behavior belongs in the primitive, never in a copied page variant.
- Header is fixed at the top with a fully transparent background. The home hero extends underneath it; shared `--header-height` and `--hero-height` tokens control the overlay and the responsive viewport-height composition (no desktop height cap). Keep the central model below the header controls.
- Mobile first; fluid type and container gutters; logical inline/block properties for RTL. Test narrow screens, translated text expansion, keyboard navigation, 200% zoom and both themes.
- Touch targets at least 44px, visible focus, meaningful labels, semantic headings, sufficient contrast. Never communicate status through color alone.
- Fonts must have suitable fallbacks for Urdu, Arabic, CJK and Latin scripts. Avoid blocking external font calls at runtime.

## Localization — mandatory for every new feature

- English is default. Supported: en, ur (Pakistan), ar (UAE), it, es, ja, zh (Simplified Chinese), de.
- `lib/i18n.ts` is the central typed dictionary. Every visible string, accessibility label, status, empty state and error must have all eight translations in the same change.
- Client components use `useLanguage()`; server code resolves the validated locale cookie with `getLocale()` and reads the same dictionaries.
- `Dictionary` is derived from English keys, and every language must satisfy it. Extend it for new content rather than hardcoding strings inside sections. Brand names and meaningful technical identifiers are exceptions.
- Root layout sets `html lang` and `dir` on the server. Urdu and Arabic are RTL; other languages LTR. Use `Intl` with the full language tag for numbers, currencies and dates.
- Language selection persists in `techsaws-locale` cookie. The current simple selector reloads the page to update SSR metadata and document direction together.
- Cookie-based localization is sufficient for this foundation. Before international SEO launch, decide locale URLs, canonical domain and hreflang strategy; do not invent URLs now.
- Translations are starter copy and should be reviewed by native speakers before launch. Future content does not translate itself: complete the typed dictionaries as part of each feature.

## Themes and states

- `next-themes` handles persistent light/dark selection and initial theme script. Default visual direction is dark.
- Theme transition originates at the toggle (including keyboard activation), uses the View Transition API when available, and falls back immediately. Reduced motion always bypasses the wipe.
- Loading skeletons must resemble the eventual layout. Reuse Skeleton and localize accessible loading labels. Never delay a ready page with an artificial loader.
- New data-driven features need useful loading, empty, error and success states. Do not invent a backend just to demonstrate them.

## Motion and UX

- Framer Motion: component entrances, stagger, layout and interruptible gestures. GSAP: scoped complex/art animation using `useGSAP`, with cleanup. Lenis: one root smooth-scroll instance, desktop fine pointers only, native touch scrolling retained.
- Do not animate the same property with two engines. Do not add a second RAF loop or global scroll hijack. Destroy instances and revert GSAP contexts on cleanup.
- Honor reduced motion from the first paint, including CSS, JS, theme effects and smooth scrolling.
- The decorative hero loop explicitly uses a 39-second cycle (10-second holds, 3-second crossfades), with offscreen/hidden-tab suspension and reduced-motion support. Normal interaction motion stays under 300ms (shared default 240ms; theme wipe 280ms). Respond immediately, within the 400ms Doherty threshold. Stagger entrances without delaying interaction. Natural eased slow-in/slow-out; no long lockouts.
- Apply Fitts’s law (reachable, large targets), Hick’s law (few clear choices), Von Restorff (one focal action), frequency of use (less motion for repeated actions), peak-end (strong key moment and completion).
- Use purposeful exaggeration, click-origin awareness, restrained squash/stretch, anticipation, follow-through, arcs, secondary action and dimensional shading. Gestures must be interruptible. Rubber banding belongs only to relevant bounded gestures.
- Patterns requested for FUTURE relevant UI, not reasons to add unrequested features: digit odometer; short text decode with stable accessible text; drag lift/shadow/list reflow; avatar fan-out; compressed/expanded toast stack; swipe action stretch; drawn success check; carousel depth with accessible controls; delete collapse with undo where appropriate.
- Prefer transform/opacity, avoid layout thrash, excessive blur, perpetual animation and expensive effects on mobile. Decoration stays aria-hidden and never blocks content.

## Validation and delivery

- Run `npm run lint`, `npm run typecheck`, and `npm run build` for foundation/behavior changes.
- Check English and RTL at mobile and desktop widths, theme persistence, locale persistence, reduced motion, keyboard controls, no horizontal overflow and console errors.
- Only claim checks actually executed. Keep changes scoped; no unnecessary tests for trivial styling.
- Never publish, send messages, invent business data, or implement admin functionality without a task requiring it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

- Portfolio projects live in `lib/portfolio.ts`, with localized title/category maps and optional real image/link. The orbit in `components/home/portfolio-orbit.tsx` uses an 80-second GSAP loop, pointer drag/momentum, keyboard selection and a focused forward card; no invented portfolio imagery or copy. Both decorative animations pause offscreen/in hidden tabs and become static with reduced motion. Wordmark text is pure black in light mode and pure white in dark mode to match the supplied logos.
