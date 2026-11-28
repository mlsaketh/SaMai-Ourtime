# Closing the Distance — wedding site

Astro + GSAP ScrollTrigger + Lenis.

## Run locally
npm install
npm run dev        # http://localhost:4321

## Edit details
- Event dates, times, venues, map links: src/data/events.js
- Couple names (shown on the opening screen): `couple.names` in the same file
- Story captions: src/pages/index.astro (the `.cap` blocks)
- Timing of the scroll animation: src/scripts/journey.js (numbers are positions on one timeline)
- Art: public/art/*.webp

## Deploy
Push this folder to GitHub, import it on vercel.com (framework: Astro), then add your domain in Vercel → Settings → Domains.
