# 02 - Add the shared grayscale rule and document it

[Spec](spec.md) | Dependencies: 01

## Deliverable

- Define `grayscale` once in `src/sites/grayscale.ts` with `defaultMode: 'off'`. Automatically append it in `defineSite()` in `src/sites/site.ts` so current and future sites receive it without per-site imports. Preserve literal ID inference and `${site.id}:grayscale` keys in `src/sites/index.ts`.
- Group grayscale under `Appearance` only when the site's existing rules are grouped. Flat lists can have three rules including grayscale.
- Apply a CSS filter to the document root through the existing `syncSiteRules()` and `ensureRuleCss()` / `removeRuleElements()` lifecycle in `src/content/`. Restrict this rule to top-level documents because `extension/manifest.json` runs content scripts in all matching frames. Leave other rules' frame behavior intact.
- Update `README.md` to describe per-site grayscale and the pause example. Say Always-on rules “stay active” rather than “stay hidden.”

Suggested starting point: `matches: () => window.self === window.top` and `:root { filter: grayscale(100%) !important; }`. Verify fullscreen rendering and add targeted CSS as needed. A root filter can override existing site filters. Address demonstrated conflicts rather than building a general filter composition system.

## Acceptance and verification

- All 12 current configurations expose exactly one **Apply grayscale filter** as their final rule. YouTube, YouTube Mobile, X, and TikTok show it under **Appearance**. Other sites retain flat lists. Existing rule order and grouping are preserved.
- `src/options/main.tsx` renders the existing Off / On / Always on select from the same rules used for settings and page synchronization.
- The [behavior contract](spec.md#behavior-contract) applies without new polling, DOM traversal, or overlay elements. Repeated syncs install at most one grayscale stylesheet per page. Deactivation restores the site's own rendering.
- Run `pnpm check` and `pnpm build`. Use task 03 for rendered behavior and regression checks.

## Results

- `defineSite()` appends the shared, default-off rule. The existing options select, settings, and page sync all use the resulting `site.rules`. The rule matches only the top document and targets `:root` and `:fullscreen` so fullscreen elements and iframes in the top layer are covered by the stylesheet.
- `pnpm check` passed. A focused TypeScript check confirmed that all site IDs accept `:grayscale`, existing literal keys remain valid, and invalid site/rule pairs are rejected.
- A Node check compared all 12 configurations with the original rule order and groups. Each had one final **Apply grayscale filter**, grouped under **Appearance** only for YouTube, YouTube Mobile, X, and TikTok. With mocked storage and DOM, the mode and pause matrix, top-level restriction, repeated sync and cleanup, site and bulk switches, and independent YouTube preferences passed.
- `pnpm build` encountered an existing Vite watch lock. `pnpm build --bypass-lock` succeeded for all three production targets and wrote `dist/`.
- Task 03 still needs to verify rendered behavior and regressions with Playwright MCP, including theater mode, fullscreen, and embedded video.
