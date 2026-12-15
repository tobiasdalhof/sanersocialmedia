<div align="center">
  <a href="#saner-social-media"><img src=".github/logo.svg" width="64" height="64" alt="Saner Social Media logo"></a>

  <h1>Saner Social Media</h1>

  <p>A browser extension that makes social media less distracting.</p>

  <p>
    <a href="https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk"><img src="https://img.shields.io/chrome-web-store/v/opnoobcmpioggidgaejfkbopdphbfkkk?style=flat-square&logo=googlechrome&logoColor=F9BE42&label=Chrome&labelColor=2E2A28&color=2E2A28" alt="Chrome"></a>
    &nbsp;
    <a href="#firefox"><img src="https://img.shields.io/badge/Firefox-Available_Soon-2E2A28?style=flat-square&logo=firefoxbrowser&logoColor=F9BE42&labelColor=2E2A28" alt="Firefox"></a>
  </p>

  <br>

  <p>
    <a href=".github/hero.png"><img src=".github/hero.png" alt="Saner Social Media settings for YouTube alongside a quote replacing the home feed" width="100%"></a>
  </p>
</div>

## Why?

Sometimes I need to open a social media site for work to look up a post or watch a tutorial. Too often, I get pulled into whatever shows up in my feed or gets recommended next. Before I know it, I'm watching something completely unrelated and I've forgotten what I came for.

Blocking these sites altogether doesn't work for me. So I built Saner Social Media to hide the parts that distract me and keep the ones I use.

## Features

Saner Social Media lets you hide the parts of each site that distract you. For example, you can:

- Watch a tutorial without being tempted by recommended videos.
- Look up a post someone sent you without getting distracted by your feed.
- Search for an answer without scrolling past short-form videos.
- Check your messages without seeing what everyone else is up to.

Hidden feeds are replaced with a random quote that matches the site's light or dark theme.

You can also turn on **Apply grayscale filter** for each site separately. It's off by default and turns the whole page black and white, including images and embedded videos.

Want to browse for a few minutes? Pause the extension from your browser toolbar. Your rules resume automatically when the timer runs out. Rules set to **Always on** stay active during a pause. For example, set **Hide home feed** to **On** and **Apply grayscale filter** to **Always on** to browse your feed in grayscale during a break.

**Supported sites:** YouTube, X, Instagram, TikTok, Facebook, LinkedIn, Reddit, Pinterest, GitHub, Hacker News, and Twitch.

## Installation

### Chrome

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk).

To install manually, download and extract [`extension.zip`](https://github.com/tobiasdalhof/sanersocialmedia/releases/latest/download/extension.zip). Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the extracted folder.

### Firefox

Saner Social Media isn't on Firefox Add-ons yet. On Firefox 140 or later, you can [build it from source](#development) and load it as a temporary add-on. Firefox removes it when you restart the browser.

## Development

Development requires [Node.js](https://nodejs.org/) 22.12 or later and [pnpm](https://pnpm.io/).

### Setup

1. Clone this repository and open its directory.
2. Install dependencies with `pnpm install`.
3. Run `pnpm dev` to build the extension in `dist/` and watch for changes.

After each rebuild, reload the extension in your browser and refresh the tabs you're testing in.

### Chrome

Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select `dist/`.

### Firefox

Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `dist/manifest.json`.

### Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Build the extension and rebuild it when files change. |
| `pnpm build` | Create a production build in `dist/`. |
| `pnpm typecheck` | Check TypeScript types without building. |
| `pnpm lint` | Check for lint issues with Oxlint. |
| `pnpm lint:fix` | Fix lint issues with Oxlint where possible. |
| `pnpm format` | Format files in place with Oxfmt. |
| `pnpm format:check` | Check formatting without changing files. |
| `pnpm check` | Run lint, formatting, and type checks without changing files. |
| `pnpm zip` | Build and package the extension as `extension.zip` (requires `7z`). |
| `pnpm clean` | Remove `dist/` and `extension.zip`. |

## License

[MIT](LICENSE)
