function cleanTypography(text) {
    return text
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201c\u201d]/g, '"')
        .replace(/[\u2013\u2014]/g, "-")
        .replace(/\u00b7/g, " | ")
        .replace(/\u00a9/g, "Copyright")
        .replace(/\u2026/g, "...")
        .replace(/\u2192/g, "/");
}
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const write = (p, s) => {
    fs.mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
    fs.writeFileSync(path.join(root, p), p.endsWith(".html") ? cleanTypography(s) : s);
};
const { renderIcon: icon } = require("../assets/js/icons.js");
const arrow = icon("arrow-right");
const link = (to, text, cls = "text-link") =>
    '<a class="' +
    cls +
    '" href="' +
    to.replace("#", ".html#") +
    (to.includes("#") ? "" : ".html") +
    '">' +
    text +
    " " +
    arrow +
    "</a>";
const personImages = new Set(require("./person-image-framing.json"));
const img = (p, alt, cls = "", eager = false) =>
    '<img class="' +
    cls +
    '" ' +
    (personImages.has(p) ? 'data-framing="person" ' : "") +
    'src="../assets/images/' +
    p +
    '.webp" alt="' +
    alt +
    '" width="1200" height="900" ' +
    (eager ? 'fetchpriority="high"' : 'loading="lazy"') +
    ' decoding="async">';
const heading = (e, t, d = "") =>
    '<div class="section-heading"><span class="eyebrow">' +
    e +
    "</span><h2>" +
    t +
    "</h2>" +
    (d ? "<p>" + d + "</p>" : "") +
    "</div>";
const section = (id, body, cls = "") =>
    '<section id="' +
    id +
    '" class="section ' +
    cls +
    '"><div class="container">' +
    body +
    "</div></section>";
const features = (items, cls = "") =>
    '<div class="feature-grid ' +
    cls +
    '">' +
    items
        .map(
            ([t, d], i) =>
                '<div class="feature"><span class="detail-number">0' +
                (i + 1) +
                "</span><h3>" +
                t +
                "</h3><p>" +
                d +
                "</p></div>",
        )
        .join("") +
    "</div>";
const cards = (items, cls = "") =>
    '<div class="card-grid ' +
    cls +
    '">' +
    items
        .map(
            ([p, t, d, to = "service-details"]) =>
                '<article class="editorial-card">' +
                img(p, t) +
                '<div class="card-body"><h3>' +
                t +
                "</h3><p>" +
                d +
                "</p>" +
                link(to, "Explore details") +
                "</div></article>",
        )
        .join("") +
    "</div>";
const split = (p, alt, e, t, b, cls = "") =>
    '<div class="split ' +
    cls +
    '"><div class="split-media">' +
    img(p, alt) +
    '</div><div class="split-content">' +
    heading(e, t) +
    b +
    "</div></div>";
const faq = (items) =>
    '<div class="faq-list">' +
    items
        .map(
            ([q, a], i) =>
                "<details" +
                (i === 0 ? " open" : "") +
                "><summary>" +
                q +
                '<span aria-hidden="true">+</span></summary><p>' +
                a +
                "</p></details>",
        )
        .join("") +
    "</div>";
const faqItems = [
    [
        "What should I bring to my appointment?",
        "Bring your fabric, a comfortable reference garment, your usual undergarments, and any design inspiration. We will discuss fit and finishing together.",
    ],
    [
        "Can I bring my own fabric?",
        "Yes. We will assess the weave, weight, drape, and usable length before agreeing on a design. Additional lining or trims may be needed.",
    ],
    [
        "How long does custom stitching take?",
        "Timing depends on the garment, fabric, detailing, and fitting schedule. Your tailor will discuss an estimated timeline during consultation.",
    ],
    [
        "Are fittings included?",
        "A fitting plan is agreed with your quote. Complex designs may need additional fitting sessions, which will be explained before work begins.",
    ],
];
const process = (vertical = false) =>
    '<ol class="process ' +
    (vertical ? "process-vertical" : "") +
    '">' +
    [
        [
            "A conversation first",
            "Share your ideas, occasion, fabric, and how you like a garment to feel.",
        ],
        [
            "Measured for you",
            "We record your measurements and agree on ease, length, and silhouette.",
        ],
        [
            "Thoughtfully stitched",
            "Your pattern is cut, assembled, and finished with care at every seam.",
        ],
        [
            "The final fitting",
            "Try it on, move naturally, and refine the details before taking it home.",
        ],
    ]
        .map(
            ([t, d], i) =>
                "<li><span>0" +
                (i + 1) +
                "</span><div><h3>" +
                t +
                "</h3><p>" +
                d +
                "</p></div></li>",
        )
        .join("") +
    "</ol>";
const appointment = () =>
    '<div class="appointment-panel"><div><span class="eyebrow">Made around you</span><h2>A better fit begins<br>with a conversation.</h2><p>Bring your ideas. We’ll bring the craft. Let’s create something that feels entirely yours.</p></div><div class="appointment-actions">' +
    link("contact#appointment", "Book an appointment", "btn btn-primary") +
    '<a class="btn btn-outline appointment-email" href="mailto:hello@example.com"><span>' +
    icon("envelope") +
    " Say hello by email</span>" +
    arrow +
    "</a></div></div>";
const newsletter = () =>
    '<div class="newsletter-panel"><div><span class="newsletter-emblem" aria-hidden="true">' +
    icon("envelope") +
    '</span><span class="eyebrow">Notes from the atelier</span><h2>A little inspiration,<br>thoughtfully delivered.</h2><p>Fabric stories, fitting advice, and ideas for a wardrobe that feels like you.</p></div><form class="demo-form newsletter-form" novalidate><label for="newsletter-email">Email address</label><div class="input-row"><input id="newsletter-email" name="email" type="email" autocomplete="email" required placeholder="e.g. hello@example.com"><button class="btn btn-primary" type="submit">Subscribe ' +
    arrow +
    '</button></div><small>This form previews your email. No information is sent or stored.</small><p class="form-status" role="status" aria-live="polite"></p></form></div>';
const testimonials = () =>
    '<div class="testimonials">' +
    [
        [
            "The fit I had been looking for.",
            "“The consultation made it easy to explain exactly how I wanted my blouse to sit. The final fitting brought every little detail together.”",
            "Priya S.",
            "Custom blouse",
            "priya",
        ],
        [
            "Comfort in every detail.",
            "“I loved being involved in the fabric and finishing choices. My everyday suit feels considered, comfortable, and completely my own.”",
            "Meera R.",
            "Women’s suit",
            "meera",
        ],
        [
            "A favourite, beautifully renewed.",
            "“A small change to the length and waist made my much-loved dress a pleasure to wear again.”",
            "Aditi K.",
            "Dress alterations",
            "aditi",
        ],
    ]
        .map(
            ([title, quote, name, service, portrait]) =>
                '<figure><div class="stars" aria-label="Five out of five stars"><svg class="ui-icon ui-icon-star" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg><svg class="ui-icon ui-icon-star" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg><svg class="ui-icon ui-icon-star" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg><svg class="ui-icon ui-icon-star" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg><svg class="ui-icon ui-icon-star" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"></path></svg></div><h3>' +
                title +
                "</h3><blockquote>" +
                quote +
                '</blockquote><figcaption class="client-identity"><img src="../assets/images/testimonials/' +
                portrait +
                "-classic" +
                '.webp" alt="Portrait of ' +
                name +
                '" width="52" height="52" loading="lazy" decoding="async">' +
                '<span><span class="client-name">' +
                name +
                '</span><span class="client-service">' +
                service +
                "</span></span></figcaption></figure>",
        )
        .join("") +
    "</div>";
const breadcrumb = (t) =>
    '<nav class="breadcrumb-nav" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><span aria-current="page">' +
    t +
    "</span></nav>";
const heroPages = {
    "about/hero": ["About Us", "story"],
    "services/hero": ["Services", "core-services"],
    "service-details/hero": ["Blouse Stitching", "overview"],
    "gallery/hero": ["Fabric Gallery", "fabric-categories"],
    "pricing/hero": ["Pricing", "womens-pricing"],
    "blog/hero": ["Journal", "featured-story"],
    "blog-details/hero": ["Fabric Guide", "article-image"],
    "contact/hero": ["Contact Us", "contact-information"],
};
const banner = (title, description, photo, eyebrow = "The atelier", metadata = "") => {
    const [label, next] = heroPages[photo] || [title.replace(/<br>/g, " "), "main"];
    return (
        '<section id="introduction" class="section photo-hero">' +
        img(photo, label + " at Aurel Atelier", "photo-hero-image", true) +
        '<div class="container"><div class="photo-hero-content">' +
        breadcrumb(label) +
        '<span class="eyebrow">' +
        eyebrow +
        "</span><h1>" +
        title +
        "</h1><p>" +
        description +
        "</p>" +
        (metadata ? '<div class="photo-hero-meta">' + metadata + "</div>" : "") +
        '<a class="hero-scroll" href="#' +
        next +
        '" aria-label="Explore ' +
        label +
        '">' +
        icon("arrow-down") +
        "</a></div></div></section>"
    );
};
function nav(active) {
    const a = (f, l) =>
        '<a href="' +
        f +
        '.html" ' +
        (active === f ? 'aria-current="page"' : "") +
        ">" +
        l +
        "</a>";
    const drop = (label, items) =>
        '<div class="nav-dropdown"><button type="button" class="nav-dropdown-toggle' +
        (items.some(([file]) => file === active) ? " is-current" : "") +
        '" aria-expanded="false">' +
        label +
        " " +
        icon("chevron-down") +
        '</button><div class="nav-submenu" hidden>' +
        items.map(([file, text]) => a(file, text)).join("") +
        "</div></div>";
    return (
        '<a class="skip-link" href="#main">Skip to content</a><div class="announcement">Thoughtfully measured. Beautifully made. <a href="contact.html#appointment">Discover your perfect fit ' +
        arrow +
        '</a></div><header class="site-header"><div class="container header-inner"><a href="index.html" class="brand" aria-label="Aurel Atelier home"><img src="../assets/icons/mark.svg" alt="" width="38" height="44"><span>aurel<span class="brand-sub">BESPOKE TAILORING</span></span></a><nav id="primary-nav" class="primary-nav" aria-label="Main navigation">' +
        drop("Home", [
            ["index", "Home Page 1"],
            ["home-2", "Home Page 2"],
        ]) +
        a("about", "About Us") +
        drop("Services", [
            ["services", "All Services"],
            ["service-details", "Service Details"],
        ]) +
        a("fabric-gallery", "Fabric Gallery") +
        a("pricing", "Pricing") +
        drop("Blog", [
            ["blog", "Journal"],
            ["blog-details", "Blog Details"],
        ]) +
        a("contact", "Contact Us") +
        '<a class="btn btn-primary mobile-book" href="contact.html#appointment">Book Appointment ' +
        arrow +
        '</a></nav><div class="header-actions"><button class="icon-button theme-toggle" type="button" aria-label="Switch to dark theme" aria-pressed="false">' +
        icon("moon") +
        '</button><button class="icon-button direction-toggle" type="button" aria-label="Switch to right-to-left layout" aria-pressed="false"><span aria-hidden="true">RTL</span></button><a class="btn btn-primary desktop-book" href="contact.html#appointment">Book Appointment ' +
        arrow +
        '</a><button class="icon-button menu-toggle" type="button" aria-label="Open navigation" aria-controls="primary-nav" aria-expanded="false">' +
        icon("list") +
        "</button></div></div></header>"
    );
}
function footer() {
    return (
        '<footer class="site-footer"><div class="container"><div class="footer-grid"><div><a href="index.html" class="brand footer-brand"><img src="../assets/icons/mark.svg" alt="" width="38" height="44"><span>aurel<span class="brand-sub">BESPOKE TAILORING</span></span></a><p>Considered design. Personal fit.<br>Clothes made to feel like you.</p><div class="social-links">' +
        ["instagram", "pinterest", "facebook"]
            .map(
                (n) =>
                    '<button class="icon-button" data-demo-social="' +
                    n +
                    '" aria-label="' +
                    n +
                    ' profile">' +
                    icon(n) +
                    "</button>",
            )
            .join("") +
        '</div><span class="social-status" role="status"></span></div><div><h3>Explore the atelier</h3>' +
        [
            ["index", "Home"],
            ["about", "Our story"],
            ["services", "Services"],
            ["fabric-gallery", "Fabric gallery"],
            ["pricing", "Pricing"],
            ["contact", "Contact"],
        ]
            .map(([f, t]) => '<a href="' + f + '.html">' + t + "</a>")
            .join("") +
        "</div><div><h3>Made for you</h3>" +
        ["Blouse stitching", "Women’s suits", "Kids wear", "Dress alterations"]
            .map((t) => '<a href="services.html">' + t + "</a>")
            .join("") +
        '<a href="blog.html">The atelier journal</a><a href="coming-soon.html">Coming soon</a></div><div class="footer-contact"><h3>Visit & connect</h3><p>' +
        icon("geo-alt") +
        '<span>Sample location: Eiffel Tower<br>Paris, France</span></p><a href="mailto:hello@example.com">' +
        icon("envelope") +
        '<span>hello@example.com</span></a><a href="tel:+12025550146">' +
        icon("telephone") +
        "<span>+1 (202) 555-0146</span></a><p>" +
        icon("clock") +
        '<span>Tue-Sat | 10:00-18:00</span></p></div></div><div class="footer-bottom"><span>© 2026 Aurel Atelier. All rights reserved.</span><div><button data-policy="Privacy">Privacy</button><button data-policy="Terms">Terms</button><button class="back-top" aria-label="Back to top">Back to top ' +
        icon("arrow-up") +
        '</button></div></div></div></footer><dialog class="policy-dialog" aria-labelledby="policy-title"><button class="dialog-close icon-button" aria-label="Close policy">' +
        icon("x-lg") +
        '</button><h2 id="policy-title">Studio information</h2><p id="policy-body"></p></dialog>'
    );
}
const pages = {};
function page(file, title, description, sections) {
    pages[file] = { title, description, sections };
}
// Home 1: classic premium tailoring, exactly ten sections.
page(
    "index",
    "Tailoring, with a personal touch",
    "Custom blouse stitching, women’s suits, kids wear and thoughtful alterations at Atelier.",
    [
        section(
            "hero",
            '<div class="hero-grid"><div class="hero-copy"><span class="eyebrow"><span class="eyebrow-line"></span> YOUR STYLE. OUR CRAFT.</span><h1>Beautifully tailored.<br>Entirely <em>you.</em></h1><p>From the first measurement to the final stitch, we create pieces that fit your life as beautifully as they fit you.</p><div class="button-row">' +
                link("services", "Explore Our Services", "btn btn-primary") +
                link("contact#appointment", "Book a Measurement", "btn btn-outline") +
                '</div><div class="hero-trust"><p>' +
                icon("scissors") +
                " Made to your measurements</p><p>" +
                icon("heart") +
                ' Finished with care</p></div></div><div class="hero-media">' +
                img(
                    "home-hero-custom-tailoring",
                    "A tailor working carefully with burgundy fabric at her sewing machine",
                    "",
                    true,
                ) +
                '<div class="craft-label">' +
                icon("scissors") +
                '<div class="craft-copy"><span class="craft-eyebrow">THE ART OF A PERFECT FIT</span><p class="craft-description">Crafted by hand. Made for you.</p></div></div><span class="image-caption">A little patience. A beautiful difference.</span></div></div>',
            "hero-section",
        ),
        section(
            "studio",
            '<div class="studio-intro"><div class="image-collage">' +
                img("home-1/studio-story", "Sunlit tailoring studio with natural fabrics") +
                img("home-1/hand-finish", "Hand finishing a delicate silk seam") +
                '<span class="collage-label">The beauty is<br>in the details.</span></div><div>' +
                heading(
                    "WELCOME TO OUR ATELIER",
                    "Good clothes begin<br>with a good conversation.",
                    "Your ideas, your proportions, your way of moving. We listen first, then bring it all together with thoughtful design and careful hands.",
                ) +
                '<ul class="check-list"><li><svg class="ui-icon ui-icon-check" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"></path></svg>Personal attention, from start to finish</li><li><svg class="ui-icon ui-icon-check" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"></path></svg>Considered fabric and design guidance</li><li><svg class="ui-icon ui-icon-check" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 6 9 17l-5-5"></path></svg>A fit that feels as good as it looks</li></ul>' +
                link("about", "Meet the Atelier") +
                "</div></div>",
        ),
        section(
            "services",
            heading(
                "OUR SIGNATURE SERVICES",
                "A stitch for every story.",
                "Everyday favourites or once-in-a-lifetime pieces. Beautifully made, just for you.",
            ) +
                cards(
                    [
                        [
                            "home-1/blouse",
                            "Custom Blouse Stitching",
                            "A considered neckline, a flattering sleeve, and a fit that feels yours.",
                        ],
                        [
                            "home-1/suit",
                            "Women’s Suit Stitching",
                            "Elegant suits, thoughtfully tailored for your everyday and occasions.",
                        ],
                        [
                            "home-1/kids",
                            "Little Pieces, Big Joy",
                            "Comfortable, playful outfits for little personalities and special days.",
                        ],
                        [
                            "home-1/alteration",
                            "Dress Alterations",
                            "Thoughtful adjustments that give your favourite pieces a fresh start.",
                        ],
                    ],
                    "four-columns",
                ),
            "bg-alt",
        ),
        section(
            "craftsmanship",
            split(
                "home-1/craft",
                "Sewing machine creating a precise seam",
                "THE QUIET ART OF MAKING",
                "Care you can see.<br>Comfort you can feel.",
                features(
                    [
                        ["Precision fitting", "Measured for your shape and the way you move."],
                        ["Fine stitching", "Clean seams, carefully placed, inside and out."],
                        ["Personal design", "Details chosen with your style in mind."],
                        ["Quality finishing", "The small touches that make a lasting difference."],
                    ],
                    "two-columns",
                ),
            ),
        ),
        section(
            "portfolio",
            '<div class="section-heading-row">' +
                heading("RECENT INSPIRATIONS", "Made with a personal touch.") +
                link("fabric-gallery", "Discover our gallery") +
                '</div><div class="portfolio-grid">' +
                [
                    ["bridal", "The bridal edit", "Hand-finished, heart-led."],
                    ["kurti", "Everyday elegance", "Effortless by design."],
                    ["festive", "Little celebrations", "Made for happy moments."],
                    ["custom-suit", "A modern classic", "A silhouette of your own."],
                    ["evening", "An evening, reimagined", "Refined to your fit."],
                ]
                    .map(
                        ([p, t, d]) =>
                            "<figure>" +
                            img("home-1/" + p, t) +
                            "<figcaption><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p></figcaption></figure>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "process",
            heading("FROM IDEA TO YOUR WARDROBE", "A thoughtful process.<br>A beautiful result.") +
                process(),
            "bg-alt",
        ),
        section(
            "fabrics",
            '<div class="fabric-feature"><div>' +
                heading(
                    "FABRICS THAT FEEL RIGHT",
                    "It all starts<br>with the fabric.",
                    "The soft touch of cotton. The quiet sheen of silk. Explore beautiful textures that shape the way your garment looks, moves, and feels.",
                ) +
                link("fabric-gallery", "Explore the fabric collection") +
                '</div><div class="fabric-preview">' +
                [
                    ["cotton", "Cotton"],
                    ["silk", "Silk"],
                    ["linen", "Linen"],
                    ["embroidery", "Embroidered"],
                ]
                    .map(
                        ([p, n]) =>
                            "<figure>" +
                            img("home-1/" + p, n + " fabric texture") +
                            "<figcaption>" +
                            n +
                            "</figcaption></figure>",
                    )
                    .join("") +
                "</div></div>",
        ),
        section(
            "why-us",
            split(
                "home-1/fitting",
                "Tailor taking precise shoulder measurements",
                "THE DIFFERENCE IS PERSONAL",
                "Thoughtfully made.<br>For the way you live.",
                '<div class="benefit-list">' +
                    [
                        [
                            "Your measurements, always",
                            "We begin with your proportions and your preferences.",
                        ],
                        [
                            "Experienced hands",
                            "Traditional skills meet a contemporary eye for detail.",
                        ],
                        [
                            "A beautiful finish",
                            "Thoughtful construction, from lining to last button.",
                        ],
                        ["A clear plan", "Fittings and expected timing agreed together."],
                    ]
                        .map(
                            ([t, d]) =>
                                "<div>" +
                                icon("check2") +
                                "<div><h3>" +
                                t +
                                "</h3><p>" +
                                d +
                                "</p></div></div>",
                        )
                        .join("") +
                    "</div>",
            ),
            "bg-alt",
        ),
        section(
            "testimonials",
            heading("WORDS FROM OUR COMMUNITY", "The feeling of a perfect fit.") + testimonials(),
        ),
        section("appointment", appointment(), "cta-section"),
    ],
);
// Home 2: editorial bespoke boutique, exactly ten sections.
page(
    "home-2",
    "The contemporary bespoke edit",
    "Personal tailoring, considered textiles and contemporary silhouettes at Atelier.",
    [
        section(
            "editorial-hero",
            '<div class="editorial-hero">' +
                img(
                    "home-2/hero",
                    "Contemporary burgundy and ivory tailored outfit in a boutique",
                    "",
                    true,
                ) +
                '<div class="editorial-hero-panel"><span class="eyebrow">THE CONTEMPORARY BESPOKE EDIT</span><h1>Wear your<br><em>own story.</em></h1><p>Considered silhouettes. Beautiful fabrics. A wardrobe created around you.</p>' +
                link("contact#appointment", "Begin your bespoke journey", "btn btn-primary") +
                '<span class="edition">INDIVIDUAL BY DESIGN · ATELIER</span></div></div>',
            "editorial-hero-section",
        ),
        section(
            "specialties",
            heading("YOUR WARDROBE, RECONSIDERED", "Every day. Every occasion.") +
                '<div class="specialty-strip">' +
                [
                    ["everyday", "Everyday wear"],
                    ["occasion", "Occasion wear"],
                    ["traditional", "Traditional outfits"],
                    ["alterations", "Custom alterations"],
                ]
                    .map(
                        ([p, t], i) =>
                            '<a href="services.html"><span class="detail-number">0' +
                            (i + 1) +
                            "</span>" +
                            img("home-2/" + p, t) +
                            "<h3>" +
                            t +
                            " " +
                            arrow +
                            "</h3></a>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "measurement",
            '<div class="measurement-layout"><div class="measurement-copy">' +
                heading("BEYOND STANDARD SIZING", "Made to fit you.<br>Not the other way around.") +
                "<p>A good fit is more than a number. It is the ease across your shoulders, the line of a sleeve, and the freedom to move naturally.</p>" +
                link("contact#appointment", "Plan your measurement session") +
                "</div>" +
                img("home-2/measurements", "Personal waist measurement consultation") +
                '<aside class="fit-notes"><span class="eyebrow">THE FIT NOTES</span><h3>Your shape.<br>Your comfort.<br>Your choice.</h3><div class="fit-note-details"><p>Personal measurements and considered ease, brought together in a thoughtful fitting.</p><ul><li>Room to move comfortably</li><li>Proportions that feel right</li><li>Details refined with you</li></ul></div></aside></div>',
            "bg-alt",
        ),
        section(
            "showcase",
            heading("THE SIGNATURE EDIT", "Quiet details. Lasting impressions.") +
                '<div class="showcase-grid">' +
                [
                    ["showcase-1", "Soft structure"],
                    ["showcase-2", "Everyday confidence"],
                    ["showcase-3", "A considered classic"],
                ]
                    .map(
                        ([p, t]) =>
                            "<figure>" +
                            img("home-2/" + p, t) +
                            "<figcaption><h3>" +
                            t +
                            "</h3><span>Made-to-measure inspiration</span></figcaption></figure>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "philosophy",
            '<div class="material-heading">' +
                heading("OUR FABRIC PHILOSOPHY", "Feel first.<br>Choose thoughtfully.") +
                '<p>Natural textures and considered finishes. We help you choose materials for their drape, comfort, and the life you want your garment to have.</p></div><div class="material-grid">' +
                [
                    ["fabric-1", "01 / Cotton", "Breathable comfort, beautifully uncomplicated."],
                    ["fabric-2", "02 / Silk", "Fluid movement with a gentle, natural sheen."],
                    [
                        "fabric-3",
                        "03 / Linen",
                        "Honest texture, relaxed elegance, room to breathe.",
                    ],
                ]
                    .map(
                        ([p, t, d]) =>
                            "<figure>" +
                            img("home-2/" + p, t) +
                            "<figcaption><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p></figcaption></figure>",
                    )
                    .join("") +
                "</div>",
            "bg-alt",
        ),
        section(
            "story",
            '<div class="story-band">' +
                img("home-2/studio", "Tailor drafting a garment pattern") +
                "<div>" +
                heading("INSIDE THE ATELIER", "A slower approach.<br>A more personal result.") +
                '<p>We believe in clothes worth taking time over. In honest conversations, careful pattern work, and details that quietly make a difference.</p><div class="story-notes"><span>Listen first</span><span>Make with care</span><span>Refine together</span></div>' +
                link("about", "Our studio story") +
                "</div></div>",
        ),
        section(
            "journey",
            '<div class="journey-layout"><div class="journey-story">' +
                heading(
                    "THE PERSONAL SERVICE JOURNEY",
                    "An idea becomes<br>something yours.",
                    "A considered partnership, from the first sketch to the final fitting.",
                ) +
                '<div class="journey-photo">' +
                img(
                    "home-2/journey-workshop",
                    "Tailor planning a personal garment with patterns and fabric swatches",
                ) +
                "</div></div>" +
                process(true) +
                "</div>",
            "bg-alt",
        ),
        section(
            "seasonal",
            heading("IN SEASON, IN STYLE", "Ideas for your next chapter.") +
                cards([
                    [
                        "home-2/season-1",
                        "Easy summer days",
                        "Breathable textures, relaxed shapes, and a little everyday ease.",
                        "blog",
                    ],
                    [
                        "home-2/season-2",
                        "A reason to celebrate",
                        "Understated details that make a special occasion your own.",
                        "blog",
                    ],
                    [
                        "home-2/season-3",
                        "The thoughtful wardrobe",
                        "Versatile pieces that move from one part of your day to the next.",
                        "blog",
                    ],
                ]),
        ),
        section(
            "finishing",
            '<div class="finishing-layout"><div class="finishing-media">' +
                img(
                    "home-2/finishing-detail",
                    "Hand finishing a burgundy silk garment with a carefully constructed lining",
                ) +
                '</div><div class="finishing-copy">' +
                heading("THE FINISHING EDIT", "Beautiful on the outside.<br>Considered within.") +
                '<p>A thoughtful garment should feel as good as it looks. The quiet details inside are part of what makes a piece a pleasure to wear.</p><div class="finishing-details">' +
                [
                    ["Considered seams", "Construction chosen for your fabric and silhouette."],
                    ["Comfortable linings", "A smooth feel, with the right support and ease."],
                    [
                        "Thoughtful closures",
                        "Neat finishing that works beautifully with your design.",
                    ],
                ]
                    .map(
                        ([title, text]) =>
                            "<div>" +
                            icon("check") +
                            "<div><h3>" +
                            title +
                            "</h3><p>" +
                            text +
                            "</p></div></div>",
                    )
                    .join("") +
                "</div>" +
                link("about", "Discover our craftsmanship") +
                "</div></div>",
        ),
        section(
            "visit",
            '<div class="visit-panel">' +
                img(
                    "home-2/visit-background",
                    "Welcoming Aurel tailoring studio interior",
                    "visit-backdrop",
                ) +
                '<div class="visit-content"><span class="eyebrow">YOU ARE INVITED</span><h2>Come in with an idea.<br>Leave with a possibility.</h2><p>Bring your fabric, a favourite piece, or a few ideas. We will help you find the right shape, feel, and finish.</p>' +
                link("contact#appointment", "Book a measurement", "btn btn-primary") +
                "</div></div>",
        ),
    ],
);

// About — six sections.
page(
    "about",
    "A studio built around you",
    "Meet the craftsmanship and personal approach behind Atelier.",
    [
        banner(
            "A studio built around you.",
            "We believe the best clothes begin with listening, and come to life through care.",
            "about/hero",
            "OUR STORY",
        ),
        section(
            "story",
            split(
                "about/story",
                "Tailor carefully cutting fabric",
                "SMALL STUDIO. THOUGHTFUL CRAFT.",
                "More than a garment.<br>A personal connection.",
                '<p>Our approach to tailoring begins with a simple idea: clothes should feel like they belong to you. Personal attention, considered choices, and careful craftsmanship guide every step.</p><p>We bring traditional stitching techniques and contemporary design thinking into one considered process, from fabric selection to the last fitting.</p><span class="signature">Made with care, always.</span>',
            ),
        ),
        section(
            "values",
            '<div class="values-layout">' +
                '<div class="values-story">' +
                heading("WHAT GUIDES OUR HANDS", "Care is our<br>common thread.") +
                '<div class="values-photo">' +
                img(
                    "about/values-craft",
                    "Artisan hands carefully stitching an ivory linen garment",
                ) +
                "</div></div>" +
                features(
                    [
                        [
                            "Our mission",
                            "Make personal tailoring approachable, considered, and collaborative.",
                        ],
                        [
                            "Our vision",
                            "A wardrobe of thoughtfully made pieces, chosen with intention.",
                        ],
                        [
                            "Craftsmanship",
                            "Careful pattern work and finishing that respects every fabric.",
                        ],
                        ["Customer care", "Listen closely, communicate clearly, refine together."],
                    ],
                    "two-columns",
                ) +
                "</div>",
            "bg-alt",
        ),
        section(
            "team",
            heading(
                "THE PEOPLE BEHIND THE STITCHES",
                "Different skills. A shared eye for detail.",
                "Illustrative team profiles.",
            ) +
                '<div class="team-grid">' +
                [
                    [
                        "mira",
                        "Mira Shah",
                        "Master Tailor",
                        "Precision fitting & blouse construction",
                    ],
                    [
                        "anaya",
                        "Anaya Rao",
                        "Garment Designer",
                        "Contemporary silhouettes & pattern work",
                    ],
                    [
                        "leena",
                        "Leena Patel",
                        "Embroidery Specialist",
                        "Hand embellishment & delicate finishing",
                    ],
                ]
                    .map(
                        ([p, n, r, d]) =>
                            "<article>" +
                            img("about/" + p, "Fictional team portrait: " + n) +
                            '<span class="eyebrow">' +
                            r +
                            "</span><h3>" +
                            n +
                            "</h3><p>" +
                            d +
                            "</p></article>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "milestones",
            heading(
                "THE STUDIO JOURNEY",
                "Growing one stitch at a time.",
                "From a first idea to a carefully considered wardrobe, every chapter begins with craft.",
            ) +
                '<div class="milestones">' +
                [
                    ["The first sketch", "A vision for personal, approachable tailoring."],
                    [
                        "A place to create",
                        "A welcoming workspace for fabric, fitting, and conversation.",
                    ],
                    [
                        "A wider wardrobe",
                        "Adding everyday wear, children’s pieces, and alterations.",
                    ],
                    ["The next chapter", "Learning from every fabric and every client."],
                ]
                    .map(
                        ([t, d], i) =>
                            '<div><span class="detail-number">CHAPTER 0' +
                            (i + 1) +
                            "</span><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p></div>",
                    )
                    .join("") +
                "</div>",
            "bg-alt",
        ),
        section(
            "promise",
            split(
                "about/promise",
                "Carefully finished silk garment lining",
                "OUR CRAFTSMANSHIP PROMISE",
                "The inside matters<br>as much as the outside.",
                "<p>Considered construction. Comfortable fit. Finishing that feels right. We take time over the things you notice, and the things only you will feel.</p>" +
                    link("contact#appointment", "Start a conversation", "btn btn-primary"),
            ),
        ),
    ],
);
// Services — six sections.
page(
    "services",
    "Considered craft, personal style",
    "Custom blouses, suits, kids wear, dressmaking and alterations.",
    [
        banner(
            "Your ideas.<br>Our expertise.",
            "From an everyday favourite to something extraordinary, discover tailoring shaped around your needs.",
            "services/hero",
            "OUR SERVICES",
        ),
        section(
            "core-services",
            heading("THE TAILORING COLLECTION", "What shall we make together?") +
                cards([
                    [
                        "services/blouse",
                        "Blouse Stitching",
                        "Custom necklines, sleeves, and fit for a blouse that complements you.",
                    ],
                    [
                        "services/suit",
                        "Suit Stitching",
                        "Coordinated tunics, trousers, and tailored layers.",
                    ],
                    [
                        "services/kids",
                        "Kids Wear",
                        "Comfort-first shapes for adventures and special occasions.",
                    ],
                    [
                        "services/dress",
                        "Dress Stitching",
                        "A personal silhouette, from daywear to refined evenings.",
                    ],
                    [
                        "services/alterations",
                        "Alterations",
                        "Hem, reshape, and refine the pieces you already love.",
                    ],
                    [
                        "services/occasion",
                        "Custom Occasion Wear",
                        "A considered design for moments you want to remember.",
                    ],
                ]),
        ),
        section(
            "specialized",
            heading("A LITTLE MORE INDIVIDUAL", "For the finer details.") +
                '<div class="specialized-list">' +
                [
                    [
                        "bridal",
                        "Bridal stitching",
                        "Considered construction, beautiful lining, and time for a thoughtful fitting process.",
                    ],
                    [
                        "embroidery",
                        "Embroidery finishing",
                        "Subtle threadwork and hand-applied details selected for the fabric, silhouette, and occasion.",
                    ],
                    [
                        "pattern",
                        "Custom pattern work",
                        "Patterns developed around your measurements and the fabric’s natural drape.",
                    ],
                ]
                    .map(
                        ([p, t, d], i) =>
                            '<article><span class="detail-number">0' +
                            (i + 1) +
                            "</span><div><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p>" +
                            link("contact", "Discuss your design") +
                            "</div>" +
                            img("services/" + p, t) +
                            "</article>",
                    )
                    .join("") +
                "</div>",
            "bg-alt",
        ),
        section(
            "standards",
            heading("A FITTING STANDARD", "Comfort, checked at every stage.") +
                features([
                    [
                        "Measure carefully",
                        "We record proportions and talk through your preferred ease.",
                    ],
                    ["Check the fit", "We review posture, movement, and the line of the garment."],
                    [
                        "Finish thoughtfully",
                        "Seams, lining, and closures are considered as a whole.",
                    ],
                    ["Refine together", "Final adjustments bring your preferences into focus."],
                ]),
        ),
        section(
            "comparison",
            heading(
                "FIND YOUR STARTING POINT",
                "A service that suits your idea.",
                "Explore the details, fitting and process for each service.",
            ) +
                '<div class="service-guide-grid">' +
                [
                    [
                        "Custom blouse",
                        "Neckline, sleeves, lining",
                        "By appointment",
                        ["Consult", "Measure", "Stitch", "Refine"],
                        "scissors",
                    ],
                    [
                        "Women's suit",
                        "Silhouette, length, finish",
                        "By appointment",
                        ["Design", "Measure", "Construct", "Fit"],
                        "ruler",
                    ],
                    [
                        "Kids wear",
                        "Shape, trims, comfort",
                        "As required",
                        ["Discuss", "Measure", "Make", "Check"],
                        "heart",
                    ],
                    [
                        "Alterations",
                        "Length, shape, repairs",
                        "Garment dependent",
                        ["Assess", "Pin", "Adjust", "Review"],
                        "sparkles",
                    ],
                ]
                    .map(
                        (r, i) =>
                            '<article class="service-guide-card">' +
                            img(
                                [
                                    "services/guide-blouse",
                                    "services/guide-suit",
                                    "services/guide-kids",
                                    "services/guide-alterations",
                                ][i],
                                "",
                                "guide-backdrop",
                            ) +
                            '<div class="service-guide-top"><span class="service-guide-icon">' +
                            icon(r[4]) +
                            '</span><span class="service-guide-number">0' +
                            (i + 1) +
                            "</span></div><h3>" +
                            r[0] +
                            "</h3><dl><div><dt>Personalisation</dt><dd>" +
                            r[1] +
                            "</dd></div><div><dt>Fitting</dt><dd>" +
                            r[2] +
                            '</dd></div></dl><div class="service-guide-process"><h4>Your journey</h4><ol>' +
                            r[3].map((step) => "<li>" + step + "</li>").join("") +
                            "</ol></div></article>",
                    )
                    .join("") +
                '</div><p class="service-guide-note">' +
                icon("info-circle") +
                "Exact scope and fittings are agreed at your consultation.</p>",
            "bg-alt",
        ),
        section(
            "consultation",
            '<div class="consultation-editorial">' +
                img(
                    "services/consultation-background",
                    "A welcoming atelier consultation table",
                    "consultation-backdrop",
                ) +
                '<div class="consultation-copy"><span class="eyebrow">YOUR NEXT CHAPTER</span><h2>Not sure where to begin?</h2><p>A fabric, a photo, or a feeling is enough. Let us explore the possibilities together.</p>' +
                link("contact#appointment", "Plan a consultation", "btn btn-primary") +
                "</div></div>",
        ),
    ],
);
// Service details — six sections.
page(
    "service-details",
    "Custom blouse stitching",
    "Bespoke blouse designs, personal measurements, fitting and sample pricing.",
    [
        banner(
            "A blouse that’s<br>beautifully yours.",
            "From a classic silhouette to intricate occasion wear, every detail begins with you.",
            "service-details/hero",
            "CUSTOM BLOUSE STITCHING",
        ),
        section(
            "overview",
            '<div class="overview-layout">' +
                '<div class="detail-image-story">' +
                heading(
                    "FIT, FABRIC & YOUR POINT OF VIEW",
                    "Designed for your shape.<br>Finished for your style.",
                ) +
                '<div class="detail-fill-photo">' +
                img(
                    "service-details/overview-craft",
                    "Hand finishing the seam of an ivory blouse",
                ) +
                "</div></div>" +
                '<div><p>A carefully tailored blouse balances shape, support, and freedom to move. We discuss how you want to wear it before we begin to cut.</p><div class="spec-list">' +
                [
                    ["Style consultation", "Neckline, sleeves, length, and occasion"],
                    ["Personal measurements", "Your proportions and comfort preferences"],
                    ["Considered construction", "Lining, closures, and fabric-appropriate seams"],
                    ["Final fitting", "Thoughtful refinements before collection"],
                ]
                    .map(([a, b]) => "<div><strong>" + a + "</strong><span>" + b + "</span></div>")
                    .join("") +
                "</div></div></div>",
        ),
        section(
            "design-options",
            heading("FIND YOUR SILHOUETTE", "Four starting points.<br>Endless personal details.") +
                cards(
                    [
                        [
                            "service-details/classic",
                            "The Classic",
                            "Clean lines and timeless necklines, made for an effortless pairing.",
                        ],
                        [
                            "service-details/designer",
                            "The Designer",
                            "A distinctive neckline or sleeve, thoughtfully balanced.",
                        ],
                        [
                            "service-details/bridal",
                            "The Bridal",
                            "Careful construction and special details for a meaningful day.",
                        ],
                        [
                            "service-details/embroidered",
                            "The Embroidered",
                            "Personal threadwork that complements your chosen fabric.",
                        ],
                    ],
                    "four-columns",
                ),
            "bg-alt",
        ),
        section(
            "stitching-process",
            '<div class="journey-layout">' +
                '<div class="detail-image-story">' +
                heading("MEASURE. MAKE. REFINE.", "A fitting process,<br>made personal.") +
                '<div class="detail-fill-photo">' +
                img("service-details/process-craft", "Tracing a bespoke blouse pattern on fabric") +
                "</div></div>" +
                '<div class="numbered-notes">' +
                [
                    [
                        "Design discussion",
                        "Bring fabric and inspirations. We agree on practical design details.",
                    ],
                    ["Measurements & pattern", "We develop the shape around your measurements."],
                    [
                        "Construction & finishing",
                        "The fabric is cut, stitched, lined, and finished.",
                    ],
                    ["Try on & refine", "Check comfort, shape, and the details together."],
                ]
                    .map(
                        ([t, d], i) =>
                            "<div><span>0" +
                            (i + 1) +
                            "</span><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p></div>",
                    )
                    .join("") +
                "</div></div>",
        ),
        section(
            "pricing-faq",
            '<div class="price-faq"><aside class="price-note"><span class="eyebrow">AN ILLUSTRATIVE STARTING POINT</span><h2>From $45</h2><p>Sample classic blouse stitching price. Fabric, lining, embroidery, and complex designs may be quoted separately.</p>' +
                link("pricing", "View sample pricing") +
                "<small>Illustrative starting prices; final quotations depend on your design.</small></aside><div>" +
                heading("BEFORE YOUR FIRST FITTING", "A few helpful answers.") +
                faq(faqItems) +
                "</div></div>",
            "bg-alt",
        ),
        section(
            "related-services",
            '<div class="related-editorial">' +
                heading(
                    "COMPLETE YOUR WARDROBE",
                    "Another idea in mind?",
                    "Thoughtful tailoring for every part of your wardrobe.",
                ) +
                '<div class="related-option-grid"><a class="related-option" href="services.html"><span class="related-option-icon">' +
                icon("ruler") +
                '</span><h3>Women&#39;s suits</h3><p>A coordinated silhouette, tailored to you.</p><span class="related-option-action">Explore the service ' +
                arrow +
                '</span></a><a class="related-option" href="services.html"><span class="related-option-icon">' +
                icon("scissors") +
                '</span><h3>Dress alterations</h3><p>Bring a favourite back into rotation.</p><span class="related-option-action">Explore the service ' +
                arrow +
                '</span></a></div></div><div class="detail-booking-panel"><div><span class="eyebrow">MADE AROUND YOU</span><h3>Your next piece begins with a conversation.</h3></div>' +
                link("contact#appointment", "Book your blouse consultation", "btn btn-primary") +
                "</div>",
        ),
    ],
);
// Fabric gallery — six sections, twelve original textile previews.
const fabrics = [
    ["Ivory cotton", "Cotton", "Soft, breathable everyday texture"],
    ["Rose cotton", "Cotton", "Gentle colour for comfortable daywear"],
    ["Indigo cotton", "Cotton", "A deeper shade with an easy drape"],
    ["Burgundy silk", "Silk", "Rich colour and a fluid natural sheen"],
    ["Champagne silk", "Silk", "Subtle luminosity for special pieces"],
    ["Moss silk", "Silk", "An earthy tone with soft movement"],
    ["Oatmeal linen", "Linen", "Natural texture with a relaxed feel"],
    ["Terracotta linen", "Linen", "Warm colour, beautiful organic weave"],
    ["Olive linen", "Linen", "An understated wardrobe companion"],
    ["Ivory florals", "Embroidered", "Delicate threadwork for thoughtful details"],
    ["Antique gold blooms", "Embroidered", "Rich embellishment for special occasions"],
    ["Rose jacquard", "Occasion Fabrics", "A textured finish for a personal celebration"],
];
page(
    "fabric-gallery",
    "A library of texture and possibility",
    "Explore cotton, silk, linen and embroidered fabric inspirations.",
    [
        banner(
            "Feel the possibilities.",
            "Textures, colours, and finishes to inspire your next made-to-measure piece.",
            "gallery/hero",
            "THE FABRIC LIBRARY",
        ),
        section(
            "fabric-categories",
            heading("FIND YOUR FABRIC", "Start with a texture.") +
                '<div class="filter-bar" data-filter-target="fabric-grid" aria-label="Filter fabrics">' +
                ["All", "Cotton", "Silk", "Linen", "Embroidered", "Occasion Fabrics"]
                    .map(
                        (c, i) =>
                            '<button type="button" data-filter="' +
                            c +
                            '" aria-pressed="' +
                            (i === 0) +
                            '">' +
                            c +
                            "</button>",
                    )
                    .join("") +
                "</div>",
            "filter-section",
        ),
        section(
            "fabric-collection",
            '<div class="gallery-heading"><p id="fabric-count" role="status">12 fabric inspirations</p><span>SELECT A FABRIC TO TAKE A CLOSER LOOK ' +
                icon("arrows-angle-expand") +
                '</span></div><div class="gallery-grid" id="fabric-grid">' +
                fabrics
                    .map(
                        ([n, c, d], i) =>
                            '<figure data-category="' +
                            c +
                            '"><button class="gallery-open" data-gallery-index="' +
                            i +
                            '" aria-label="Preview ' +
                            n +
                            '">' +
                            img("gallery/fabric-" + (i + 1), n + " textile texture") +
                            icon("arrows-angle-expand") +
                            '</button><figcaption><span class="eyebrow">' +
                            c +
                            "</span><h3>" +
                            n +
                            "</h3><p>" +
                            d +
                            "</p></figcaption></figure>",
                    )
                    .join("") +
                '</div><dialog class="lightbox" aria-label="Fabric preview"><button class="lightbox-close icon-button" aria-label="Close preview">' +
                icon("x-lg") +
                '</button><div class="lightbox-content"></div><div class="lightbox-controls"><button class="icon-button lightbox-prev" aria-label="Previous fabric">' +
                icon("arrow-left") +
                '</button><span class="lightbox-position"></span><button class="icon-button lightbox-next" aria-label="Next fabric">' +
                icon("arrow-right") +
                "</button></div></dialog>",
        ),
        section(
            "fabric-guide",
            '<div class="fabric-guide-layout">' +
                heading("A LITTLE MATERIAL KNOWLEDGE", "Choose for the way<br>you want to feel.") +
                '<div class="guide-table">' +
                [
                    [
                        "For everyday comfort",
                        "Cotton & linen",
                        "Look for breathability, easy movement, and an appropriate weight.",
                    ],
                    [
                        "For a fluid silhouette",
                        "Silk & soft blends",
                        "Consider drape, lining, and how the fabric moves over the body.",
                    ],
                    [
                        "For a special detail",
                        "Embroidery & jacquard",
                        "Check pattern placement, seam allowance, and any additional care.",
                    ],
                ]
                    .map(
                        ([t, s, d], i) =>
                            '<article class="fabric-advice-card"><span class="fabric-advice-number">0' +
                            (i + 1) +
                            "</span><h3>" +
                            t +
                            "</h3><strong>" +
                            s +
                            "</strong><p>" +
                            d +
                            '</p><div class="fabric-advice-links">' +
                            [["Cotton", "Linen"], ["Silk"], ["Embroidered", "Occasion Fabrics"]][i]
                                .map(
                                    (category) =>
                                        '<a href="#fabric-collection" data-fabric-choice="' +
                                        category +
                                        '">Explore ' +
                                        category.toLowerCase() +
                                        arrow +
                                        "</a>",
                                )
                                .join("") +
                            "</div></article>",
                    )
                    .join("") +
                "</div></div>",
            "bg-alt",
        ),
        section(
            "fabric-pairings",
            heading("BETTER TOGETHER", "A conversation between textures.") +
                '<div class="pairings">' +
                [
                    [
                        "gallery/pairing-1",
                        "Soft structure, subtle sheen",
                        "Oatmeal linen brings shape; plum silk adds a quiet glow. A beautiful starting point for a layered suit.",
                    ],
                    [
                        "gallery/pairing-2",
                        "Everyday ease, occasion detail",
                        "Comfortable cotton paired with delicate embroidery. Thoughtful contrast for a personal blouse.",
                    ],
                ]
                    .map(
                        ([p, t, d]) =>
                            "<figure>" +
                            img(p, t) +
                            "<figcaption><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            "</p></figcaption></figure>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "fabric-consultation",
            '<div class="fabric-consult-card"><div class="swatch-dots" aria-hidden="true"><span></span><span></span><span></span></div><div class="fabric-consult-copy"><span class="eyebrow">LET US FIND YOUR FABRIC</span><h2>Bring your fabric questions.</h2><p>We’ll talk drape, comfort, and the right finish for your design.</p></div>' +
                link("contact#appointment", "Book a fabric consultation", "btn btn-primary") +
                "</div>",
            "bg-alt",
        ),
    ],
);

// Pricing — six sections.
page(
    "pricing",
    "Thoughtful tailoring, clearly priced",
    "Editable sample starting prices and what shapes a custom tailoring quote.",
    [
        banner(
            "Thoughtful craft.<br>Clear starting points.",
            "Every garment has its own details. These illustrative starting prices help you plan the conversation.",
            "pricing/hero",
            "PRICING GUIDE",
        ),
        section(
            "womens-pricing",
            heading(
                "WOMEN’S TAILORING",
                "Your design. Your details.",
                "Illustrative starting prices in USD. Fabric and special embellishments are excluded.",
            ) +
                '<div class="pricing-grid">' +
                [
                    ["Blouse stitching", "$45", "Classic construction and personal measurements."],
                    ["Designer blouse", "$75", "Distinctive neckline and sleeve details."],
                    ["Kurti stitching", "$55", "An everyday silhouette, measured and stitched."],
                    ["Suit stitching", "$95", "A coordinated tunic and trouser set."],
                ]
                    .map(
                        ([t, p, d], i) =>
                            '<article class="price-card">' +
                            img(
                                [
                                    "pricing/blouse-background",
                                    "pricing/designer-background",
                                    "pricing/kurti-background",
                                    "pricing/suit-background",
                                ][i],
                                "",
                                "pricing-backdrop",
                            ) +
                            '<span class="detail-number">0' +
                            (i + 1) +
                            "</span><h3>" +
                            t +
                            "</h3><p>" +
                            d +
                            '</p><div class="price"><small>FROM</small>' +
                            p +
                            "</div><ul><li>Personal measurement session</li><li>Fabric & style discussion</li><li>Fitting plan agreed in advance</li></ul>" +
                            link("contact#appointment", "Discuss your piece", "btn btn-outline") +
                            "</article>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "kids-alterations",
            '<div class="pricing-extras-layout">' +
                heading(
                    "LITTLE OUTFITS & LOVED FAVOURITES",
                    "Small changes.<br>Beautiful possibilities.",
                    "Sample starting prices; final quotes depend on design, fabric, construction, and fit.",
                ) +
                '<div class="price-list">' +
                [
                    ["Kids dress", "$40", "Simple comfortable construction"],
                    ["Kids festive outfit", "$65", "Personal occasionwear details"],
                    ["Basic alterations", "$15", "Straightforward hem or small adjustment"],
                    ["Complex alterations", "$35", "Reshaping or involved adjustments"],
                ]
                    .map(
                        ([n, p, d]) =>
                            "<div><h3>" +
                            n +
                            "<small>" +
                            d +
                            "</small></h3><span>from <strong>" +
                            p +
                            "</strong></span></div>",
                    )
                    .join("") +
                "</div></div>",
            "bg-alt",
        ),
        section(
            "price-factors",
            heading("WHAT GOES INTO A QUOTE", "Every detail has a part to play.") +
                features([
                    [
                        "Fabric complexity",
                        "Delicate, patterned, or textured materials may need extra handling.",
                    ],
                    [
                        "Embroidery & design",
                        "Handwork and intricate construction require additional time and care.",
                    ],
                    [
                        "Fitting requirements",
                        "The scope of fittings depends on your design and preferred fit.",
                    ],
                    [
                        "Custom finishing",
                        "Special lining, closures, and construction shape the final quote.",
                    ],
                ]),
        ),
        section(
            "pricing-questions",
            '<div class="pricing-faq-layout">' +
                heading("GOOD TO KNOW", "A clear conversation,<br>before we cut.") +
                faq([
                    [
                        "Are these final prices?",
                        "These are illustrative starting prices in USD. A personalised quotation should confirm the materials, design, and fitting scope before work begins.",
                    ],
                    [
                        "Is fabric included?",
                        "These illustrative prices exclude fabric, lining, special trims, and embroidery unless agreed in a personalised quote.",
                    ],
                    [
                        "Will I know the total before work begins?",
                        "A studio should confirm the design, fitting scope, materials, and total price before cutting your fabric.",
                    ],
                    faqItems[2],
                ]) +
                "</div>",
            "bg-alt",
        ),
        section(
            "quote",
            '<div class="quote-panel pricing-quote-panel">' +
                img("pricing/quote-background", "", "quote-backdrop") +
                '<div class="pricing-quote-copy"><span class="eyebrow">LET’S MAKE IT PERSONAL</span><h2>A beautiful idea deserves<br>a thoughtful quote.</h2><p>Tell us about your garment, fabric, and the details that matter to you.</p>' +
                link("contact#appointment", "Request a custom quote", "btn btn-primary") +
                "</div></div>",
        ),
    ],
);
// Journal — six sections, six individually photographed articles.
const articles = [
    [
        "Cotton that stays beautiful",
        "Fabric Care",
        "Simple habits to help natural cotton keep its comfort and shape.",
    ],
    [
        "What makes a comfortable fit?",
        "Tailoring Tips",
        "A guide to ease, movement, and sharing your preferences.",
    ],
    [
        "One kurti, many possibilities",
        "Styling Ideas",
        "Considered proportions for a versatile everyday piece.",
    ],
    [
        "From pattern to personal piece",
        "Custom Stitching",
        "The decisions behind a well-constructed custom garment.",
    ],
    [
        "Dressing for a meaningful occasion",
        "Fashion Guides",
        "Begin with comfort, add details that feel like you.",
    ],
    [
        "The beauty of a clean seam",
        "Tailoring Tips",
        "Finishing choices that make a garment feel right.",
    ],
];
const articleCard = (p, t, c, d, i = 0) =>
    '<article class="editorial-card" data-category="' +
    c +
    '">' +
    img(p, t) +
    '<div class="card-body"><span class="eyebrow">' +
    c +
    "</span><h3>" +
    t +
    "</h3><p>" +
    d +
    '</p><time datetime="2026-10-' +
    String(20 - i).padStart(2, "0") +
    '">October ' +
    (20 - i) +
    ", 2026</time>" +
    link("blog-details", "Read the story") +
    "</div></article>";
page(
    "blog",
    "Notes from the atelier",
    "Fabric care, fitting advice and personal styling inspiration.",
    [
        banner(
            "Notes from<br>the atelier.",
            "Stories of fabric, fit, and thoughtful details that turn a garment into a favourite.",
            "blog/hero",
            "THE JOURNAL",
        ),
        section(
            "featured-story",
            '<article class="featured-article">' +
                img("blog/featured", "Fabric swatches selected in natural light") +
                '<div><span class="eyebrow">THE EDITOR’S PICK · FABRIC GUIDE</span><h2>How to choose the perfect fabric for custom stitching.</h2><p>The right fabric begins with how you want your garment to feel. A practical guide to texture, drape, and choosing with confidence.</p><span class="article-meta">October 24, 2026 · 6 min read · Fabric journal</span>' +
                link("blog-details", "Read the feature", "btn btn-outline") +
                "</div></article>",
        ),
        section(
            "journal-categories",
            '<div class="filter-bar" data-filter-target="article-grid" aria-label="Filter articles">' +
                [
                    "All",
                    "Tailoring Tips",
                    "Fabric Care",
                    "Styling Ideas",
                    "Custom Stitching",
                    "Fashion Guides",
                ]
                    .map(
                        (c, i) =>
                            '<button type="button" data-filter="' +
                            c +
                            '" aria-pressed="' +
                            (i === 0) +
                            '">' +
                            c +
                            "</button>",
                    )
                    .join("") +
                "</div>",
            "filter-section bg-alt",
        ),
        section(
            "journal-stories",
            heading("THE LATEST STORIES", "A little knowledge. A lot of possibility.") +
                '<p class="article-filter-status" role="status">6 sample articles</p><div class="card-grid" id="article-grid">' +
                articles
                    .map(([t, c, d], i) => articleCard("blog/article-" + (i + 1), t, c, d, i))
                    .join("") +
                '</div><p class="demo-note">Explore our complete guide to choosing fabric for custom stitching.</p>',
        ),
        section(
            "tailoring-note",
            '<div class="tailor-note"><span class="detail-number">A NOTE TO KEEP</span><h2>The best reference garment<br>is one you love wearing.</h2><div><p>Bring it to your fitting. Tell us what feels right about it: the shoulder line, the room to move, the place the hem falls.</p><p>Those little preferences are often the most useful starting point.</p>' +
                link("contact#appointment", "Plan a personal fitting") +
                "</div></div>",
            "bg-alt",
        ),
        section("newsletter", newsletter()),
    ],
);
// Article details — six sections.
page(
    "blog-details",
    "How to choose the perfect fabric for custom stitching",
    "A practical guide to selecting fabric by drape, weight, comfort and care.",
    [
        banner(
            "How to choose the perfect fabric for custom stitching.",
            "Begin with the way you want to feel. The right fabric helps everything else fall into place.",
            "blog-details/hero",
            "FABRIC CARE AND CUSTOM STITCHING",
            "By Mira Shah | October 24, 2026 | 6 min read",
        ),
        section(
            "article-image",
            '<figure class="article-feature-image">' +
                img(
                    "blog-details/featured",
                    "Natural textile swatches with tailoring tools",
                    "",
                    true,
                ) +
                "<figcaption>A considered starting point: weight, texture, and the way a fabric moves.</figcaption></figure>",
            "article-image-section",
        ),
        section(
            "article-content",
            '<div class="article-layout"><aside class="article-toc"><span class="eyebrow">IN THIS STORY</span><a href="#start-with-use">Start with the occasion</a><a href="#understand-drape">Understand the drape</a><a href="#consider-care">Think about care</a><a href="#before-cutting">Before you cut</a></aside><article class="prose"><h2 id="start-with-use">Start with the life of the garment.</h2><p>Before choosing a colour or a pattern, imagine wearing the finished piece. Is it for warm everyday mornings, a long workday, or a celebration? Comfort, movement, and the structure you want will help narrow your options.</p><p>Cotton can be comfortable for many everyday garments. Linen offers a textured, relaxed character. Silk brings fluid drape and subtle sheen. Each material varies, so handle the actual fabric rather than choosing by its name alone.</p><h2 id="understand-drape">Let the fabric tell you how it moves.</h2><p>Lift a length from the roll and allow it to fall naturally. A crisp weave holds a defined shape, while a fluid fabric follows the body. The same pattern can look very different in each.</p>' +
                img(
                    "blog-details/support",
                    "Holding cotton to natural light to inspect its opacity",
                ) +
                '<div class="article-callout"><h3>A simple swatch test</h3><p>Hold the fabric toward the light, gently gather it, and feel it against your skin. Check transparency, creasing, and comfort. Your tailor can explain how those qualities affect lining and construction.</p></div><h2 id="consider-care">Choose care that fits your routine.</h2><p>Read the supplier’s care instructions before buying. Some textiles need specialist cleaning; others may be suitable for careful home laundering. Discuss your routine before committing to delicate materials.</p><h2 id="before-cutting">A short checklist before you cut.</h2><ul><li>Confirm that length and width suit your pattern.</li><li>Allow extra fabric for directional prints or pattern matching.</li><li>Discuss lining and interfacing.</li><li>Ask about pre-treatment according to the supplier’s instructions.</li><li>Agree on the design and fitting plan.</li></ul><p>The best choice balances your idea, the material, and the way you want to wear it. A conversation at the start can make the whole garment feel more considered.</p></article></div>',
        ),
        section(
            "author-sharing",
            '<div class="author-panel"><div class="author-monogram" aria-hidden="true">MS</div><div><span class="eyebrow">ABOUT THE AUTHOR</span><h3>Mira Shah</h3><p>A tailoring perspective sharing an appreciation for good fabric, considered fit, and quiet craftsmanship.</p></div><div class="share-links"><span>Share this story</span><button class="btn btn-outline share-copy">Copy link ' +
                icon("link-45deg") +
                '</button><a class="share-email" href="mailto:?subject=Fabric%20guide">Email ' +
                arrow +
                '</a><span class="share-status" role="status"></span></div></div>',
            "bg-alt",
        ),
        section(
            "related-articles",
            heading("CONTINUE READING", "A few more threads to follow.") +
                '<div class="card-grid">' +
                [
                    [
                        "blog-details/related-1",
                        "Looking after natural fabrics",
                        "Fabric Care",
                        "Simple habits for storing your favourite pieces.",
                    ],
                    [
                        "blog-details/related-2",
                        "Preparing for your first fitting",
                        "Tailoring Tips",
                        "What to bring, what to ask, and how to share preferences.",
                    ],
                    [
                        "blog-details/related-3",
                        "Choosing colours that work together",
                        "Styling Ideas",
                        "Begin with texture, proportion, and a palette you love.",
                    ],
                ]
                    .map(([p, t, c, d], i) => articleCard(p, t, c, d, i))
                    .join("") +
                "</div>",
        ),
        section(
            "consultation",
            '<div class="article-closing"><span class="eyebrow">FROM READING TO MAKING</span><h2>Have a fabric in mind?</h2><p>Bring a swatch and your ideas. We’ll explore the possibilities together.</p>' +
                link("contact#appointment", "Talk to our atelier", "btn btn-primary") +
                "</div>",
            "bg-alt",
        ),
    ],
);

// Contact — six sections, integration-ready demo appointment form.
const field = (id, label, type = "text", attrs = "") =>
    '<div class="field"><label for="' +
    id +
    '">' +
    label +
    ' <span aria-hidden="true">*</span></label><input id="' +
    id +
    '" name="' +
    id +
    '" type="' +
    type +
    '" required placeholder="' +
    ({
        "full-name": "e.g. Priya Sharma",
        email: "e.g. priya@example.com",
        phone: "e.g. +1 202 555 0146",
        date: "Select your preferred date",
    }[id] || label) +
    '" ' +
    attrs +
    ' aria-describedby="' +
    id +
    '-error"><span class="field-error" id="' +
    id +
    '-error"></span></div>';
const select = (id, label, options, full = false) =>
    '<div class="field ' +
    (full ? "full-width" : "") +
    '"><label for="' +
    id +
    '">' +
    label +
    ' <span aria-hidden="true">*</span></label><select id="' +
    id +
    '" name="' +
    id +
    '" required aria-describedby="' +
    id +
    '-error"><option value="">' +
    ({
        garment: "Select a garment type",
        time: "Select a preferred time",
        measurement: "Select a measurement service",
    }[id] || "Select an option") +
    "</option>" +
    options.map((t) => "<option>" + t + "</option>").join("") +
    '</select><span class="field-error" id="' +
    id +
    '-error"></span></div>';
page(
    "contact",
    "Let’s make something yours",
    "Plan a measurement consultation with the Atelier appointment preview.",
    [
        banner(
            "A conversation.<br>A new possibility.",
            "Tell us what you have in mind. We’ll help you find a thoughtful place to begin.",
            "contact/hero",
            "VISIT & CONNECT",
        ),
        section(
            "contact-information",
            '<div class="contact-info-grid">' +
                [
                    [
                        "geo-alt",
                        "Visit the atelier",
                        "Atelier address to be added<br>Your city, your postcode",
                    ],
                    [
                        "telephone",
                        "Give us a call",
                        '<a href="tel:+12025550146">+1 (202) 555-0146</a>',
                    ],
                    [
                        "envelope",
                        "Write to us",
                        '<a href="mailto:hello@example.com">hello@example.com</a>',
                    ],
                    ["clock", "Studio hours", "Tuesday–Saturday<br>10:00–18:00"],
                ]
                    .map(
                        ([i, t, d]) =>
                            "<div>" + icon(i) + "<h3>" + t + "</h3><p>" + d + "</p></div>",
                    )
                    .join("") +
                "</div>",
        ),
        section(
            "appointment",
            '<div class="booking-layout"><div class="booking-intro">' +
                heading("YOUR PERSONAL FITTING", "Let’s plan<br>your first visit.") +
                '<p>Choose your garment and preferred time. The next step is a personal conversation to discuss the details and confirm availability.</p><div class="booking-note">' +
                icon("info-circle") +
                '<div><strong>Preview your appointment request.</strong><p>This form checks your details without sending or storing personal information. An appointment is only confirmed after direct contact with the studio.</p></div></div><p>Prefer a conversation? <a href="mailto:hello@example.com">hello@example.com</a></p></div><form id="appointment-form" class="demo-form appointment-form" novalidate><div class="form-grid">' +
                field("full-name", "Full name", "text", 'autocomplete="name" minlength="2"') +
                field("email", "Email address", "email", 'autocomplete="email"') +
                field("phone", "Phone number", "tel", 'autocomplete="tel"') +
                select("garment", "Garment type", [
                    "Custom blouse",
                    "Women’s suit",
                    "Kids wear",
                    "Dress stitching",
                    "Alterations",
                    "Occasion wear",
                ]) +
                field("date", "Preferred date", "date") +
                select("time", "Preferred time", [
                    "10:00",
                    "11:00",
                    "12:00",
                    "14:00",
                    "15:00",
                    "16:00",
                    "17:00",
                ]) +
                select(
                    "measurement",
                    "Measurement service",
                    [
                        "In-studio measurements",
                        "Existing garment fit review",
                        "Fabric & design consultation",
                    ],
                    true,
                ) +
                '<div class="field full-width"><label for="notes">Additional notes <small>(optional)</small></label><textarea id="notes" name="notes" rows="4" maxlength="2000" placeholder="Tell us a little about your fabric, design, or occasion."></textarea></div></div><button class="btn btn-primary" type="submit">Preview appointment request ' +
                arrow +
                '</button><small>Required fields marked *. This preview does not confirm a booking.</small><p class="form-status" role="status" aria-live="polite"></p></form></div>',
            "bg-alt",
        ),
        section(
            "location",
            '<div class="location-layout"><div>' +
                heading("FIND YOUR WAY HERE", "Your local atelier,<br>your personal space.") +
                '<p class="location-address"><strong>Sample location</strong><br>Eiffel Tower, Champ de Mars<br>Paris, France</p><p><strong>Opening hours</strong><br>Tuesday-Saturday, 10:00-18:00<br>Sunday & Monday: closed</p><a class="text-link" href="https://www.google.com/maps/search/?api=1&query=Eiffel+Tower+Paris+France" target="_blank" rel="noopener">Open Google Maps ' +
                arrow +
                '</a></div><div class="studio-map"><iframe title="Google Map showing the sample location at the Eiffel Tower in Paris" src="https://maps.google.com/maps?q=Eiffel%20Tower%20Paris%20France&t=&z=15&ie=UTF8&iwloc=&output=embed" width="600" height="450" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div></div>',
        ),
        section(
            "visit-guide",
            heading("A LITTLE PREPARATION", "Bring the things that tell your story.") +
                features([
                    ["Your fabric", "Bring chosen material, lining, or swatches if you have them."],
                    [
                        "A reference piece",
                        "A garment you love wearing helps describe your preferred fit.",
                    ],
                    [
                        "Your inspiration",
                        "Photos, sketches, and design details start the conversation.",
                    ],
                    [
                        "Everyday essentials",
                        "Wear the undergarments and bring the shoes for your garment.",
                    ],
                ]),
            "bg-alt",
        ),
        section(
            "contact-faq",
            '<div class="contact-faq-layout">' +
                heading("BEFORE YOU VISIT", "A few things<br>you might wonder.") +
                faq(faqItems.slice(0, 3)) +
                '</div><div class="inline-cta">Have another question? <a href="mailto:hello@example.com">Write to the atelier ' +
                arrow +
                "</a></div>",
        ),
    ],
);
page("404", "A thread out of place", "Return to Atelier.", [
    section(
        "not-found",
        '<div class="utility-layout"><div class="utility-page"><a class="brand utility-brand" href="index.html"><img src="../assets/icons/mark.svg" alt="" width="44" height="44"><span>aurel<span class="brand-sub">BESPOKE TAILORING</span></span></a><span class="error-number">404</span><span class="eyebrow">A THREAD OUT OF PLACE</span><h1>Let’s find your way<br>back to the atelier.</h1><p>The page you’re looking for may have moved or the address may be a little off.</p><div class="button-row">' +
            link("index", "Back to home", "btn btn-primary") +
            link("services", "Explore our services", "btn btn-outline") +
            '</div></div><figure class="utility-photo">' +
            img(
                "utility/not-found",
                "A welcoming tailoring studio with a garment on a dress form",
            ) +
            "<figcaption>Your next chapter is waiting at the atelier.</figcaption></figure></div>",
    ),
]);
page("coming-soon", "A new chapter is taking shape", "Explore the collection notification form.", [
    section(
        "coming-soon",
        '<div class="coming-layout"><figure class="utility-photo coming-photo">' +
            img("utility/coming-soon", "A new tailoring collection prepared in a sunlit studio") +
            '<figcaption>Thoughtfully made. Worth the wait.</figcaption></figure><div><a class="brand utility-brand" href="index.html"><img src="../assets/icons/mark.svg" alt="" width="44" height="44"><span>aurel<span class="brand-sub">BESPOKE TAILORING</span></span></a><span class="eyebrow">A NEW CHAPTER IS TAKING SHAPE</span><h1>Something beautiful.<br><em>In the making.</em></h1><p>We’re threading together a collection of ideas, textures, and possibilities. Leave your email to try the notification form.</p><form class="demo-form newsletter-form" novalidate><label for="coming-email">Email address</label><div class="input-row"><input id="coming-email" name="email" type="email" autocomplete="email" placeholder="e.g. hello@example.com" required><button type="submit" class="btn btn-primary">Notify me ' +
            arrow +
            '</button></div><small>Your email is not sent or stored. A launch date has not been announced.</small><p class="form-status" role="status"></p></form>' +
            link("index", "Explore the atelier") +
            "</div></div>",
    ),
]);
// Render standalone, fully semantic static pages.
for (const [file, p] of Object.entries(pages)) {
    const title = p.title.replace(/<[^>]*>/g, "");
    const html =
        '<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
        title +
        ' | Aurel Atelier</title><meta name="description" content="' +
        p.description +
        '"><meta name="theme-color" content="#702f46"><meta property="og:title" content="' +
        title +
        ' | Aurel Atelier"><meta property="og:description" content="' +
        p.description +
        '"><meta property="og:type" content="website"><link rel="icon" type="image/svg+xml" href="../assets/icons/favicon.svg"><script src="../assets/js/theme.js"></script><link rel="stylesheet" href="../assets/css/bootstrap.min.css"><link rel="stylesheet" href="../assets/css/style.css"><link rel="stylesheet" href="../assets/css/responsive.css"><link rel="stylesheet" href="../assets/css/dark-mode.css"><link rel="stylesheet" href="../assets/css/rtl.css"><link rel="stylesheet" href="../assets/css/sections.css"><link rel="stylesheet" href="../assets/css/framing.css"></head><body data-page="' +
        file +
        '">' +
        (["404", "coming-soon"].includes(file)
            ? '<div class="utility-controls"><button class="icon-button theme-toggle" type="button" aria-label="Switch to dark theme" aria-pressed="false">' +
              icon("moon") +
              '</button><button class="icon-button direction-toggle" type="button" aria-label="Switch to right-to-left layout" aria-pressed="false">' +
              icon("arrow-left-right") +
              '<span aria-hidden="true">RTL</span></button></div>'
            : nav(file)) +
        '<main id="main">' +
        p.sections.join("\n") +
        "</main>" +
        (["404", "coming-soon"].includes(file) ? "" : footer()) +
        '<script src="../assets/js/bootstrap.bundle.min.js" defer></script><script src="../assets/js/icons.js" defer></script><script src="../assets/js/main.js" defer></script><script src="../assets/js/gallery.js" defer></script><script src="../assets/js/forms.js" defer></script><script src="../assets/js/selects.js" defer></script></body></html>';
    write("pages/" + file + ".html", html);
}
write(
    "index.html",
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0;url=pages/index.html"><title>Aurel Atelier — Tailoring & Dress Studio</title><meta name="description" content="Discover personal tailoring and thoughtful custom stitching."><link rel="icon" href="assets/icons/favicon.svg"><link rel="stylesheet" href="assets/css/style.css"></head><body><main class="redirect-page"><h1>Aurel Atelier</h1><p>Thoughtfully measured. Beautifully made.</p><a class="btn btn-primary" href="pages/index.html">Enter the atelier</a></main></body></html>',
);
write(
    "sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        Object.keys(pages)
            .filter((p) => !["404", "coming-soon"].includes(p))
            .map((p) => "<url><loc>https://example.com/pages/" + p + ".html</loc></url>")
            .join("") +
        "</urlset>",
);
write(
    "robots.txt",
    "User-agent: *\nAllow: /\n# Replace example.com before deployment\nSitemap: https://example.com/sitemap.xml\n",
);
write(
    "tests/section-counts.json",
    JSON.stringify(
        Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, v.sections.length])),
        null,
        2,
    ),
);
console.log("Built " + Object.keys(pages).length + " pages.");
