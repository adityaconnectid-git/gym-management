# Deployment Guide — GitHub, Vercel & Custom Domain

## 1. GitHub
1. Push this repository to GitHub (`.env` files stay ignored via `.gitignore`).
2. Confirm `firebase-applet-config.json` points to your production Firebase project.

## 2. Vercel
1. Import the GitHub repository in Vercel.
2. Build settings:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Add environment variables from `.env.example` under **Project Settings → Environment Variables**. No Razorpay keys (`VITE_RAZORPAY_KEY_ID` or `RAZORPAY_KEY_SECRET`) are required; the payment module runs cleanly in disabled mode until activated later.
4. Deploy — `vercel.json` automatically handles SPA routing, caching, and security headers.

## 3. Custom Domain
1. In Vercel **Settings → Domains**, attach your custom domain (e.g. `vantageclub.com`).
2. Add the same domain to **Firebase Console → Authentication → Settings → Authorized domains** so Google Sign-In works seamlessly.
3. Update `public/sitemap.xml` and `public/robots.txt` URLs to match your live domain.
