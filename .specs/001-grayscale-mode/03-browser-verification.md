# 03 - Verify the built extension with Playwright MCP

[Spec](spec.md) | Dependencies: 02

Verify the actual extension built in `dist/` using **Playwright MCP only**. Target Chrome and Firefox where available. If browser automation fails or hangs, stop and report the issue without retrying or switching methods. Identify unavailable browsers, inaccessible sites, or extension-loading limitations as gaps in coverage.

## Acceptance and verification

- **Options and persistence:** Check the label, placement, and default on all 12 configurations. Verify both a fresh profile and settings saved before grayscale existed. Change YouTube independently of YouTube Mobile. Confirm preferences survive reloads and, where possible, browser restart.
- **Activation:** Exercise the [mode matrix](spec.md#behavior-contract) in open tabs without reloading. Toggle individual sites and bulk switches. Confirm Off stays Off after Enable all. With feed hiding On and grayscale Always on, pause via the popup: the feed returns in grayscale. Verify manual resume and timer expiry each restore hiding. Repeat with grayscale On and confirm color returns during the pause.
- **Rendered scope:** Compare screenshots with the rule off and on, alongside computed styles and injected style counts. Verify colored content, media, interface colors, and quotes in light and dark themes. Check both directions of the Reddit/YouTube embed example, including a supported player embedded on an unrelated page. Verify theater mode and direct and embedded fullscreen playback. A computed root filter alone does not prove rendered fullscreen coverage.
- **Navigation and cleanup:** Navigate within a single-page app, load new content, and allow repeated page syncs. Verify one active grayscale style and complete removal on deactivation. Check scrolling, fixed headers, dialogs, popovers, playback controls, and existing feed rules. Watch for persistent rendering issues, initial flashes of color, and noticeable video slowdown.
- **Coverage:** Exercise YouTube video playback, Reddit embeds, X or Instagram feeds, and GitHub's color-rich interface. Smoke-test activation and removal on remaining accessible sites. Record exact coverage and any compatibility findings.

## Results

Pending. Record browsers, site coverage, observations, and blockers here.
