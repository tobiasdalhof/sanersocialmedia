import type { RuleContext } from './site'
import logoSvg from '~/assets/x.svg'
import { defineSite } from './site'

const homeHeaderSelector = 'main header:has([data-pinned-timeline])'
const homeComposerSelector = `${homeHeaderSelector} ~ [data-media-upload-dropzone]`
const homeFeedSelector = `${homeHeaderSelector} ~ * > section[aria-labelledby]`
const exploreSearchSelector = 'main [data-top-chrome]:has([data-testid="SearchBox_Search_Input"])'
const exploreTabsSelector = 'main [data-top-chrome]:has(a[href^="/explore/tabs/"])'
const exploreFeedSelector = `${exploreTabsSelector} ~ section[aria-labelledby]`

function hideFeed(feedSelector: string, ...headerSelectors: string[]) {
  return {
    css: `
      ${[feedSelector, ...headerSelectors].join(', ')} {
        display: none!important;
      }
    `,
    updateDom: ({ insertQuoteWidget }: RuleContext) =>
      insertQuoteWidget(feedSelector, {
        placement: 'after',
        muteMedia: true,
      }),
  }
}

export default defineSite({
  id: 'x',
  logoSvg,
  name: 'X',
  matches: url => ['x.com', 'www.x.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      group: 'Feeds',
      matches: url => url.pathname === '/home' || url.pathname === '/home/',
      ...hideFeed(homeFeedSelector, homeHeaderSelector, homeComposerSelector),
    },
    {
      id: 'explore-feed',
      name: 'Hide Explore feed',
      group: 'Feeds',
      matches: url => url.pathname === '/explore' || url.pathname.startsWith('/explore/'),
      ...hideFeed(exploreFeedSelector, exploreSearchSelector, exploreTabsSelector),
    },
    {
      id: 'explore-link',
      name: 'Hide Explore link',
      group: 'Navigation',
      matches: () => true,
      css: `
        nav:has(a[href="/home"]) a[href="/explore"] {
          display: none!important;
        }
      `,
    },
    {
      id: 'sidebar-recommendations',
      name: 'Hide sidebar recommendations',
      group: 'Sidebar',
      matches: () => true,
      css: `
        /* Match the loading news card in the footer's card stack before its links render. */
        aside section:has(~ nav):has(> div > h2 + div):not(:has(a)),
        aside section:has(
          a[href="/i/premium_sign_up"],
          a[href^="/i/trending/"],
          > a[href="/explore"],
          > [data-who-to-follow]
        ) {
          display: none!important;
        }
      `,
    },
  ],
})
