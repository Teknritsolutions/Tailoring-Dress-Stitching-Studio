# Aurel Atelier — Tailoring & Dress Stitching Studio

A complete static HTML5 template with two homepage designs, eight inner pages, two utility pages, original local photography, Bootstrap 5.3.3, Lucide SVG icons, light/dark themes and RTL support.

## Open locally

Open `index.html`, or run:

```powershell
npm start
```

Then visit **http://127.0.0.1:4173**. Node.js is only required for the optional local server, source regeneration and tests.

## Pages and section counts

| Page                                     |         Main sections |
| ---------------------------------------- | --------------------: |
| pages/index.html — Classic studio        |                    10 |
| pages/home-2.html — Contemporary bespoke |                    10 |
| pages/about.html                         |                     6 |
| pages/services.html                      |                     6 |
| pages/service-details.html               |                     6 |
| pages/fabric-gallery.html                |                     6 |
| pages/pricing.html                       |                     6 |
| pages/blog.html                          |                     6 |
| pages/blog-details.html                  |                     6 |
| pages/contact.html                       |                     6 |
| pages/404.html                           | 1 utility composition |
| pages/coming-soon.html                   | 1 utility composition |

Root index.html redirects to the canonical primary homepage and includes a visible fallback link.

## Customize once, update all pages

Run `npm install` once before regenerating source. Edit shared `nav()` and `footer()` functions and page content in **scripts/build.cjs**, then run `npm run build`. All generated HTML works independently without a build tool. Direct HTML edits are possible but will be replaced by regeneration. Design tokens live in assets/css/style.css.

Read **documentation/index.html** for the complete installation, font, color, image, gallery, RTL and form integration guide.

## Verification

Run `npm install` for development dependencies. With `npm start` running, execute `npm test`. Install Chromium using `npx playwright install chromium` if no compatible Playwright browser is available.

The browser suite tests all twelve pages at the sixteen requested widths in both themes, image existence and uniqueness, local links, section counts, navigation, forms, gallery and RTL. Actual results are recorded in tests/audit-results.json and QUALITY-AUDIT.md.

## Demo content

Forms validate input and show an explicit demo completion message. No personal information is submitted or stored. Business details, team identities, testimonials and prices are illustrative. The embedded Google Map uses a labeled sample Paris location; legal and social placeholders are clearly identified. Configure real contact information and HTTPS endpoints before using this as a business site.

## Assets and licensing

107 distinct AI-generated content photographs are stored locally as optimized WebP assets. Original needle-and-thread SVG branding is included. No photography is repeated across content pages.

Bootstrap uses the MIT license. Lucide SVG icons use the ISC license. Inter and Playfair Display use the SIL Open Font License; notices are bundled beside the font and vendor files. See assets/images/IMAGE-CREDITS.md for image provenance. Marketplace acceptance and exclusive copyright are not guaranteed by image generation.

## Static hosting

Upload index.html, pages/, assets/, documentation/, sitemap.xml and robots.txt. Replace example.com URLs and configure your host to serve pages/404.html for missing paths. The local development server also serves the branded 404 document.

People-focused photos use responsive face-safe framing. See assets/css/framing.css and QUALITY-AUDIT.md for crop verification.
