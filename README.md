# HY Digital Studio — Company Website

Independent digital engineering and AI studio website built with clean HTML, CSS, ES Modules, and a GPU-friendly mouse-reactive Three.js wireframe/particle background.

## Features
- Dark-mode obsidian aesthetic with subtle hairline borders and restrained lighting
- Mouse-reactive Three.js terrain + particle constellation (`pointer-events: none`, respects `prefers-reduced-motion`, resizes cleanly, automatic 2D canvas fallback)
- Zero build step required — ready for instant Vercel static deployment
- Authentic studio copy covering LeadGuard, LeadSniper 3.0, Cardify AI 2.0, capabilities, and technical stack

## Before Going Live
Update the contact email (`hyb@hybdigitalstudio.onmicrosoft.com`) in `index.html` and `app.js` if you want to route inquiries to a different address, and optionally add your LinkedIn/X profile URL in the Contact section.

## Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: HY Digital Studio website"
git branch -M main
git remote add origin https://github.com/<your-username>/hy-digital-studio-website.git
git push -u origin main
```

## Deploy on Vercel
1. Go to https://vercel.com/new
2. Import your `hy-digital-studio-website` repository
3. Framework Preset: **Other** (no build command needed; output directory `.`)
4. Click **Deploy**
