# I Love You Website ❤️

A simple, romantic two-page static website made for GitHub Pages:

- **`index.html`** — Shows **"I love you."** in the middle with **Yes** and **No** buttons. Whenever she moves her mouse near (or tries to tap) **No**, the button runs away across the screen while the **Yes** button gently grows.
- **`yes.html`** — When she clicks **Yes**, she is taken to a second page filled with interactive romantic surprises:
  - Heart & confetti celebration burst + a **Virtual Hug** counter
  - An interactive **Sealed Love Letter** she can open
  - A **"Reasons I Fall For You"** card deck
  - **"Open When…"** pocket notes for different moods
  - **Redeemable Love Coupons** she can claim anytime

## Personalize Before Uploading

Open `config.js` and edit:
- `herName` and `yourName`
- `landingTitle` / `landingSubtitle`
- `letterParagraphs` (your personal love letter)
- `reasons` (your own list of reasons you love her)
- `openWhenNotes` and `coupons`

All relative paths are used, so it works out of the box on both custom domains and `https://<username>.github.io/<repo-name>/`.

## Upload to GitHub & Publish with GitHub Pages

1. Create a new repository on GitHub (for example, `for-you`).
2. Upload all files in this folder (`index.html`, `yes.html`, `styles.css`, `config.js`, `main.js`, `yes.js`, `README.md`) to the repository's `main` branch (or push via Git).
3. In your GitHub repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Select the **`main`** branch and **`/ (root)`** folder, then click **Save**.
6. Wait a minute or two, and GitHub will give you a live URL (`https://<your-username>.github.io/<repo-name>/`) to send her!
