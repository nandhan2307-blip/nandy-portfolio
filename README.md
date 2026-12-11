# Nandhan S S — Portfolio

A static website (HTML, CSS, JavaScript). No build step and no external services, so it works offline.

## Open it
Double-click `index.html`. For a live site, drag this whole folder onto Vercel, Netlify or GitHub Pages.

## Structure
- `index.html` — main page (hero, about, experience, work, skills, certifications, highlights, contact)
- `case-studies/*.html` — one page per project
- `assets/certs/` — your 20 certificates (opened by "View certificate")
- `assets/logos/` — issuer logo tiles, `assets/img/` — portrait, favicon
- `assets/css/style.css`, `assets/js/main.js`, `assets/fonts/`
- `assets/Nandhan-S-S-Resume.pdf` — linked from the contact section

## Editing
- Text: open the .html files in any editor and change the wording.
- New certificate: put the image in `assets/certs/`, then copy an existing `<article class="cert">` block in `index.html` and change the file name, title, issuer and date.
- Colours and spacing: the variables at the top of `assets/css/style.css`.

## Credits
Fonts: Inter Display and DM Sans (SIL Open Font License). Layout inspired by a Figma Community template by Waqas Ahmad.
