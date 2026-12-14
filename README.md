# Nguyen Van Sang · Embedded Software Portfolio

[Live portfolio](https://sangnguyen-232.github.io/Portfolio/) · [CV (PDF)](assets/docs/CV.pdf) · [Setup and editing guide](GUIDE.md)

Nguyen Van Sang is a final-year Computer Engineering student at Ho Chi Minh City University of Technology (VNU-HCM) seeking an entry-level embedded software role. This English and Vietnamese portfolio presents his projects, technical skills, IoT internship at Viettel Dak Lak, education and contact details.

## Featured projects

| Project and source | Project summary |
| --- | --- |
| [Smart Environmental Monitoring System](https://github.com/SangNguyen-232/IoT-Env-Monitor) | My ESP32-S3 firmware monitors soil moisture and controls a fan based on air temperature and humidity, even offline. I trained a TinyML model whose 30-second forecasts let the board start the fan early in AI mode. The INT8 model reached 87.28% accuracy in desktop tests on 3,600 synthetic cases. I flashed the firmware and local dashboard to the board, then deployed Express and PostgreSQL on an Ubuntu VM with Docker Compose. For remote monitoring, I connected a Cloudflare Worker to Express through Workers VPC and Cloudflare Tunnel. |
| [FPGA Vending Machine Prototype](https://github.com/SangNguyen-232/FPGA-Vending-System) | I helped build a four-product vending controller in Verilog for the Arty Z7-20. Four debounced buttons switch roles by mode: three let customers add credit and buy items, while all four let operators set prices, restock and clear slots. I co-designed the nine-state controller for the 16×2 LCD. In a 125 MHz RTL simulation, buying two units reduced credit from 10 to 6 and stock from 3 to 1. In a separate test with insufficient credit, the LCD displayed a warning and neither value changed. |
| [ParkWise — Campus Parking Prototype](https://github.com/SangNguyen-232/ParkWise) | I built a simulated BKPay checkout that lets drivers pay for several parking visits at once. The server totals unpaid fees after discounts and checks the balance before charging. In testing, one debit covered six visits and a retry left the balance unchanged. I added history filters for check-in dates and partial license plate numbers. The team’s Payment & Finance Management branch generates Vietnamese PDF receipts for up to ten visits, while my fork provides printable HTML receipts. |

Filter by **Embedded & IoT**, **FPGA** or **Software**. Each card shows the full **Tech Stack** below its summary so you can compare technologies directly on the page.

Choose **View details** for the engineering problem, individual contributions, implementation decisions, verification results and known limitations. Use **Copy link** from any tab to share the project's overview. Choose **Diagram** to inspect the flow and its fallback paths. The [guide](GUIDE.md#explore-the-portfolio) covers deep links, keyboard navigation, display preferences and the image viewer.

## Run locally

Choose one option from the repository root. Both serve the site at [http://127.0.0.1:4173/](http://127.0.0.1:4173/) by default.

### Docker Compose

With Docker running in Linux container mode, build and start the site.

```sh
docker compose up -d --build --wait
```

Run the same command after editing site files. Check the service with `docker compose ps` and stop it with `docker compose down`. The image includes Node.js and the published assets. See the [Docker guide](GUIDE.md#run-with-docker-compose) for port settings and troubleshooting.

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
- Run the [syntax and HTTP checks](GUIDE.md#check-your-changes), complete the browser checklist, then [publish](GUIDE.md#publish-the-site) `index.html` and the complete `assets/` directory together.

## License

The project code uses the [MIT license](LICENSE). The local fonts include their own SIL Open Font License 1.1 files for [Inter](assets/fonts/inter-LICENSE.txt), [Space Grotesk](assets/fonts/space-grotesk-LICENSE.txt) and [JetBrains Mono](assets/fonts/jetbrains-mono-LICENSE.txt).
