# Ollama settings builder

Pick your Ollama settings and get the commands that save them on your system, plus the commands to undo them.

**Open it: https://th3bata.github.io/ollama-settings-builder/**

Ollama reads its settings from environment variables, and each system keeps those somewhere different. This page writes the right commands for:

- the Mac app (`launchctl`)
- the Windows app (PowerShell, for your account only)
- the Linux service (a systemd override file)
- Docker (`docker run -e`)

It covers context length, how long a model stays loaded, context cache precision, parallel requests, models loaded at once, the model folder, network access, browser extensions and cloud features.

It is two files, `index.html` and `builder.js`, with no libraries and no tracking. Nothing you choose leaves your browser.

The commands follow [Ollama's FAQ](https://docs.ollama.com/faq) and [source code](https://github.com/ollama/ollama/blob/main/envconfig/config.go), last checked on December 17, 2026. If a newer release changes something, please open an issue.

## More help

- [Ollama commands cheat sheet](https://localaiscout.com/ollama-commands/)
- [Why Ollama cuts off long prompts](https://localaiscout.com/ollama-cuts-off-long-prompts/)
- [Can I Run It?](https://localaiscout.com/can-i-run-it/) checks whether a model fits your computer's memory

Made by Annie Vane at [Local AI Scout](https://localaiscout.com/). Not affiliated with Ollama.
