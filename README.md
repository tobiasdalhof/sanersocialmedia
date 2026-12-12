<div align="center">
  <a href="#saner-social-media"><img src="extension/logo64.png" alt="Saner Social Media" width="64" height="64"></a>

  <h1>Saner Social Media</h1>

  <p>A browser extension that hides social media feeds, recommendations, and other distractions.</p>

  <p>
    <a href="https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk"><img src="https://img.shields.io/chrome-web-store/v/opnoobcmpioggidgaejfkbopdphbfkkk?style=for-the-badge&logo=google-chrome&logoColor=white&label=Chrome" alt="Chrome Web Store version"></a>
    <a href="#firefox"><img src="https://img.shields.io/badge/Firefox-Available_Soon-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white" alt="Firefox temporary installation instructions"></a>
  </p>

  <img src=".github/x.png" alt="Saner Social Media showing a quote in place of the home feed on X">
</div>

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

## Acknowledgements

[@jordwest](https://github.com/jordwest)'s [News Feed Eradicator](https://github.com/jordwest/news-feed-eradicator) inspired Saner Social Media. I built it to support more sites.

Quotes come from [dwyl/quotes](https://github.com/dwyl/quotes/blob/main/quotes.json).

## License

[MIT](LICENSE)
