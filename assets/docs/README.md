# Compiling the CV

`CV.tex` is the canonical CV source. Make all changes to content, layout, fonts or links in this file. The site uses the compiled `CV.pdf`.

With [Tectonic](https://tectonic-typesetting.github.io/book/latest/installation/) available on PATH, run one of the following pairs of commands from the Portfolio root directory containing `package.json`. Keep build output in the ignored `build/cv` directory so that log files stay outside `assets/docs/`.

```powershell
New-Item -ItemType Directory -Force -Path .\build\cv
tectonic --untrusted --outdir .\build\cv .\assets\docs\CV.tex
```

```bash
mkdir -p build/cv
tectonic --untrusted --outdir build/cv assets/docs/CV.tex
```

Tectonic downloads the required packages and fonts on its first run. If you use a portable version, replace `tectonic` with the path to the executable.

After compiling, read the log and visually inspect every PDF page. Make any corrections in the LaTeX source and recompile. After review, replace the published file with `Copy-Item .\build\cv\CV.pdf .\assets\docs\CV.pdf` in PowerShell or `cp build/cv/CV.pdf assets/docs/CV.pdf` in Bash.

Run `npm test` or `docker compose build portfolio` to check the CV source against the site. Follow the [preview instructions](../../GUIDE.md#run-with-docker-compose) and check both PDF links. Docker includes the reviewed PDF without running Tectonic.
