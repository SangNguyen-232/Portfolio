# Nguyen Van Sang · Embedded Software Portfolio

[Live portfolio](https://sangnguyen-232.github.io/Portfolio/) · [CV (PDF)](assets/docs/CV.pdf) · [Setup and editing guide](GUIDE.md)

Nguyen Van Sang is a final-year Computer Engineering student at Ho Chi Minh City University of Technology (VNU-HCM) seeking an entry-level embedded software role. This English and Vietnamese portfolio presents his projects, technical skills, IoT internship at Viettel Dak Lak, education and contact details.

## Featured projects

| Project and source | Project summary |
| --- | --- |
| [Smart Environmental Monitoring System](https://github.com/SangNguyen-232/IoT-Env-Monitor) | My ESP32-S3 firmware monitors soil moisture and controls a fan based on air temperature and humidity, even offline. I trained a TinyML model whose 30-second forecasts let the board start the fan early in AI mode. The INT8 model reached 87.28% accuracy in desktop tests on 3,600 synthetic cases. I flashed the firmware and local dashboard to the board, then deployed Express and PostgreSQL on an Ubuntu VM with Docker Compose. For remote monitoring, I connected a Cloudflare Worker to Express through Workers VPC and Cloudflare Tunnel. |
| [NIR Signal Acquisition for Glucose Research](https://github.com/SangNguyen-232/NIR-Glucose-System) | I wrote C++ firmware for a two-channel ESP32-S3 optical prototype. It switches LEDs every 30 seconds and schedules one OPT101 reading per second through an ADS1115 I2C driver. The USB CDC output pairs each ADC reading with a timestamp and LED phase. Ten C++ host simulations covered switching and faults, and 11 Python tests checked the serial monitor. A separate study compared 29 regression configurations on 393 public spectra without establishing glucose calibration for the board. |
| [FPGA Vending Machine Prototype](https://github.com/SangNguyen-232/FPGA-Vending-System) | I helped build a four-product vending controller in Verilog for the Arty Z7-20. Four debounced buttons switch roles by mode: three let customers add credit and buy items, while all four let operators set prices, restock and clear slots. I co-designed the nine-state controller for the 16×2 LCD. In a 125 MHz RTL simulation, buying two units reduced credit from 10 to 6 and stock from 3 to 1. In a separate test with insufficient credit, the LCD displayed a warning and neither value changed. |
| [Operating System Simulator — MLQ & Paging](https://github.com/SangNguyen-232/Operating-System-Sim) | I integrated multilevel queue (MLQ) scheduling and paged virtual memory in a C11 operating system simulator. A shared clock keeps the loader and simulated CPUs in step across POSIX threads. The scheduler gives higher priorities more turns and serves each of its 140 queues in FIFO order. The memory manager checks each byte access against the region’s bounds and moves the process’s oldest page to swap when RAM fills up. My test confirmed a 2:1 dispatch ratio between priorities 138 and 139, and all seven valid workloads ran to completion. |
| [Network-App — Reverse Proxy & Hybrid Chat](https://github.com/SangNguyen-232/Network-App) | I extended the AsynapRous course framework to build a multithreaded HTTP server and reverse proxy using Python’s standard library. The proxy alternates requests between two servers that share sessions and chat history. I implemented 15 HTTP routes for authentication, peer discovery, private messaging and group chat. Servers push messages to connected TCP peers while browsers poll for updates over HTTP every second. In a local test, the history API returned both messages even though only one server had a TCP connection to the recipient. |
| [Async Web Server Performance Simulator](https://github.com/SangNguyen-232/Async-Web-Server-Sim) | Our team built a discrete-event simulator in Python to compare three asynchronous web server designs. We modeled an event loop, Bun’s per-worker queues and Spring Loom’s shared queue. With a shared queue, any idle worker can take the next request. I helped verify the simulator against six queueing models, and all 18 cases met the error thresholds. In experiment E3 at 7,000 requests/s (8 workers, 1 ms of CPU time per request on average), the Loom model handled 61.45 more requests/s than Bun and cut mean response time by 4.93 ms. |
| [CryptoChat — PKI Encrypted Messaging Suite](https://github.com/SangNguyen-232/Cryptochat-Pki) | I helped build CryptoChat, a Python desktop app for end-to-end encrypted messaging and file transfers. Clients authenticate each other with X.509 certificates from our two-tier PKI and exchange keys using X25519. They encrypt messages and file chunks with AES-256-GCM before sending them through a WebSocket relay. All 23 automated tests passed, including checks for replayed messages and tampered file chunks. In a separate local test with OCSP enabled, one client delivered an encrypted message and transferred a 460,824-byte file intact to another. |
| [ParkWise — Campus Parking Prototype](https://github.com/SangNguyen-232/ParkWise) | I built a simulated BKPay checkout that lets drivers pay for several parking visits at once. The server totals unpaid fees after discounts and checks the balance before charging. In testing, one debit covered six visits and a retry left the balance unchanged. I added history filters for check-in dates and partial license plate numbers. The team’s Payment & Finance Management branch generates Vietnamese PDF receipts for up to ten visits, while my fork provides printable HTML receipts. |

Choose **All** to see eight projects, or filter by **Embedded & FPGA** (3), **Systems** (3) or **Applications** (2). Each card shows the full **Tech Stack** below its summary. In the project reader, **Previous** and **Next** cycle through the selected group.

Choose **View details** to explore the engineering problem, individual contributions or team implementation, verification results and known limitations. Use **Copy link** from any tab to share the project's overview. Choose **Diagram** to inspect the flow and its fallback paths. For the NIR prototype, compare the [LED and ADC timing diagram](assets/images/nir-glucose-timing.svg) with the acquisition steps. In the OS simulator, follow [two page evictions with 2 KiB of RAM](assets/images/os-sim-paging.svg) and check the dispatch order under **Verification**. For Network-App, open **Implementation** to see [how the proxy routes messages](assets/images/network-app-topology.svg), then **Verification** to follow the two-message test. The [guide](GUIDE.md#explore-the-portfolio) covers deep links, keyboard navigation, display preferences and the image viewer.

## Run locally

Choose one option from the repository root. Both serve the site at [http://127.0.0.1:4173/](http://127.0.0.1:4173/) by default.

### Docker Compose

With Docker running in Linux container mode, build and start the site.

```sh
docker compose up -d --build --wait
```

The [Dockerfile](Dockerfile) checks the preview server's syntax and runs `npm test` before packaging the site. The web image includes the compiled CV. The LaTeX source, test files and guides stay in the build stage. Run the same command after edits. Check the service with `docker compose ps` and stop it with `docker compose down`. See the [Docker guide](GUIDE.md#run-with-docker-compose) for port settings and troubleshooting.

### Node.js

With Node.js 20 or later, start the preview server.

```sh
npm start
```

Keep the terminal open while browsing. Refresh after saving changes and press **Ctrl+C** to stop the server. In PowerShell, use `npm.cmd start` if script execution is restricted. You can also run `node scripts/serve.mjs` directly or [set a different port](GUIDE.md#change-the-port).

The site uses HTML, CSS and browser JavaScript modules. The server uses only Node.js built-ins. Neither option requires `npm install` or a database.

## Update and publish

- Edit the profile, contact links, metadata and static translations in [index.html](index.html). Keep English text and labels paired with `data-vi` and `data-vi-label`.
- Update [projects](assets/js/data/projects.js), [skills](assets/js/data/skills.js) and [experience, education and certification](assets/js/data/experience.js) in both languages. See the [editing guide](GUIDE.md#edit-the-content) for field formats and HTML fallbacks.
- Edit [CV.tex](assets/docs/CV.tex) and [rebuild the CV](GUIDE.md#update-the-cv) with Tectonic. **View CV** and **Download CV** use the same [CV.pdf](assets/docs/CV.pdf).
- Run `npm test` or `docker compose build portfolio` to check the bilingual project data, figures, summaries and fallback skill list. Follow the [syntax, HTTP and browser checks](GUIDE.md#check-your-changes), then [publish the static files](GUIDE.md#publish-the-site).

## License

The project code uses the [MIT license](LICENSE). The local fonts include their own SIL Open Font License 1.1 files for [Inter](assets/fonts/inter-LICENSE.txt), [Space Grotesk](assets/fonts/space-grotesk-LICENSE.txt) and [JetBrains Mono](assets/fonts/jetbrains-mono-LICENSE.txt).
