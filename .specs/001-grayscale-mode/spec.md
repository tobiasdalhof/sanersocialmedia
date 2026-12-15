# Grayscale mode

[Issue #77](https://github.com/tobiasdalhof/sanersocialmedia/issues/77) requests a way to make social media less visually appealing while keeping content accessible. A user should be able to pause feed hiding and browse the restored feed in grayscale.

**Status:** Decisions settled. Implementation and verification have not started. Await explicit approval to proceed, then start with task 01.

## Behavior contract

Every supported site gets one **Apply grayscale filter** rule, **Off** by default. Each site has its own synced preference, including separate preferences for YouTube and YouTube Mobile. The existing site switch and global pause determine whether the rule applies:

| Site | Mode | Active | During a pause |
| --- | --- | --- | --- |
| Disabled | Any | Original colors | Original colors |
| Enabled | Off | Original colors | Original colors |
| Enabled | On | Grayscale | Original colors |
| Enabled | Always on | Grayscale | Grayscale |

Site switches and Enable all / Disable all preserve rule preferences. Manual resume and timer expiry both restore normal rule behavior.

The top-level site controls the entire page at 100% grayscale, including navigation, functional colors, quote widgets, images, video, dynamic content, and embedded frames. For example, a YouTube video embedded on grayscale Reddit is grayscale even if YouTube is Off. Enabling only YouTube leaves the same video in color on Reddit or an unrelated blog. Theater mode and fullscreen must retain grayscale, including for embedded video. Picture-in-picture is browser-dependent.

Use the existing rule dropdown and popup pause controls. No intensity slider, content exceptions, new popup controls, or changes to how other rules run in frames.

## Tasks

- [ ] [01 - Support per-rule default modes](01-rule-defaults.md)
- [ ] [02 - Add the shared grayscale rule and document it](02-grayscale-rule.md)
- [ ] [03 - Verify the built extension with Playwright MCP](03-browser-verification.md)

## Overall verification

Run `pnpm check` and `pnpm build`, then verify the built extension through Playwright MCP only. No new test framework. Record results and coverage gaps in the task files. Follow [README.md](../../README.md#development) for build and extension loading details. The ability to load `dist/` and access both Chrome and Firefox in the MCP environment is unverified.
