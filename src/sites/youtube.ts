import type { RuleContext } from './site'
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
  matches: url => url.host.replace('www.', '') === 'youtube.com',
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
        ${sidebarSuggestionsSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(sidebarSuggestionsSelector, {
          placement: 'after',
          style: { paddingBottom: '40px' },
        }),
    },
    {
      id: 'video-comments',
      name: 'Hide comments',
      group: 'Video pages',
      matches: () => true,
      css: `
        ${commentsSelector} {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(commentsSelector, {
          placement: 'after',
          style: { paddingBottom: '40px' },
        }),
    },
    {
      id: 'video-end-screen-recommendations',
      name: 'Hide end-screen recommendations',
      group: 'Video pages',
      matches: url => url.href.includes('/watch?v='),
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
      matches: url => url.pathname.includes('/shorts/'),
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
  ],
})
