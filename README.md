# Abhinav Sharma — Developer Portfolio

[![Live Site](https://img.shields.io/badge/Live_Site-abhinavsharma07--eng.github.io-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white)](https://abhinavsharma07-eng.github.io/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

Welcome to the official source code for my personal developer portfolio: **[abhinavsharma07-eng.github.io](https://abhinavsharma07-eng.github.io/)**.

A clean, responsive single-page application engineered with **React 19**, **Vite**, and **pure CSS3 design tokens**. It serves as my interactive digital resume, highlighting my projects, education, technical skills, and competitive programming progress.

---

## ✨ Features

- 🌓 **Adaptive Light & Dark Theme**
  - Seamless toggle with persistent state saved in `localStorage`.
  - Zero-FOUC (Flash of Unstyled Content) pre-render script with automatic system (`prefers-color-scheme`) preference detection.
  - Native browser address bar theme synchronization via `<meta name="theme-color">`.
- 📱 **Fully Responsive & Touch-Friendly**
  - Preserves the desktop layout while keeping mobile and tablet (`≤ 960px`) compact, readable, and free of horizontal page overflow.
  - Compact fixed **mobile/tablet bottom navigation bar** (`About`, `Skills`, `Coding`, `Projects`, `Education`, `Contact`) with active-section highlighting and safe-area inset support — no hamburger drawer needed.
  - Compact **2-column Skills grid** on mobile (balanced 3rd-card full span), full-width vertical **Coding Profiles** cards, and a **horizontal swipeable Projects carousel** with scroll-snap and next-card peek.
  - Respects `prefers-reduced-motion` globally and prevents iOS Safari input auto-zoom (`font-size: 16px`).
  - Mobile-optimized floating technology badges ("C", "Python", "Java", "React", "DSA") positioned cleanly around the hero avatar.
- 📊 **Live Competitive Programming & Activity Stats**
  - **LeetCode:** Real-time stats fetched via custom React hook tracking Easy, Medium, Hard, and total solved problem counts.
  - **GitHub Contributions:** Live interactive contribution graph embedding dynamically styled for both light and dark themes.
  - **HackerRank:** Direct integration highlighting verified problem-solving and algorithmic badges.
- 💼 **Project Showcase & Experience Timeline**
  - Shows up to **6 featured projects** on the landing page (swipeable carousel on mobile, grid on desktop), plus a dedicated **Projects Explorer** page (`/#projects-page`) with search, technology tag filters, and optional live demo links.
  - Compact vertical educational timeline detailing Bachelor of Technology in Computer Science & Engineering (B.Tech CSE), editable via the admin panel.
- 🖱️ **Context-Aware Custom Cursor**
  - Smooth GPU-accelerated cursor that morphs shape by portfolio section and hovered element (links, cards, images, inputs) using existing theme tokens.
  - Active on desktop fine-pointer devices only and automatically respects `prefers-reduced-motion`.
- ⚡ **Ultra-Fast & Lightweight**
  - Pure CSS3 custom design tokens — zero heavy UI component library overhead.
  - Sub-second build and instant Hot Module Replacement (HMR) powered by Vite.
- 🔐 **Built-in Admin Panel (`/#admin`)**
  - Owner-verified via a GitHub Personal Access Token (`@abhinavsharma07-eng`) stored only in `sessionStorage`.
  - Manage **Projects** (including optional Live Demo URL), **Technical Skills**, **Education**, **Contributions** (kept unlisted from the main portfolio for now, previewable at `/#contributions`), **Core Profile Links**, and **Social Links**, then publish directly to `src/data/portfolioData.json` via the GitHub API.
  - Automatically inherits the active light/dark theme tokens and sets `noindex, nofollow` while open.
- 🔍 **SEO Ready**
  - Title & description optimized for **Java Developer & CSE Student** searches, plus `robots.txt`, `sitemap.xml`, canonical URL, Open Graph / Twitter Card metadata, Google Search Console verification (HTML file + meta tag), JSON-LD (`Person`, `WebSite`, `ProfilePage`), and a `<noscript>` fallback.

---

## 🛠️ Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend Core** | [React 19](https://react.dev/), JSX, ES Modules |
| **Build & Tooling** | [Vite 8](https://vitejs.dev/), [ESLint 10](https://eslint.org/) |
| **Styling** | Pure CSS3 (CSS Variables, Flexbox, CSS Grid, Glassmorphism backdrop-filter) |
| **Icons & Media** | SVG Vector Icons, Dynamic GitHub Chart SVGs |
| **CI / CD & Hosting** | [GitHub Actions](https://github.com/features/actions), [GitHub Pages](https://pages.github.com/) |

---

## 📁 Project Structure

```text
abhinavsharma07-eng.github.io/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions automated build & Pages deployment
├── public/
│   ├── googlea0a15f964acf1cf9.html # Google Search Console verification file
│   ├── robots.txt              # Search engine crawl rules & sitemap link
│   ├── sitemap.xml             # XML sitemap for Google Search Console
│   └── ...                     # Favicons, web manifest & resume placeholder
├── src/
│   ├── data/
│   │   └── portfolioData.json  # Editable projects, skills, education, contributions & links
│   ├── Admin.css               # Admin panel styles (uses existing theme tokens)
│   ├── AdminPage.jsx           # GitHub-token-verified admin console (/#admin)
│   ├── App.jsx                 # Core application layout, sections & hash routing
│   ├── ContributionsPage.jsx   # Unlisted Contributions page (/#contributions, managed in admin)
│   ├── CustomCursor.css        # Custom cursor styles (uses existing theme tokens)
│   ├── CustomCursor.jsx        # Position- & element-aware cursor for desktop pointers
│   ├── index.css               # Design tokens, light/dark themes, media queries, animations
│   ├── main.jsx                # React root entry point
│   ├── portfolioUtils.js       # Shared URL validation & Base64 helpers
│   ├── ProjectsPage.jsx        # Dedicated searchable/filterable Projects page (/#projects-page)
│   └── SubPages.css            # Shared styles for Projects & Contributions pages
├── index.html                  # HTML5 shell with SEO metadata, JSON-LD & zero-FOUC script
├── package.json                # Project dependencies & npm scripts
├── vite.config.js              # Vite configuration with base path for GitHub Pages
└── README.md                   # Project documentation
```

---

## 💻 Local Development

Follow these steps to run the portfolio on your local machine:

### Prerequisites
- [Node.js](https://nodejs.org/) (version 18 or newer recommended)
- `npm` or `pnpm` / `yarn`

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/abhinavsharma07-eng/abhinavsharma07-eng.github.io.git
   cd abhinavsharma07-eng.github.io
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:5173](http://localhost:5173) to see the live site with active hot reloading.

### Available Scripts

- `npm run dev` — Starts the Vite development server with HMR.
- `npm run build` — Compiles and minifies assets into the `dist/` directory for production.
- `npm run lint` — Runs ESLint across all `.js` and `.jsx` files.
- `npm run preview` — Locally previews the production build.

---

## ⚙️ Deployment & CI/CD

The website is continuously deployed to **GitHub Pages** using GitHub Actions:

- Every push to the `main` branch triggers `.github/workflows/deploy.yml`.
- The workflow installs dependencies, runs `npm run build`, and publishes the output `dist` bundle directly to GitHub Pages.
- Configured with `base: '/'` in `vite.config.js` for the root `username.github.io` domain architecture.

---

## 📬 Contact & Connect

- 🌐 **Live Website:** [abhinavsharma07-eng.github.io](https://abhinavsharma07-eng.github.io/)
- 💼 **LinkedIn:** [abhinavsharma07-eng](https://www.linkedin.com/in/abhinavsharma07-eng/)
- 💻 **GitHub:** [@abhinavsharma07-eng](https://github.com/abhinavsharma07-eng)
- 🧠 **LeetCode:** [abhinav_sharma_07](https://leetcode.com/u/abhinav_sharma_07/)
- 🏆 **HackerRank:** [_abhinav__07](https://www.hackerrank.com/profile/_abhinav__07)
- 📧 **Email:** [abhinav.query07@gmail.com](mailto:abhinav.query07@gmail.com)

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
