# HPS Lahore

Production website for HPS Lahore, designed and developed to modernize the school's digital presence and make key information easier to access across desktop and mobile.

## Live Website

https://hpslahore.com

## Highlights

- Responsive design across desktop, tablet, and mobile
- Admissions information and inquiry flow
- Academic results and achievements
- Leadership and school information
- Direct WhatsApp inquiry integration
- Custom animations and interactive UI
- SEO support with sitemap and robots configuration
- Deployed with Vercel and connected to a custom domain

## Tech Stack

- HTML
- CSS
- JavaScript
- Vercel
- Git & GitHub

## Role

Designed, developed, and deployed the website end-to-end, including UI/UX implementation, responsive behavior, deployment, DNS configuration, and ongoing production updates.

## Author

**Asad Pasha Chaudhry**  
Computer Science @ UC San Diego  
Founder & Full-Stack Engineer @ Uthaan

## Local preview

Run `node film-source/build.mjs` from the repository root and serve `dist/` with a static server. Vercel runs the same build and serves the functions under `api/` separately.

Both full HD films are stored in two binary parts each to fit the upload limit. The build joins each pair and verifies its SHA-256 checksum before publishing. When replacing a cut, update both parts and the matching digest in the build script. The source MP4s should already be optimized for streaming.
