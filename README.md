# Devi Ayu Rahma Syifa — Portfolio Website

Lead Generation Virtual Assistant & Business Support · English 🇬🇧 + Bahasa Indonesia 🇮🇩

## What's inside

```
index.html              ← the website (open this to preview)
assets/css/style.css    ← all colors, fonts, animations
assets/js/main.js       ← all interactions (quiz, slider, lightbox, cursor...)
assets/js/i18n.js       ← English → Indonesian translations (edit text here)
assets/img/             ← your photos, logo and work samples (from the PDF)
vercel.json             ← Vercel settings (caching + clean URLs)
```

No build step and no installs are needed: it is a plain HTML/CSS/JS site.

## Preview on your computer
Unzip the folder and double-click `index.html`. It opens in your browser.

## Put it on GitHub (no coding tools needed)
1. Go to https://github.com and sign in (or create a free account).
2. Click **+** (top right) → **New repository**.
3. Name it e.g. `devi-portfolio`, keep it **Public**, click **Create repository**.
4. On the next page click **"uploading an existing file"**.
5. Open the unzipped `devi-portfolio` folder on your computer, select **everything inside it**
   (`index.html`, `README.md`, `vercel.json` and the `assets` folder) and drag it into the browser.
   ⚠️ Drag the *contents* of the folder, not the folder itself, so `index.html` sits at the top level.
6. Scroll down, click **Commit changes**.

## Make it live on Vercel
1. Go to https://vercel.com → **Sign Up** → **Continue with GitHub**.
2. Click **Add New… → Project**.
3. Find `devi-portfolio` in the list → **Import**.
4. Framework Preset: **Other**. Leave everything else as is → **Deploy**.
5. About 30 seconds later you get a live link like `https://devi-portfolio.vercel.app` 🎉

Every time you change a file on GitHub, Vercel updates the live site automatically.

### Optional: nicer link
- Vercel → your project → **Settings → Domains**. You can rename to e.g. `devi-va.vercel.app`
  or connect your own domain (e.g. `devisyifa.com`).

### Optional: better link previews on WhatsApp / LinkedIn
After you have your live link, open `index.html` on GitHub (pencil ✏️ icon to edit) and change
`content="assets/img/og-image.jpg"` to the full address, e.g.
`content="https://devi-portfolio.vercel.app/assets/img/og-image.jpg"`. Commit.

## Language
- English shows first by default. Visitors switch with the 🇬🇧 EN / 🇮🇩 ID button in the menu.
- The choice is remembered on their device.
- Share the Indonesian version directly: `https://YOUR-LINK.vercel.app/?lang=id`
- To edit any Indonesian text, change the right-hand side in `assets/js/i18n.js`.
- Client testimonials stay in their original English wording in both languages.

## Editing common things
- **Contact details**: search `6289657402393`, `syifadevi01@gmail.com`, `devi.marketingva`, `syifadevi` in `index.html` / `main.js`.
- **Colors**: top of `assets/css/style.css` (`--maroon`, `--orange`, `--gold`, `--paper`).
- **Work sample links**: the "View Full …" buttons in `index.html`.
