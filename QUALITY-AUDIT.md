# Aurel Atelier — Delivery audit

Completed November 9, 2026.

## Deliverables

Project directory: `D:\Tailoring & Dress Stitching Studio`.

Twelve standalone HTML pages, a static root redirect, shared navigation/footer, original SVG brand variants/favicon, local Bootstrap and Lucide SVG icons, locally hosted licensed fonts, semantic light/dark tokens, RTL layouts, integration-ready demo forms, documentation, robots.txt and an editable sitemap.

| Page | Main sections |
| --- | ---: |
| Primary homepage | 10 |
| Home 2 | 10 |
| About | 6 |
| Services | 6 |
| Service Details | 6 |
| Fabric Gallery | 6 |
| Pricing | 6 |
| Blog | 6 |
| Blog Details | 6 |
| Contact | 6 |
| 404 | 1 utility composition |
| Coming Soon | 1 utility composition |

No dashboard, account, login or analytics pages were added.

## Automated browser results

- Chromium: **384 successful viewport/theme checks** across all 12 pages.
- Microsoft Edge: **48 successful page/viewport/theme checks**, plus four interaction checks. No JavaScript console errors or failed local resource responses.
- All 16 requested widths tested in Chromium: **320, 360, 375, 390, 420, 480, 576, 640, 768, 820, 992, 1024, 1280, 1366, 1440, 1920 pixels**.
- Each width tested in both light and dark mode. No horizontal overflow detected.
- Edge checked all pages in light/dark modes at 390 and 1440 pixels.
- One H1 and the specified section count confirmed on every page.
- **92 unique local content photographs**; all load successfully. No reused image paths and no duplicate SHA-256 image content.
- Local HTML links, asset references and fragment targets verified.
- **13 Chromium functional groups passed**: root redirect; desktop dropdown click/outside click/ArrowDown/Escape; theme persistence; mobile navigation and nested links; fabric filters/lightbox/keyboard/focus; blog filters/newsletter validation; appointment required/email/phone/date validation/loading/demo success; FAQ; privacy dialog; back to top; article sharing; coming-soon notification demo; initial system theme.
- **Six RTL checks passed**: primary homepage, fabric gallery, and contact at 390 and 1440 pixels.

Machine-readable evidence: `tests/audit-results.json`, `tests/cross-browser-results.json`, `tests/section-counts.json`.

## Visual review

Desktop and mobile screenshots were saved for every page; dark desktop screenshots were saved for every page. Six representative RTL screenshots were also saved. Reviewed light, dark and mobile page contact sheets, the full primary homepage, dark contact form/location layout, both homepage heroes and an 92-image contact sheet. Fixed font weight mapping, icon font references, duplicate desktop CTA visibility, mobile menu event handling and editorial portrait cropping during review.

Screenshots remain in the working directory under `tests/screenshots/`. Preview contact sheets and the image audit sheet are in `tests/`. The clean release archive excludes bulky screenshot artifacts and developer dependencies.

Semantic text contrast was calculated for primary, muted and body text on representative light/dark surfaces. Recorded ratios include light body 14.53:1, light muted on warm cream 5.13:1, light primary 8.20:1, dark body 16.34:1, dark muted on cards 8.11:1 and dark button 7.76:1. This is a token-level check, not a claim of a full independent WCAG certification.

## Reference review

All five supplied entry URLs were retrieved and visually inspected at 390, 768 and 1440 pixels. Sixty linked navigation destinations were retrieved: 58 returned HTTP 200; the yarn site's privacy.html and terms.html returned HTTP 404. Those unavailable pages were not claimed as reviewed. See tests/REFERENCE-NOTES.md and the JSON reference reports.

## Remaining configuration and limits

- Forms are explicit static demos. No booking, subscription or personal data is sent or stored. Real HTTPS endpoints must be configured for production.
- Business details, prices, team identities and testimonials are illustrative. Address/map, social destinations, privacy/terms and example.com SEO URLs require the purchaser's real details.
- All journal cards intentionally open the supplied complete sample fabric article.
- Chrome, Firefox and Safari were unavailable and were **not tested**. Chromium and Microsoft Edge were tested; that does not imply Safari verification.
- No Lighthouse score or universal performance score is claimed.
- Photography is individually AI-generated. Original source files remain in the image generation library; optimized local copies and subject provenance are included. Commercial marketplace acceptance and exclusive image copyright are not guaranteed.
- Publication/hosting was not performed; this delivery is the requested local static template.

## Run

Open `index.html` directly, or run `npm start` and visit `http://127.0.0.1:4173`. Read `documentation/index.html` for customization and form integration.

## Site-wide visual refinement

Removed the Stackly wordmark and visible demo/template labels from public pages. Branding now reads Atelier. All paragraph elements use a shared 16px size and 1.8 line-height. Text actions have framed button styling and circular arrow details. Comparable card headings and descriptions align by visual row after fonts load and on resize. Process steps, feature groups, gallery captions, milestones, design notes and benefit lists now have structured panel treatments. Paragraph-heavy mobile panels stack in a single column.

The updated site passed 384 Chromium viewport/theme checks, 13 functional groups, six RTL checks, 48 Edge page checks and four Edge interaction checks. Additional targeted typography and alignment checks cover all 12 pages at 320, 390, 768, 1024 and 1440 pixels; results are in tests/refinement-results.json.

## Aurel Atelier brand and control refinements

Introduced an original Aurel Atelier needle-and-thread logo and straight action arrows. Desktop navigation has larger item gaps and equal space between the logo/navigation and navigation/controls. RTL control follows the theme toggle and persists across pages. Primary and outlined button focus/active states stay within the brand palette. Paired calls to action share matching widths and heights. The email action is a styled companion button. Form inputs use relevant examples and selects use field-specific prompts. Fabric cards share equal image heights and caption alignment. Both testimonial layouts use distinct local circular portraits with 16px names; the requested visible client-experience caption is removed. All portraits and testimonial content remain illustrative, as recorded in the documentation.

Six new individual portraits were generated with the built-in imagegen tool and saved under assets/images/testimonials/. Prompt briefs and provenance are in scripts/image-manifest.json. Total unique content imagery: 92.

The premium control/layout suite passed 24 checks across 320, 390, 768, 1024, 1280, 1440 and 1920 pixels, including equal visible navigation side gaps, matching paired action dimensions, fabric caption baselines, circular portraits, 16px client names, relevant form cues, RTL persistence and primary button focus/active colors in both themes. The complete page suite passed 384 viewport/theme checks with 92 unique local photographs.

## Aurel Atelier branding, hover navigation and SVG icon system

Replaced accented branding with Aurel Atelier and a Bespoke Tailoring descriptor. Added desktop hover dropdown support while preserving click pinning, keyboard access, Escape and mobile tap behavior. Public HTML uses plain typographic characters; ratings, checks, arrows and controls now use a consistent local SVG outline set. Lucide artwork is bundled under its ISC license, with a matching original Pinterest mark. Trust labels, image captions, craftsmanship labels and other supporting copy use the shared 16px body size.

Specific regression evidence is recorded in tests/brand-icons-results.json.

Final Aurel verification: 384 Chromium viewport/theme checks, 13 interaction groups and six RTL checks passed. The brand/icon suite passed 49 page and interaction checks, including desktop hover navigation, pointer travel into the submenu, pointer leave closing, click pinning, Escape, ArrowDown, mobile taps, plain display characters, valid SVG icons and 16px supporting text. Microsoft Edge passed 48 page/theme checks and four interaction checks.

## Active navigation and signature logo

Added persistent themed backgrounds for the current navigation link and its parent dropdown. Replaced the thin outlined mark with an original rounded burgundy monogram badge, lowercase serif Aurel wordmark and Bespoke Tailoring tagline, using the supplied examples as layout inspiration only. Updated header, footer, logo variants, compact mark and favicon. Passed 96 page/theme/width checks across all twelve pages at 320, 390, 768 and 1440 pixels in both themes; see tests/active-logo-results.json.

## Home 2 composition and full-width inner-page heroes

Redesigned category actions as circular outlined arrow controls within aligned image cards. Measurement copy and fit-note panels now stretch to match the central photograph. Added an original workshop image beside the vertical process so both columns finish at the same edge. Replaced the featured testimonial section with a photographic finishing-quality editorial section. Added an original boutique background to the studio-visit CTA.

About, Services, Service Details, Fabric Gallery, Pricing, Blog, Blog Details and Contact now have full-width photographic heroes with centered breadcrumbs, headings, descriptions and an accessible scroll control. Existing unique hero imagery was retained where appropriate; six new original photographs were generated for the new layouts and missing hero subjects. Three retired Home 2 portrait copies were removed from runtime assets; original generation-library files remain preserved. Active unique local content imagery: 92.

The section suite passed 45 checks across the redesigned page and all eight inner pages at 320, 390, 768, 1024 and 1440 pixels, including matching column bounds, circular arrow styling, hero image loading, centered white headings and scroll targets. The complete browser suite passed 384 light/dark viewport checks, 13 functional groups and six RTL checks. Edge passed 48 page/theme checks and four interaction groups. Screenshots and machine-readable evidence are in tests/section-redesign-results.json, tests/audit-results.json and tests/cross-browser-results.json.


## Face framing review

Adjusted 38 people-focused photographs to preserve headroom across responsive crops. Reframed five source photographs with complete heads visible; image paths and editing prompts are recorded in scripts/image-manifest.json. The journey image now keeps the full face visible, and the measurement layout stacks below 992px to preserve both people. Shared rules are in assets/css/framing.css with the image list in scripts/person-image-framing.json.

Verified all twelve pages at seven widths: 84 page checks, 266 image checks and 70 manually annotated head-region checks passed. The complete responsive suite also passed 384 viewport/theme checks, 13 interaction groups and six RTL checks. Active photograph count remains 92.


## About values image

Added an original hand-stitching photograph below the values heading, filling the left column and aligning its bottom with the feature cards. Verified image loading, no horizontal overflow and matching desktop column bounds at 390, 768, 1024 and 1440px. Screenshot: tests/screenshots/about-values-image.png. Active photograph count is now 93.


## Service guide redesign

Replaced the service comparison table with four responsive cards, matching outline icons and numbered journey steps. Supporting copy and labels use 16px text; service titles use 24px. Verified four widths (390, 768, 1024, 1440) in light and dark themes, with no horizontal overflow and consistent supporting type. Evidence: tests/service-guide.cjs and tests/screenshots/service-guide-redesign.png.


## Photographic service sections

Added seven original photographs: four service-guide backgrounds, a consultation backdrop and two craftsmanship panels filling the empty left columns in Service Details. Redesigned the consultation CTA, FAQ cards and related-service options with a booking panel. Pricing and FAQ columns stretch together; image columns share bottom bounds with adjacent content on desktop. Verified both pages at 390, 768, 1024 and 1440px in both themes: images loaded, no horizontal overflow, and desktop image column alignment passed. Source: tests/service-sections.cjs; six section screenshots in tests/screenshots/refined-*.png. Active content photographs: 100.


## Fabric gallery refinements

Reworked the consultation CTA into a bordered editorial panel and replaced the empty material-guide split with three full-width advice cards. Category links activate the matching fabric filter, and filter buttons smoothly scroll to the updated collection while respecting reduced motion. The preview dialog now fits the viewport with a contained image, visible title, close control and circular previous/next controls. Verified filtering, guide navigation, scroll destination, preview bounds and no dialog scrolling at 390, 768, 1024 and 1440px. Evidence: tests/fabric-refinement.cjs and fabric-*-refined screenshots.


## Pricing page refinement

Added four garment-specific photographic pricing backgrounds and a consultation-studio quote background. Supporting descriptions, benefits, buttons and FAQ text now use 16px; card headings use 24px and prices retain their display hierarchy. Replaced the empty left price-list split with a full-width two-column card grid. Reworked FAQs into bordered cards beneath the heading. Verified image loading, consistent supporting text, no horizontal overflow and FAQ interaction at 390, 768, 1024 and 1440px in light and dark themes. Evidence: tests/pricing-refinement.cjs and pricing-refined screenshots. Active photographs: 105.


## Contact page refinement

Redesigned contact information as bordered cards and removed the explanatory line below them. Booking introduction and form now stretch to equal desktop heights. Added custom themed select menus to every select control, preserving native form values, validation, keyboard navigation and labels; options have neutral default styling and burgundy hover/focus. Replaced the map illustration with a Google Maps iframe and external directions link using a clearly labeled sample Eiffel Tower, Paris location. Contact FAQs now use full-width bordered cards and a styled email CTA. Verified four widths (390, 768, 1024, 1440), both themes, equal desktop heights, no overflow, map source, neutral menu state, mouse selection and keyboard selection. Evidence: tests/contact-refinement.cjs.


## Blog Details page review

Refined the hero heading, full-aspect feature and support photographs, 16px captions/sidebar/body copy, reading width, heading rhythm, callout, author/share panel, related cards and closing CTA. Photos retain their full source proportions. Sidebar links navigate below the sticky header; cards and share controls align across desktop and mobile breakpoints. Verified 390, 768, 1024 and 1440px in both themes: image loading and proportions, supporting font sizes, no horizontal overflow and table-of-contents navigation passed. Reviewed section screenshots. Evidence: tests/blog-details-refinement.cjs.


## Standalone utility pages and footer cleanup

404 and Coming Soon now omit the global header/footer and use standalone top-right theme and RTL icon controls with preserved state. Removed the shared footer consultation strip and added matching outline icons for its address, email, phone and hours. Verified both utility pages at 390, 768 and 1440px, theme/RTL toggles, no overflow, absence of header/footer, four footer contact icons and no runtime errors. Evidence: tests/utility-pages.cjs.


## Utility page photography

Added two original tailoring photographs to 404 and Coming Soon. Replaced the utility direction arrow with visible RTL/LTR text. Verified image loading, direction text and layout at 390, 768 and 1440px, with theme/direction controls and no runtime errors. Active photographs: 107. Prompts are in scripts/image-manifest.json.
