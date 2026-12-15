# HPS Lahore — School website

Responsive public-facing website for HPS Lahore, designed to make school information and admissions inquiries easier to access.

**Live website:** [hpslahore.com](https://hpslahore.com/)

## Project overview

- Responsive layout for desktop, tablet, and mobile.
- Admissions information, academic results, leadership, and school information.
- Direct WhatsApp inquiry flow.
- JavaScript-driven interactions and animations.
- Search-engine discoverability through canonical metadata, sitemap, and robots configuration.

## Architecture

| Area | Implementation |
| --- | --- |
| UI | HTML, CSS, JavaScript |
| Entry point | `index.html` |
| Inquiry handling | WhatsApp link rather than a custom inquiry backend |
| Hosting | Vercel and custom-domain DNS |
| SEO | Canonical URL, sitemap, robots configuration |

The direct inquiry flow avoids introducing a separate server or database for simple prospective-parent inquiries.

## Run locally

From the repository root, serve the static files using Python 3:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080/ in a browser. External fonts and WhatsApp require an internet connection.

## Recommended verification before releasing changes

- Check layout at mobile, tablet, and desktop widths.
- Verify keyboard navigation, visible focus, and meaningful image alternatives.
- Check navigation, admissions links, and inquiry destinations.
- Confirm the console has no unexpected errors.
- Check page metadata, sitemap, and robots file.
- Verify the public site after an authorized deployment.

These are recommended manual checks; this README does not claim they were all executed for the current revision.

## My contribution

Designed, developed, and deployed the site, including responsive UI, admissions and inquiry flows, deployment, and DNS configuration.

**Asad Pasha Chaudhry** · Computer Science, UC San Diego
