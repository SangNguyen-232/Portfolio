# Portfolio setup and editing guide

[Project overview](README.md) · [Run locally](#run-locally) · [Docker Compose](#run-with-docker-compose) · [Explore the portfolio](#explore-the-portfolio) · [Edit content](#edit-the-content) · [Change the interface](#change-the-interface) · [Update the CV](#update-the-cv) · [Check changes](#check-your-changes) · [Publish](#publish-the-site) · [Troubleshoot](#troubleshoot)

The portfolio is a single static page. [index.html](index.html) contains the profile, navigation, contact details and dialog containers. Browser modules render the project cards, skills and timeline from local data. The three featured projects have their own repositories. You can explore their diagrams and write-ups without a board, database, API key or running backend.

## Run locally

### Get the files

Use [Git](https://git-scm.com/install/) to clone the project and a current browser with JavaScript enabled for the full interface. Choose either Docker with Compose and Linux containers or [Node.js](https://nodejs.org/en/download) 20 or later. Tectonic is only needed to [rebuild the CV](#update-the-cv).

If you already have a copy, open the folder containing `index.html` and `package.json`. Otherwise, run these commands in the parent folder where you want the repository.

```sh
git clone https://github.com/SangNguyen-232/Portfolio.git
cd Portfolio
```

Run the remaining commands from this repository root. Both options use the same preview server and default host port. Run one at a time or [change the port](#change-the-port). Neither needs `npm install`. The site was checked on Windows with Chrome 159. The CV was built with Tectonic 0.17.0.

### Run with Docker Compose

Start Docker Desktop in Linux container mode or use a Linux Docker Engine with the Compose plugin. The verified setup used Docker Desktop 4.102.0, Engine 29.10.1 and Compose 5.8.1 on Windows. The [Dockerfile](Dockerfile) uses `node:24-alpine` (Node.js 24.24.0 in the verified build). The first build needs access to Docker Hub unless the base image is cached. You can run the site without installing Node.js on the host.

```sh
docker version
docker compose version
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
```

Check that `docker version` reports a server. The configuration check succeeds silently. The start command builds the image and waits for its HTTP health check. Expect `portfolio` to show `healthy` and `127.0.0.1:4173->4173/tcp`. Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/) and try the [HTTP checks](#http-checks).

The image sets `HOST=0.0.0.0` inside the container. [Compose](compose.yaml) publishes the port only on the host's loopback interface. The server runs as the unprivileged `node` user with a read-only filesystem. No credentials, volumes or other services are required.

The image contains a snapshot of the site. Run `docker compose up -d --build --wait` again after edits, then refresh the browser. [The build context](.dockerignore) includes the compiled CV and excludes the LaTeX source, local settings and Git history. Update the allowlist if you introduce new asset types.

To view logs or stop and remove the container and its network, run the corresponding command below. The built image remains available locally.

```sh
docker compose logs --tail 50 portfolio
docker compose down
```

### Start and stop the server with Node.js

Check `node --version` against [package.json](package.json). The native preview was verified with Node.js 26.15.0.

```sh
npm start
```

In Windows PowerShell, `npm.cmd start` also works when the `npm.ps1` wrapper is blocked. On any platform, `node scripts/serve.mjs` starts the same server directly. Choose one command and leave that terminal running.

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/) on the same computer. Use the HTTP address printed by the server. Opening `index.html` through `file://` can prevent the browser from loading the JavaScript modules.

[The preview server](scripts/serve.mjs) defaults to `HOST=127.0.0.1` and accepts `GET` and `HEAD` for `/`, `/index.html` and files under `/assets/`. It sends `Cache-Control: no-store` on successful responses. Refresh the page after saving site files. Restart the server after editing the server script or changing its port.

Press **Ctrl+C** in the terminal to stop the server. If Windows asks whether to terminate the batch job, enter `Y`. To reopen the site later, run the start command again from the same folder.

### Change the port

If `4173` is busy, set `PORT` to an available integer from `1` to `65535`. With Compose, this changes only the published host port. The container still listens on `4173`. The examples below use [http://127.0.0.1:4174/](http://127.0.0.1:4174/).

For Docker Compose in PowerShell, run the following commands. Use `docker compose down` when finished, then `Remove-Item Env:PORT` to clear the override. In a macOS or Linux shell, use `PORT=4174 docker compose up -d --build --wait`.

```powershell
$env:PORT = '4174'
docker compose up -d --build --wait
docker compose port portfolio 4173
```

For the native Node.js server in PowerShell, the override lasts for the current terminal session.

```powershell
$env:PORT = '4174'
npm.cmd start
```

After stopping the server, run `Remove-Item Env:PORT` to restore the default for the next start.

In a macOS or Linux shell, set the port for a single command.

```sh
PORT=4174 npm start
```

## Explore the portfolio

Use the header to navigate from **Home** to **Projects**, **Skills**, **Experience**, **Education** and **Contact**. On small screens, open the menu to see the section links. Keyboard users can start with **Skip to content**. The footer and floating **Back to top** links return to the introduction.

### Read a project

1. Choose **All**, **Embedded & IoT**, **FPGA** or **Software**. The active filter stays selected when you switch languages. Reloading starts with **All**.
2. Compare the full **Tech Stack** below each summary. The environmental monitor shows all 21 technologies, the FPGA prototype shows five and ParkWise shows seven. The tags wrap onto additional lines as needed.
3. Select **View details**. The reader opens on **Overview** with the role, scope, verification status, engineering problem and flow diagram. The **GitHub** button above the tab content opens the same repository as the card and is available on all three tabs.
4. Open **Implementation** for the author's contributions. The environmental monitor includes ESP32-S3 pin assignments, the FPGA prototype includes Arty Z7-20 XDC pin assignments, and ParkWise includes the payment class diagram from the team report (Figure 47, PDF page 61).
5. Open **Verification** to compare **Verified scope** with **Known limits & next steps**. All topics under **Design & verification** open by default. Choose **Collapse all** to close them together or select a topic to close it individually. When any topic is closed, the button changes to **Expand all**.

Use the dialog header **EN / VI** switch to translate an open project dialog in place. Use the footer buttons to step to the previous or next project. **Copy link** always shares the project URL ending in `#project=<id>`. It opens **Overview** for the recipient and leaves your current tab selected. To share **Implementation** or **Verification** directly, copy the URL ending in `#project=<id>/<tab>` from the address bar.

Select a cover marked **Concept art** to enlarge the illustration. **Diagram** on a card and **Expand** in **Overview** open the same project flow. The ParkWise report figure also opens in the viewer. Use **−** and **+** to zoom from 100% to 250% in 25-point steps. Select the percentage to return to 100%.

Use the close button, click outside the dialog or press **Escape** to dismiss the top layer. When you open a diagram from the reader, closing the viewer returns you to the reader.

### Display and keyboard controls

Use **EN / VI** to switch languages and the sun or moon button to switch themes. A new visitor starts in English with the dark theme, background effects and single-character shortcuts enabled.

| Key | Action |
| --- | --- |
| `L` | Switch between English and Vietnamese. |
| `B` | Toggle background effects, LED traces and the header progress bar. |
| `T` | Return to and focus the introduction. |
| `P` | Move focus to Featured projects. |
| `?` | Open or close the shortcuts dialog. |
| `Escape` | Close the mobile menu or the top dialog. |
| `←` / `→` | With a reader tab focused, switch tabs and wrap at either end. |
| `Home` / `End` | With a reader tab focused, select the first or last tab. |

The footer's **Shortcuts** dialog has separate checkboxes for single-character shortcuts and background effects. Turning off single-character shortcuts disables `L`, `B`, `T`, `P` and `?`. You can still open **Shortcuts** from the footer and use **Escape**. Letter shortcuts are inactive inside dialogs, form fields and editable text.

When available, `localStorage` saves the language, theme, effects and shortcut choices under `sang_portfolio_lang`, `sang_portfolio_theme`, `sang_portfolio_led` and `sang_portfolio_shortcuts`. With storage blocked, changes last for the current page.

To pause a scrolling technology row, hover over it. Tab to the group to pause both rows. With reduced motion enabled in the browser or operating system, the rows become static lists and the page skips animated transitions and card tilt.

### Contact and CV

The email and phone links open the device's configured mail and calling apps. Use the adjacent copy buttons in **Contact** to copy the values. If automatic copying fails, a prompt lets you copy the text manually.

**View CV** in the header opens the English PDF in a new tab, subject to browser PDF settings. **Download CV** in **Contact** requests a download of the same file. Both work in either interface language.

## Edit the content

Keep documentation and code comments in English. Maintain both English and Vietnamese site text. Save files as UTF-8 so Vietnamese text and symbols remain intact.

### Profile, contact details and translations

Edit [index.html](index.html) for the introduction, portrait, internship summary, **Engineering Highlights**, navigation, section headings, contact links and footer. Keep the English text inside the element and the Vietnamese translation in `data-vi`. Pair `aria-label` with `data-vi-label` for accessible names.

```html
<a href="#projects" data-vi="Dự án">Projects</a>
```

[main.js](assets/js/main.js) records the original English text and replaces `textContent` when translating. If a button contains an icon, put `data-vi` on a child `<span>` around the text so the icon survives. For labels created in JavaScript, update both arguments of `tr(english, vietnamese)` where the label is rendered.

The three highlights in `#about` summarize embedded firmware, TinyML and FPGA engineering practices at a high level without repeating card summaries. Keep them grounded in the [projects data](assets/js/data/projects.js) and check the internship line against [Experience](assets/js/data/experience.js).

When changing personal details, check the quick contacts at the top, the Contact section, `mailto:` and `tel:` links, `data-copy` values and the CV. Review the page title and description, Open Graph and Twitter metadata, and the JSON-LD `Person` record in the head. The translated tab title uses the name and role in the introduction.

### Projects

Edit the `projects` array in [assets/js/data/projects.js](assets/js/data/projects.js). To add a project, copy the `fpga` entry as a starting point and replace its values. Array order determines card order. The same record supplies the card, reader and viewer.

| Shared field | How the site uses it |
| --- | --- |
| `id` | Unique identifier for the card, its controls and the reader lookup. Use a short lowercase slug with no spaces. |
| `domain` | Filter key. Use `embedded` for Embedded & IoT, `fpga` for FPGA or `web` for Software. |
| `category.en`, `category.vi` | Text displayed above the title. Changing this label leaves the filter key unchanged. |
| `repo` | The project's only external URL. Use the GitHub repository root for the card and reader in both languages. Match it in the README table and the `<noscript>` fallback. |
| `stack` | List each technology once in display order. Project cards and Experience share the same **Tech Stack** layout. The project reader does not repeat this list. |
| `featured` | Optional flag for a full-width card in the unfiltered grid. |
| `cover` | Optional image path relative to `index.html`, such as `assets/images/fpga.webp`. |
| `diagram.en`, `diagram.vi` | Titles for the diagram. Supply both when the project has flow steps. |

Fill in **both** `en` and `vi` objects. Use plain text for labels and descriptions.

| Where it appears | Fields in each language |
| --- | --- |
| Card and reader | `title`, `context` and `role` identify the project, dates, team size and responsibilities. |
| Card only | Write exactly five sentences for `summary` in each language. Describe the project, your contribution, key implementation decisions, deployment where applicable and a verified result. Distinguish simulations from hardware or field measurements. Keep the English text in the README table and `<noscript>` fallback in sync. `facts` contains three `[value, label]` pairs. |
| Overview | `scope` and `status` populate the spec strip alongside `role`. `problem`, `constraints` and `approach` form the engineering brief. `flow` entries are `[step, description]` or `[step, description, guard]` tuples and also supply the expanded diagram. |
| Cover viewer | When using a `cover`, supply `illustration` as alternative text. |
| Implementation | `highlights` is an array of `[title, detail]` contribution tuples (plain strings are also supported). |
| Verification | `outcome` summarizes results and scope. `verified` lists confirmed checks, and `limits` lists `[title, detail, nextStep]` limitation entries. Each item in `sections` has `title`, optional `note`, optional `states` (for FSM chains) and `paragraphs`. Backtick-wrapped identifiers render as inline `<code>` after HTML escaping. |

The environmental monitor adds `pins`, `pinsTitle` and `accuracy` arrays. The FPGA prototype adds `pins` and `pinsTitle`. ParkWise adds a local `figure` with `src`, `width`, `height` and a `[caption, alt text]` pair per language.

To add a new domain, add a matching `data-filter` button in `index.html` and an entry in `projectIcons` in [content.js](assets/js/content.js). Choose an existing SVG symbol from the page or add one. Review category colors in the stylesheets and the project selectors and filter colors in [scope.js](assets/js/scope.js).

### Keep project claims tied to their sources

Check the revisions linked below before changing results in either language or the CV.

- **Smart Environmental Monitoring System** uses seven DHT20 samples at 5-second intervals and the fan command at sampling to forecast one OFF/HOLD/ON band 30 seconds ahead. Only AI can use a forecast to start early. Keep the independent GPIO2 soil ADC outside the fan flow. The [manifest](https://github.com/SangNguyen-232/IoT-Env-Monitor/blob/8a9c553d13bb032a15d13ff5174aae8c43cd8336/ml/models/fan_model_manifest.json) reports 87.28% on 3,600 held-out synthetic episodes with the desktop TFLite reference interpreter. Field performance requires separate measurements.
- **FPGA Vending Machine Prototype** covers four products and a 16×2 LCD. Separate 125 MHz Icarus Verilog simulations exercised successful and insufficient-credit cases and all nine LCD states. An earlier 100 MHz LCD simulation stopped at 1.01 µs in `INIT`. The decorative refresh loop omits the two initialization states. Board timing requires separate verification.
- **ParkWise** is a seven-person team project with simulated BKPay. The [Payment & Finance Management subsystem revision](https://github.com/qb-isme/btl_CNPM/tree/3beb2876ec67fcfdbf74aa8555a5e47278a0e37e) implements the domain payment controller and Vietnamese PDF export. The [fork](https://github.com/SangNguyen-232/ParkWise/blob/c5376340df6e8e2d5f7c2eafe8a34d318a92651b/app/api/receipt/route.ts) returns printable HTML. Checkout submits all unpaid visits. History filters run client-side and export one visit or the first ten matches. The shared account lives in server memory. PostgreSQL scripts are separate examples.

### Skills, experience and education

- In [skills.js](assets/js/data/skills.js), `skills` defines six cards with an icon, English and Vietnamese headings and a technology list. Edit `skillRows` separately to change the two scrolling rows. They have their own order and include additional tools.
- In [experience.js](assets/js/data/experience.js), `timeline.workTimeline`, `timeline.educationTimeline` and `timeline.certification` each describe one record. To display multiple jobs, also update `renderHistory()` in [content.js](assets/js/content.js) to render a collection.
- Update `startYear` and `endYear` for the degree dates. The programme percentage (`progress`) and language bars (`languages[].width`) are set manually.

After a data change, review the English `<noscript>` blocks in `index.html`. They supply repository links and summaries for skills, experience, education and certification when JavaScript is disabled. Keep them and any matching CV entries in sync.

## Change the interface

[index.html](index.html) loads two JavaScript entry points. [main.js](assets/js/main.js) handles navigation, preferences, translation, shortcuts, copy buttons and dialog dismissal. [scope.js](assets/js/scope.js) draws the decorative canvas and manages LED visibility. The canvas pauses when a dialog opens, the page is hidden, forced colors are active or background effects are disabled.

[content.js](assets/js/content.js) renders and filters cards and builds the timeline. [reader.js](assets/js/reader.js) handles project tabs, diagrams, report figures and zoom. [ui.js](assets/js/ui.js) provides shared translation, escaping, icon, tag and source-link helpers.

The page loads the stylesheets in this order.

| Stylesheet | What to change |
| --- | --- |
| [base.css](assets/css/base.css) | Local font declarations, dark and light theme variables, typography, spacing and shared controls |
| [sections.css](assets/css/sections.css) | Header, mobile menu, introduction, profile, experience, education and contact layouts |
| [components.css](assets/css/components.css) | Card surfaces, project filters, cover images, skill cards and scrolling technology rows |
| [reader.css](assets/css/reader.css) | Dialogs, tabs, project flows, expandable topics, viewer and shortcut settings |
| [effects.css](assets/css/effects.css) | Background lighting, LED traces and effect visibility |
| [motion.css](assets/css/motion.css) | Entrance animations, transitions, interaction feedback and the floating back-to-top control |

Keep the Latin and Vietnamese WOFF2 files for Inter, Space Grotesk and JetBrains Mono together with their licenses in [assets/fonts](assets/fonts/). The page loads these fonts locally. [assets/images](assets/images/) holds the portrait, chip favicon, project illustrations and ParkWise payment diagram.

## Update the CV

Edit [assets/docs/CV.tex](assets/docs/CV.tex) for content, layout and links. The existing [CV.pdf](assets/docs/CV.pdf) is a published asset. Rebuilding replaces it, so preserve any version you need first.

With [Tectonic](https://tectonic-typesetting.github.io/book/latest/installation/) on your `PATH`, run these commands from the directory containing `package.json`.

```sh
tectonic --version
tectonic --untrusted --outdir assets/docs assets/docs/CV.tex
```

The first run may need internet access to fetch packages and fonts. Read the compiler diagnostics and inspect each PDF page, including icons, line wrapping, margins and link destinations. Make corrections in the LaTeX source and rebuild. Check both CV controls in the browser and keep the source and PDF together when sharing changes.

## Check your changes

When editing projects, compare the English summaries and repository links with the README, HTML fallback and CV. Check both translations of the forecast chart against the linked IoT manifest. The site has no automated test suite.

### Syntax and repository checks

There is no lint or build script. Run these syntax checks from the repository root.

```sh
node --check scripts/serve.mjs
node --check assets/js/main.js
node --check assets/js/content.js
node --check assets/js/reader.js
node --check assets/js/ui.js
node --check assets/js/scope.js
node --check assets/js/data/projects.js
node --check assets/js/data/skills.js
node --check assets/js/data/experience.js
```

Each command exits silently on success. Syntax checks do not load browser APIs or verify that imports resolve. In a Git checkout, review the files you plan to share.

```sh
git status --short
git diff --check
git diff --cached --check
```

The two diff checks cover unstaged and staged changes to tracked files. Inspect new files listed by `git status` separately, especially data modules, fonts and images. Keep local caches, browser reports and LaTeX intermediates out of the site. See [.gitignore](.gitignore) for the current exclusions.

### HTTP checks

With the server running, use a second terminal. Replace `4173` if you changed the port. In PowerShell, each command should print `200`.

```powershell
(Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4173/').StatusCode
(Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4173/assets/js/data/projects.js' -Method Head).StatusCode
(Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4173/assets/docs/CV.pdf' -Method Head).StatusCode
```

On macOS or Linux with curl, look for `HTTP/1.1 200 OK` on each response.

```sh
curl --head http://127.0.0.1:4173/
curl --head http://127.0.0.1:4173/assets/js/data/projects.js
curl --head http://127.0.0.1:4173/assets/docs/CV.pdf
```

### Browser checklist

- [ ] Try wide and narrow layouts. Check **Skip to content**, the mobile menu, section links, active navigation and **Back to top**.
- [ ] Check **Engineering Highlights**. On wide desktop screens, all three equal-width cards sit in one horizontal row; on narrow screens they stack vertically.
- [ ] Switch between English and Vietnamese and both themes. Check accented characters, long titles, the six skill cards, the internship, degree and certificate.
- [ ] Confirm **All** shows three projects and each category shows its matching card. Switch languages with a filter active and verify the selection stays in place.
- [ ] On initial load, confirm that all 21 environmental monitor tags, five FPGA tags and seven ParkWise tags are visible on their cards. Switch languages with **L** and verify the full lists remain visible without expansion controls.
- [ ] Check that the **Tech Stack** labels match Experience in both languages and that the tags wrap on narrow screens. For each project, open the illustration, diagram and all three reader tabs. Verify that **Implementation** shows contributions without a second technology list. Check that the card and reader each have one **GitHub** link to the same repository root.
- [ ] Select **Copy link** from each reader tab. Check that the current tab and address stay unchanged and that opening the copied link in a new browser tab shows **Overview** for the same project.
- [ ] Confirm that all **Design & verification** topics start open. Try **Collapse all** and **Expand all**, then close one topic and switch languages. The same topic should stay closed.
- [ ] Zoom the ParkWise report figure, reset it and close the viewer with **Escape**. Check that focus returns to the opener.
- [ ] Use **Tab**, **Shift+Tab** and the reader navigation keys. Test both **Shortcuts** checkboxes and reload to check saved preferences when storage is available.
- [ ] Check the email and phone destinations, copy buttons, profile links and both CV actions. Look for failed local requests or uncaught errors in the browser's Network and Console panels.
- [ ] Try reduced motion and confirm the technology rows are static. With JavaScript disabled, reload and check the English summaries, project links and CV. Restore your preferred settings.

## Publish the site

Publish [index.html](index.html) and the complete [assets](assets/) directory at the same level on a static host. For GitHub Pages, choose a [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) with that layout. The host serves the files directly. There is no generated `dist/` directory or Node.js process to deploy.

Keep names, capitalization and relative paths intact. For example, `assets/images/chip.svg` resolves under a project URL such as `/Portfolio/`. A leading slash would request the file from the domain root. CSS font URLs resolve relative to the stylesheet, so [base.css](assets/css/base.css) uses `../fonts/`.

Before publishing a fork, review personal details, GitHub and LinkedIn destinations, the CV and the absolute social preview URLs in `index.html`. After publishing, repeat the [browser checklist](#browser-checklist) at the public URL. Check that JavaScript modules load, both font subsets display correctly and the PDF opens from the deployed path.

### Update an existing clone

Run `git status --short` and review `git diff` and `git diff --cached`. Save any local work, including new files, before integrating updates. With a clean working tree and an upstream branch configured, run `git pull --ff-only`. If Git reports diverging histories, inspect the branches before deciding how to integrate them. Restart the preview and check the updated page.

## Troubleshoot

| Symptom | What to check |
| --- | --- |
| Git cannot clone the project | Verify the repository URL, network connection and account access. If you already have the files, start from the existing folder. |
| Docker cannot connect to the daemon | Start Docker Desktop or Docker Engine, select Linux containers and check that `docker version` prints both client and server details. |
| Docker reports a port conflict | Stop the native preview or [change the host port](#change-the-port). Use `docker compose ps` to check the published address. |
| The container is unhealthy or shows outdated files | Inspect `docker compose logs --tail 50 portfolio`, check [.dockerignore](.dockerignore) for missing assets and rerun `docker compose up -d --build --wait`. |
| `node` is unavailable or npm cannot find `package.json` | Check `node --version` and reopen the terminal after installation. Use `Get-Location` in PowerShell or `pwd` in a shell to confirm the repository root. |
| PowerShell blocks `npm.ps1` | Use `npm.cmd start` or `node scripts/serve.mjs`. |
| The browser cannot connect, `EADDRINUSE` appears or `PORT` is rejected | Check the running terminal, [select an available port](#change-the-port) and open the exact address printed at startup. |
| `/Portfolio/`, `/GUIDE.md` or `/package.json` returns 404 locally | Use `/` for the local page. Read repository files in your editor or Git viewer. |
| The project grid is empty or the controls do nothing | Use HTTP, enable JavaScript and check the Console for module errors. Verify that the host serves the entire `assets/js/` tree with a JavaScript MIME type. |
| Text reverts after a language change | Check the English text, `data-vi`, `data-vi-label` and both language objects in the relevant data module. Refresh after saving. |
| Preferences reset after a reload | Check browser storage permissions and use the same host and port. Each origin has separate storage. |
| An effect is missing or the technology rows are still | Check **Shortcuts**, reduced motion, forced colors, open dialogs and focus on the technology rows. |
| A cover disappears, Vietnamese text uses a fallback font or the CV fails to open | Inspect the failing URL in the Network panel. Check the file's case and relative path against `assets/images/`, `assets/fonts/` or `assets/docs/`. |
| Tectonic cannot find the source or fetch packages | Start beside `package.json`, use `assets/docs/CV.tex` as the input and check connectivity for first-run downloads. |
