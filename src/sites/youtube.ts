import type { RuleContext } from './site'
import logoSvg from '~/assets/youtube.svg'
import { defineSite } from './site'

const homeFeedSelector = 'ytd-browse[page-subtype="home"] #primary'
const subscriptionsFeedSelector = 'ytd-browse[page-subtype="subscriptions"] #primary'
const shortsSelector = 'ytd-shorts'
const hideShortsShelfCss = `
  ytd-rich-shelf-renderer[is-shorts] {
    display: none!important;
  }
`

export function isVideoPage(url: URL) {
  return url.pathname === '/watch' && url.searchParams.has('v')
}

function sidebarLinkSelector(link: string) {
  return `:is(ytd-guide-entry-renderer, ytd-mini-guide-entry-renderer):has(> ${link})`
}

function hideFeedCss(selector: string) {
  return `
    ${selector} {
      display: none!important;
    }
  `
}

function updateFeed(selector: string, { insertQuoteWidget }: RuleContext) {
  return insertQuoteWidget(selector, {
    placement: 'after',
    muteMedia: true,
    style: { padding: '40px' },
  })
}

export default defineSite({
  id: 'youtube',
  logoSvg,
  name: 'YouTube',
  matches: url => ['youtube.com', 'www.youtube.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      group: 'Feeds',
      matches: url => url.pathname === '/',
      css: hideFeedCss(homeFeedSelector),
      updateDom: context => updateFeed(homeFeedSelector, context),
    },
    {
      id: 'subscriptions-feed',
      name: 'Hide /feed/subscriptions feed',
      group: 'Feeds',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideFeedCss(subscriptionsFeedSelector),
      updateDom: context => updateFeed(subscriptionsFeedSelector, context),
    },
    {
      id: 'video-sidebar-recommendations',
      name: 'Hide sidebar recommendations',
      group: 'Video pages',
      matches: () => true,
      css: `
        #secondary #related {
          display: none!important;
        }
      `,
    },
    {
      id: 'video-comments',
      name: 'Hide comments',
      group: 'Video pages',
      matches: () => true,
      css: `
        ytd-comments#comments {
          display: none!important;
        }
      `,
    },
    {
      id: 'video-end-screen-recommendations',
      name: 'Hide end-screen recommendations',
      group: 'Video pages',
      matches: isVideoPage,
      css: `
        .ytp-fullscreen-grid-main-content {
          display: none!important;
        }
      `,
    },
    {
      id: 'shorts-feed',
      name: 'Hide /shorts feed',
      group: 'Shorts',
      matches: url => url.pathname === '/shorts' || url.pathname.startsWith('/shorts/'),
      css: `
        ${shortsSelector} {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(shortsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '40px', width: '100%' },
        }),
    },
    {
      id: 'home-shorts',
      name: 'Hide Shorts in home feed',
      group: 'Shorts',
      matches: url => url.pathname === '/',
      css: hideShortsShelfCss,
    },
    {
      id: 'subscriptions-shorts',
      name: 'Hide Shorts in /feed/subscriptions',
      group: 'Shorts',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideShortsShelfCss,
    },
    {
      id: 'search-results-shorts',
      name: 'Hide Shorts in /results',
      group: 'Shorts',
      matches: url => url.pathname === '/results',
      css: `
        grid-shelf-view-model {
          display: none!important;
        }
      `,
    },
    {
      id: 'sidebar-shorts',
      name: 'Hide Shorts link',
      group: 'Sidebar',
      matches: () => true,
      // The expanded guide can use a service endpoint without an href for Shorts.
      css: `
        ${sidebarLinkSelector('a:is([href="/shorts"], [href^="/shorts/"])')},
        ytd-guide-section-renderer > #items:has(> ytd-guide-entry-renderer > a[href="/"])
          > ytd-guide-entry-renderer:has(> a#endpoint[role="link"]:not([href])) {
          display: none!important;
        }
      `,
    },
    {
      id: 'sidebar-subscriptions',
      name: 'Hide Subscriptions section',
      group: 'Sidebar',
      matches: () => true,
      css: `
        ytd-guide-section-renderer:has(ytd-guide-entry-renderer[is-header] > a[href="/feed/subscriptions"]),
        ${sidebarLinkSelector('a[href="/feed/subscriptions"]')} {
          display: none!important;
        }
      `,
    },
    {
      id: 'sidebar-explore',
      name: 'Hide Explore section',
      group: 'Sidebar',
      matches: () => true,
      // Explore has a visible heading and a Show more group or category links.
      css: `
        ytd-guide-section-renderer:has(> h3:not([hidden]) > #guide-section-title):has(
          > #items > ytd-guide-collapsible-entry-renderer,
          ytd-guide-entry-renderer > a:is(
            [href^="/feed/storefront"],
            [href="/gaming"],
            [href="/podcasts"],
            [href="/playables"]
          )
        ) {
          display: none!important;
        }
      `,
    },
  ],
})
