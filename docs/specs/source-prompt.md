# Echo — 3D Studio portfolio (appearance of 3D Jack Portfolio): exact recreation prompt

Build a dark-themed 3D creator portfolio landing page for "Echo" using React, TypeScript, Tailwind CSS, Framer Motion, and Lucide React (a single HTML file with inline CSS and vanilla JS is equally fine; the reference build is one HTML file). The page background is #120D02 and the font is Kanit (Google Fonts, weights 300-900). The page title is "Echo -- 3D Studio".

GLOBAL STYLES
Background: #120D02 on html, body, #root, and the main wrapper
Font family: 'Kanit', sans-serif
Global reset: box-sizing border-box, margin 0, padding 0
CSS class .hero-heading: gradient text using background: linear-gradient(180deg, #A1996C 0%, #FAF6A5 100%) with -webkit-background-clip: text and -webkit-text-fill-color: transparent
Main text colour (nav links, hero tagline, About paragraph, project card text, Live Project button text and borders, project card borders): #F4F0D8
Main wrapper has overflowX: 'clip'

SECTION ORDER
HeroSection
MarqueeSection
AboutSection
ServicesSection
ProjectsSection

1. HERO SECTION
Full viewport height (h-screen), flex column layout with overflowX: clip.

Navbar: Horizontal nav bar with 4 links -- "About", "Price", "Projects", "Contact" -- evenly spaced with justify-between. Text color #F4F0D8, font-medium, uppercase, tracking-wider. Sizes: text-sm md:text-lg lg:text-[1.4rem]. Padding: px-6 md:px-10 pt-6 md:pt-8. Hover: opacity 70% with 200ms transition.

Hero Heading: Massive h1 with text "Hi, i'm echo" (lowercase "i", straight apostrophe). Uses the .hero-heading gradient text class. Font-black (900), uppercase, tracking-tight (-0.02em), line-height 0.85, whitespace-nowrap, w-full. Font sizes (sized so the name fills the row like the original): 13.678vw, sm 14.655vw, md 15.632vw, lg 17.098vw. Margin top: mt-6 sm:mt-4 md:-mt-5. Wrapped in an overflow-hidden container.

Bottom bar: Flexbox justify-between items-end with pb-7 sm:pb-8 md:pb-10:
Left: paragraph text "a 3d studio crafting sound you can almost touch", color #F4F0D8, font-light, uppercase, tracking-wide, leading-snug. Font size: clamp(0.75rem, 1.4vw, 1.5rem). Max-width: max-w-[160px] sm:max-w-[220px] md:max-w-[260px].
Right: ContactButton component (see below)

Hero Product: Centered absolutely, in front of the heading (z-10). Uses a Magnet component (mouse-following magnetic effect) wrapping one transparent image: https://images.higgs.ai/?default=1&output=webp&w=1280&q=85&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261202_120347_761e3b66-ccfc-4148-a142-9bc403999233.png
(source: a 1920 x 2160 transparent PNG; acid-yellow over-ear headphones with a chrome headband, no logos). Magnet settings: padding 150, strength 3, activeTransition "transform 0.3s ease-out", inactiveTransition "transform 0.6s ease-in-out". Positioning: absolute left-1/2 -translate-x-1/2 z-10. Width: 304px (max 96.6vw) / sm 390px / md 477px / lg 590px. On mobile: top-1/2 -translate-y-1/2. On sm+: top auto, translate-y 0, bottom 12vh.

FadeIn animations: Navbar fades in with delay 0, y -20. Heading: delay 0.15, y 40. Left text: delay 0.35, y 20. Contact button: delay 0.5, y 20. Hero Product: delay 0.6, y 30.

2. MARQUEE SECTION
Two rows of images that scroll horizontally based on page scroll position. Background #120D02. Padding: pt-24 sm:pt-32 md:pt-40 pb-10.

21 GIF images from motionsites.ai (exact URLs):
https://motionsites.ai/assets/hero-space-voyage-preview-eECLH3Yc.gif
https://motionsites.ai/assets/hero-codenest-preview-Cgppc2qV.gif
https://motionsites.ai/assets/hero-vex-ventures-preview-BczMFIiw.gif
https://motionsites.ai/assets/hero-stellar-ai-v2-preview-DjvxjG3C.gif
https://motionsites.ai/assets/hero-asme-preview-B_nGDnTP.gif
https://motionsites.ai/assets/hero-transform-data-preview-Cx5OU29N.gif
https://motionsites.ai/assets/hero-vitara-preview-Cjz2QYyU.gif
https://motionsites.ai/assets/hero-terra-preview-BFjrCr7T.gif
https://motionsites.ai/assets/hero-skyelite-preview-DHaZIgUv.gif
https://motionsites.ai/assets/hero-aethera-preview-DknSlcTa.gif
https://motionsites.ai/assets/hero-designpro-preview-D8c5_een.gif
https://motionsites.ai/assets/hero-stellar-ai-preview-D3HL6bw1.gif
https://motionsites.ai/assets/hero-xportfolio-preview-D4A8maiC.gif
https://motionsites.ai/assets/hero-orbit-web3-preview-BXt4OttD.gif
https://motionsites.ai/assets/hero-nexora-preview-cx5HmUgo.gif
https://motionsites.ai/assets/hero-evr-ventures-preview-DZxeVFEX.gif
https://motionsites.ai/assets/hero-planet-orbit-preview-DWAP8Z1P.gif
https://motionsites.ai/assets/hero-new-era-preview-CocuDUm9.gif
https://motionsites.ai/assets/hero-wealth-preview-B70idl_u.gif
https://motionsites.ai/assets/hero-luminex-preview-CxOP7ce6.gif
https://motionsites.ai/assets/hero-celestia-preview-0yO3jXO8.gif
Row 1: first 11 images, tripled for seamless scrolling. Moves RIGHT on scroll (translateX(offset - 200)).
Row 2: remaining 10 images, tripled. Moves LEFT on scroll (translateX(-(offset - 200))).
Scroll offset calculated as: (window.scrollY - sectionTop + window.innerHeight) * 0.3
Each image tile: 420px x 270px, rounded-2xl, object-cover, lazy loaded. Gap between tiles: gap-3. Gap between rows: gap-3. willChange: 'transform'. Scroll listener is passive.

3. ABOUT SECTION
Full-height centered section with min-h-screen, padding px-5 sm:px-8 md:px-10 py-20.

Four decorative glossy 3D props positioned absolutely in corners. All four come from ONE transparent 2048 x 2048 sprite sheet (2 x 2 grid, one prop per quadrant):
https://images.higgs.ai/?default=1&output=webp&w=1280&q=85&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261202_120358_e96a18a0-5bf3-4499-92e9-fd867776567c.png
Show each prop as a cropped sprite: the corner box has aspect-ratio = box width / box height and overflow hidden; inside it the sheet image is absolutely positioned with width = 2048 / boxW x 100%, left = -boxX / boxW x 100%, top = -boxY / boxH x 100% (box values in sheet pixels, x, y from the sheet's top-left):
Top-left: Vinyl record -- box 808 x 816 at (108, 104) -- w-[120px] sm:w-[160px] md:w-[210px], positioned top-[4%] left-[1%] sm:left-[2%] md:left-[4%]. FadeIn: delay 0.1, x -80, y 0, duration 0.9.
Bottom-left: Yellow portable speaker -- box 784 x 860 at (120, 1112) -- w-[100px] sm:w-[140px] md:w-[180px], positioned bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%]. FadeIn: delay 0.25, x -80, y 0, duration 0.9.
Top-right: Yellow music note -- box 816 x 804 at (1100, 120) -- w-[120px] sm:w-[160px] md:w-[210px], positioned top-[4%] right-[1%] sm:right-[2%] md:right-[4%]. FadeIn: delay 0.15, x 80, y 0, duration 0.9.
Bottom-right: Yellow pointer arrow -- box 632 x 828 at (1200, 1124) -- w-[130px] sm:w-[170px] md:w-[220px], positioned bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%]. FadeIn: delay 0.3, x 80, y 0, duration 0.9.
Heading: "About me" using .hero-heading gradient text, font-black, uppercase, leading-none, tracking-tight, centered. Font size: clamp(3rem, 12vw, 160px). FadeIn: delay 0, y 40.

Animated paragraph: character-by-character scroll-driven opacity animation. Text: "With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!" -- color #F4F0D8, font-medium, centered, leading-relaxed, max-w-[560px], font size clamp(1rem, 2vw, 1.35rem). Each character animates from opacity 0.2 to 1 based on scroll progress, with scroll offset ['start 0.8', 'end 0.2'] (per character: start = i/total - 0.1, end = i/total + 0.05).

Contact button below the text block. Gap between heading/text: gap-10 sm:gap-14 md:gap-16. Gap between text block and button: gap-16 sm:gap-20 md:gap-24.

4. SERVICES SECTION
Background #FFFFFF, with rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] top corners. Padding: px-5 sm:px-8 md:px-10 py-20 sm:py-24 md:py-32.

Heading: "Services" in #120D02, font-black, uppercase, centered, font size clamp(3rem, 12vw, 160px). Margin bottom: mb-16 sm:mb-20 md:mb-28.

5 service items in a vertical list, max-w-5xl, centered:
01 - 3D Modeling: "Creation of detailed objects, characters, or environments tailored to specific client needs, ideal for games, products, and visualizations."
02 - Rendering: "High-quality, photorealistic renders that showcase designs with custom lighting, textures, and materials to bring concepts to life."
03 - Motion Design: "Dynamic animations and motion graphics that add energy and storytelling to brands, products, and digital experiences."
04 - Branding: "Crafting cohesive visual identities -- from logos to full brand systems -- that communicate a clear and memorable presence."
05 - Web Design: "Designing clean, modern, and conversion-focused websites with attention to layout, typography, and user experience."
Each item: number (font-black, clamp(3rem, 10vw, 140px), color #120D02) on the left; name + description stacked on the right, both #120D02. Name: font-medium, uppercase, clamp(1rem, 2.2vw, 2.1rem). Description: font-light, leading-relaxed, max-w-2xl, clamp(0.85rem, 1.6vw, 1.25rem), opacity 0.6. Items separated by 1px borders in #120D02 at 15% opacity. Padding: py-8 sm:py-10 md:py-12. Staggered FadeIn: each item delays by i * 0.1.

5. PROJECTS SECTION
Background #120D02, rounded top corners rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px], pulled up with -mt-10 sm:-mt-12 md:-mt-14, z-10.

Heading: "Project" (singular) using .hero-heading gradient, same styling as other headings.

3 sticky-stacking project cards that scale down as you scroll past them. Each card is sticky top-24 md:top-32 inside an h-[85vh] container. Scale: targetScale = 1 - (totalCards - 1 - index) * 0.03; each card offset by top: index * 28px.
Each card: rounded-[40px] sm:rounded-[50px] md:rounded-[60px], border-2 in #F4F0D8, background #120D02, padding p-4 sm:p-6 md:p-8.
Top row: number (huge, font-black, #F4F0D8), category label, project name, and a "Live Project" ghost button (rounded-full, border-2 #F4F0D8, uppercase, tracking-widest).
Bottom row: left column (40%) 2 stacked images (heights clamp(130px, 16vw, 230px) and clamp(160px, 22vw, 340px)), right column (60%) 1 tall image; all rounded-[40px] sm:rounded-[50px] md:rounded-[60px].
Project 01 - Nextlevel Studio (Client): https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055344_5eff02e0-87a5-41ce-b64f-eb08da8f33db.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055431_11d841fd-8b41-46a5-82e4-b04f2407a7d8.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055451_e317bf2d-28d4-48cc-86b0-6f72f25b6327.png&w=1280&q=85
Project 02 - Aura Brand Identity (Personal): https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055654_911201c5-36d9-4bc6-bac7-331adfce159f.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055723_5ceda0b8-d9c2-4665-b2e3-83ba19ba76d1.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055753_adc5dcbd-a8e6-49c0-b43a-9b030d835cea.png&w=1280&q=85
Project 03 - Solaris Digital (Client): https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055759_963cfb0b-4bd1-4b0f-9d0a-09bd6cf95b2f.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_060108_438f781a-9846-4dcc-89ab-c4e6cb830f5b.png&w=1280&q=85 | https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260412_055818_9d062121-ad7e-46b9-999a-1a6a692ef1ee.png&w=1280&q=85

REUSABLE COMPONENTS
ContactButton: rounded-full pill, background linear-gradient(123deg, #3A3204 7%, #C9B800 37%, #EDE951 72%, #FC7A16 100%), box-shadow 0px 4px 4px rgba(237, 233, 81, 0.25), 4px 4px 12px #5D5618 inset, 2px #E3E3E3 outline with -3px offset. Text: #1A1601, font-medium, uppercase, tracking-widest. Sizes: px-8 py-3 sm:px-10 sm:py-3.5 md:px-12 md:py-4, text-xs sm:text-sm md:text-base. Label: "Contact Me".
LiveProjectButton: ghost pill, rounded-full, border-2 #F4F0D8, text #F4F0D8, font-medium, uppercase, tracking-widest, px-8 py-3 sm:px-10 sm:py-3.5, text-sm sm:text-base, hover background #F4F0D8 at 10%. Label: "Live Project".
FadeIn: Framer Motion whileInView, viewport { once: true, margin: "50px", amount: 0 }; props delay, duration (default 0.7), x (default 0), y (default 30); easing [0.25, 0.1, 0.25, 1].
Magnet: tracks the mouse relative to the element centre and applies translate3d((mouseX - centerX) / strength, (mouseY - centerY) / strength, 0) while the cursor is within padding px of the element's edge; transition 0.3s ease-out in, 0.6s ease-in-out back to 0. willChange: 'transform'.
AnimatedText: per-character placeholder (invisible) + absolutely positioned visible span whose opacity follows scroll progress.

RESPONSIVE
Tailwind default breakpoints (sm 640, md 768, lg 1024), mobile-first, heavy use of clamp(). No horizontal scroll at 390px; every section renders on phone, tablet and desktop.
