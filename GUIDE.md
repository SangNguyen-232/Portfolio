# Portfolio setup and editing guide

[Project overview](README.md) · [Run locally](#run-locally) · [Docker Compose](#run-with-docker-compose) · [Explore the portfolio](#explore-the-portfolio) · [Edit content](#edit-the-content) · [Change the interface](#change-the-interface) · [Update the CV](#update-the-cv) · [Check changes](#check-your-changes) · [Publish](#publish-the-site) · [Troubleshoot](#troubleshoot)

The portfolio is a single static page. [index.html](index.html) contains the profile, navigation, contact details and dialog containers. Browser modules render the project cards, skills and timeline from local data. The eight featured projects have their own repositories. You can explore their diagrams and write-ups without a board, database, API key or running backend.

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

Start Docker Desktop in Linux container mode or use a Linux Docker Engine with the Compose plugin. Both stages of the [Dockerfile](Dockerfile) use `node:24-alpine`. The first build needs access to Docker Hub unless the base image is cached. You can run the site and the content checks without installing Node.js on the host.

```sh
docker version
docker compose version
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
```

Check that `docker version` reports a server. The configuration check succeeds silently. The start command builds the image and waits for its HTTP health check. Expect `portfolio` to show `healthy` and `127.0.0.1:4173->4173/tcp`. Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/) and try the [HTTP checks](#http-checks).

The image sets `HOST=0.0.0.0` inside the container. [Compose](compose.yaml) publishes the port only on the host's loopback interface. The server runs as the unprivileged `node` user with a read-only filesystem. No credentials, volumes or other services are required.

The `check` stage reads the guides, project data, HTML fallback, CV source and assets for the [content tests](#check-your-changes). The final stage copies the server, license, page, styles, fonts, scripts, images and compiled CV. The source `CV.tex`, tests and guides stay out of the preview image. The [build context](.dockerignore) also excludes local settings, Git history and LaTeX logs.

The image contains a snapshot of the site. Run `docker compose up -d --build --wait` again after edits, then refresh the browser. If you add a new asset type, check both the build allowlist and the final stage's copy instructions.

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

**All** (**Tất cả**) shows all eight projects in the order below. Choose a group to narrow the list. Switching languages keeps the selected filter. Reloading the page restores **All**.

| Filter | Vietnamese | Projects in display order |
| --- | --- | --- |
| **Embedded & FPGA** | Nhúng & FPGA | Environmental monitor, NIR signal acquisition, FPGA vending machine |
| **Systems** | Hệ thống | OS simulator, Network-App, async web server simulator |
| **Applications** | Ứng dụng | CryptoChat, ParkWise |

1. Compare the full **Tech Stack** below each summary. The tags wrap onto additional lines as needed.
2. Select **View details**. The reader opens on **Overview** with the role, scope, verification status, engineering problem and flow diagram.
3. Use **GitHub** above the tab content to visit the same repository as the card from any of the three tabs.
4. Open **Implementation** for individual contributions or the team's work. The environmental monitor, NIR prototype and FPGA prototype include pin assignments. The NIR timing diagram shows when the firmware requests the first reading after each LED switch. The OS simulator shows how two pages move from RAM to swap in `test1`. Network-App groups 15 HTTP routes by function and illustrates how two servers share chat history. The async simulator compares one shared queue with eight separate queues in experiment E3. CryptoChat lists algorithms and local service addresses. ParkWise includes a payment class diagram from the team report (Figure 47, PDF page 61).
5. Open **Verification** to compare **Verified scope** with **Known limits & next steps**. All topics under **Design & verification** open by default. Choose **Collapse all** to close them together or select a topic to close it individually. When any topic is closed, the button changes to **Expand all**.

Use **EN / VI** in the dialog header to translate the open project. The previous and next buttons in the footer cycle through the projects in the selected filter. In **Applications**, both buttons open the other project.

**Copy link** always shares the project URL ending in `#project=<id>`. It opens **Overview** for the recipient and leaves your current tab selected. To share **Implementation** or **Verification** directly, copy the URL ending in `#project=<id>/<tab>` from the address bar. If you follow a link to a project hidden by the current filter, the grid switches to **All** so you can find the card when you close the reader.

Select a cover marked **Concept art** to enlarge the illustration. **Diagram** on a card and **Expand** in **Overview** open the same project flow. The NIR prototype opens with the [LED timing diagram](assets/images/nir-glucose-timing.svg), the OS simulator opens with the [paging diagram](assets/images/os-sim-paging.svg) and Network-App opens with its two-server topology. You can also enlarge figures in **Implementation** for the NIR prototype, the OS simulator, Network-App, the async simulator and ParkWise. Use **−** and **+** to zoom from 100% to 250% in 25-point steps. Select the percentage to return to 100%.

Use the close button, click outside the dialog or press **Escape** to dismiss the top layer. Closing a diagram opened from the reader returns to the reader. Opening a project from a card adds one browser history entry. Switching tabs or projects updates that entry. **Back** closes the reader and **Forward** reopens the last project and tab. Closing a direct link takes you to the project's card.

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

Edit [index.html](index.html) for the introduction, portrait, **Engineering Highlights**, navigation, section headings, contact links and footer. Keep the English text inside the element and the Vietnamese translation in `data-vi`. Pair `aria-label` with `data-vi-label` for accessible names.

```html
<a href="#projects" data-vi="Dự án">Projects</a>
```

[main.js](assets/js/main.js) records the original English text and replaces `textContent` when translating. If a button contains an icon, put `data-vi` on a child `<span>` around the text so the icon survives. For labels created in JavaScript, update both arguments of `tr(english, vietnamese)` where the label is rendered.

The three highlights in `#about` summarize FreeRTOS and TinyML control, NIR signal acquisition and FPGA verification at a high level without repeating card summaries. Keep them grounded in the [projects data](assets/js/data/projects.js).

Edit the internship entry in [experience.js](assets/js/data/experience.js) and keep the `<noscript>` summary in `#experience` in sync.

When changing personal details, check the quick contacts at the top, the Contact section, `mailto:` and `tel:` links, `data-copy` values and the CV. Review the page title and description, Open Graph and Twitter metadata, and the JSON-LD `Person` record in the head. The translated tab title uses the name and role in the introduction.

### Projects

Edit the `projects` array in [assets/js/data/projects.js](assets/js/data/projects.js). To add a project, copy the `fpga` entry as a starting point and replace its values. Array order determines the card order and the reader's navigation order within each filter. Keep the README table and the `<noscript>` list in that order. The same record supplies the card, reader and viewer.

| Shared field | How the site uses it |
| --- | --- |
| `id` | Unique lowercase slug for the card, its controls and shared links. Keep existing IDs stable when regrouping projects. The FPGA prototype still uses `fpga` and ParkWise uses `web`. |
| `domain` | Filter key. Use `embedded` for Embedded & FPGA, `systems` for Systems or `applications` for Applications. |
| `category.en`, `category.vi` | Text displayed above the title. Cards can identify a narrower topic within a group. For example, **Embedded & IoT** and **FPGA · RTL** both appear under **Embedded & FPGA**. Changing this label leaves the filter key unchanged. |
| `repo` | The project's only external URL. Use the GitHub repository root for the card and reader in both languages. Match it in the README table and the `<noscript>` fallback. |
| `stack` | List each technology once in display order. Project cards and Experience share the same **Tech Stack** layout. The project reader does not repeat this list. |
| `featured` | Optional flag for a full-width card in the unfiltered grid. The environmental monitor and NIR prototype each have a full-width card at the top. On wide screens, the other six cards form three pairs. |
| `teamImplementation` | Set to `true` when the implementation list describes the team's work. The reader then displays **Team implementation**. |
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

The environmental monitor adds `pins`, `pinsTitle` and `accuracy`. The NIR prototype, FPGA prototype, OS simulator, Network-App and CryptoChat also use `pins` and `pinsTitle`. Supply `pinVi` to translate a row label. Technical identifiers and addresses can share a single `pin` label. The NIR prototype, OS simulator, Network-App, the async simulator and ParkWise add a local `figure` with `src`, `width`, `height` and a `[caption, alt text]` pair per language. Set `figure.inDiagram` to `true` to show the figure above the steps in the expanded diagram. The NIR prototype, OS simulator and Network-App use this option.

To add a new domain, add a matching `data-filter` button in `index.html` and an entry in `projectIcons` in [content.js](assets/js/content.js). Choose an existing SVG symbol from the page or add one. Review category colors in the stylesheets and the project selectors and filter colors in [scope.js](assets/js/scope.js). When regrouping projects, update the expected IDs and order in [the tests](tests/portfolio.test.mjs) and the filter table under [Read a project](#read-a-project).

### Keep project claims tied to their sources

Check the revisions linked below before changing results in either language or the CV.

- **Smart Environmental Monitoring System** uses seven DHT20 samples at 5-second intervals and the fan command at sampling to forecast one OFF/HOLD/ON band 30 seconds ahead. Only AI can use a forecast to start early. Keep the independent GPIO2 soil ADC outside the fan flow. The [manifest](https://github.com/SangNguyen-232/IoT-Env-Monitor/blob/8a9c553d13bb032a15d13ff5174aae8c43cd8336/ml/models/fan_model_manifest.json) reports 87.28% on 3,600 held-out synthetic episodes with the desktop TFLite reference interpreter. Field performance requires separate measurements.
- **NIR Signal Acquisition for Glucose Research** is a two-person team project (Nov 2026 – Present) for the Computer Engineering Course Project (CO4041, "Đồ án môn học Kỹ thuật Máy tính"). The [7-layer firmware](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/docs/ARCHITECTURE.md) (`config/bsp/hal/drivers/services/protocol/app`) alternates two LED channels every 30 seconds (`Idle`/`Running`/`Stopped`/`Fault`), uses register-level I2C drivers (`ADS1115` at `0x49`, `TSL2591` at `0x29`, optional `TMP117` at `0x48`), schedules an OPT101 read 20 ms after each switch then once per second, and handles Arduino-ESP32 `2.0.17` `HWCDC` SOF gaps via `isPlugged()` plus a `1 s` disconnect grace window (`Disconnected`/`Connected`/`Grace`). Keep the [timing diagram](assets/images/nir-glucose-timing.svg) tied to the software schedule. The 20 ms delay does not establish optical settling time. The [hardware mapping](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/docs/hardware/HARDWARE.md) documents the intended wiring (`R28` `470 Ω` / `C14` `100 nF` RC input filter). The assembled prototype lacks glucose calibration.
  - The [10 C++11 host simulations](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/tests/serial.cpp) (`g++ -std=c++11 -Wall -Wextra -Werror`) cover LED switching, sensor faults, the TSL2591 and USB timing across `millis()` wraparound. The [11 Python tests](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/tests/test_monitor.py) cover the monitor. The [firmware workflow](https://github.com/SangNguyen-232/NIR-Glucose-System/actions/runs/52127480010) built `yolo_uno` at `d39c310`. The local build of that revision used `290,889 B` flash and `19,092 B` RAM. Docker is another build option. With the external hardware package, `check_design.py` checks 37 file hashes and compares the KiCad netlist with `yolo_uno.h`. The TSL2591 still needs a physical test.
  - The separate [Python study](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/reference/README.md) evaluates [29 configurations](https://github.com/SangNguyen-232/NIR-Glucose-System/blob/d39c310a12c2e77c36d50d32d3c096ede4de17f0/reference/ml/config/study.json) on 393 public DataverseNO spectra. Absorbance at 850, 940 and 1050 nm comes from a spectrometer. Keep the 197/76/120 composition-based split and the retrospective evaluation explicit. Three-wavelength OLS yielded an RMSE of 275.49 mg/dL versus 288.39 mg/dL for the fit-mean baseline. The paired 95% interval for the difference includes zero. These results apply only to the reference solutions.
- **FPGA Vending Machine Prototype** covers four products and a 16×2 LCD. Separate 125 MHz Icarus Verilog simulations exercised successful and insufficient-credit cases and all nine LCD states. An earlier 100 MHz LCD simulation stopped at 1.01 µs in `INIT`. The decorative refresh loop omits the two initialization states. Board timing requires separate verification.
- **Operating System Simulator — MLQ & Paging** is an individual project for the Operating Systems course. The [simulator](https://github.com/SangNguyen-232/Operating-System-Sim/tree/fdf7467) integrates `MLQ_SCHED` (`140` priority levels, FIFO queues capped at `10`, shared `140 - p` dispatch quotas) with `MM_PAGING` (`256 B` pages, `30`-slot `symrgtbl`, FIFO eviction to `mswp[0]`) under a POSIX-threads timer and C11 `_Atomic int done`. Local GCC verification confirmed `tests/check_mlq.c` (`PASS MLQ priority, FIFO for equal priority and 2:1 slots`), exit `0` across all seven valid configs (`demo`, `test`, `test1`, `os_1_singleCPU_mlq_paging`, `os_1_mlq_paging`, `os_1_mlq_paging_small_1K` with 2 KiB RAM and `os_1_mlq_paging_small_4K` with 4 KiB RAM) and exit `1` across the five legacy/malformed configs.
  - In the pinned revision, `pg_getpage` could return another page’s data after eviction. The revised local simulator uses `PAGING_PTE_FPN` and exchanges the target and victim pages. `tests/check_swap.c` checks readback over three passes with one and two frames. Remaining limits include heap selection in `pgmalloc`, the destination register in `pgread` and frame reclamation on process exit.
- **Network-App — Reverse Proxy & Hybrid Chat** extends the AsynapRous starter framework. The [proxy configuration](https://github.com/SangNguyen-232/Network-App/blob/1c120fa29277cbbbcabf4f88281f724fbfd1c775/config/proxy.conf#L7-L11) routes requests for `192.168.2.5:8080` to two local servers on ports `9001` and `9002` in turn. The [proxy](https://github.com/SangNguyen-232/Network-App/blob/1c120fa29277cbbbcabf4f88281f724fbfd1c775/daemon/proxy.py#L60-L85) returns `502` on a failed connection. A three-second read timeout ends the response with the bytes received so far. The updated local proxy also accepts `127.0.0.1:8080` and reads fixed-length request bodies up to 64 KiB.
  - The [application](https://github.com/SangNguyen-232/Network-App/blob/1c120fa29277cbbbcabf4f88281f724fbfd1c775/apps/sampleapp.py) has 15 HTTP routes. Registration creates an account. Login sets an `HttpOnly` cookie after attempting to replicate the session. Chat updates replicate in the background. Each update resets a 400 ms timer for writing chat history to JSON.
  - A [backend TCP socket](https://github.com/SangNguyen-232/Network-App/blob/1c120fa29277cbbbcabf4f88281f724fbfd1c775/apps/sampleapp.py#L449-L549) belongs to the process that opened it. The [browser client](https://github.com/SangNguyen-232/Network-App/blob/1c120fa29277cbbbcabf4f88281f724fbfd1c775/www/chat.html#L468-L524) polls history every second over HTTP, even when that socket is open.
  - The [topology figure](assets/images/network-app-topology.svg) shows one local test with a proxy, two app processes, synthetic accounts and a TCP listener. With no intervening requests, `/connect-peer` reached port `9001`, the first send reached `9002` and the second reached `9001`. The listener received only message #2. After replication, a history request to `9002` returned both. These manual checks used a single host and plaintext connections.
- **Async Web Server Performance Simulator** combines the YY-9B coursework (`Spe-Ass-final-YY9B`, eight members, six reports) with the [public simulator](https://github.com/SangNguyen-232/Async-Web-Server-Sim/tree/ed04d024640d09834d27d77a4798e4b27acf40be). The 1,510 simulations comprise 270 single-station runs and 1,240 workload runs. All 18 single-station cases passed the error criterion. The 18 pytest checks are separate. The five workload tables contain 124 rows for 120 distinct configurations. Each row reports 12 metrics with five statistics each, for 7,440 values. The [runner](https://github.com/SangNguyen-232/Async-Web-Server-Sim/blob/ed04d024640d09834d27d77a4798e4b27acf40be/apps/benchmark_experiments_app.py#L78-L94) reports analytical values for 76 configurations.
  - All 860 distinct baseline open-loop runs met the 3% tolerance for the system-wide Little’s law check. Applying all four checks to each run gives 850 passes. Using means for each configuration, all 86 passed all four checks with a maximum deviation of about 1.51%. The 30 closed-loop configurations conserved the client population within 0.646%. See the [checks and per-run results](https://github.com/SangNguyen-232/Async-Web-Server-Sim/blob/ed04d024640d09834d27d77a4798e4b27acf40be/results/figures/analysis_summary.md#L66-L85).
  - The [queue diagram](assets/images/async-sim-e3-queues.svg) counts both waiting and active requests. Loom shares 152 waiting places across eight workers. Bun has 19 waiting places per worker. The [E3 comparison](https://github.com/SangNguyen-232/Async-Web-Server-Sim/blob/ed04d024640d09834d27d77a4798e4b27acf40be/results/figures/analysis_summary.md#L263-L265) uses 7,000 requests/s, `c=8`, `K=160` and `κ=1`. The shared queue processed 61.45 more requests/s and reduced mean response time by 4.93 ms. Rejections were 0% for Loom and 0.909% for Bun. These measurements describe the simulated queues.
- **CryptoChat — PKI Encrypted Messaging Suite** is a three-person project. The two-tier Ed25519 PKI issues X.509 certificates. The [client](https://github.com/SangNguyen-232/Cryptochat-Pki/blob/72697b5ce40c6fb6c2f4493bdfc4d6a21060e171/src/client/chat_client.py#L65-L100) checks a local CRL by default and uses OCSP when configured. It opens WSS before registering with the relay. The relay stores queued envelopes and routing metadata in SQLite. Peers use ephemeral X25519, HKDF-SHA256 and mutual HMAC confirmation before encrypting messages and file chunks with AES-256-GCM.
  - [Session checks](https://github.com/SangNguyen-232/Cryptochat-Pki/blob/72697b5ce40c6fb6c2f4493bdfc4d6a21060e171/src/protocol/handshake.py#L143-L217) run during encryption and decryption. A valid CRL result is cached for 15 seconds. Idle sessions do not poll. The five Security Lab scenarios are local simulations.
  - All 23 unit tests passed. The separate [loopback test](https://github.com/SangNguyen-232/Cryptochat-Pki/blob/72697b5ce40c6fb6c2f4493bdfc4d6a21060e171/src/tools/e2e_live.py) rejected an invalid registration against the relay CRL, then enabled OCSP, delivered an encrypted message and verified a 460,824-byte file by SHA-256.
- **ParkWise** is a seven-person team project with simulated BKPay. The [Payment & Finance Management subsystem revision](https://github.com/qb-isme/btl_CNPM/tree/3beb2876ec67fcfdbf74aa8555a5e47278a0e37e) implements the domain payment controller and Vietnamese PDF export. The [fork](https://github.com/SangNguyen-232/ParkWise/blob/c5376340df6e8e2d5f7c2eafe8a34d318a92651b/app/api/receipt/route.ts) returns printable HTML. Checkout submits all unpaid visits. History filters run client-side and export one visit or the first ten matches. The shared account lives in server memory. PostgreSQL scripts are separate examples.

### Skills, experience and education

- In [skills.js](assets/js/data/skills.js), `skills` defines six cards with an icon, English and Vietnamese headings and a technology list. Edit `skillRows` separately to change the two scrolling rows. They have their own order and include additional tools.
- In [experience.js](assets/js/data/experience.js), `timeline.workTimeline`, `timeline.educationTimeline` and `timeline.certification` each describe one record. To display multiple jobs, also update `renderHistory()` in [content.js](assets/js/content.js) to render a collection.
- Update `startYear` and `endYear` for the degree dates. The programme percentage (`progress`) and language bars (`languages[].width`) are set manually.

After a data change, review the English `<noscript>` blocks in `index.html`. They supply repository links and summaries for skills, experience, education and certification when JavaScript is disabled. Keep them and any matching CV entries in sync.

## Change the interface

[index.html](index.html) loads two JavaScript entry points. [main.js](assets/js/main.js) handles navigation, preferences, translation, shortcuts, copy buttons and dialog dismissal. [scope.js](assets/js/scope.js) draws the decorative canvas and manages LED visibility. The canvas pauses when a dialog opens, the page is hidden, forced colors are active or background effects are disabled.

[content.js](assets/js/content.js) renders and filters cards and builds the timeline. [reader.js](assets/js/reader.js) handles navigation within the active filter, project links, tabs, diagrams, report figures and zoom. [ui.js](assets/js/ui.js) provides shared translation, escaping, icon, tag and source-link helpers.

The page loads the stylesheets in this order.

| Stylesheet | What to change |
| --- | --- |
| [base.css](assets/css/base.css) | Local font declarations, dark and light theme variables, typography, spacing and shared controls |
| [sections.css](assets/css/sections.css) | Header, mobile menu, introduction, profile, experience, education and contact layouts |
| [components.css](assets/css/components.css) | Card surfaces, project filters, cover images, skill cards and scrolling technology rows |
| [reader.css](assets/css/reader.css) | Dialogs, tabs, project flows, expandable topics, viewer and shortcut settings |
| [effects.css](assets/css/effects.css) | Background lighting, LED traces and effect visibility |
| [motion.css](assets/css/motion.css) | Entrance animations, transitions, interaction feedback and the floating back-to-top control |

Keep the Latin and Vietnamese WOFF2 files for Inter, Space Grotesk and JetBrains Mono together with their licenses in [assets/fonts](assets/fonts/). The page loads these fonts locally. [assets/images](assets/images/) holds the portrait, chip favicon, eight project illustrations, the [NIR timing diagram](assets/images/nir-glucose-timing.svg), the [OS paging diagram](assets/images/os-sim-paging.svg), the [Network-App topology](assets/images/network-app-topology.svg), the [E3 queue comparison](assets/images/async-sim-e3-queues.svg) and the ParkWise payment diagram.

## Update the CV

The one-page CV highlights the environmental monitor, NIR signal acquisition and FPGA prototype. ParkWise stays on the website. Edit [assets/docs/CV.tex](assets/docs/CV.tex) for content, layout and links. The existing [CV.pdf](assets/docs/CV.pdf) is a published asset. Rebuilding replaces it, so preserve any version you need first.

With [Tectonic](https://tectonic-typesetting.github.io/book/latest/installation/) on your `PATH`, run these commands from the directory containing `package.json`. Use the ignored `build/cv` folder to keep logs and intermediate files outside the published assets.

```sh
tectonic --version
node -e "require('node:fs').mkdirSync('build/cv',{recursive:true})"
tectonic --untrusted --outdir build/cv assets/docs/CV.tex
```

The first run may need internet access to fetch packages and fonts. Read the compiler diagnostics and inspect each PDF page, including icons, line wrapping, margins and link destinations. Make corrections in the LaTeX source and rebuild. After reviewing the PDF, copy only `build/cv/CV.pdf` to `assets/docs/CV.pdf`. The [CV instructions](assets/docs/README.md) include commands for PowerShell and Bash without Node.js. Rebuild the Docker preview, check both CV controls and keep the source and PDF together when sharing changes in Git.

## Check your changes

Run `npm test` (or `npm.cmd test` in PowerShell) from the repository root with Node.js 20 or later. With Docker alone, run `docker compose build portfolio`. To force a fresh test run even when Docker has cached the build, use `docker compose build --no-cache portfolio`. The Docker tests see only files allowed by [the build context](.dockerignore). Check the working directory separately for stray LaTeX output before publishing.

The [tests](tests/portfolio.test.mjs) use the built-in Node.js test runner. They check the project IDs and order in each filter, previous and next navigation, and the English summaries and repository links in the README and HTML fallback. They also cover local image paths, SVG dimensions, guide links, figures in expanded diagrams, the fallback skills list and matching English and Vietnamese reader fields. Also check the CV where it features the same projects, and compare both translations of the forecast chart against the linked IoT manifest.

### Syntax and repository checks

There is no lint or build script. Run these syntax checks from the repository root.

```sh
node --check scripts/serve.mjs
node --check tests/portfolio.test.mjs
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
- [ ] Check the card counts and order against [Read a project](#read-a-project). **All** should show eight cards, **Embedded & FPGA** three, **Systems** three and **Applications** two. Switch languages with a filter active and verify the same cards remain visible. Reload and check that **All** is selected.
- [ ] In **Systems**, start with the OS simulator and use the next button to visit Network-App, the async simulator and the OS simulator again. Reverse the sequence with the previous button. In **Applications**, check that both buttons lead to the other project.
- [ ] Select **Systems** and change the URL fragment in the same tab to `#project=network-app/implementation`. Close the reader and confirm **Systems** stays selected. Then try `#project=web/implementation`. Confirm ParkWise opens, the filter resets to **All** and closing the reader returns focus to its card.
- [ ] Compare the **Tech Stack** tags with each project's `stack` array in [projects.js](assets/js/data/projects.js). All eight repositories support Docker Compose. The ParkWise card lists the linked fork's stack. The reader explains which PDF libraries belong to the separate team branch. Switch languages with **L** and confirm that all tags stay visible without expansion controls.
- [ ] Check the **Tech Stack** labels and tag wrapping. For each project, open the illustration, diagram and all three reader tabs. Verify the individual or team heading on **Implementation** and compare the GitHub links on the card and reader.
- [ ] Under **Systems**, open Network-App, move to the async simulator in the reader and choose **Verification**. Press **Back** to close the reader. **Forward** should reopen the async simulator on that tab. Switch languages, press **Escape** and check that the original Network-App details button regains focus.
- [ ] In a diagram, zoom to 200% and confirm both the flow and any table scale up. Check that the translated CryptoChat labels fit on a narrow screen.
- [ ] Select **Copy link** from each reader tab. Check that the current tab and address stay unchanged and that opening the copied link in a new browser tab shows **Overview** for the same project.
- [ ] Confirm that all **Design & verification** topics start open. Try **Collapse all** and **Expand all**, then close one topic and switch languages. The same topic should stay closed.
- [ ] Confirm the first two cards have the same full-width layout and primary button. In **Embedded & FPGA**, cycle through the environmental monitor, NIR prototype and FPGA prototype. Open `#project=nir-glucose/implementation`, enlarge the timing diagram and compare the GPIO labels against the pin table. Confirm **Verification** separates host tests and the offline study from board calibration.
- [ ] Open `#project=os-sim/implementation` and enlarge the paging diagram. Check that pages P0 and P1 move to swap frames 0 and 1. Pages P8 and P9 should occupy RAM frames 6 and 7. Open **Diagram** on the card and **Expand** in **Overview** to confirm the same figure appears above the flow in both views.
- [ ] Open `#project=network-app/implementation` and enlarge the figure. Both backends should show messages #1 and #2. The TCP peer should show only #2. Zoom, reset and close with **Escape**. Check that focus returns to the figure. Repeat the viewer checks for ParkWise and the OS simulator. In `#project=async-sim/implementation`, compare the shared queue with the eight separate queues. Both models should have room for 160 requests including those in service.
- [ ] Use **Tab**, **Shift+Tab** and the reader navigation keys. Test both **Shortcuts** checkboxes and reload to check saved preferences when storage is available.
- [ ] Check the email and phone destinations, copy buttons, profile links and both CV actions. Look for failed local requests or uncaught errors in the browser's Network and Console panels.
- [ ] Try reduced motion and confirm the technology rows are static. With JavaScript disabled, reload and check the English summaries, project links and CV. Restore your preferred settings.

## Publish the site

Publish [index.html](index.html) alongside the [assets](assets/) tree on a static host. Keep `css/`, `fonts/` with licenses, `images/`, `js/` and `docs/CV.pdf`. When preparing a separate deployment folder, leave out the CV source, intermediate files and Markdown. For GitHub Pages, choose a [publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) with that layout. The host serves the files directly. There is no generated `dist/` directory or Node.js process to deploy.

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
