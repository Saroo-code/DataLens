# DataLens — Vercel Deployment Preparation

This is a static HTML/CSS/JavaScript project. The current frontend has no build command or package installation requirement.

## Deploy without GitHub
1. Extract this ZIP.
2. Open a terminal in the extracted folder (the folder containing `index.html`).
3. Run `npx vercel` and follow the prompts for the first deployment.
4. Review the preview deployment. When ready, run `npx vercel --prod`.
5. Copy the assigned `*.vercel.app` domain. Replace `https://your-domain.com` in public HTML canonical/OG URLs, `sitemap.xml`, and `robots.txt` with that exact domain, then deploy again.

## Important
- Do not submit the placeholder sitemap to search engines.
- Sign In and Sign Up are frontend-only; no authentication backend is connected.
- Review and publish Privacy Policy and Terms pages before enabling public account registration.
- Browser interaction and live production tests remain to be completed after deployment.
