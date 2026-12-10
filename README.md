# Solvera Media Africa

Static marketing site for Solvera Media Africa — a media, marketing, creative production, and brand management company. Tagline: **Creative Solutions. Measurable Impact.**

Two pages, no build step, no framework. HTML, CSS, and a single vanilla script.

## Pages

| File | Contents |
| --- | --- |
| `index.html` | Home: hero, proof stats, services, why Solvera, approach, selected work, enquiry form |
| `about.html` | Story, mission and vision, values |

## Run locally

Open `index.html` in a browser, or serve the folder so relative paths and form requests behave the way they will in production:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Configure

All public details live in `config.js` (`window.SOLVERA_CONFIG`). Leave a value as `""` to hide it.

| Key | What it does |
| --- | --- |
| `email`, `phone`, `address` | Shown in the contact section and footer |
| `social` | Instagram, LinkedIn, Facebook, X, YouTube, TikTok — full URLs |
| `enquiryEndpoint` | Netlify Function that saves enquiries into the private admin inbox |
| `logoLight`, `logoDark` | Optional logo files for dark and light backgrounds. Empty uses the text wordmark |

The form validates in the browser and saves enquiries through a Netlify Function. Enquiries are stored in MongoDB Atlas and reviewed at `/admin/`; Formspree is not used. See `BACKEND_SETUP.md` for the required MongoDB Atlas database and Netlify environment settings.

## Images

Photos live in `assets/images/`. Missing files fall back to the brand pattern; the caption on each frame names the expected path.

| File | Used on |
| --- | --- |
| `hero.jpg` | Home hero |
| `team.png` | Why Solvera |
| `work-1.jpg` … `work-5.jpg` | Selected work (tiles marked “Concept” are placeholders) |
| `og-share.jpg` | Open Graph / Twitter share image |
| `about-hero.png`, `story-1-portrait.png`, `story-2.png` | About page |

## Project layout

```
index.html      Home
about.html      About
styles.css      Design system and layout (Sora via Google Fonts)
script.js       Nav, scroll reveals, contact details, form
config.js       Contact, social, form endpoint, logos
favicon.svg
assets/images/
```

`script.js` has no dependencies. It handles the sticky header, mobile menu, scroll reveals, the footer year, broken-image fallbacks, and enquiry form validation/submission. `content-loader.js` loads the separate page sections before these behaviors start. The private enquiry inbox lives at `/admin/` and requires the setup in `BACKEND_SETUP.md`.
