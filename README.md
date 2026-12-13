<div align="center">
  <a href="#saner-social-media"><img src=".github/logo.svg" width="112" height="112" alt="Saner Social Media logo"></a>

  <h1>Saner Social Media</h1>

  <p>A browser extension that makes social media less distracting.</p>

  <p>
    <a href="https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk"><img src="https://img.shields.io/chrome-web-store/v/opnoobcmpioggidgaejfkbopdphbfkkk?style=flat-square&logo=googlechrome&logoColor=F9BE42&label=Chrome&labelColor=2E2A28&color=2E2A28" alt="Chrome"></a>
    &nbsp;
    <a href="#firefox"><img src="https://img.shields.io/badge/Firefox-Available_Soon-2E2A28?style=flat-square&logo=firefoxbrowser&logoColor=F9BE42&labelColor=2E2A28" alt="Firefox"></a>
  </p>

  <br>

  <p>
    <a href=".github/youtube.png"><img src=".github/youtube.png" alt="Saner Social Media showing a quote in place of the home feed on YouTube" width="48%"></a>
    &nbsp;<a href=".github/x.png"><img src=".github/x.png" alt="Saner Social Media showing a quote in place of the home feed on X" width="48%"></a>
  </p>
</div>

## Why I built this

Sometimes I need to open a social media site for work, say to look up a post or watch a tutorial. Too often, I get pulled into whatever the algorithm puts in my feed or recommends next. Before I know it, I'm watching something completely unrelated and I've forgotten what I came for.

Blocking these sites altogether doesn't work for me because I still need them for work. So I built Saner Social Media to hide the parts that distract me and keep the ones I use. That way I can find what I came for and get back to work.

## Installation

### Chrome

[Install from the Chrome Web Store](https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk).

To install manually, download `extension.zip` from [GitHub Releases](https://github.com/tobiasdalhof/sanersocialmedia/releases) and extract it. Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select the extracted folder.

### Firefox

Saner Social Media supports Firefox 140 or later but is not yet published on Firefox Add-ons. To try it, [build it from source](#development) and load it as a temporary add-on. Firefox removes temporary add-ons when you restart the browser.

## Features

- Enable or disable each site and set individual rules to **Off**, **On**, or **Always on**.
- Pause rules for a set time from the browser toolbar. **Always on** rules stay active.
- Hidden feeds show one of over 1,600 quotes in the site's light or dark theme.

## Supported sites

- YouTube
- X
- Instagram
- TikTok
- Facebook
- LinkedIn
- Reddit
- Pinterest
- GitHub
- Hacker News
- Twitch
- YouTube Mobile

## Development

Install [Node.js](https://nodejs.org/) 22.12 or later and [pnpm](https://pnpm.io/). Clone this repository and run these commands from its root:

```sh
pnpm install
pnpm build
```

Both browsers use the same build in `dist/`. For development, run `pnpm dev` instead of `pnpm build` to rebuild automatically when files change.

### Load the extension

- **Chrome:** Open `chrome://extensions/`, enable **Developer mode**, click **Load unpacked**, and select `dist/`.
- **Firefox:** Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select `dist/manifest.json`.

After a rebuild, reload the browser extension and refresh any open tabs where you're testing it.

### Other commands

- `pnpm check` runs linting, formatting checks, and TypeScript type checks.
- `pnpm zip` builds and packages the browser extension as `extension.zip`. Requires `7z`.

## License

[MIT](LICENSE)
