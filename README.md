# Lorem Ipsum Generator

A clean and efficient tool to generate random Lorem Ipsum text by words, sentences, or paragraphs.

## Features

- **Three Generation Modes:** Choose between words, sentences, or paragraphs.
- **Quantity Control:** Input the desired amount (up to 500 units).
- **Output Formats:** Copy as plain text, HTML (`<p>` tags), or Markdown.
- **Classic Opening:** Optionally start with “Lorem ipsum dolor sit amet…”.
- **Sentence Length:** Pick short, medium, or long sentences.
- **Instant Preview:** Output updates live as settings change.
- **Text Stats:** Word count, character count, and estimated reading time.
- **Shareable Settings:** Type, count, and options are stored in the URL and saved locally.
- **Dark Mode:** Follows the system theme and can be toggled manually.
- **Installable PWA:** Works offline after the first visit.
- **Copy to Clipboard:** One-click copy with visual feedback.
- **Responsive Design:** Optimized for both mobile and desktop devices.
- **Smooth Animations:** Powered by `motion` for a better user experience.

## Getting Started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build in dist/
npm run preview  # serve the production build
npm run lint     # type check
npm test         # unit tests (Vitest)
```

The service worker is generated for production builds only, so test offline
support with `npm run preview`. The sitemap and `robots.txt` are regenerated on
every build.

## Deployment

Set `SITE_URL` to the public origin used in `sitemap.xml`, and `BASE_PATH` when
the app is served from a subpath (for example a GitHub Pages project site):

```bash
SITE_URL=https://thohafirdaus.github.io/lorem-ipsum-generator/ \
BASE_PATH=/lorem-ipsum-generator/ \
npm run build
```

## Tech Stack

- **React & TypeScript:** For robust application logic.
- **Tailwind CSS:** For modern and responsive styling.
- **Lucide React:** For clean iconography.
- **Motion:** For interactive user experience.
- **Fontsource:** Self-hosted Inter and Newsreader variable fonts.
- **Vite PWA:** Service worker and installable manifest.
- **Vitest:** For unit testing the generators and state helpers.
- **GitHub Actions:** Type check, tests, and production build on every push.

## Copyright

© 2026 [Sangu Ilmu](https://sanguilmu.com/). All rights reserved.
