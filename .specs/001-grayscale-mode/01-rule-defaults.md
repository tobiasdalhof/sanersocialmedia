# 01 - Support per-rule default modes

[Spec](spec.md) | Dependencies: none

`getSiteSettings()` in `src/settings.ts` currently initializes every missing rule as enabled. Grayscale needs to default to Off for both new and existing installations.

## Deliverable

Add `defaultMode?: RuleMode` to `SiteRule` in `src/sites/site.ts`, reusing the existing `'off' | 'on' | 'always'` type. Default to `'on'` when omitted. Share the conversion from mode to stored settings between initialization and `setRuleMode()`. Retain the `enabled` and `keepEnabledWhenPaused` storage format and the existing behavior when switching a rule off. No storage migration.

## Acceptance and verification

- For a missing rule, `getRuleMode()` on the initialized settings returns On for an omitted default, and Off, On, or Always on for the corresponding explicit default.
- For an existing rule, its stored preference wins even if it conflicts with the default. For example, a saved Off rule stays Off when the default is On.
- Adding a new rule to an existing site preserves its site switch and all other saved preferences. Reading defaults does not require writing to storage.
- Run `pnpm check`. Exercise the cases above with representative site definitions and stored settings using an in-memory check. Task 03 covers persistence and pause behavior in the built extension.

## Results

Pending.
