import type { ModificationContext } from './site'
import logoSvg from '~/assets/youtube.svg'
import { defineSite } from './site'

const homeFeedSelector = 'ytd-browse[page-subtype="home"] #primary'
const subscriptionsFeedSelector = 'ytd-browse[page-subtype="subscriptions"] #primary'
const sidebarSuggestionsSelector = '#secondary #related'
const commentsSelector = '#comments #contents'
const shortsSelector = 'ytd-shorts'
const hideShortsShelfCss = `
  ytd-rich-shelf-renderer[is-shorts] {
    display: none!important;
  }
`

function hideFeedCss(selector: string) {
  return `
    ${selector} {
      display: none!important;
    }
  `
}

function updateFeed(selector: string, { insertQuoteWidget }: ModificationContext) {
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
  matches: url => url.host.replace('www.', '') === 'youtube.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      group: 'Home',
      matches: url => url.pathname === '/',
      css: hideFeedCss(homeFeedSelector),
      update: context => updateFeed(homeFeedSelector, context),
    },
    {
      id: 'home-feed-shorts',
      name: 'Shorts on home',
      group: 'Home',
      matches: url => url.pathname === '/',
      css: hideShortsShelfCss,
    },
    {
      id: 'video-sidebar-suggestions',
      name: 'Sidebar recommendations',
      group: 'Video',
      matches: () => true,
      css: `
        ${sidebarSuggestionsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(sidebarSuggestionsSelector, {
          placement: 'after',
          style: { paddingBottom: '40px' },
        }),
    },
    {
      id: 'video-comments',
      name: 'Comments',
      group: 'Video',
      matches: () => true,
      css: `
        ${commentsSelector} {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(commentsSelector, {
          placement: 'after',
          style: { paddingBottom: '40px' },
        }),
    },
    {
      id: 'video-end-recommendations',
      name: 'End screen recommendations',
      group: 'Video',
      matches: url => url.href.includes('/watch?v='),
      css: `
        .ytp-fullscreen-grid-main-content {
          display: none!important;
        }
      `,
    },
    {
      id: 'shorts',
      name: 'Shorts feed',
      group: 'Shorts',
      matches: url => url.pathname.includes('/shorts/'),
      css: `
        ${shortsSelector} {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(shortsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '40px', width: '100%' },
        }),
    },
    {
      id: 'subscriptions-feed',
      name: 'Subscriptions feed',
      group: 'Subscriptions',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideFeedCss(subscriptionsFeedSelector),
      update: context => updateFeed(subscriptionsFeedSelector, context),
    },
    {
      id: 'subscriptions-feed-shorts',
      name: 'Shorts in subscriptions',
      group: 'Subscriptions',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideShortsShelfCss,
    },
    {
      id: 'search-results-shorts',
      name: 'Shorts in search results',
      group: 'Shorts',
      matches: url => url.pathname === '/results',
      css: `
        grid-shelf-view-model {
          display: none!important;
        }
      `,
    },
  ],
})
