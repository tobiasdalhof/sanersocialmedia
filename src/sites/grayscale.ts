import type { SiteRule } from './site'

export function grayscaleRule(grouped: boolean) {
  return {
    id: 'grayscale',
    name: 'Apply grayscale filter',
    defaultMode: 'off',
    group: grouped ? 'Appearance' : undefined,
    matches: () => window.self === window.top,
    // Fullscreen elements, including iframes, render in the top layer.
    css: `
      :root,
      :fullscreen {
        filter: grayscale(100%) !important;
      }
    `,
  } as const satisfies SiteRule
}
