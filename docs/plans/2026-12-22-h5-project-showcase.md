# H5 Project Showcase Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a responsive, dependency-free static portfolio page that lets HR switch among three projects on mobile and desktop, ready for GitHub Pages.

**Architecture:** One `index.html` with separate CSS, a static data script and an app script. Plain scripts (no ES modules, no `fetch`) so `file://` works. The URL hash selects one of three rendered project panels; missing media falls back to designed placeholders.

**Tech Stack:** HTML5, CSS3 (custom properties, grid, clamp), vanilla JavaScript (ES2017+), Node test runner + Playwright Core for verification only.

---

> Execution note: this workspace has no installed `superpowers:*` companion skills. The user already said「可以，开始制作」, so the plan is executed in this session. Design details and approved copy live in `docs/plans/2026-12-22-h5-project-showcase-design.md`.

### Task 1: Local repository and design records

**Files:** Create `.gitignore`, `docs/plans/2026-12-22-h5-project-showcase-design.md`, this plan.

**Steps:**
1. `git init -b main`
2. Write the design and plan files.
3. Run `git add .gitignore docs/plans && git commit -m "docs: define H5 project showcase design"`.
4. Expected: initial commit created.

### Task 2: Write failing acceptance tests first

**Files:** Create `package.json`, `tests/portfolio.test.mjs`.

**Contract covered by tests:**
- Static: `index.html`, `assets/css/style.css`, `assets/js/projects-data.js`, `assets/js/app.js`, `assets/favicon.svg` exist; no external http(s) resource links; no root-relative `/assets/` paths; only allowed project ids.
- Data: `window.PORTFOLIO_DATA.projects` has exactly `nearby`, `fuyao`, `mall`; each has title, role, tagline, overview, 4 responsibilities, 4 modules, non-empty stack groups, `media.screenshots: []`, `media.video: null`.
- Browser at 375×812, 768×1024 and 1440×900:
  - default active project is nearby; `document.title` starts with `附近的人`;
  - document has no horizontal overflow; active tab height ≥ 44px;
  - click tab `扶摇咨询` → hash `#fuyao`, heading becomes `扶摇咨询`, accent changes, scrolled to top;
  - reload on `#fuyao` keeps project; back goes to nearby; direct `#mall` opens mall;
  - `#not-a-project` falls back to nearby and normalizes the hash;
  - each view shows 3 screenshot placeholders and 1 video placeholder; no broken `<img>` or `<video>`;
  - focus active tab, ArrowRight/Home/End switch tab, `aria-current` stays in sync;
  - at 1440px the module grid has two columns; at 375px one column.

**Test dependency setup:**
- `package.json`: `"private": true`, `"scripts": {"test": "node --test tests/portfolio.test.mjs"}`, `"devDependencies": {"playwright-core": "^1.55.0"}` (verification only; not loaded by the site).
- `npm install --no-audit --no-fund`.
- Use system Chrome/Edge via `executablePath` (no browser download): prefer `C:\Program Files\Google\Chrome\Application\chrome.exe`, then `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`.
- Start a tiny local Node HTTP server rooted at the parent folder so tests exercise a GitHub-Pages-like `/H5项目演示/` subpath; also open a `file://` URL once to confirm no-fetch loading.

**Commands / expected before implementation:**
```powershell
node --test tests/portfolio.test.mjs
# Expected: FAIL because index.html / assets do not exist yet.
git add package.json package-lock.json tests
git commit -m "test: define responsive portfolio acceptance checks"
```

### Task 3: Add the approved project data

**Files:** Create `assets/js/projects-data.js`.

**Complete shape (fill with approved copy from design §4):**
```js
window.PORTFOLIO_DATA = {
  brand: { title: "项目作品集", meta: "PORTFOLIO · 2026" },
  projects: [{
    id: "nearby", index: "01", navLabel: "附近的人", title: "附近的人",
    role: "后端开发", category: "LBS 社交 · 即时通讯 App",
    headline: "让附近的人，真正聊起来。",
    overview: "…",
    facts: [{ label: "项目类型", value: "LBS 社交 App" }],
    responsibilities: [{ title: "后端 API 与数据库", detail: "…" }],
    modules: [{ no: "01", title: "LBS 附近发现", detail: "…" }],
    stack: [{ label: "语言 · 框架", items: ["PHP 8.2", "ThinkPHP 8"] }],
    media: { screenshots: [], video: null }
  }]
};
```

**Steps:** Fill all three projects exactly from the validated content (no credentials/domains). Run static data tests; browser tests still fail because the renderer is absent.

### Task 4: Semantic shell, renderer, hash routing

**Files:** Create `index.html`, `assets/js/app.js`, `assets/favicon.svg`; create `assets/css/style.css` in Task 5.

**`index.html` outline:**
- `lang="zh-CN"`, viewport meta, title `项目作品集`, description, theme-color, favicon.
- `<a class="skip-link" href="#main">跳到主要内容</a>`
- `<header class="site-header" id="top">` with brand anchor (`href="#nearby"`), `<nav class="project-nav" aria-label="项目切换">` with three anchors `.project-tab[data-project]`.
- `<main id="main">` with `<noscript>` fallback and `<article id="project-panel" class="project" aria-live="polite"></article>`.
- `<footer class="site-footer">项目作品集 · 2026</footer>` and script tags in order: `./assets/js/projects-data.js`, `./assets/js/app.js`.
- No inline event handlers.

**`app.js` responsibilities:**
- IIFE, strict mode; `const projects = window.PORTFOLIO_DATA?.projects ?? []`; ids set.
- `DEFAULT_ID = 'nearby'`; `idFromHash()` decodes `location.hash.slice(1)`.
- `route()`: invalid id → `history.replaceState(null, '', '#nearby')` (fallback `location.hash`); render; scroll top on later changes; sync active tab (`aria-current="page"`, tabindex 0/-1, class `is-active`), `<html data-project="<id>">`, `document.title = p.title + ' · 项目作品集'`.
- `renderProject(p)`: escape data; build hero (`eyebrow` index/role, `h1`, category, headline, facts `dl`), overview, responsibilities, 4 module cards, stack groups, screenshot area, video area, project footer (next project wrapping + 回到顶部).
- `renderMedia(p)`: for i in 0..2: real `<img loading="lazy">` if screenshot object exists else `<figure class="shot-placeholder">` with inline SVG + `演示截图 0N` / `待补充`; video: `<video controls preload="metadata">` when present else `<div class="video-placeholder">` with play SVG + `演示视频` / `待补充`.
- `hashchange` → route; tab click `preventDefault`: same id → scroll top, else `location.hash = id`.
- nav keydown: ArrowRight/ArrowLeft/Home/End computes next id, updates hash, focuses next link, prevents default.
- guard missing data → readable error in panel.
- no `fetch`, no modules, no frameworks.

### Task 5: Visual system, responsive layout, placeholder styling

**Files:** Create/modify `assets/css/style.css`.

**Design tokens:** `--paper:#f5f1e8; --surface:#fbf8f2; --ink:#1c1c19; --muted:#625d54; --line:#d8d0c3; --accent`; overrides `html[data-project=nearby|fuyao|mall]` for 墨绿/朱砂/靛蓝. System font stack; no external URLs.

**Layout requirements:**
- Reset + `box-sizing:border-box`; body margin 0; `img,video {max-width:100%; display:block}`.
- `.site-header` sticky top 0, translucent paper + backdrop blur, bottom border; inner `max-width:1180px`; desktop brand + nav single row; mobile two rows with `overflow-x:auto` nav.
- `.project-tab`: min-height 44px; active indicator via `::after`/`aria-current`; focus-visible outline.
- `.project-shell`: max-width 1120px, clamp padding; hero single column mobile, `1.35fr .65fr` at ≥ 900px; decorative giant ghost number via `::before`.
- Typography: hero title `clamp(3.4rem, 9vw, 7.2rem)`, `text-wrap:balance`, negative tracking; headings 1.8–2.5rem; body line-height 1.75; max 65ch.
- `.section` top rule + spacing `clamp(56px, 9vw, 112px)`; `.section-heading` flex baseline with small uppercase English label.
- `.facts`: surface card, border, 20px radius; `dl` rows label/value.
- Responsibility list: 2-col ≥ 760px; number accent; top border.
- `.module-grid`: single col mobile; `repeat(2,minmax(0,1fr))` ≥ 760px; surface card; large index.
- `.stack-row`: label column 150px + chip list; chips pill with thin border.
- `.shot-grid`: mobile horizontal scroll-snap (each 78vw), desktop 3-col; aspect-ratio 4/3 with object-fit cover; placeholder dashed border/surface + inline SVG.
- `.video-placeholder`: 16:9, surface, dashed border, centered play circle, text; `<video>` aspect-ratio 16/9 width 100%.
- `.project-footer`: top border, flex between next-project link + 回到顶部.
- Fade-in 200ms; `@media (prefers-reduced-motion: reduce)` disables it.
- No page-level horizontal overflow at 375; only nav/shot grid may scroll internally.

**Expected after Task 5:** `npm test` green. Capture 375×812 and 1440×900 screenshots in `.artifacts/` and inspect; fix clipping/wraps.

**Commit:** `feat: build responsive three-project portfolio page`

### Task 6: README, media guide, GitHub Pages prep

**Files:** Create `README.md`, `assets/media/README.md`, `.nojekyll`.

**README contents:** open/preview instructions, structure, how to add screenshots/video:
```js
media: {
  screenshots: [
    { src: "./assets/media/nearby/01-list.jpg", alt: "附近用户列表", caption: "附近列表" }
  ],
  video: { src: "./assets/media/nearby/demo.mp4", poster: "./assets/media/nearby/demo-cover.jpg", caption: "功能演示" }
}
```
Notes: up to 3 screenshots; relative paths; compress before upload; no secrets. Deployment: public repo → Settings → Pages → Deploy from a branch → main → `/ (root)` → URL. Tests optional: `npm install`, `npm test`. Fuyao copy is provisional.

**Commit:** `docs: add preview, media and GitHub Pages guide`

### Task 7: Publish and verify public URL (needs user GitHub account)

1. Confirm GitHub username/login with user; create a public repo (suggest `h5-portfolio`) via browser or `gh` CLI; never write credentials into files/logs.
2. Push `main`; enable Pages (branch `main`, root); wait for deployment.
3. Verify `https://<user>.github.io/<repo>/` returns 200 over HTTPS, test `#fuyao` on desktop/mobile, report link and any China-network caveat honestly.

**No fabricated URL:** only report after actual deployment succeeds.
